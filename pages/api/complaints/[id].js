import { isValidObjectId } from 'mongoose';
import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import { notify } from '../../../lib/notify';
import Complaint from '../../../models/Complaint';

// The admin marks a complaint resolved. A user edits or deletes their own.
export default async function handler(req, res) {
  if (!['PATCH', 'DELETE'].includes(req.method)) {
    res.setHeader('Allow', ['PATCH', 'DELETE']);
    return res.status(405).end();
  }
  const account = await requireAccount(req, res);
  if (!account) return;
  if (!isValidObjectId(req.query.id)) return res.status(400).json({ error: 'Invalid complaint.' });
  await connectDB();
  const missing = () => res.status(404).json({ error: 'Complaint not found.' });

  if (account.admin) {
    if (req.method !== 'PATCH') return res.status(400).json({ error: 'Invalid change.' });
    const row = await Complaint.findByIdAndUpdate(req.query.id, { status: 'resolved' }).lean();
    return row ? res.status(200).json({ ok: true }) : missing();
  }

  // A resolved complaint stays as it is.
  const own = { _id: req.query.id, user: account.id, status: { $ne: 'resolved' } };
  if (req.method === 'DELETE') {
    const row = await Complaint.findOneAndDelete(own).lean();
    if (!row) return missing();
    await notify(`${account.uid} deleted the complaint: ${row.subject}`);
    return res.status(200).json({ ok: true });
  }

  const subject = String(req.body?.subject || '').trim().slice(0, 120);
  const message = String(req.body?.message || '').trim().slice(0, 1000);
  if (!subject || !message) return res.status(400).json({ error: 'Enter a subject and your complaint.' });
  const row = await Complaint.findOneAndUpdate(own, { subject, message, status: 'open' }).lean();
  if (!row) return missing();
  await notify(`${account.uid} edited the complaint: ${subject}`);
  return res.status(200).json({ ok: true });
}
