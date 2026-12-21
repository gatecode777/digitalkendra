import { isValidObjectId } from 'mongoose';
import { keepsFiles, maxFileBytes } from '../../../../lib/attachments';
import { requireAccount } from '../../../../lib/auth';
import { connectDB } from '../../../../lib/mongodb';
import { findService } from '../../../../lib/requestServices';
import { fieldsFor } from '../../../../lib/requestFields';
import { approvedMessage, madeByMe } from '../../../../lib/owner';
import Attachment from '../../../../models/Attachment';
import Recharge from '../../../../models/Recharge';
import ServiceRequest from '../../../../models/ServiceRequest';

export const config = { api: { bodyParser: { sizeLimit: '3mb' } } };

// The first bytes decide the type, not the file name.
const kinds = [['application/pdf', '25504446'], ['image/png', '89504e47'], ['image/jpeg', 'ffd8ff']];

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end();
  }
  const account = await requireAccount(req, res);
  if (!account) return;
  if (!isValidObjectId(req.query.id)) return res.status(400).json({ error: 'Invalid request.' });
  await connectDB();

  const row = await ServiceRequest.findOne({ _id: req.query.id, ...(account.admin ? {} : { user: account.id }) }).lean();
  if (!row) return res.status(404).json({ error: 'Request not found.' });
  if (!madeByMe(account, row)) return res.status(403).json({ error: 'Only the person who made this request can change its files.' });

  if (!account.admin && (row.status === 'success' || (await Recharge.exists({ orderId: row.orderId, purpose: 'service', status: 'success' })))) {
    return res.status(409).json({ error: approvedMessage });
  }

  const key = String(req.body?.key || '');
  const field = fieldsFor(row.service, findService(row.service)?.kind).find((f) => f.key === key && f.type === 'file');
  if (!field || !keepsFiles(row.group)) return res.status(400).json({ error: 'This form does not keep that file.' });

  const data = Buffer.from(String(req.body?.data || ''), 'base64');
  const type = kinds.find(([, start]) => data.subarray(0, 4).toString('hex').startsWith(start))?.[0];
  if (!type) return res.status(400).json({ error: 'Only PDF, JPG and PNG files are allowed.' });
  if (data.length > maxFileBytes) return res.status(400).json({ error: 'Each file must be 2 MB or smaller.' });

  const name = String(req.body?.name || key).replace(/[^\w. -]/g, '_').slice(-100);
  await Attachment.findOneAndUpdate({ request: row._id, key }, { name, type, data }, { upsert: true });
  // A changed document has to be checked again.
  if (!account.admin) await ServiceRequest.updateOne({ _id: row._id, status: { $ne: 'rejected' } }, { status: 'pending' });
  return res.status(201).json({ ok: true });
}
