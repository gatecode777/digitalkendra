import { isValidObjectId } from 'mongoose';
import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import { notify } from '../../../lib/notify';
import { findService, requestStatuses } from '../../../lib/requestServices';
import { cleanValues } from '../../../lib/requestValues';
import Attachment from '../../../models/Attachment';
import ServiceRequest from '../../../models/ServiceRequest';

// The admin changes the status or deletes. A user edits or deletes their own request.
// Deleting a request also deletes its files.
export default async function handler(req, res) {
  if (!['PATCH', 'DELETE'].includes(req.method)) {
    res.setHeader('Allow', ['PATCH', 'DELETE']);
    return res.status(405).end();
  }
  const account = await requireAccount(req, res);
  if (!account) return;
  if (!isValidObjectId(req.query.id)) return res.status(400).json({ error: 'Invalid request.' });
  await connectDB();
  const missing = () => res.status(404).json({ error: 'Request not found.' });

  if (account.admin && req.method === 'DELETE') {
    const row = await ServiceRequest.findByIdAndDelete(req.query.id).lean();
    if (!row) return missing();
    await Attachment.deleteMany({ request: row._id });
    await notify(`${row.service} request ${row.orderId} deleted.`);
    return res.status(200).json({ ok: true });
  }

  if (account.admin) {
    const status = String(req.body?.status || '');
    if (req.method !== 'PATCH' || !requestStatuses.includes(status)) return res.status(400).json({ error: 'Invalid change.' });
    const row = await ServiceRequest.findByIdAndUpdate(req.query.id, { status }, { new: true }).lean();
    if (!row) return missing();
    await notify(`${row.service} request ${row.orderId} marked ${status}.`);
    return res.status(200).json(row);
  }

  const own = { _id: req.query.id, user: account.id };
  const row = await ServiceRequest.findOne(own).lean();
  if (!row) return missing();

  if (req.method === 'DELETE') {
    await ServiceRequest.deleteOne(own);
    await Attachment.deleteMany({ request: row._id });
    await notify(`${account.uid} deleted the ${row.service} request ${row.orderId}.`);
    return res.status(200).json({ ok: true });
  }

  const { values, error } = cleanValues(row.service, findService(row.service)?.kind, req.body?.values);
  if (error) return res.status(400).json({ error });
  // Changed details have to be checked again, so it goes back to pending.
  const updated = await ServiceRequest.findOneAndUpdate(own, { values, status: 'pending' }, { new: true }).lean();
  await notify(`${account.uid} edited the ${row.service} request ${row.orderId}.`);
  return res.status(200).json(updated);
}
