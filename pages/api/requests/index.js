import { chargeFor } from '../../../lib/charges';
import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import { notify, notifyUser } from '../../../lib/notify';
import { findService } from '../../../lib/requestServices';
import { cleanValues } from '../../../lib/requestValues';
import { newOrderId, newPayment } from '../../../lib/payments';
import { madeByMe } from '../../../lib/owner';
import { locationOrder, paymentFields, paymentsFor } from '../../../lib/servicePayments';
import Attachment from '../../../models/Attachment';
import ServiceRequest from '../../../models/ServiceRequest';

export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) {
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).end();
  }
  const account = await requireAccount(req, res);
  if (!account) return;
  await connectDB();

  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-store');
    // A user only ever sees the requests they added.
    const filter = account.admin ? {} : { user: account.id };
    for (const key of ['service', 'group', 'status']) {
      if (req.query[key]) filter[key] = String(req.query[key]);
    }
    const rows = await ServiceRequest.find(filter).sort({ createdAt: -1 }).limit(200).lean();
    const payments = await paymentsFor(rows.map((r) => r.orderId));
    // File names only. The contents are fetched one at a time from /api/files.
    const files = await Attachment.find({ request: { $in: rows.map((r) => r._id) } }, 'request key name').lean();
    const approved = (r) => [r.orderId, locationOrder(r.orderId)].some((id) => payments.get(id)?.status === 'success');
    return res.status(200).json(rows.map((r) => ({
      ...r,
      mine: madeByMe(account, r),
      locked: r.status === 'success' || approved(r),
      location: findService(r.service)?.locationFee
        ? { fee: payments.get(locationOrder(r.orderId))?.amount, ...paymentFields(payments.get(locationOrder(r.orderId))) }
        : undefined,
      ...paymentFields(payments.get(r.orderId)),
      files: files.filter((f) => String(f.request) === String(r._id))
    })));
  }

  const service = String(req.body?.service || '');
  const info = findService(service);
  if (!info) return res.status(400).json({ error: 'This service does not exist.' });

  const { values, error } = cleanValues(service, info.kind, req.body?.values);
  if (error) return res.status(400).json({ error });

  const orderId = newOrderId();
  // A device or driver costs its price for each one ordered.
  const price = info.pay ? Number(values.amount) : (await chargeFor(service)) * (info.kind === 'device' || info.fixed ? Number(values.quantity) || 1 : 1);

  const row = await ServiceRequest.create({ orderId, service, group: info.group, values, price, user: account.id, addedBy: account.uid });
  // Paid by QR, not from the wallet. The payment has the same Order ID as the request.
  const payment = await newPayment({ user: account.id, orderId, purpose: 'service', amount: price });
  // The request reaches the admin straight away.
  await notify(`${service} request saved. Order ID ${orderId}.`);
  if (!account.admin) await notifyUser(account.id, `Your ${service} request ${orderId} was saved.`);
  const next = info.locationFee
    ? { amount: info.locationFee, ...(await newPayment({ user: account.id, orderId: locationOrder(orderId), purpose: 'location', amount: info.locationFee })) }
    : undefined;
  return res.status(201).json({ orderId, id: row._id, amount: price, ...payment, next });
}
