import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import ServicePriceHistory from '../../../models/ServicePriceHistory';

// Read-only immutable audit history endpoint. Modification/deletion is not allowed.
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ error: 'Price change activity logs are immutable.' });
  }

  if (!(await requireAccount(req, res, { admin: true }))) return;
  await connectDB();

  res.setHeader('Cache-Control', 'no-store');

  const {
    search = '',
    admin = '',
    category = '',
    direction = '',
    from = '',
    to = '',
    page = '1',
    limit = '20'
  } = req.query;

  const filter = {};
  const q = String(search).trim();
  if (q) {
    const safe = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { serviceName: { $regex: safe, $options: 'i' } },
      { changedByAdminName: { $regex: safe, $options: 'i' } },
      { logId: { $regex: safe, $options: 'i' } }
    ];
  }
  if (admin) filter.changedByAdminId = String(admin);
  if (category) filter.serviceCategory = String(category);
  if (direction === 'increase') filter.priceDiff = { $gt: 0 };
  if (direction === 'decrease') filter.priceDiff = { $lt: 0 };

  if (from || to) {
    filter.changedAt = {};
    if (from) {
      const d = new Date(`${from}T00:00:00`);
      if (!Number.isNaN(d.getTime())) filter.changedAt.$gte = d;
    }
    if (to) {
      const d = new Date(`${to}T23:59:59.999`);
      if (!Number.isNaN(d.getTime())) filter.changedAt.$lte = d;
    }
    if (Object.keys(filter.changedAt).length === 0) delete filter.changedAt;
  }

  const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
  const pageSize = Math.min(200, Math.max(1, parseInt(String(limit), 10) || 20));
  const skip = (pageNum - 1) * pageSize;

  const [logs, total, categories, adminRows] = await Promise.all([
    ServicePriceHistory.find(filter).sort({ changedAt: -1 }).skip(skip).limit(pageSize).lean(),
    ServicePriceHistory.countDocuments(filter),
    ServicePriceHistory.distinct('serviceCategory'),
    ServicePriceHistory.aggregate([
      { $group: { _id: '$changedByAdminId', name: { $last: '$changedByAdminName' } } },
      { $sort: { name: 1 } }
    ])
  ]);

  const admins = adminRows.map((a) => ({ id: a._id, name: a.name }));

  return res.status(200).json({
    logs,
    total,
    page: pageNum,
    limit: pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    categories: categories.sort(),
    admins
  });
}
