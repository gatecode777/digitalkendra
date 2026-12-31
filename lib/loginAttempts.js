import Setting from '../models/Setting';

const PER_IP = 5;
const PER_ACCOUNT = 50; // across all IPs, against guessing spread over many of them
const LOCK_MINUTES = 15;

const sectionFor = (key) => `loginLock:${key}`;

// shortcut: x-real-ip is set by Vercel. On a host without such a proxy the caller can fake it,
// and only the per-account limit holds.
export const clientIp = (req) => String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();

// Counts one attempt and returns the new row, in a single step so parallel requests cannot slip past.
async function count(key, max) {
  const now = new Date();
  const later = new Date(now.getTime() + LOCK_MINUTES * 60000);
  const expired = { $lte: [{ $ifNull: ['$values.resetAt', now] }, now] };
  const next = { $cond: [expired, 1, { $add: ['$values.count', 1] }] };
  const row = await Setting.findOneAndUpdate(
    { section: sectionFor(key) },
    [{ $set: { 'values.count': next, 'values.resetAt': { $cond: [{ $or: [expired, { $eq: [next, max] }] }, later, '$values.resetAt'] } } }],
    { upsert: true, returnDocument: 'after', updatePipeline: true }
  ).lean();
  return row.values.count > max ? Math.ceil((new Date(row.values.resetAt) - now) / 60000) : null;
}

// Call before checking the password. Returns the minutes left if locked out, else null.
export async function reserveAttempt(accounts, ip) {
  for (const account of accounts) {
    // The IP limit goes first, so one blocked IP cannot use up the account's limit.
    const minutes = (await count(`${account}|${ip}`, PER_IP)) || (await count(account, PER_ACCOUNT));
    if (minutes) return minutes;
  }
  return null;
}

export async function clearAttempts(accounts, ip) {
  await Setting.deleteMany({ section: { $in: accounts.flatMap((a) => [sectionFor(a), sectionFor(`${a}|${ip}`)]) } });
}
