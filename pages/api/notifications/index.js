import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import Notification from '../../../models/Notification';

export default async function handler(req, res) {
  const account = await requireAccount(req, res);
  if (!account) return;
  // The stored notifications are about every customer, so only the admin reads them.
  if (req.method === 'GET' && !account.admin) return res.status(200).json([]);
  await connectDB();
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end();
  }

  const rows = await Notification.find().sort({ createdAt: -1 }).limit(30).lean();
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json(rows);
}
