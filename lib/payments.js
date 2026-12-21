import crypto from 'crypto';
import Recharge from '../models/Recharge';

export const newOrderId = () => `${Date.now()}${Math.floor(10 + Math.random() * 90)}`;

// The key lets only the person who started this payment send its UTR number and screenshot.
export const newProofKey = () => crypto.randomBytes(16).toString('hex');

export async function newPayment({ user, purpose, amount, orderId = newOrderId() }) {
  const key = newProofKey();
  await Recharge.create({ user, purpose, amount, orderId, proofKey: key });
  return { order: orderId, key };
}
