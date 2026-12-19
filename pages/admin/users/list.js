import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import AdminLayout, { useAdminNote } from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';
import { copyRows, downloadCsv } from '../../../lib/exportTable';
import { roleLabel } from '../../../lib/roles';

export default function UserList() {
  const setNote = useAdminNote();
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const found = users.filter((u) => `${u.fullName} ${u.email} ${u.uid} ${u.phone}`.toLowerCase().includes(query.trim().toLowerCase()));

  useEffect(() => {
    fetch('/api/users')
      .then((r) => r.json())
      .then((data) => setUsers(data))
      .catch(() => setNote('Could not load users.'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function toggle(user) {
    // 'inactive' is a blocked user: they cannot log in, and an open session stops working.
    const nextStatus = user.status === 'active' ? 'inactive' : 'active';
    if (nextStatus === 'inactive' && !window.confirm(`Block user ${user.uid}? They will not be able to use the user panel until you unblock them.`)) return;
    const res = await fetch(`/api/users/${user._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus })
    });
    if (!res.ok) { setNote('Could not update status.'); return; }
    const updated = await res.json();
    setUsers((list) => list.map((u) => (u._id === updated._id ? updated : u)));
  }

  async function remove(user) {
    if (!window.confirm(`Delete user ${user.uid}? Their requests, files, PAN applications, complaints, ID card applications and withdrawals are deleted too. This cannot be undone.`)) return;
    const res = await fetch(`/api/users/${user._id}`, { method: 'DELETE' });
    if (!res.ok) { setNote('Could not delete this user.'); return; }
    setUsers((list) => list.filter((u) => u._id !== user._id));
    setNote(`User ${user.uid} deleted.`);
  }

  // Exports and printing use the rows the search is showing.
  async function exportAs(label) {
    if (label === 'PDF' || label === 'Print') { window.print(); return; }
    const rows = [
      ['S/No', 'User ID', 'Mobile No', 'Name', 'Email ID', 'Wallet', 'User Type', 'Status'],
      ...found.map((u, i) => [i + 1, u.uid, u.phone, u.fullName, u.email, u.walletBalance, roleLabel[u.role] || u.role, u.status])
    ];
    if (label !== 'Copy') { downloadCsv(label === 'Excel' ? 'users-excel.csv' : 'users.csv', rows); return; }
    try {
      await copyRows(rows);
      setNote(`${found.length} users copied.`);
    } catch {
      setNote('Could not copy. Use CSV instead.');
    }
  }

  return (
    <AdminLayout active="/admin/users/list">
      <div className="a-page">
        <div className="a-panel">
          <div className="a-panel-head"><Icon name="users" /> All User Admin List</div>
          <div className="a-toolbar">
            <div className="a-search-box"><Icon name="search" size={16} /><input placeholder="Search users by name, email, ID..." value={query} onChange={(e) => setQuery(e.target.value)} /></div>
            <div className="btn-group">
              {['Copy', 'CSV', 'Excel', 'PDF', 'Print'].map((label) => (
                <button key={label} type="button" className="btn xs outline-dark" onClick={() => exportAs(label)}>{label}</button>
              ))}
            </div>
          </div>
          <div className="a-table-wrap">
            <table className="a-table">
              <thead>
                <tr><th>S/No</th><th>User ID</th><th>Mobile No</th><th>Name</th><th>Email ID</th><th>Wallet</th><th>User Type</th><th>Status</th><th className="no-print">Toggle</th><th className="no-print">Action</th></tr>
              </thead>
              <tbody>
                {loading && <tr><td colSpan={10} className="a-empty">Loading...</td></tr>}
                {!loading && users.length === 0 && <tr><td colSpan={10} className="a-empty">No users yet — add one from "Add User".</td></tr>}
                {users.length > 0 && found.length === 0 && <tr><td colSpan={10} className="a-empty">No user matches your search.</td></tr>}
                {found.map((u, i) => (
                  <tr key={u._id}>
                    <td>{i + 1}</td>
                    <td>{u.uid}</td>
                    <td>{u.phone}</td>
                    <td>{u.fullName}</td>
                    <td>{u.email}</td>
                    <td><span className="pill info">₹{u.walletBalance}</span></td>
                    <td><span className={`pill ${u.role === 'operator' ? 'info' : 'violet'}`}>{roleLabel[u.role] || u.role}</span></td>
                    <td><span className={`pill ${u.status === 'active' ? 'ok' : 'bad'}`}>{u.status === 'active' ? 'Active' : 'Blocked'}</span></td>
                    <td className="no-print"><button type="button" className={`btn xs ${u.status === 'active' ? 'red' : 'green'}`} onClick={() => toggle(u)}>{u.status === 'active' ? 'Block' : 'Unblock'}</button></td>
                    <td className="no-print" style={{ display: 'flex', gap: 8 }}>
                      <button type="button" className="btn xs blue" onClick={() => router.push(`/admin/users/letter?id=${u._id}`)}><Icon name="fileCheck" size={13} /> Approval Letter</button>
                      <button type="button" className="icon-btn-plain" onClick={() => router.push(`/admin/users/add?id=${u._id}`)} aria-label="Edit"><Icon name="edit" size={15} /></button>
                      <button type="button" className="icon-btn-plain" onClick={() => remove(u)} aria-label="Delete"><Icon name="trash" size={15} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
