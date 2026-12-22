import { connectDB } from '../../../lib/mongodb';
import { maxFileBytes } from '../../../lib/attachments';
import { notify, notifyUser } from '../../../lib/notify';
import Recharge from '../../../models/Recharge';

export const config = { api: { bodyParser: { sizeLimit: '3mb' } } };

// The first bytes decide the type, not the file name.
const kinds = [['image/png', '89504e47'], ['image/jpeg', 'ffd8ff']];

// Saves the UTR number and screenshot. No login: a new user is not active yet, so the payment key is the proof.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end();
  }
  const order = String(req.body?.order || '');
  const key = String(req.body?.key || '');
  const utr = String(req.body?.utr || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{12,22}$/.test(utr)) return res.status(400).json({ error: 'Enter the UTR number from your payment app (12 to 22 letters or digits).' });

  const data = Buffer.from(String(req.body?.screenshot || ''), 'base64');
  const mime = kinds.find(([, start]) => data.subarray(0, 4).toString('hex').startsWith(start))?.[0];
  if (!mime) return res.status(400).json({ error: 'Upload the payment screenshot as a JPG or PNG image.' });
  if (data.length > maxFileBytes) return res.status(400).json({ error: 'The screenshot must be 2 MB or smaller.' });

  await connectDB();
  const row = key && (await Recharge.findOne({ orderId: order, proofKey: key }, 'status amount purpose user'));
  if (!row) return res.status(404).json({ error: 'This payment was not found. Please start again.' });
  if (row.status === 'success') return res.status(409).json({ error: 'This payment is already approved.' });
  // One bank transfer can pay for one order only.
  if (await Recharge.exists({ utr, _id: { $ne: row._id }, status: { $ne: 'rejected' } })) {
    return res.status(409).json({ error: 'This UTR number has already been used.' });
  }

  await Recharge.updateOne({ _id: row._id }, { utr, screenshot: { mime, data }, paidAt: new Date(), status: 'pending' });
  await notify(`${row.purpose === 'registration' ? 'New registration: payment' : 'Payment'} of ₹${row.amount} to verify. Order ID ${order}, UTR ${utr}.`);
  await notifyUser(row.user, `Your payment of ₹${row.amount} (UTR ${utr}) was received. It will be checked soon.`);
  return res.status(201).json({ ok: true });
}
