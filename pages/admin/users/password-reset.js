import { useEffect, useState } from 'react';
import AdminLayout, { useAdminNote } from '../../../components/AdminLayout';
import Modal from '../../../components/Modal';
import Icon from '../../../components/Icon';
import PasswordInput from '../../../components/PasswordInput';

function Users() {
  const note = useAdminNote();
  const [rows, setRows] = useState(null);
  const [query, setQuery] = useState('');
  const [target, setTarget] = useState(null);

  useEffect(() => {
    fetch('/api/users')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setRows)
      .catch(() => { setRows([]); note('Could not load the users.'); });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function reset(e) {
    e.preventDefault();
    const password = new FormData(e.currentTarget).get('password');
    const res = await fetch(`/api/users/${target._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    }).catch(() => null);
    setTarget(null);
    note(res?.ok ? `New password saved for ${target.fullName}.` : 'Could not reset the password.');
  }

  const found = rows?.filter((u) => `${u.uid} ${u.phone} ${u.fullName}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <>
      <div className="a-toolbar">
        <div className="a-search-box"><Icon name="search" size={16} /><input placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
      </div>
      <div className="a-table-wrap">
        <table className="a-table">
          <thead><tr><th>S/No</th><th>User ID</th><th>Mobile No</th><th>Name</th><th>Reset Password</th></tr></thead>
          <tbody>
            {!found?.length && <tr><td colSpan={5} className="a-empty">{rows ? 'No users found.' : 'Loading...'}</td></tr>}
            {found?.map((u, i) => (
              <tr key={u._id}>
                <td>{i + 1}</td><td>{u.uid}</td><td>{u.phone}</td><td>{u.fullName}</td>
                <td><button type="button" className="btn xs blue" onClick={() => setTarget(u)}><Icon name="key" size={13} /> Reset Password</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {target && (
        <Modal onClose={() => setTarget(null)}>
          <form className="a-pan-card" onSubmit={reset}>
            <h2 className="a-pan-title">New password for {target.fullName}</h2>
            <div className="a-field">
              <label htmlFor="password">New Password</label>
              <PasswordInput id="password" name="password" minLength={6} autoComplete="new-password" required />
            </div>
            <button type="submit" className="btn block">Save</button>
            <button type="button" className="btn ghost" onClick={() => setTarget(null)}>Cancel</button>
          </form>
        </Modal>
      )}
    </>
  );
}

export default function PasswordReset() {
  return (
    <AdminLayout active="/admin/users/password-reset">
      <div className="a-page">
        <div className="a-panel">
          <div className="a-panel-head"><Icon name="lock" /> Forgot Password — User List</div>
          <Users />
        </div>
      </div>
    </AdminLayout>
  );
}
