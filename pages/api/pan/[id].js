import { isValidObjectId } from 'mongoose';
import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import { notify, notifyUser } from '../../../lib/notify';
import { cleanValues } from '../../../lib/requestValues';
import { fieldsFor } from '../../../lib/requestFields';
import { approvedMessage, madeByMe } from '../../../lib/owner';
import { dropUnsentPayment, isPaymentApproved } from '../../../lib/servicePayments';
import { statusLabel, statusMoves } from '../../../lib/requestStatus';
import PanApplication from '../../../models/PanApplication';

// The admin changes the status. Whoever made the application reads, edits or deletes it.
export default async function handler(req, res) {
  if (!['GET', 'PATCH', 'DELETE'].includes(req.method)) {
    res.setHeader('Allow', ['GET', 'PATCH', 'DELETE']);
    return res.status(405).end();
  }
  const account = await requireAccount(req, res);
  if (!account) return;
  if (!isValidObjectId(req.query.id)) return res.status(403).json({ error: 'You cannot change this application.' });
  await connectDB();

  const row = await PanApplication.findOne({ _id: req.query.id, ...(account.admin ? {} : { user: account.id }) }).lean();
  if (!row) return res.status(404).json({ error: 'Application not found.' });
  if (account.admin && req.method === 'PATCH' && req.body?.status !== undefined) {
    const status = String(req.body.status);
    if (!statusMoves[row.status].includes(status)) return res.status(400).json({ error: 'Invalid change.' });
    const moved = await PanApplication.updateOne({ _id: row._id, status: row.status }, { status });
    if (!moved.matchedCount) return res.status(409).json({ error: 'This application was already changed.' });
    await notify(`PAN application ${row.orderId} marked ${statusLabel[status]}.`);
    await notifyUser(row.user, `Your PAN application ${row.orderId} is now ${statusLabel[status]}.`);
    return res.status(200).json({ ok: true });
  }

  if (!madeByMe(account, row)) return res.status(403).json({ error: 'Only the person who made this application can change it.' });
  if (row.status === 'success' || (await isPaymentApproved(row.orderId))) return res.status(409).json({ error: approvedMessage });
  const own = { _id: row._id };

  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(row);
  }

  if (req.method === 'DELETE') {
    const gone = await PanApplication.findOneAndDelete({ ...own, status: { $ne: 'success' } }).lean();
    if (!gone) return res.status(409).json({ error: approvedMessage });
    await dropUnsentPayment(row.orderId);
    await notify(`${account.uid} deleted PAN application ${row.orderId}.`);
    return res.status(200).json({ ok: true });
  }

  const { values, error } = cleanValues('PAN application', 'assist', req.body);
  if (error) return res.status(400).json({ error });
  // A detail that was cleared must be emptied, not left as it was.
  const all = Object.fromEntries(fieldsFor('PAN application').map((field) => [field.key, values[field.key] || '']));
  const done = await PanApplication.updateOne(
    { ...own, status: { $ne: 'success' } },
    { ...all, ...(account.admin ? {} : { status: 'pending' }) }
  );
  if (!done.matchedCount) return res.status(409).json({ error: approvedMessage });
  await notify(`${account.uid} edited PAN application ${row.orderId}.`);
  return res.status(200).json({ ok: true });
}
