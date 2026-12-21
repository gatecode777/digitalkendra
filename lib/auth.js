import crypto from 'crypto';
import { connectDB } from './mongodb';
import User from '../models/User';

// Login is a signed, HttpOnly cookie, so the browser cannot make itself an admin.
const COOKIE = 'sdk_session';
const MAX_AGE = 12 * 60 * 60;

const secret = () => process.env.SESSION_SECRET || `${process.env.ADMIN_PASSWORD}|${process.env.MONGODB_URI}`;
const sign = (data) => crypto.createHmac('sha256', secret()).update(data).digest('base64url');
const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

function cookie(value, maxAge) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

const passwordMark = (hash) => sign(String(hash)).slice(0, 16);

export function startSession(res, id, passwordHash, admin) {
  const key = passwordHash && passwordMark(passwordHash);
  const data = Buffer.from(JSON.stringify({ id, key, admin, exp: Date.now() + MAX_AGE * 1000 })).toString('base64url');
  res.setHeader('Set-Cookie', cookie(`${data}.${sign(data)}`, MAX_AGE));
}

export function endSession(res) {
  res.setHeader('Set-Cookie', cookie('', 0));
}

// The signed-in account, or null. Users are read again each time, so deactivating one takes effect at once.
export async function getAccount(req) {
  const [data, signature] = String(req.cookies?.[COOKIE] || '').split('.');
  if (!data || !signature || !same(signature, sign(data))) return null;
  const { id, key, exp } = JSON.parse(Buffer.from(data, 'base64url').toString());
  if (Date.now() > exp) return null;
  if (id === 'env-admin') return { admin: true, name: 'ADMIN', uid: 'ADMIN', phone: '', walletBalance: 0 };

  await connectDB();
  const user = await User.findById(id).lean();
  if (!user || user.status !== 'active' || key !== passwordMark(user.passwordHash)) return null;
  return { id, admin: user.role === 'admin', name: user.fullName, uid: user.uid, phone: user.phone, email: user.email, walletBalance: user.walletBalance };
}

// Returns the account, or answers 401/403 and returns null.
export async function requireAccount(req, res, { admin = false } = {}) {
  const account = await getAccount(req);
  if (!account) { res.status(401).json({ error: 'Please log in again.' }); return null; }
  if (admin && !account.admin) { res.status(403).json({ error: 'Only the admin can do this.' }); return null; }
  return account;
}
