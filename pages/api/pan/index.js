import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import PanApplication from '../../../models/PanApplication';
import '../../../models/User';
import { notify, notifyUser } from '../../../lib/notify';
import { cleanValues } from '../../../lib/requestValues';
import { panCharge } from '../../../lib/charges';
import { newOrderId, newPayment } from '../../../lib/payments';
import { paymentFields, paymentsFor } from '../../../lib/servicePayments';
import { madeByMe } from '../../../lib/owner';

// The status page shows only these; the list shows every detail.
const FIELDS = '_id orderId mode type amount status createdAt';

export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) {
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).end();
  }
  const account = await requireAccount(req, res);
  if (!account) return;
  await connectDB();
  const own = account.admin ? {} : { user: account.id };

  // The form shows the charge before it is sent.
  if (req.method === 'GET' && req.query.charge) return res.status(200).json({ charge: await panCharge() });

  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-store');
    const { orderId } = req.query;
    if (orderId === undefined) {
      const rows = await PanApplication.find(own).populate('user', 'uid').sort({ createdAt: -1 }).limit(200).lean();
      const payments = await paymentsFor(rows.map((r) => r.orderId));
      return res.status(200).json(rows.map(({ user, ...row }) => ({
        ...row,
        mine: madeByMe(account, { user }),
        userId: user?.uid || 'ADMIN',
        locked: row.status === 'success' || payments.get(row.orderId)?.status === 'success',
        ...paymentFields(payments.get(row.orderId))
      })));
    }
    const row = await PanApplication.findOne({ ...own, orderId: String(orderId) }).select(FIELDS).lean();
    if (!row) return res.status(404).json({ error: 'No application found with that Order ID.' });
    return res.status(200).json(row);
  }

  const { values, error } = cleanValues('PAN application', 'assist', req.body);
  if (error) return res.status(400).json({ error });

  // The charge comes from Website Setting > Services Price Setup, never from the browser.
  const amount = await panCharge();
  const orderId = newOrderId();
  await PanApplication.create({ ...values, orderId, amount, user: account.id });
  // Paid by QR, not from the wallet. The application reaches the admin straight away.
  const payment = await newPayment({ user: account.id, orderId, purpose: 'service', amount });
  await notify(`PAN application saved (${values.type}). Order ID ${orderId}.`);
  if (!account.admin) await notifyUser(account.id, `Your PAN application ${orderId} was saved.`);
  return res.status(201).json({ orderId, amount, ...payment });
}
