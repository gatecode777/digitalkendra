import { isValidObjectId } from 'mongoose';
import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import { creditWallet } from '../../../lib/credit';
import { notify, notifyUser } from '../../../lib/notify';
import { madeByMe } from '../../../lib/owner';
import Recharge from '../../../models/Recharge';
import User from '../../../models/User';

export default async function handler(req, res) {
  if (!['PATCH', 'DELETE'].includes(req.method)) {
    res.setHeader('Allow', ['PATCH', 'DELETE']);
    return res.status(405).end();
  }
  const account = await requireAccount(req, res);
  if (!account) return;
  if (!isValidObjectId(req.query.id)) return res.status(400).json({ error: 'Invalid change.' });
  if (req.method === 'DELETE' || req.body?.status === undefined) return change(req, res, account);

  if (!account.admin) return res.status(403).json({ error: 'Only the admin can approve or reject.' });
  const status = String(req.body.status);
  if (!['success', 'rejected'].includes(status)) return res.status(400).json({ error: 'Invalid change.' });

  await connectDB();
  // Only a pending row can change, so a wallet can never be credited twice.
  const row = await Recharge.findOneAndUpdate({ _id: req.query.id, status: 'pending' }, { status }, { new: true }).lean();
  if (!row) return res.status(409).json({ error: 'This recharge was already handled.' });
  if (status === 'success' && row.purpose === 'wallet' && row.user) await creditWallet({ _id: row.user }, row.amount, 'Wallet Top-up');
  // Approving a registration payment also activates the account. A blocked user stays blocked.
  if (status === 'success' && row.purpose === 'registration' && row.user) await User.updateOne({ _id: row.user, status: 'pending' }, { status: 'active' });
  await notify(`Recharge ${row.orderId} marked ${status}.`);
  await notifyUser(row.user, `Your payment ${row.orderId} of ₹${row.amount} is now ${status}.`);
  return res.status(200).json({ ok: true });
}

const minimum = { wallet: 600, software: 1 };

// Edit or delete by whoever made the request. An approved one is a payment record and stays.
async function change(req, res, account) {
  await connectDB();
  const row = await Recharge.findById(req.query.id, 'user purpose status utr orderId amount').lean();
  if (!row || !Object.hasOwn(minimum, row.purpose)) return res.status(404).json({ error: 'Request not found.' });
  if (!madeByMe(account, row) || (!account.admin && String(row.user) !== String(account.id))) {
    return res.status(403).json({ error: 'Only the person who made this request can change it.' });
  }
  // The status is checked again in the same step as the change, in case the admin has just approved it.
  const open = { _id: row._id, status: { $ne: 'success' } };
  const handled = () => res.status(409).json({ error: 'An approved request cannot be changed.' });

  if (req.method === 'DELETE') {
    if (!(await Recharge.findOneAndDelete(open, { projection: { _id: 1 } }))) return handled();
    await notify(`Request ${row.orderId} of ₹${row.amount} deleted.`);
    return res.status(200).json({ ok: true });
  }

  const amount = Number(req.body?.amount);
  if (!Number.isFinite(amount) || amount < minimum[row.purpose]) return res.status(400).json({ error: `Enter ₹${minimum[row.purpose]} or more.` });
  const changes = { amount };
  if (row.utr) {
    const utr = String(req.body?.utr || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{12,22}$/.test(utr)) return res.status(400).json({ error: 'The UTR number has 12 to 22 letters or digits.' });
    if (await Recharge.exists({ utr, _id: { $ne: row._id }, status: { $ne: 'rejected' } })) return res.status(409).json({ error: 'This UTR number has already been used.' });
    // Changed details have to be checked again.
    Object.assign(changes, { utr, status: 'pending' });
  }
  const done = await Recharge.updateOne(open, changes);
  if (!done.matchedCount) return handled();
  if (row.utr) await notify(`Request ${row.orderId} edited: ₹${amount}, UTR ${changes.utr}.`);
  return res.status(200).json({ ok: true });
}
