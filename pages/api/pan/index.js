import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import PanApplication from '../../../models/PanApplication';
import Setting from '../../../models/Setting';
import { notify } from '../../../lib/notify';
import { panModes, panTypes } from '../../../lib/panOptions';
import { settingsSections } from '../../../lib/settingsSections';

// Mobile numbers are not sent back: neither the list nor the status page shows them.
const FIELDS = 'orderId mode type amount status createdAt';

export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) {
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).end();
  }
  const account = await requireAccount(req, res);
  if (!account) return;
  await connectDB();
  const own = account.admin ? {} : { user: account.id };

  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-store');
    const { orderId } = req.query;
    if (orderId === undefined) {
      return res.status(200).json(await PanApplication.find(own).select(FIELDS).sort({ createdAt: -1 }).limit(200).lean());
    }
    const row = await PanApplication.findOne({ ...own, orderId: String(orderId) }).select(FIELDS).lean();
    if (!row) return res.status(404).json({ error: 'No application found with that Order ID.' });
    return res.status(200).json(row);
  }

  const { mobile, mode, type } = req.body || {};
  if (!/^[6-9]\d{9}$/.test(mobile)) return res.status(400).json({ error: 'Enter a valid 10-digit mobile number.' });
  if (!panModes.includes(mode) || !panTypes.includes(type)) return res.status(400).json({ error: 'Select the PAN mode and type.' });

  // The charge comes from Website Setting > Services Price Setup, never from the browser.
  const saved = await Setting.findOne({ section: 'prices' }).lean();
  const fallback = settingsSections.prices.fields.find((f) => f.key === 'newPanApplication').value;
  const amount = Number(saved?.values?.newPanApplication ?? fallback);

  const orderId = `${Date.now()}${Math.floor(10 + Math.random() * 90)}`;
  await PanApplication.create({ orderId, mobile, mode, type, amount, user: account.id });
  await notify(`PAN application saved (${type}). Order ID ${orderId}.`);
  return res.status(201).json({ orderId });
}
