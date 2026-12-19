import { isValidObjectId } from 'mongoose';
import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import { notify } from '../../../lib/notify';
import { panModes, panTypes } from '../../../lib/panOptions';
import PanApplication from '../../../models/PanApplication';

// A user reads, edits or deletes their own application.
export default async function handler(req, res) {
  if (!['GET', 'PATCH', 'DELETE'].includes(req.method)) {
    res.setHeader('Allow', ['GET', 'PATCH', 'DELETE']);
    return res.status(405).end();
  }
  const account = await requireAccount(req, res);
  if (!account) return;
  if (account.admin || !isValidObjectId(req.query.id)) return res.status(403).json({ error: 'You cannot change this application.' });
  await connectDB();

  const own = { _id: req.query.id, user: account.id };
  const row = await PanApplication.findOne(own).lean();
  if (!row) return res.status(404).json({ error: 'Application not found.' });

  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(row);
  }

  if (req.method === 'DELETE') {
    await PanApplication.deleteOne(own);
    await notify(`${account.uid} deleted PAN application ${row.orderId}.`);
    return res.status(200).json({ ok: true });
  }

  const { mobile, mode, type } = req.body || {};
  if (!/^[6-9]\d{9}$/.test(mobile)) return res.status(400).json({ error: 'Enter a valid 10-digit mobile number.' });
  if (!panModes.includes(mode) || !panTypes.includes(type)) return res.status(400).json({ error: 'Select the PAN mode and type.' });
  await PanApplication.updateOne(own, { mobile, mode, type, status: 'pending' });
  await notify(`${account.uid} edited PAN application ${row.orderId}.`);
  return res.status(200).json({ ok: true });
}
