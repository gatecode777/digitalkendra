import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import User from '../../../models/User';
import Recharge from '../../../models/Recharge';
import { isEmail, isMobile } from '../../../lib/validation';
import { hashPassword } from '../../../lib/hash';
import { identityProblem } from '../../../lib/identity';
import { notify } from '../../../lib/notify';

function genUid() {
  return 'UID' + String(Math.floor(10000 + Math.random() * 90000));
}

export default async function handler(req, res) {
  if (!(await requireAccount(req, res, { admin: true }))) return;
  await connectDB();

  if (req.method === 'GET') {
    const users = await User.find().select('-passwordHash').sort({ createdAt: -1 }).lean();
    // Each self-registered user's payment status.
    const payments = await Recharge.find({ purpose: 'registration', user: { $in: users.map((u) => u._id) } }, 'user amount status paidAt').lean();
    const list = users.map((u) => {
      const p = payments.find((row) => String(row.user) === String(u._id));
      return p ? { ...u, payment: { id: p._id, amount: p.amount, status: p.status, paidAt: p.paidAt || null } } : u;
    });
    return res.status(200).json(list);
  }

  if (req.method === 'POST') {
    const { fullName, email, phone, password, walletBalance, role, uid } = req.body;
    if (!fullName || !email || !phone || !password || !role) {
      return res.status(400).json({ error: 'Missing required fields.' });
    }
    if (!isMobile(phone)) return res.status(400).json({ error: 'Mobile number must be 10 digits.' });
    if (!isEmail(email)) return res.status(400).json({ error: 'Enter a valid email with @.' });
    const problem = await identityProblem({ uid, email, phone });
    if (problem) return res.status(409).json({ error: problem });
    try {
      const user = await User.create({
        uid: uid || genUid(),
        fullName,
        email,
        phone,
        passwordHash: hashPassword(password),
        walletBalance: Number(walletBalance) || 0,
        role
      });
      await notify(`New user added: ${user.fullName} (${user.uid}).`);
      const { passwordHash, ...safe } = user.toObject();
      return res.status(201).json(safe);
    } catch (e) {
      if (e.code === 11000) return res.status(409).json({ error: 'A user with that ID, email or phone already exists.' });
      return res.status(500).json({ error: e.message });
    }
  }

  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).end();
}
