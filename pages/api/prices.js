import { requireAccount } from '../../lib/auth';
import { connectDB } from '../../lib/mongodb';
import { notify } from '../../lib/notify';
import Setting from '../../models/Setting';

export default async function handler(req, res) {
  if (!['GET', 'PUT'].includes(req.method)) {
    res.setHeader('Allow', ['GET', 'PUT']);
    return res.status(405).end();
  }
  if (!(await requireAccount(req, res, { admin: true }))) return;
  await connectDB();

  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-store');
    const saved = await Setting.findOne({ section: 'servicePrices' }).lean();
    return res.status(200).json({ rows: saved?.values?.rows || null });
  }

  if (!Array.isArray(req.body?.rows) || req.body.rows.length > 500) return res.status(400).json({ error: 'Invalid price list.' });
  const rows = req.body.rows.map((r) => ({
    id: Number(r.id), category: String(r.category).slice(0, 100), name: String(r.name).slice(0, 100), price: Number(r.price) || 0, time: String(r.time ?? '').slice(0, 60)
  }));
  await Setting.findOneAndUpdate({ section: 'servicePrices' }, { values: { rows } }, { upsert: true });
  await notify('Service price list saved.');
  return res.status(200).json({ rows });
}
