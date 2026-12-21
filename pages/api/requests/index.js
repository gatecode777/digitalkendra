import { chargeFor } from '../../../lib/charges';
import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import { creditWallet, debitWallet } from '../../../lib/credit';
import { notify } from '../../../lib/notify';
import { findService } from '../../../lib/requestServices';
import { cleanValues } from '../../../lib/requestValues';
import { newOrderId } from '../../../lib/payments';
import { madeByMe } from '../../../lib/owner';
import { lowBalance } from '../../../lib/refund';
import Attachment from '../../../models/Attachment';
import ServiceRequest from '../../../models/ServiceRequest';
import User from '../../../models/User';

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
    // File names only. The contents are fetched one at a time from /api/files.
    const files = await Attachment.find({ request: { $in: rows.map((r) => r._id) } }, 'request key name').lean();
    return res.status(200).json(rows.map((r) => ({
      ...r,
      mine: madeByMe(account, r),
      locked: !account.admin && r.status === 'success',
      files: files.filter((f) => String(f.request) === String(r._id))
    })));
  }

  const service = String(req.body?.service || '');
  const info = findService(service);
  if (!info) return res.status(400).json({ error: 'This service does not exist.' });

  const { values, error } = cleanValues(service, info.kind, req.body?.values);
  if (error) return res.status(400).json({ error });

  const orderId = newOrderId();
  // A device costs its price for each one ordered.
  const price = info.pay ? Number(values.amount) : (await chargeFor(service)) * (info.kind === 'device' ? Number(values.quantity) || 1 : 1);

  // A user pays from the wallet. Without enough balance nothing is saved. The admin has no wallet.
  const charged = !account.admin;
  if (charged && !(await debitWallet(account.id, price, `${service} (Order ${orderId})`))) {
    const me = await User.findById(account.id, 'walletBalance').lean();
    return res.status(402).json({ error: lowBalance(price, me.walletBalance), addFund: true });
  }
  let row;
  try {
    row = await ServiceRequest.create({ orderId, service, group: info.group, values, price, paid: charged ? price : 0, user: account.id, addedBy: account.uid });
  } catch (e) {
    if (charged) await creditWallet({ _id: account.id }, price, `Refund: ${service} could not be saved`);
    throw e;
  }
  await notify(`${service} request saved. Order ID ${orderId}.`);
  return res.status(201).json({ orderId, id: row._id });
}
