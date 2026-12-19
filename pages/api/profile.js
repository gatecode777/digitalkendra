import { requireAccount } from '../../lib/auth';
import { connectDB } from '../../lib/mongodb';
import User from '../../models/User';

// The signed-in account's own details. The password is never sent.
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end();
  }
  const account = await requireAccount(req, res);
  if (!account) return;
  res.setHeader('Cache-Control', 'no-store');

  // The main admin has no database record: the login is kept in .env.
  if (!account.id) return res.status(200).json({ fullName: account.name, uid: process.env.ADMIN_USERNAME, role: 'admin', status: 'active' });

  await connectDB();
  const user = await User.findById(account.id, 'uid fullName email phone role status walletBalance createdBy createdAt').lean();
  return res.status(200).json(user);
}
