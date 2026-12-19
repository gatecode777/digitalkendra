import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import User from '../../../models/User';
import WithdrawalRequest from '../../../models/WithdrawalRequest';
import { notify } from '../../../lib/notify';

export default async function handler(req, res) {
  const account = await requireAccount(req, res);
  if (!account) return;
  await connectDB();

  if (req.method === 'GET') {
    const rows = await WithdrawalRequest.find(account.admin ? {} : { user: account.id }).populate('user', 'uid fullName').sort({ createdAt: -1 }).lean();
    return res.status(200).json(rows);
  }

  if (req.method === 'POST') {
    const { amount, method, upiOrAccountDetails } = req.body;
    // A user can only ask for their own wallet.
    const uid = account.admin ? String(req.body.uid || '') : account.uid;
    const amt = Number(amount);
    if (!uid || !amt || amt <= 0 || !method) return res.status(400).json({ error: 'Enter a valid User ID, amount and method.' });

    const user = await User.findOne({ uid });
    if (!user) return res.status(404).json({ error: `No user found with ID ${uid}.` });

    const row = await WithdrawalRequest.create({
      user: user._id, amount: amt, method,
      upiOrAccountDetails: upiOrAccountDetails || (method === 'UPI' ? `${uid.toLowerCase()}@upi` : 'Bank account on file')
    });
    const populated = await row.populate('user', 'uid fullName');
    await notify(`Withdrawal request of ₹${amt} from ${uid}.`);
    return res.status(201).json(populated);
  }

  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).end();
}
