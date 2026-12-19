import User from '../models/User';
import WalletTransaction from '../models/WalletTransaction';

// Adds money to a wallet and writes the matching history row. Returns null if there is no such user.
export async function creditWallet(filter, amount, note) {
  const user = await User.findOneAndUpdate(filter, { $inc: { walletBalance: amount } }, { new: true }).select('-passwordHash').lean();
  if (!user) return null;
  const txn = await WalletTransaction.create({
    user: user._id, type: 'credit', amount, oldBalance: user.walletBalance - amount, newBalance: user.walletBalance, note
  });
  return { user, txn };
}
