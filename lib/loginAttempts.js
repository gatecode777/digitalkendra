import Setting from '../models/Setting';

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

// shortcut: lockout key is the submitted username (no IP), so it protects one account against
// password-guessing but can't tell apart one attacker from many; add IP-based limiting too if abuse shows up.
const sectionFor = (key) => `loginLock:${key}`;

// Minutes left if this username is locked out, else null.
export async function loginLock(key) {
  const row = await Setting.findOne({ section: sectionFor(key) }).lean();
  const until = row?.values?.lockedUntil && new Date(row.values.lockedUntil);
  if (until && until > new Date()) return Math.ceil((until - Date.now()) / 60000);
  return null;
}

export async function recordFailure(key) {
  const section = sectionFor(key);
  const row = await Setting.findOneAndUpdate(
    { section },
    { $inc: { 'values.count': 1 } },
    { upsert: true, new: true }
  ).lean();
  if (row.values.count >= MAX_ATTEMPTS) {
    await Setting.updateOne({ section }, { $set: { 'values.count': 0, 'values.lockedUntil': new Date(Date.now() + LOCK_MINUTES * 60000) } });
  }
}

export async function clearAttempts(key) {
  await Setting.deleteOne({ section: sectionFor(key) });
}
