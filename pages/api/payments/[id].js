import { isValidObjectId } from 'mongoose';
import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import Recharge from '../../../models/Recharge';

// The payment screenshot. The admin sees any; a user sees only their own.
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end();
  }
  const account = await requireAccount(req, res);
  if (!account) return;
  if (!isValidObjectId(req.query.id)) return res.status(404).end();
  await connectDB();
  const row = await Recharge.findOne({ _id: req.query.id, ...(account.admin ? {} : { user: account.id }) }, 'screenshot');
  if (!row?.screenshot?.data) return res.status(404).end();
  res.setHeader('Content-Type', row.screenshot.mime);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, no-store');
  return res.status(200).send(row.screenshot.data);
}
