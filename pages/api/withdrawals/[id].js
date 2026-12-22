import { isValidObjectId } from 'mongoose';
import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import WithdrawalRequest from '../../../models/WithdrawalRequest';
import { notify, notifyUser } from '../../../lib/notify';
import { debitWallet } from '../../../lib/credit';
import User from '../../../models/User';
import { minWithdrawal } from '../../../lib/withdrawalFields';

// The admin approves or replies. Whoever made a request edits or deletes it until it is approved.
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

  if (account.admin && req.method === 'PATCH' && req.body?.amount === undefined) {
    const status = String(req.body?.status || '');
    let row;
    if (status) {
      if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ error: 'Invalid change.' });
      // Only a pending request can change, so a wallet can never be debited twice.
      row = await WithdrawalRequest.findOneAndUpdate({ _id: id, status: 'pending' }, { status }, { new: true });
      if (!row) return res.status(409).json({ error: 'This request was already handled.' });
      if (status === 'approved' && !(await debitWallet(row.user, row.amount, 'Withdrawal'))) {
        await WithdrawalRequest.updateOne({ _id: id }, { status: 'pending' });
        return res.status(409).json({ error: 'The wallet balance is less than this amount.' });
      }
    } else {
      row = await WithdrawalRequest.findByIdAndUpdate(id, { adminReply: String(req.body?.adminReply || '') }, { new: true });
      if (!row) return res.status(404).json({ error: 'Request not found.' });
    }
    await row.populate('user', 'uid fullName phone email walletBalance');
    const who = `₹${row.amount} withdrawal of ${row.user?.uid || 'a deleted user'}`;
    if (status) await notify(`The ${who} was marked ${row.status}.`);
    if (status) await notifyUser(row.user?._id, `Your ₹${row.amount} withdrawal request was ${row.status}.`);
    if (req.body.adminReply) await notify(`Reply sent on the ${who}.`);
    if (req.body.adminReply) await notifyUser(row.user?._id, `The admin replied to your ₹${row.amount} withdrawal request.`);
    return res.status(200).json(row);
  }

  // An approved request is a payment record, so it stays as it is.
  const own = account.admin ? { _id: id, byAdmin: true, status: { $ne: 'approved' } } : { _id: id, user: account.id, byAdmin: { $ne: true }, status: { $ne: 'approved' } };
  const actor = account.uid || 'Admin';
  const handled = () => res.status(409).json({ error: 'Only a request that you made, and that is not approved, can be changed.' });

  if (req.method === 'DELETE') {
    const row = await WithdrawalRequest.findOneAndDelete(own).lean();
    if (!row) return handled();
    await notify(`${actor} deleted a ₹${row.amount} withdrawal request.`);
    return res.status(200).json({ ok: true });
  }

  const amount = Number(req.body?.amount);
  const method = String(req.body?.method || '');
  if (!(amount > 0) || !['UPI', 'Bank Transfer'].includes(method)) return res.status(400).json({ error: 'Enter a valid amount and method.' });
  const upiOrAccountDetails = String(req.body?.upiOrAccountDetails || '').trim();
  if (!upiOrAccountDetails) return res.status(400).json({ error: 'Enter the UPI ID or bank details.' });
  if (!account.admin && amount < minWithdrawal) return res.status(400).json({ error: `The minimum withdrawal amount is ₹${minWithdrawal}.` });
  const current = await WithdrawalRequest.findOne(own, 'user').lean();
  if (!current) return handled();
  const owner = await User.findById(current.user, 'walletBalance').lean();
  if (!owner || amount > owner.walletBalance) return res.status(400).json({ error: `The wallet balance is only ₹${owner?.walletBalance || 0}.` });
  const row = await WithdrawalRequest.findOneAndUpdate(own, { amount, method, upiOrAccountDetails, status: 'pending' }).lean();
  if (!row) return handled();
  await notify(`${actor} changed a withdrawal request to ₹${amount}.`);
  return res.status(200).json({ ok: true });
}
