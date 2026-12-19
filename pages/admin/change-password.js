import { useState } from 'react';
import { useRouter } from 'next/router';
import AdminLayout from '../../components/AdminLayout';
import Icon from '../../components/Icon';
import PasswordInput from '../../components/PasswordInput';

const fields = [
  ['current', 'Current Password', 'current-password'],
  ['next', 'New Password', 'new-password'],
  ['confirm', 'Confirm New Password', 'new-password']
];

export default function ChangePassword() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    if (values.next !== values.confirm) { setError('The two new passwords do not match.'); return; }
    setBusy(true);
    setError('');
    const res = await fetch('/api/password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values)
    }).catch(() => null);
    if (res?.ok) { router.push('/login?changed=1'); return; }
    const body = await res?.json().catch(() => null);
    setError(body?.error || 'Could not change the password. Please try again.');
    setBusy(false);
  }

  return (
    <AdminLayout active="/admin/change-password">
      <div className="a-page">
        <div className="a-panel" style={{ maxWidth: 520, margin: '0 auto' }}>
          <div className="a-panel-head"><Icon name="key" /> Change Password</div>
          <form className="a-panel-body" onSubmit={submit}>
            {fields.map(([name, label, autoComplete]) => (
              <div className="a-field" key={name} style={{ marginBottom: 16 }}>
                <label htmlFor={name}>{label}</label>
                <PasswordInput id={name} name={name} autoComplete={autoComplete} minLength={name === 'current' ? undefined : 6} required />
              </div>
            ))}
            {error && <p className="a-pan-error" role="alert" style={{ marginBottom: 12 }}>{error}</p>}
            <button type="submit" className="btn block" disabled={busy}>{busy ? 'Saving...' : 'Change Password'}</button>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
