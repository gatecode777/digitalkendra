import Recharge from '../models/Recharge';

// The second payment (location verification) sits beside the first, under its own Order ID.
export const locationOrder = (orderId) => `${orderId}L`;
const purposes = ['service', 'location'];

// The QR payment of each request or application, found by its Order ID.
export async function paymentsFor(orderIds) {
  const all = orderIds.flatMap((id) => [id, locationOrder(id)]);
  const rows = await Recharge.find({ purpose: { $in: purposes }, orderId: { $in: all } }, 'orderId amount utr status screenshot.mime').lean();
  return new Map(rows.map((r) => [r.orderId, r]));
}

// What the list shows about the payment: the UTR number and the screenshot.
export function paymentFields(payment) {
  if (!payment) return {};
  return {
    utr: payment.utr,
    screenshot: payment.screenshot?.mime ? `/api/payments/${payment._id}` : undefined
  };
}

export const isPaymentApproved = (orderId) => Recharge.exists({ orderId: { $in: [orderId, locationOrder(orderId)] }, purpose: { $in: purposes }, status: 'success' });

// Removed with its entry, unless the payer has already sent details: those stay in Recharge History.
export const dropUnsentPayment = (orderId) => Recharge.deleteMany({ orderId: { $in: [orderId, locationOrder(orderId)] }, purpose: { $in: purposes }, status: 'pending', utr: null });
