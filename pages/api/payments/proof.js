import { connectDB } from '../../../lib/mongodb';
import { notify, notifyUser } from '../../../lib/notify';
import Recharge from '../../../models/Recharge';

// Marks a payment request as submitted without requiring UTR number or screenshot upload.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end();
  }
  const order = String(req.body?.order || '');
  const key = String(req.body?.key || '');

  await connectDB();
  const row = key && (await Recharge.findOne({ orderId: order, proofKey: key }, 'status amount purpose user'));
  if (!row) return res.status(404).json({ error: 'This payment was not found. Please start again.' });
  if (row.status === 'success') return res.status(409).json({ error: 'This payment is already approved.' });

  await Recharge.updateOne({ _id: row._id }, { paidAt: new Date(), status: 'pending' });
  await notify(`${row.purpose === 'registration' ? 'New registration: payment' : 'Payment'} of ₹${row.amount} to verify. Order ID ${order}.`);
  await notifyUser(row.user, `Your payment of ₹${row.amount} (Order ID ${order}) was received. It will be checked soon.`);
  return res.status(201).json({ ok: true });
}
