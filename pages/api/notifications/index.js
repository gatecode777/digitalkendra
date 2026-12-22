import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import Notification from '../../../models/Notification';

export default async function handler(req, res) {
  const account = await requireAccount(req, res);
  if (!account) return;
  // The admin reads what is about every customer; a customer reads only their own.
  if (!account.admin && !account.id) return res.status(200).json([]);
  const mine = account.admin ? { user: null } : { user: account.id };
  await connectDB();

  if (req.method === 'GET') {
    const rows = await Notification.find(mine).sort({ createdAt: -1 }).limit(50).lean();
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(rows);
  }

  // Mark one notification, or all of them, as read.
  if (req.method === 'PATCH') {
    const one = req.body?.id ? { _id: String(req.body.id) } : {};
    if (!req.body?.id && !req.body?.all) return res.status(400).json({ error: 'Nothing to mark.' });
    await Notification.updateMany({ ...mine, ...one }, { read: true });
    return res.status(200).json({ ok: true });
  }

  res.setHeader('Allow', ['GET', 'PATCH']);
  return res.status(405).end();
}
