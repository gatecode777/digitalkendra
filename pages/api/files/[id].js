import { isValidObjectId } from 'mongoose';
import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import { approvedMessage, madeByMe } from '../../../lib/owner';
import Attachment from '../../../models/Attachment';
import Recharge from '../../../models/Recharge';
import ServiceRequest from '../../../models/ServiceRequest';

// Download or remove one file. Only the admin and the user who made the request can.
export default async function handler(req, res) {
  if (!['GET', 'DELETE'].includes(req.method)) {
    res.setHeader('Allow', ['GET', 'DELETE']);
    return res.status(405).end();
  }
  const account = await requireAccount(req, res);
  if (!account) return;
  const missing = () => res.status(404).json({ error: 'File not found.' });
  if (!isValidObjectId(req.query.id)) return missing();
  await connectDB();

  const file = await Attachment.findById(req.query.id);
  if (!file) return missing();
  if (!account.admin && !(await ServiceRequest.exists({ _id: file.request, user: account.id }))) return missing();

  if (req.method === 'DELETE') {
    const made = await ServiceRequest.findById(file.request, 'user status orderId').lean();
    if (made && !account.admin && (made.status === 'success' || (await Recharge.exists({ orderId: made.orderId, purpose: 'service', status: 'success' })))) {
      return res.status(409).json({ error: approvedMessage });
    }
    if (made && !madeByMe(account, made)) return res.status(403).json({ error: 'Only the person who made this request can delete its files.' });
    await file.deleteOne();
    return res.status(200).json({ ok: true });
  }

  res.setHeader('Content-Type', file.type);
  res.setHeader('Content-Disposition', `attachment; filename="${file.name}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, no-store');
  return res.status(200).send(file.data);
}
