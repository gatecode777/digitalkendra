import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import AdminLayout, { useAdminNote } from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';
import PasswordInput from '../../../components/PasswordInput';
import { emailProps, mobileProps } from '../../../lib/validation';

function genId() {
  return 'UID' + String(Math.floor(Math.random() * 100000)).padStart(5, '0');
}

export default function AddUser() {
  const setNote = useAdminNote();
  const router = useRouter();
  const editId = router.query.id;
  const isEdit = Boolean(editId);

  const [userId, setUserId] = useState(genId());
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', walletBalance: '0', role: '' });

  useEffect(() => {
    if (!editId) return;
    fetch(`/api/users/${editId}`)
      .then((r) => r.json())
      .then((u) => {
        setUserId(u.uid);
        setForm({ fullName: u.fullName, email: u.email, phone: u.phone, walletBalance: String(u.walletBalance), role: u.role });
      })
      .catch(() => setNote('Could not load this user.'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editId]);

  function change(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const password = data.get('password');
    setBusy(true);
    try {
      if (isEdit) {
        const payload = {
          fullName: data.get('fullName'),
          email: data.get('email'),
          phone: data.get('phone'),
          walletBalance: data.get('walletBalance'),
          role: data.get('role')
        };
        if (password) payload.password = password;
        const res = await fetch(`/api/users/${editId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const body = await res.json();
        if (!res.ok) throw new Error(body.error || 'Could not save changes.');
        router.push('/admin/users/list');
        return;
      }

      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: userId,
          fullName: data.get('fullName'),
          email: data.get('email'),
          phone: data.get('phone'),
          password,
          walletBalance: data.get('walletBalance'),
          role: data.get('role')
        })
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'Could not add user.');
      setNote('User successfully added.');
      form.reset();
      setUserId(genId());
      setForm({ fullName: '', email: '', phone: '', walletBalance: '0', role: '' });
    } catch (err) {
      setNote(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <AdminLayout active="/admin/users/add">
        <div className="a-page"><div className="a-panel"><div className="a-panel-body">Loading...</div></div></div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout active="/admin/users/add">
      <div className="a-page">
        <div className="a-panel">
          <div className="a-panel-head"><Icon name="userPlus" /> {isEdit ? 'Edit User' : 'Add User'}</div>
          <form className="a-panel-body" onSubmit={submit}>
            <div className="a-form-grid" style={{ marginBottom: 18 }}>
              <div className="a-field"><label>Full Name</label><input name="fullName" placeholder="Full name" value={form.fullName} onChange={change} required /></div>
              <div className="a-field">
                <label>User ID</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input value={userId} readOnly />
                  {!isEdit && <button type="button" className="icon-btn-plain" onClick={() => setUserId(genId())} aria-label="Regenerate"><Icon name="rotate" size={16} /></button>}
                </div>
              </div>
            </div>
            <div className="a-form-grid" style={{ marginBottom: 18 }}>
              <div className="a-field"><label>Email</label><input name="email" {...emailProps} placeholder="name@example.com" value={form.email} onChange={change} required /></div>
              <div className="a-field"><label>Mobile</label><input name="phone" {...mobileProps} placeholder="10 digit mobile number" value={form.phone} onChange={change} required /></div>
            </div>
            <div className="a-form-grid" style={{ marginBottom: 18 }}>
              <div className="a-field">
                <label>Password{isEdit ? ' (leave blank to keep current)' : ''}</label>
                <PasswordInput name="password" minLength={6} required={!isEdit} />
              </div>
              <div className="a-field"><label>Wallet Balance</label><input name="walletBalance" type="number" min="0" value={form.walletBalance} onChange={change} /></div>
            </div>
            <div className="a-form-grid" style={{ marginBottom: 20 }}>
              <div className="a-field">
                <label>User Role</label>
                <select name="role" value={form.role} onChange={change} required>
                  <option value="" disabled>Select Role</option>
                  <option value="operator">Operator</option>
                  <option value="retailer">Retailer</option>
                  <option value="distributor">Distributor</option>
                  <option value="master_distributor">Master Distributor</option>
                </select>
              </div>
              <div className="a-field"><label>Created By</label><input value="ADMIN" readOnly /></div>
            </div>
            <button type="submit" className="btn" disabled={busy}>{busy ? 'Saving...' : isEdit ? 'Save Changes' : 'Submit'}</button>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
