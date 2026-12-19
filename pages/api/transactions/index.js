import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import WalletTransaction from '../../../models/WalletTransaction';
import '../../../models/User';
import '../../../models/Service';

export default async function handler(req, res) {
  const account = await requireAccount(req, res);
  if (!account) return;
  await connectDB();
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end();
  }

  const txns = await WalletTransaction.find(account.admin ? {} : { user: account.id })
    .populate('user', 'fullName uid phone email')
    .populate('service', 'itemName')
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();

  return res.status(200).json(txns);
}
