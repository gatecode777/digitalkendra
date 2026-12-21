import { isValidObjectId } from 'mongoose';
import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import { notify } from '../../../lib/notify';
import { panModes, panTypes } from '../../../lib/panOptions';
import { approvedMessage, madeByMe } from '../../../lib/owner';
import { creditWallet, debitWallet } from '../../../lib/credit';
import { lowBalance, refund } from '../../../lib/refund';
import { statusLabel, statusMoves } from '../../../lib/requestStatus';
import User from '../../../models/User';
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
    if (status === 'rejected') await refund(PanApplication, row._id, `Refund: PAN application rejected (Order ${row.orderId})`);
    await notify(`PAN application ${row.orderId} marked ${statusLabel[status]}.`);
    return res.status(200).json({ ok: true });
  }

  if (!madeByMe(account, row)) return res.status(403).json({ error: 'Only the person who made this application can change it.' });
  if (!account.admin && row.status === 'success') return res.status(409).json({ error: approvedMessage });
  const own = { _id: row._id };

  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(row);
  }

  if (req.method === 'DELETE') {
    const gone = await PanApplication.findOneAndDelete({ ...own, ...(account.admin ? {} : { status: { $ne: 'success' } }) }).lean();
    if (!gone) return res.status(409).json({ error: approvedMessage });
    if (gone.paid > 0) await creditWallet({ _id: gone.user }, gone.paid, `Refund: PAN application deleted (Order ${row.orderId})`);
    await notify(`${account.uid} deleted PAN application ${row.orderId}.`);
    return res.status(200).json({ ok: true });
  }

  const { mobile, mode, type } = req.body || {};
  if (!/^[6-9]\d{9}$/.test(mobile)) return res.status(400).json({ error: 'Enter a valid 10-digit mobile number.' });
  if (!panModes.includes(mode) || !panTypes.includes(type)) return res.status(400).json({ error: 'Select the PAN mode and type.' });
  // Sending a rejected (refunded) application again takes the money again.
  const again = !account.admin && row.status === 'rejected';
  if (again && !(await debitWallet(account.id, row.amount, `PAN application (Order ${row.orderId})`))) {
    const me = await User.findById(account.id, 'walletBalance').lean();
    return res.status(402).json({ error: lowBalance(row.amount, me.walletBalance), addFund: true });
  }
  const done = await PanApplication.updateOne(
    { ...own, status: again ? 'rejected' : { $ne: account.admin ? '' : 'success' } },
    { mobile, mode, type, ...(account.admin ? {} : { status: 'pending' }), ...(again ? { paid: row.amount } : {}) }
  );
  if (!done.matchedCount) {
    if (again) await creditWallet({ _id: account.id }, row.amount, `Refund: PAN application (Order ${row.orderId})`);
    return res.status(409).json({ error: 'This application has changed. Please refresh and try again.' });
  }
  await notify(`${account.uid} edited PAN application ${row.orderId}.`);
  return res.status(200).json({ ok: true });
}
