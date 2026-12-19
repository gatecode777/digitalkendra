import { useState } from 'react';
import PanPage from '../../../components/PanPage';
import { useAccount } from '../../../components/AdminLayout';
import { panModes, panTypes } from '../../../lib/panOptions';
import { indianMobileProps } from '../../../lib/validation';

const empty = { mobile: '', mode: '', type: '' };

function PanForm() {
  const account = useAccount();
  const start = { ...empty, mobile: account.admin ? '' : account.phone };
  const [form, setForm] = useState(start);
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setResult(null);
    try {
      const res = await fetch('/api/pan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      setForm(start);
      setResult({ ok: true, text: `Application saved. Order ID: ${body.orderId}` });
    } catch (err) {
      setResult({ ok: false, text: err.message || 'Could not save the application.' });
    }
    setSaving(false);
  }

  const select = (key, label, options) => (
    <div className="a-field">
      <label htmlFor={key}>{label} <span className="a-req">*</span></label>
      <select id={key} required value={form[key]} onChange={set(key)}>
        <option value="">Select {label}</option>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );

  return (
      <form className="a-pan-card" onSubmit={submit}>
        <h2 className="a-pan-title">Apply for PAN Card</h2>
        <div className="a-field">
          <label htmlFor="mobile">Mobile Number <span className="a-req">*</span></label>
          <input id="mobile" required {...indianMobileProps} placeholder="Enter 10-digit mobile number" value={form.mobile} onChange={set('mobile')} />
        </div>
        {select('mode', 'PAN Mode', panModes)}
        {select('type', 'PAN Type', panTypes)}
        <button type="submit" className="btn block" disabled={saving}>{saving ? 'Saving...' : 'Apply for PAN'}</button>
        {result && <p className={result.ok ? 'a-pan-ok' : 'a-pan-error'} role="status">{result.text}</p>}
      </form>
  );
}

export default function PanApply() {
  return (
    <PanPage narrow>
      <PanForm />
    </PanPage>
  );
}
