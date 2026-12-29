import { requireAccount } from '../../lib/auth';
import { connectDB } from '../../lib/mongodb';
import { notify } from '../../lib/notify';
import Setting from '../../models/Setting';
import ServicePriceHistory from '../../models/ServicePriceHistory';

function makeLogId() {
  const rand = Math.floor(100 + Math.random() * 900);
  return `PL-${Date.now().toString().slice(-6)}${rand}`;
}

export default async function handler(req, res) {
  if (!['GET', 'PUT'].includes(req.method)) {
    res.setHeader('Allow', ['GET', 'PUT']);
    return res.status(405).end();
  }
  const account = await requireAccount(req, res, { admin: true });
  if (!account) return;
  await connectDB();

  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-store');
    const saved = await Setting.findOne({ section: 'servicePrices' }).lean();
    return res.status(200).json({ rows: saved?.values?.rows || null });
  }

  if (!Array.isArray(req.body?.rows) || req.body.rows.length > 500) {
    return res.status(400).json({ error: 'Invalid price list.' });
  }

  const prevSaved = await Setting.findOne({ section: 'servicePrices' }).lean();
  const prevMap = new Map((prevSaved?.values?.rows || []).map((r) => [Number(r.id), r]));
  const adminId = String(account.uid || account.id || 'ADMIN');
  const adminName = String(account.name || 'ADMIN');
  const now = new Date();
  const historyDocs = [];

  const rows = [];
  for (const r of req.body.rows) {
    const id = Number(r.id);
    const price = Number(r.price);
    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({ error: 'Prices cannot be negative.' });
    }
    const prev = prevMap.get(id);
    const category = String(r.category).slice(0, 100);
    const name = String(r.name).slice(0, 100);
    const time = String(r.time ?? '').slice(0, 60);
    const rounded = Math.round(price * 100) / 100;

    let previousPrice = prev?.previousPrice ?? null;
    let updatedBy = prev?.updatedBy || null;
    let lastUpdated = prev?.lastUpdated || null;

    if (prev && Number(prev.price) !== rounded) {
      const oldPrice = Number(prev.price) || 0;
      previousPrice = oldPrice;
      updatedBy = adminName;
      lastUpdated = now.toISOString();
      historyDocs.push({
        logId: makeLogId(),
        serviceId: id,
        serviceCategory: category,
        serviceName: name,
        oldPrice,
        newPrice: rounded,
        priceDiff: Math.round((rounded - oldPrice) * 100) / 100,
        changedByAdminId: adminId,
        changedByAdminName: adminName,
        source: 'service_price_list',
        changedAt: now
      });
    }

    rows.push({ id, category, name, price: rounded, time, previousPrice, updatedBy, lastUpdated });
  }

  await Setting.findOneAndUpdate({ section: 'servicePrices' }, { $set: { values: { rows } } }, { upsert: true });
  if (historyDocs.length > 0) {
    await ServicePriceHistory.insertMany(historyDocs);
  }
  await notify('Service price list saved.');
  return res.status(200).json({ rows });
}
