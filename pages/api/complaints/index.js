import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import { notify, notifyUser } from '../../../lib/notify';
import Complaint from '../../../models/Complaint';
import '../../../models/User';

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
    const rows = await Complaint.find(account.admin ? {} : { user: account.id })
      .populate('user', 'uid fullName phone')
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();
    return res.status(200).json(rows);
  }

  if (account.admin) return res.status(403).json({ error: 'Complaints are sent from a user account.' });
  const subject = String(req.body?.subject || '').trim().slice(0, 120);
  const message = String(req.body?.message || '').trim().slice(0, 1000);
  if (!subject || !message) return res.status(400).json({ error: 'Enter a subject and your complaint.' });

  await Complaint.create({ user: account.id, subject, message });
  await notify(`New complaint from ${account.name} (${account.uid}): ${subject}`);
  await notifyUser(account.id, `Your complaint "${subject}" was sent.`);
  return res.status(201).json({ ok: true });
}
