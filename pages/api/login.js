import { connectDB } from '../../lib/mongodb';
import { startSession } from '../../lib/auth';
import { verifyPassword } from '../../lib/hash';
import User from '../../models/User';

// The main admin's login lives in .env. Everyone else is in the user list.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const username = String(req.body?.username || '').trim();
  const password = String(req.body?.password || '');
  const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;

  if (ADMIN_USERNAME && ADMIN_PASSWORD && username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    startSession(res, 'env-admin');
    return res.status(200).json({ ok: true });
  }

  await connectDB();
  // Email, phone or User ID, ignoring letter case.
  const matches = await User.find({ $or: [{ email: username }, { phone: username }, { uid: username }] })
    .collation({ locale: 'en', strength: 2 })
    .lean();
  const user = matches.find((u) => verifyPassword(password, u.passwordHash));

  if (!user) return res.status(401).json({ error: 'Invalid username or password.' });
  if (user.status !== 'active') return res.status(403).json({ error: 'Your account is inactive. Please contact the admin.' });

  startSession(res, String(user._id), user.passwordHash);
  return res.status(200).json({ ok: true });
}
