import { chargeFor } from '../../../lib/charges';
import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import { notify } from '../../../lib/notify';
import { findService } from '../../../lib/requestServices';
import { cleanValues } from '../../../lib/requestValues';
import Recharge from '../../../models/Recharge';
import Attachment from '../../../models/Attachment';
import ServiceRequest from '../../../models/ServiceRequest';

export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) {
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).end();
  }
  const account = await requireAccount(req, res);
  if (!account) return;
  await connectDB();

  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-store');
    // A user only ever sees the requests they added.
    const filter = account.admin ? {} : { user: account.id };
    for (const key of ['service', 'group', 'status']) {
      if (req.query[key]) filter[key] = String(req.query[key]);
    }
    const rows = await ServiceRequest.find(filter).sort({ createdAt: -1 }).limit(200).lean();
    // File names only. The contents are fetched one at a time from /api/files.
    const files = await Attachment.find({ request: { $in: rows.map((r) => r._id) } }, 'request key name').lean();
    return res.status(200).json(rows.map((r) => ({ ...r, files: files.filter((f) => String(f.request) === String(r._id)) })));
  }

  const service = String(req.body?.service || '');
  const info = findService(service);
  if (!info) return res.status(400).json({ error: 'This service does not exist.' });

  const { values, error } = cleanValues(service, info.kind, req.body?.values);
  if (error) return res.status(400).json({ error });

  const orderId = `${Date.now()}${Math.floor(10 + Math.random() * 90)}`;
  const price = info.pay ? Number(values.amount) : await chargeFor(service);
  const row = await ServiceRequest.create({ orderId, service, group: info.group, values, price, user: account.id, addedBy: account.uid });
  // The payment shows in Recharge History, where the admin confirms it. Same Order ID as the request.
  if (info.pay) await Recharge.create({ user: account.id, orderId, purpose: 'service', amount: price });
  await notify(`${service} request saved. Order ID ${orderId}.`);
  return res.status(201).json({ orderId, id: row._id });
}
