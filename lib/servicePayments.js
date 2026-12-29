import Recharge from '../models/Recharge';

// The second payment (location verification) sits beside the first, under its own Order ID.
export const locationOrder = (orderId) => `${orderId}L`;
const purposes = ['service', 'location'];

// The QR payment of each request or application, found by its Order ID.
export async function paymentsFor(orderIds) {
  const all = orderIds.flatMap((id) => [id, locationOrder(id)]);
  const rows = await Recharge.find({ purpose: { $in: purposes }, orderId: { $in: all } }, 'orderId amount status').lean();
  return new Map(rows.map((r) => [r.orderId, r]));
}

// UTR number and screenshot upload have been removed.
export function paymentFields() {
  return {};
}

export const isPaymentApproved = (orderId) => Recharge.exists({ orderId: { $in: [orderId, locationOrder(orderId)] }, purpose: { $in: purposes }, status: 'success' });

// Removed with its entry, unless the payer has already confirmed payment.
export const dropUnsentPayment = (orderId) => Recharge.deleteMany({ orderId: { $in: [orderId, locationOrder(orderId)] }, purpose: { $in: purposes }, status: 'pending', paidAt: null });
