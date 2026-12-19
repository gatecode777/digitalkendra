import { requireAccount } from '../../lib/auth';
import { chargeFor } from '../../lib/charges';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end();
  }
  if (!(await requireAccount(req, res))) return;
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ price: await chargeFor(String(req.query.service || '')) });
}
