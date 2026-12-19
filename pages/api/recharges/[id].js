import { isValidObjectId } from 'mongoose';
import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import { creditWallet } from '../../../lib/credit';
import { notify } from '../../../lib/notify';
import Recharge from '../../../models/Recharge';

export default async function handler(req, res) {
  if (req.method !== 'PATCH') {
    res.setHeader('Allow', ['PATCH']);
    return res.status(405).end();
  }
  if (!(await requireAccount(req, res, { admin: true }))) return;
  const status = String(req.body?.status || '');
  if (!['success', 'rejected'].includes(status) || !isValidObjectId(req.query.id)) return res.status(400).json({ error: 'Invalid change.' });

  await connectDB();
  // Only a pending row can change, so a wallet can never be credited twice.
  const row = await Recharge.findOneAndUpdate({ _id: req.query.id, status: 'pending' }, { status }, { new: true }).lean();
  if (!row) return res.status(409).json({ error: 'This recharge was already handled.' });
  if (status === 'success' && row.purpose === 'wallet' && row.user) await creditWallet({ _id: row.user }, row.amount, 'Wallet Top-up');
  await notify(`Recharge ${row.orderId} marked ${status}.`);
  return res.status(200).json({ ok: true });
}
