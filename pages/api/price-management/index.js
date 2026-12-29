import mongoose from 'mongoose';
import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import { notify } from '../../../lib/notify';
import { categories as defaultCategories } from '../../../config/site';
import Setting from '../../../models/Setting';
import ServicePriceHistory from '../../../models/ServicePriceHistory';

function buildSeedRows() {
  let id = 1;
  return defaultCategories.flatMap((c) =>
    c.items.map(([name, price, time]) => ({
      id: id++,
      category: c.title,
      name,
      price: Number(price) || 0,
      time: String(time || ''),
      previousPrice: null,
      updatedBy: null,
      lastUpdated: null
    }))
  );
}

// Merge saved MongoDB rows with default categories so every service is always present without duplicates.
function mergeRows(savedRows) {
  if (!Array.isArray(savedRows) || savedRows.length === 0) return buildSeedRows();
  const savedCats = new Set(savedRows.map((r) => r.category));
  let nextId = savedRows.reduce((max, r) => Math.max(max, Number(r.id) || 0), 0) + 1;
  const normalized = savedRows.map((r) => ({
    id: Number(r.id),
    category: String(r.category || ''),
    name: String(r.name || ''),
    price: Number(r.price) || 0,
    time: String(r.time || ''),
    previousPrice: r.previousPrice ?? null,
    updatedBy: r.updatedBy || null,
    lastUpdated: r.lastUpdated || null
  }));
  const missing = buildSeedRows()
    .filter((r) => !savedCats.has(r.category))
    .map((r) => ({ ...r, id: nextId++ }));
  return [...normalized, ...missing];
}

function makeLogId() {
  const rand = Math.floor(100 + Math.random() * 900);
  return `PL-${Date.now().toString().slice(-6)}${rand}`;
}

export default async function handler(req, res) {
  if (!['GET', 'PATCH'].includes(req.method)) {
    res.setHeader('Allow', ['GET', 'PATCH']);
    return res.status(405).end();
  }

  const account = await requireAccount(req, res, { admin: true });
  if (!account) return;
  await connectDB();

  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-store');
    const saved = await Setting.findOne({ section: 'servicePrices' }).lean();
    const rows = mergeRows(saved?.values?.rows);
    const categories = [...new Set(rows.map((r) => r.category))];
    return res.status(200).json({ rows, categories, total: rows.length });
  }

  // PATCH: Update a single service's price + write immutable audit log atomically.
  const serviceId = Number(req.body?.id);
  const rawPrice = req.body?.newPrice;
  const newPrice = Number(rawPrice);

  if (!Number.isInteger(serviceId) || serviceId <= 0) {
    return res.status(400).json({ error: 'Invalid service ID.' });
  }
  if (rawPrice === '' || rawPrice === null || rawPrice === undefined || !Number.isFinite(newPrice)) {
    return res.status(400).json({ error: 'Enter a valid numeric price.' });
  }
  if (newPrice < 0) {
    return res.status(400).json({ error: 'Price cannot be negative.' });
  }

  const roundedNew = Math.round(newPrice * 100) / 100;
  // Admin identity ALWAYS comes from the authenticated server session, never from request body.
  const adminId = String(account.uid || account.id || 'ADMIN');
  const adminName = String(account.name || 'ADMIN');
  const now = new Date();

  const session = await mongoose.startSession();
  try {
    let updatedRow = null;
    let historyDoc = null;

    await session.withTransaction(async () => {
      const saved = await Setting.findOne({ section: 'servicePrices' }).session(session).lean();
      const rows = mergeRows(saved?.values?.rows);
      const idx = rows.findIndex((r) => Number(r.id) === serviceId);
      if (idx === -1) {
        const err = new Error('Service not found.');
        err.statusCode = 404;
        throw err;
      }

      const target = rows[idx];
      const oldPrice = Number(target.price) || 0;
      if (oldPrice === roundedNew) {
        const err = new Error('New price is the same as the current price.');
        err.statusCode = 400;
        throw err;
      }

      const updated = {
        ...target,
        price: roundedNew,
        previousPrice: oldPrice,
        updatedBy: adminName,
        lastUpdated: now.toISOString()
      };
      rows[idx] = updated;

      await Setting.findOneAndUpdate(
        { section: 'servicePrices' },
        { $set: { values: { rows } } },
        { upsert: true, session }
      );

      const [created] = await ServicePriceHistory.create([{
        logId: makeLogId(),
        serviceId: updated.id,
        serviceCategory: updated.category,
        serviceName: updated.name,
        oldPrice,
        newPrice: roundedNew,
        priceDiff: Math.round((roundedNew - oldPrice) * 100) / 100,
        changedByAdminId: adminId,
        changedByAdminName: adminName,
        source: 'price_management',
        changedAt: now
      }], { session });

      updatedRow = updated;
      historyDoc = created;
    });

    await notify(`Price updated for ${updatedRow.name}: ₹${updatedRow.previousPrice} → ₹${updatedRow.price} by ${adminName}.`);
    return res.status(200).json({ ok: true, service: updatedRow, log: historyDoc });
  } catch (err) {
    const code = err?.statusCode || 500;
    return res.status(code).json({ error: err?.message || 'Could not update the service price.' });
  } finally {
    await session.endSession();
  }
}
