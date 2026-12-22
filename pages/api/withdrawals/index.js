import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import User from '../../../models/User';
import WithdrawalRequest from '../../../models/WithdrawalRequest';
import { notify, notifyUser } from '../../../lib/notify';
import { minWithdrawal } from '../../../lib/withdrawalFields';

export default async function handler(req, res) {
  const account = await requireAccount(req, res);
  if (!account) return;
  await connectDB();

  if (req.method === 'GET') {
    const rows = await WithdrawalRequest.find(account.admin ? {} : { user: account.id }).populate('user', 'uid fullName phone email walletBalance').sort({ createdAt: -1 }).lean();
    // mine: made by whoever is looking, so they may edit or delete it.
    return res.status(200).json(rows.map((r) => ({ ...r, mine: Boolean(r.byAdmin) === Boolean(account.admin) })));
  }

  if (req.method === 'POST') {
    const { amount, method, upiOrAccountDetails } = req.body;
    // A user can only ask for their own wallet.
    const uid = account.admin ? String(req.body.uid || '') : account.uid;
    const amt = Number(amount);
    const details = String(upiOrAccountDetails || '').trim();
    if (!uid || !amt || amt <= 0 || !method || !details) return res.status(400).json({ error: 'Enter a valid User ID, amount, method and UPI ID or bank details.' });
    if (!account.admin && amt < minWithdrawal) return res.status(400).json({ error: `The minimum withdrawal amount is ₹${minWithdrawal}.` });

    const user = await User.findOne({ uid });
    if (!user) return res.status(404).json({ error: `No user found with ID ${uid}.` });

    if (amt > user.walletBalance) return res.status(400).json({ error: `The wallet balance is only ₹${user.walletBalance}.` });

    const row = await WithdrawalRequest.create({
      user: user._id, amount: amt, method, byAdmin: Boolean(account.admin),
      upiOrAccountDetails: details
    });
    const populated = await row.populate('user', 'uid fullName phone email walletBalance');
    await notify(`Withdrawal request of ₹${amt} from ${uid}.`);
    await notifyUser(user._id, `Your withdrawal request of ₹${amt} was submitted.`);
    return res.status(201).json(populated);
  }

  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).end();
}
