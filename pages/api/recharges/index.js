import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import { notify } from '../../../lib/notify';
import { activationFee } from '../../../config/site';
import Recharge from '../../../models/Recharge';
import '../../../models/User';

const minimum = { wallet: 600, software: 1, activation: 1 };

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
    const rows = await Recharge.find(account.admin ? {} : { user: account.id })
      .populate('user', 'fullName phone email')
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();
    return res.status(200).json(rows);
  }

  // A recharge starts as pending: nothing is credited until the admin has checked the payment.
  const purpose = String(req.body?.purpose || '');
  if (!Object.hasOwn(minimum, purpose)) return res.status(400).json({ error: 'Unknown payment.' });
  const amount = purpose === 'activation' ? activationFee : Number(req.body?.amount);
  if (!Number.isFinite(amount) || amount < minimum[purpose]) return res.status(400).json({ error: 'Enter a valid amount.' });

  const orderId = `${Date.now()}${Math.floor(10 + Math.random() * 90)}`;
  await Recharge.create({ user: account.id, orderId, purpose, amount });
  await notify(`Recharge of ₹${amount} started by ${account.name}. Order ID ${orderId}.`);
  return res.status(201).json({ orderId });
}
