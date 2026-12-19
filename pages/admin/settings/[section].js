import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AdminLayout from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';
import { settingsSections } from '../../../lib/settingsSections';
import PasswordInput from '../../../components/PasswordInput';
import { digitsOnly } from '../../../lib/validation';

function SettingsForm({ id, section }) {
  const [values, setValues] = useState(null);
  const [savedSecrets, setSavedSecrets] = useState([]);
  const [popup, setPopup] = useState(null);
  const [saving, setSaving] = useState(false);

  function apply(body) {
    setValues(body.values);
    setSavedSecrets(body.savedSecrets);
  }

  useEffect(() => {
    fetch(`/api/settings/${id}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(apply)
      .catch(() => setPopup({ ok: false, text: 'Could not load these settings.' }));
  }, [id]);

  useEffect(() => {
    if (!popup) return;
    const timer = setTimeout(() => setPopup(null), 3000);
    return () => clearTimeout(timer);
  }, [popup]);

  async function update(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/settings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      apply(body);
      setPopup({ ok: true, text: 'Updated successfully!' });
    } catch (err) {
      setPopup({ ok: false, text: err.message || 'Update failed.' });
    }
    setSaving(false);
  }

  return (
    <div className="a-page">
      {popup && <div className={`a-toast ${popup.ok ? '' : 'error'}`} role="status">{popup.ok ? '✓' : '✕'} {popup.text}</div>}
      <form className="a-panel" onSubmit={update}>
        <div className="a-panel-head"><Icon name="settings" size={18} /> {section.title}
          <Link href="/admin/website-setting" className="a-back">← Back</Link>
        </div>
        <div className={`a-panel-body a-set-grid cols-${section.columns}`}>
          {!values && <p>Loading...</p>}
          {values && section.fields.map((f) => {
            const hasSaved = savedSecrets.includes(f.key);
            const Input = f.secret ? PasswordInput : 'input';
            return (
              <div className="a-field" key={f.key}>
                <label htmlFor={f.key}>{f.label}{f.required && <span className="a-req"> *</span>}</label>
                <Input
                  id={f.key}
                  type={f.secret ? undefined : f.type}
                  {...(f.mobile && { inputMode: 'numeric', maxLength: 10, pattern: f.unset ? `${f.unset}|[0-9]{10}` : '[0-9]{10}', title: 'Enter a 10-digit mobile number', onInput: digitsOnly })}
                  min={f.type === 'number' ? 0 : undefined}
                  step={f.type === 'number' ? 'any' : undefined}
                  required={f.type === 'number' || (f.required && !hasSaved)}
                  autoComplete={f.secret ? 'new-password' : 'off'}
                  placeholder={hasSaved ? 'Saved. Leave blank to keep it' : ''}
                  value={values[f.key]}
                  onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
                />
              </div>
            );
          })}
        </div>
        <div className="a-set-foot">
          <button type="submit" className="btn" disabled={!values || saving}>{saving ? 'Updating...' : 'Update'}</button>
        </div>
      </form>
    </div>
  );
}

export default function SettingsPage() {
  const id = useRouter().query.section;
  const section = id && Object.hasOwn(settingsSections, id) ? settingsSections[id] : null;

  return (
    <AdminLayout active="/admin/website-setting">
      {section
        ? <SettingsForm key={id} id={id} section={section} />
        : id && <div className="a-page">This settings page does not exist.</div>}
    </AdminLayout>
  );
}
