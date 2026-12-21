import { isValidObjectId } from 'mongoose';
import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import Recharge from '../../../models/Recharge';

// The payment screenshot. Only the admin can see it.
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end();
  }
  if (!(await requireAccount(req, res, { admin: true }))) return;
  if (!isValidObjectId(req.query.id)) return res.status(404).end();
  await connectDB();
  const row = await Recharge.findById(req.query.id, 'screenshot');
  if (!row?.screenshot?.data) return res.status(404).end();
  res.setHeader('Content-Type', row.screenshot.mime);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, no-store');
  return res.status(200).send(row.screenshot.data);
}
