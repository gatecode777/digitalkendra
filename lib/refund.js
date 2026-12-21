import { creditWallet } from './credit';

export const lowBalance = (price, balance) => `Your wallet balance is ₹${balance}, and this needs ₹${price}. Please add fund first.`;

// Gives back what was taken for a request. Safe to call twice: the amount is cleared in the same step.
export async function refund(Model, id, note) {
  const row = await Model.findOneAndUpdate({ _id: id, paid: { $gt: 0 } }, { paid: 0 }).lean();
  if (row) await creditWallet({ _id: row.user }, row.paid, note);
}
