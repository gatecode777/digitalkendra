import { isValidObjectId } from 'mongoose';
import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import WithdrawalRequest from '../../../models/WithdrawalRequest';
import { notify } from '../../../lib/notify';

// The admin approves or replies. A user edits or deletes their own request while it is pending.
export default async function handler(req, res) {
  if (!['PATCH', 'DELETE'].includes(req.method)) {
    res.setHeader('Allow', ['PATCH', 'DELETE']);
    return res.status(405).end();
  }
  const account = await requireAccount(req, res);
  if (!account) return;
  const { id } = req.query;
  if (!isValidObjectId(id)) return res.status(400).json({ error: 'Invalid request.' });
  await connectDB();

  if (account.admin) {
    if (req.method !== 'PATCH') return res.status(400).json({ error: 'Invalid change.' });
    const row = await WithdrawalRequest.findByIdAndUpdate(id, req.body, { new: true }).populate('user', 'uid fullName');
    if (!row) return res.status(404).json({ error: 'Request not found.' });
    const who = `₹${row.amount} withdrawal of ${row.user?.uid || 'a deleted user'}`;
    if (req.body.status) await notify(`The ${who} was marked ${row.status}.`);
    if (req.body.adminReply) await notify(`Reply sent on the ${who}.`);
    return res.status(200).json(row);
  }

  // An approved or rejected request is a payment record, so it stays as it is.
  const own = { _id: id, user: account.id, status: 'pending' };
  const handled = () => res.status(409).json({ error: 'Only a pending request of yours can be changed.' });

  if (req.method === 'DELETE') {
    const row = await WithdrawalRequest.findOneAndDelete(own).lean();
    if (!row) return handled();
    await notify(`${account.uid} deleted a ₹${row.amount} withdrawal request.`);
    return res.status(200).json({ ok: true });
  }

  const amount = Number(req.body?.amount);
  const method = String(req.body?.method || '');
  if (!(amount > 0) || !['UPI', 'Bank Transfer'].includes(method)) return res.status(400).json({ error: 'Enter a valid amount and method.' });
  const upiOrAccountDetails = method === 'UPI' ? `${account.uid.toLowerCase()}@upi` : 'Bank account on file';
  const row = await WithdrawalRequest.findOneAndUpdate(own, { amount, method, upiOrAccountDetails }).lean();
  if (!row) return handled();
  await notify(`${account.uid} changed a withdrawal request to ₹${amount}.`);
  return res.status(200).json({ ok: true });
}
