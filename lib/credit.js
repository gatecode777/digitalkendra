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

// Takes money out of a wallet and writes the history row. Returns null if the balance is too small.
export async function debitWallet(userId, amount, note) {
  const user = await User.findOneAndUpdate({ _id: userId, walletBalance: { $gte: amount } }, { $inc: { walletBalance: -amount } }, { new: true }).select('-passwordHash').lean();
  if (!user) return null;
  await WalletTransaction.create({
    user: user._id, type: 'debit', amount, oldBalance: user.walletBalance + amount, newBalance: user.walletBalance, note
  });
  return user;
}
