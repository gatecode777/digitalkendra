import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import PanPage from '../../../components/PanPage';
import { Field } from '../../../components/RequestForm';
import { fieldsFor } from '../../../lib/requestFields';

function PanForm() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [charge, setCharge] = useState(0);

  useEffect(() => {
    fetch('/api/pan?charge=1')
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => setCharge(body?.charge || 0))
      .catch(() => null);
  }, []);

  async function submit(e) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/pan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      router.push({ pathname: '/payment', query: { for: 'service', service: 'PAN application', amount: body.amount, order: body.order, key: body.key } });
    } catch (err) {
      setError(err.message || 'Could not save the application.');
      setSaving(false);
    }
  }

  return (
    <form className="a-pan-card" autoComplete="off" onSubmit={submit} onChange={() => setError('')}>
      <h2 className="a-pan-title">Apply for PAN Card</h2>
      <Link href="/admin/pan/list" className="a-pan-back">View applications →</Link>
      <div className="a-form-grid">
        {fieldsFor('PAN application').map((field) => <Field key={field.key} field={field} />)}
        <div className="a-field">
          <label htmlFor="pay-total">Amount (₹)</label>
          <input id="pay-total" value={charge || ''} readOnly />
        </div>
      </div>
      {error && <p className="a-pan-error" role="alert">{error}</p>}
      <button type="submit" className="btn block" disabled={saving}>{saving ? 'Saving...' : 'Apply'}</button>
    </form>
  );
}

export default function PanApply() {
  return (
    <PanPage>
      <PanForm />
    </PanPage>
  );
}
