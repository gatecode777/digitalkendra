import { requireAccount } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import Setting from '../../../models/Setting';
import { notify } from '../../../lib/notify';
import { settingsSections } from '../../../lib/settingsSections';
import { isMobile } from '../../../lib/validation';

// Secret values stay on the server: the browser only learns that one is saved.
function forBrowser(fields, saved) {
  const values = {};
  const savedSecrets = [];
  for (const f of fields) {
    const current = saved[f.key] ?? f.value;
    values[f.key] = f.secret ? '' : current;
    if (f.secret && current) savedSecrets.push(f.key);
  }
  return { values, savedSecrets };
}

export default async function handler(req, res) {
  if (!(await requireAccount(req, res, { admin: true }))) return;
  const { section } = req.query;
  if (!Object.hasOwn(settingsSections, section)) return res.status(404).json({ error: 'Unknown settings page.' });
  if (!['GET', 'PATCH'].includes(req.method)) {
    res.setHeader('Allow', ['GET', 'PATCH']);
    return res.status(405).end();
  }

  await connectDB();
  const { title, fields } = settingsSections[section];
  const saved = (await Setting.findOne({ section }).lean())?.values || {};

  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(forBrowser(fields, saved));
  }

  const next = { ...saved };
  const changed = [];
  for (const f of fields) {
    const value = String(req.body?.[f.key] ?? '').trim();
    const current = saved[f.key] ?? f.value;
    if (f.secret && !value && current) continue; // left blank: keep the saved one
    if (f.required && !value) return res.status(400).json({ error: `${f.label} is required.` });
    if (f.type === 'number' && (!value || !(Number(value) >= 0))) return res.status(400).json({ error: `Enter a valid amount for ${f.label}.` });
    if (f.mobile && value !== f.unset && !isMobile(value)) return res.status(400).json({ error: `${f.label} must be 10 digits.` });
    next[f.key] = value;
    if (value !== current) changed.push(f.secret || f.type !== 'number' ? f.label : `${f.label} (₹${current} → ₹${value})`);
  }

  await Setting.updateOne({ section }, { $set: { values: next } }, { upsert: true });
  if (changed.length) await notify(`${title} updated: ${changed.join(', ')}.`);
  return res.status(200).json(forBrowser(fields, next));
}
