import { requireAccount, endSession } from '../../lib/auth';
import { connectDB } from '../../lib/mongodb';
import { hashPassword, verifyPassword } from '../../lib/hash';
import { notify } from '../../lib/notify';
import User from '../../models/User';

// Users change their own password here. The admin's password lives in .env and in the Edit User page.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const account = await requireAccount(req, res);
  if (!account) return;
  if (account.admin) return res.status(403).json({ error: 'This is only for users.' });

  const current = String(req.body?.current || '');
  const next = String(req.body?.next || '');
  if (next.length < 6) return res.status(400).json({ error: 'The new password needs at least 6 characters.' });
  if (next === current) return res.status(400).json({ error: 'The new password must be different from the current one.' });

  await connectDB();
  const user = await User.findById(account.id);
  if (!verifyPassword(current, user.passwordHash)) return res.status(400).json({ error: 'Your current password is wrong.' });

  user.passwordHash = hashPassword(next);
  await user.save();
  await notify(`User ${user.uid} changed their password.`);
  // Log in again with the new password.
  endSession(res);
  return res.status(200).json({ ok: true });
}
