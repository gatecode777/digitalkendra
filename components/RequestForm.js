import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Icon from './Icon';
import { fieldsFor } from '../lib/requestFields';
import { listHref } from '../lib/serviceActions';
import { driverGroup, driverListHref } from '../lib/driverService';
import { aadhaarChoices } from '../lib/aadhaarService';
import { keepsFiles, tooBig, uploadFiles } from '../lib/attachments';

export function Field({ field }) {
  const { key, label, options, multiline, radio, full, ...props } = field;
  const span = full ? { gridColumn: '1 / -1' } : undefined;
  const star = props.required && <span className="a-req">*</span>;
  if (radio) {
    return (
      <div className="a-field" style={span} role="radiogroup" aria-label={label}>
        <label>{label} {star}</label>
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
          {options.map((o, i) => (
            <span key={o} style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
              <input type="radio" id={`${key}-${i}`} name={key} value={o} defaultChecked={i === 0} style={{ width: 'auto' }} />
              <label htmlFor={`${key}-${i}`}>{o}</label>
            </span>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="a-field" style={span}>
      <label htmlFor={key}>{label} {props.required && <span className="a-req">*</span>}</label>
      {multiline ? (
        <textarea id={key} name={key} rows={4} autoComplete="off" {...props} />
      ) : options ? (
        <select id={key} name={key} required={props.required} defaultValue="">
          <option value="">Select {label}</option>
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : (
        <input id={key} name={key} autoComplete="off" {...props} />
      )}
    </div>
  );
}

// Saves the typed details, then the chosen files where the form keeps them.
export default function RequestForm({ service, info, onCancel }) {
  const router = useRouter();
  const [done, setDone] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState('');
  const [price, setPrice] = useState(0);
  const [quantity, setQuantity] = useState('1');
  // Aadhaar Service and drivers show what will be paid: a fixed price, times the quantity for drivers.
  const fixedPrice = Boolean(info.fixed || info.locationFee);
  const count = info.fixed ? Number(quantity) : 1;
  const total = Number.isInteger(count) && count >= 1 && count <= 20 ? info.price * count : '';
  const storeFiles = keepsFiles(info.group);

  useEffect(() => {
    fetch(`/api/charge?service=${encodeURIComponent(service)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => setPrice(body?.price || 0))
      .catch(() => null);
  }, [service]);
  // Birth and death certificates ask for the state first, then show the rest of the form.
  const stateFirst = info.group === 'Birth Certificate';
  const open = !stateFirst || state !== '';
  const all = fieldsFor(service, info.kind);
  const fields = stateFirst ? all.filter((field) => field.key !== 'state') : all;
  const stateField = all.find((field) => field.key === 'state');

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const values = Object.fromEntries([...new FormData(form)].filter(([, value]) => typeof value === 'string'));
    const files = storeFiles ? [...new FormData(form)].filter(([, value]) => typeof value !== 'string' && value.size > 0) : [];
    const large = files.map(([, file]) => tooBig(file)).find(Boolean);
    setDone('');
    setError(large || '');
    if (large) return;
    setBusy(true);
    const res = await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service, values })
    }).catch(() => null);
    const body = await res?.json().catch(() => null);
    if (!res?.ok) { setBusy(false); setError(body?.error || 'Could not save. Please try again.'); return; }
    const failed = await uploadFiles(body.id, files);
    setBusy(false);
    form.reset();
    setQuantity('1');
    setState('');
    setDone(body.orderId);
    if (failed) setError(`${failed} The request is saved: add the file with Edit in View requests.`);
    // On to the QR code. A failed upload stays here so the message can be read.
    else {
      // Two-step services carry the second payment along to the QR screen.
      const next = body.next ? { order2: body.next.order, key2: body.next.key } : {};
      router.push({ pathname: '/payment', query: { for: 'service', service, amount: body.amount, order: body.order, key: body.key, ...next } });
    }
  }

  return (
    <form className="a-pan-card" autoComplete="off" onSubmit={submit} onChange={(e) => { setDone(''); setError(''); if (e.target.name === 'quantity') setQuantity(e.target.value); }}>
      <h2 className="a-pan-title">{service}{info.kind === 'bank' && ' Account Opening'}</h2>
      <Link href={info.locationFee ? '/admin/aadhaar/list' : info.group === driverGroup ? driverListHref(service) : listHref(service)} className="a-pan-back">View requests →</Link>
      {info.locationFee && <p style={{ fontWeight: 700 }}>{aadhaarChoices.join('  •  ')}</p>}
      {info.official && (
        <p style={{ fontSize: 14 }}>
          Verification and member changes are done by the person on the{' '}
          <a href={info.official} target="_blank" rel="noopener noreferrer">official NHA portal</a>.
        </p>
      )}
      {price > 0 && !fixedPrice && <p className="a-pan-error">Charge: ₹{price}{info.kind === 'device' ? ' per device' : ' per customer'}, paid by QR code after you submit.</p>}
      {info.pay && <p className="a-pan-error">You pay the amount you enter by QR code after you submit.</p>}
      {stateFirst && (
        <div className="a-field">
          <label htmlFor="state">State <span className="a-req">*</span></label>
          <select id="state" name="state" required value={state} onChange={(e) => setState(e.target.value)}>
            <option value="">Select State</option>
            {stateField.options.map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>
      )}
      {open && (
      <>
      <div className="a-form-grid">
        {fields.map((field) => <Field key={field.key} field={info.fixed && field.key === 'quantity' ? { ...field, defaultValue: 1 } : field} />)}
        {fixedPrice && (
          <div className="a-field">
            <label htmlFor="pay-total">Amount (₹)</label>
            <input id="pay-total" value={total} readOnly />
          </div>
        )}
      </div>
      {fields.some((field) => field.type === 'file') && (
        <p style={{ fontSize: 13, color: '#64748b' }}>
          {storeFiles ? 'PDF, JPG or PNG, up to 2 MB each.' : 'Files for Aadhaar forms are not uploaded. Keep the documents with you.'}
        </p>
      )}
      {info.kind === 'bank' && (
        // Information only: nothing is captured here.
        <div style={{ background: '#f8fafc', borderRadius: 10, padding: 18 }}>
          <h3 style={{ display: 'flex', gap: 8, alignItems: 'center', margin: 0 }}><Icon name="fingerprint" size={22} /> Fingerprint Verification</h3>
          <p style={{ fontSize: 14 }}>Aadhaar and fingerprint verification are done in person on the bank&apos;s authorised device. They are not entered or stored here.</p>
          <div style={{ textAlign: 'center' }}><img src="/fingerprint.svg" alt="" width="70" height="91" /></div>
        </div>
      )}
      {error && <p className="a-pan-error" role="alert">{error}</p>}
      {info.kind === 'bank' ? (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, borderTop: '1px solid #e5e7eb', paddingTop: 16 }}>
          {onCancel && <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>}
          <button type="submit" className="btn" disabled={busy}>{busy ? 'Saving...' : 'Submit Application'}</button>
        </div>
      ) : (
        <>
          <button type="submit" className="btn block" disabled={busy}>{busy ? 'Saving...' : info.locationFee || info.fixed ? 'Apply' : 'Submit & Pay'}</button>
          {onCancel && <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>}
        </>
      )}
      </>
      )}
      {done && <p className="a-pan-ok" role="status">Saved. Order ID {done}.</p>}
    </form>
  );
}
