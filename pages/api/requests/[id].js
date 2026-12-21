import { isValidObjectId } from 'mongoose';
import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import { creditWallet, debitWallet } from '../../../lib/credit';
import { notify } from '../../../lib/notify';
import { findService } from '../../../lib/requestServices';
import { cleanValues } from '../../../lib/requestValues';
import { approvedMessage, madeByMe } from '../../../lib/owner';
import { lowBalance, refund } from '../../../lib/refund';
import { statusLabel, statusMoves } from '../../../lib/requestStatus';
import Attachment from '../../../models/Attachment';
import ServiceRequest from '../../../models/ServiceRequest';
import User from '../../../models/User';

// The price was taken when the request was made, so what decides it cannot be edited.
function withPaidFields(row, input) {
  const info = findService(row.service);
  if (info?.pay) return { ...input, amount: row.price };
  if (info?.kind === 'device') return { ...input, quantity: row.values.quantity };
  return input;
}

// The admin changes the status. Editing and deleting is for whoever made the request.
// Deleting a request also deletes its files.
export default async function handler(req, res) {
  if (!['PATCH', 'DELETE'].includes(req.method)) {
    res.setHeader('Allow', ['PATCH', 'DELETE']);
    return res.status(405).end();
  }
  const account = await requireAccount(req, res);
  if (!account) return;
  if (!isValidObjectId(req.query.id)) return res.status(400).json({ error: 'Invalid request.' });
  await connectDB();
  const missing = () => res.status(404).json({ error: 'Request not found.' });
  const row = await ServiceRequest.findOne({ _id: req.query.id, ...(account.admin ? {} : { user: account.id }) }).lean();
  if (!row) return missing();

  if (account.admin && req.method === 'PATCH' && !req.body?.values) {
    const status = String(req.body?.status || '');
    if (!statusMoves[row.status].includes(status)) return res.status(400).json({ error: 'Invalid change.' });
    // Only from the status that was just read, so two clicks cannot do it twice.
    const updated = await ServiceRequest.findOneAndUpdate({ _id: row._id, status: row.status }, { status }, { new: true }).lean();
    if (!updated) return res.status(409).json({ error: 'This request was already changed.' });
    if (status === 'rejected') await refund(ServiceRequest, row._id, `Refund: ${row.service} rejected (Order ${row.orderId})`);
    await notify(`${row.service} request ${row.orderId} marked ${statusLabel[status]}.`);
    return res.status(200).json(updated);
  }

  if (!madeByMe(account, row)) return res.status(403).json({ error: 'Only the person who made this request can edit or delete it.' });
  const locked = () => res.status(409).json({ error: approvedMessage });
  if (!account.admin && row.status === 'success') return locked();
  // Checked again in the same step as the change, in case the admin has just completed it.
  const open = { _id: row._id, ...(account.admin ? {} : { status: { $ne: 'success' } }) };

  if (req.method === 'DELETE') {
    const gone = await ServiceRequest.findOneAndDelete(open).lean();
    if (!gone) return locked();
    await Attachment.deleteMany({ request: row._id });
    if (gone.paid > 0) await creditWallet({ _id: gone.user }, gone.paid, `Refund: ${row.service} deleted (Order ${row.orderId})`);
    await notify(`${row.service} request ${row.orderId} deleted.`);
    return res.status(200).json({ ok: true });
  }

  const info = findService(row.service);
  const { values, error } = cleanValues(row.service, info?.kind, withPaidFields(row, req.body?.values));
  if (error) return res.status(400).json({ error });

  // Sending a rejected (refunded) request again takes the money again.
  const again = !account.admin && row.status === 'rejected';
  if (again && !(await debitWallet(account.id, row.price, `${row.service} (Order ${row.orderId})`))) {
    const me = await User.findById(account.id, 'walletBalance').lean();
    return res.status(402).json({ error: lowBalance(row.price, me.walletBalance), addFund: true });
  }
  // A user's changed details have to be checked again. The admin's own correction keeps the status.
  const updated = await ServiceRequest.findOneAndUpdate(
    again ? { _id: row._id, status: 'rejected' } : open,
    { values, ...(account.admin ? {} : { status: 'pending' }), ...(again ? { paid: row.price } : {}) },
    { new: true }
  ).lean();
  if (!updated) {
    if (again) await creditWallet({ _id: account.id }, row.price, `Refund: ${row.service} (Order ${row.orderId})`);
    return res.status(409).json({ error: 'This request has changed. Please refresh and try again.' });
  }
  await notify(`${row.service} request ${row.orderId} edited.`);
  return res.status(200).json(updated);
}
