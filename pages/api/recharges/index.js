import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import { activationFee } from '../../../config/site';
import { newPayment } from '../../../lib/payments';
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
    // The admin sees a user's payment only once its UTR number and screenshot have been sent.
    const rows = await Recharge.find(account.admin ? { $or: [{ utr: { $ne: null } }, { user: null }] } : { user: account.id })
      .select('-screenshot.data')
      .populate('user', 'uid fullName phone email')
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();
    // A user who has not sent them yet (or was rejected) gets what is needed to open the QR screen again.
    return res.status(200).json(rows.map(({ proofKey, ...row }) => (
      !account.admin && proofKey && (!row.utr || row.status === 'rejected') && row.status !== 'success' ? { ...row, pay: { order: row.orderId, key: proofKey } } : row
    )));
  }

  // A recharge starts as pending: nothing is credited until the admin has checked the payment.
  const purpose = String(req.body?.purpose || '');
  if (!Object.hasOwn(minimum, purpose)) return res.status(400).json({ error: 'Unknown payment.' });
  const amount = purpose === 'activation' ? activationFee : Number(req.body?.amount);
  if (!Number.isFinite(amount) || amount < minimum[purpose]) return res.status(400).json({ error: 'Enter a valid amount.' });

  const { order: orderId, key } = await newPayment({ user: account.id, purpose, amount });
  return res.status(201).json({ orderId, order: orderId, key });
}
