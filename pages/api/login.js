import { connectDB } from '../../lib/mongodb';
import { startSession } from '../../lib/auth';
import { verifyPassword } from '../../lib/hash';
import User from '../../models/User';
import Recharge from '../../models/Recharge';
import { newPayment, newProofKey } from '../../lib/payments';
import { plans } from '../../config/site';
import { clientIp, reserveAttempt, clearAttempts } from '../../lib/loginAttempts';

const planFor = { operator: 'operator', distributor: 'distributor', master_distributor: 'master' };

// A new user who is not activated yet. Without a payment on record, send them back to the QR screen.
async function waiting(res, user) {
  const plan = planFor[user.role] || 'operator';
  const row = await Recharge.findOne({ user: user._id, purpose: 'registration' }, 'orderId status paidAt proofKey');
  if (row?.paidAt && row.status !== 'rejected') {
    return res.status(403).json({ error: 'Your payment is being checked. You can log in after the admin activates your account.' });
  }
  let payment;
  if (row) {
    payment = { order: row.orderId, key: row.proofKey || newProofKey() };
    if (!row.proofKey) await Recharge.updateOne({ _id: row._id }, { proofKey: payment.key });
  } else {
    payment = await newPayment({ user: user._id, purpose: 'registration', amount: plans.find((p) => p.id === plan).price });
  }
  return res.status(403).json({ error: 'Complete your payment to activate the account.', pay: { ...payment, plan } });
}

// The main admin's login lives in .env. Everyone else is in the user list.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const username = String(req.body?.username || '').trim();
  const password = String(req.body?.password || '');
  const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;

  await connectDB();
  // Email, phone or User ID, ignoring letter case.
  const matches = await User.find({ $or: [{ email: username }, { phone: username }, { uid: username }] })
    .collation({ locale: 'en', strength: 2 })
    .lean();
  const isAdminName = Boolean(ADMIN_USERNAME) && username === ADMIN_USERNAME;

  // Attempts are counted per account found, not per spelling typed: the database treats some spellings as the same.
  const accounts = [...(isAdminName ? ['admin'] : []), ...matches.map((u) => String(u._id))];
  if (!accounts.length) accounts.push(`name:${username.normalize('NFKC').toLowerCase()}`);
  const ip = clientIp(req);
  const lockedMinutes = await reserveAttempt(accounts, ip);
  if (lockedMinutes) return res.status(429).json({ error: `Too many failed attempts. Try again in ${lockedMinutes} minute(s).` });

  if (isAdminName && ADMIN_PASSWORD && password === ADMIN_PASSWORD) {
    await clearAttempts(['admin'], ip);
    startSession(res, 'env-admin');
    return res.status(200).json({ ok: true });
  }

  const user = matches.find((u) => verifyPassword(password, u.passwordHash));
  if (!user) return res.status(401).json({ error: 'Invalid email, phone or password.' });
  await clearAttempts([String(user._id)], ip);
  if (user.status === 'pending') return waiting(res, user);
  if (user.status !== 'active') return res.status(403).json({ error: 'Your account is blocked. Please contact the admin.' });

  startSession(res, String(user._id), user.passwordHash, user.role === 'admin');
  return res.status(200).json({ ok: true });
}
