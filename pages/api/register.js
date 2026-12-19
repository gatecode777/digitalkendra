import { connectDB } from '../../lib/mongodb';
import { hashPassword } from '../../lib/hash';
import { notify } from '../../lib/notify';
import User from '../../models/User';
import { isEmail, isMobile } from '../../lib/validation';

const roles = { operator: 'operator', distributor: 'distributor', master: 'master_distributor' };
const newUid = () => 'UID' + String(Math.floor(10000 + Math.random() * 90000));

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const text = (key) => String(req.body?.[key] || '').trim();
  const fullName = text('fullName');
  const phone = text('phone');
  const email = text('email').toLowerCase();
  const password = String(req.body?.password || '');
  // Only the three public plans: nobody can register themselves as admin.
  const role = Object.hasOwn(roles, text('role')) ? roles[text('role')] : null;

  if (!fullName || !isMobile(phone) || !isEmail(email) || password.length < 6 || !role) {
    return res.status(400).json({ error: 'Please fill in every field correctly.' });
  }

  await connectDB();
  if (await User.findOne({ $or: [{ email }, { phone }] }).collation({ locale: 'en', strength: 2 })) {
    return res.status(409).json({ error: 'That email or phone is already registered.' });
  }

  let uid = /^UID\d{5}$/.test(text('userId')) ? text('userId') : newUid();
  while (await User.exists({ uid })) uid = newUid();

  await User.create({ uid, fullName, email, phone, role, passwordHash: hashPassword(password), createdBy: 'SELF' });
  await notify(`New registration: ${fullName} (${uid}).`);
  return res.status(201).json({ ok: true, uid });
}
