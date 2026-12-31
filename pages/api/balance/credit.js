import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import { creditWallet } from '../../../lib/credit';
import { notify, notifyUser } from '../../../lib/notify';

export default async function handler(req, res) {
  if (!(await requireAccount(req, res, { admin: true }))) return;
  await connectDB();
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end();
  }

  const { uid, amount } = req.body;
  const cleanUid = String(uid || '').trim();
  const amt = Number(amount);
  if (!cleanUid || !amt || amt <= 0) return res.status(400).json({ error: 'Enter a valid User ID and amount.' });

  const safeUid = cleanUid.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const credited = await creditWallet({ uid: { $regex: `^${safeUid}$`, $options: 'i' } }, amt, 'Wallet Top-up');
  if (!credited) return res.status(404).json({ error: `No user found with ID ${cleanUid}.` });
  const { user, txn } = credited;
  const newBalance = user.walletBalance;

  await notify(`₹${amt} added to ${user.uid}'s wallet. New balance: ₹${newBalance}.`);
  await notifyUser(user._id, `₹${amt} was added to your wallet. New balance: ₹${newBalance}.`);
  return res.status(201).json({ user, txn });
}
