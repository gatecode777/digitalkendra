import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import PanApplication from '../../../models/PanApplication';
import User from '../../../models/User';
import { notify } from '../../../lib/notify';
import { panModes, panTypes } from '../../../lib/panOptions';
import { panCharge } from '../../../lib/charges';
import { creditWallet, debitWallet } from '../../../lib/credit';
import { lowBalance } from '../../../lib/refund';
import { madeByMe } from '../../../lib/owner';

// Mobile numbers are not sent back: neither the list nor the status page shows them.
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
      const rows = await PanApplication.find(own).select(`${FIELDS} user`).populate('user', 'uid').sort({ createdAt: -1 }).limit(200).lean();
      return res.status(200).json(rows.map(({ user, ...row }) => ({ ...row, mine: madeByMe(account, { user }), userId: user?.uid || 'ADMIN', locked: !account.admin && row.status === 'success' })));
    }
    const row = await PanApplication.findOne({ ...own, orderId: String(orderId) }).select(FIELDS).lean();
    if (!row) return res.status(404).json({ error: 'No application found with that Order ID.' });
    return res.status(200).json(row);
  }

  const { mobile, mode, type } = req.body || {};
  if (!/^[6-9]\d{9}$/.test(mobile)) return res.status(400).json({ error: 'Enter a valid 10-digit mobile number.' });
  if (!panModes.includes(mode) || !panTypes.includes(type)) return res.status(400).json({ error: 'Select the PAN mode and type.' });

  // The charge comes from Website Setting > Services Price Setup, never from the browser.
  const amount = await panCharge();
  const orderId = `${Date.now()}${Math.floor(10 + Math.random() * 90)}`;
  // A user pays from the wallet. Without enough balance nothing is saved. The admin has no wallet.
  const charged = !account.admin;
  if (charged && !(await debitWallet(account.id, amount, `PAN application (Order ${orderId})`))) {
    const me = await User.findById(account.id, 'walletBalance').lean();
    return res.status(402).json({ error: lowBalance(amount, me.walletBalance), addFund: true });
  }
  try {
    await PanApplication.create({ orderId, mobile, mode, type, amount, paid: charged ? amount : 0, user: account.id });
  } catch (e) {
    if (charged) await creditWallet({ _id: account.id }, amount, 'Refund: PAN application could not be saved');
    throw e;
  }
  await notify(`PAN application saved (${type}). Order ID ${orderId}.`);
  return res.status(201).json({ orderId });
}
