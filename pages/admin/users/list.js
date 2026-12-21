import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import AdminLayout, { useAdminNote } from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';
import Modal from '../../../components/Modal';
import { copyRows, downloadCsv } from '../../../lib/exportTable';
import { roleLabel } from '../../../lib/roles';

// status: [pill colour, label, toggle button]
const statusLook = { active: ['ok', 'Active', 'Block'], inactive: ['bad', 'Blocked', 'Unblock'], pending: ['wait', 'Pending', 'Activate'] };

// The line under the question in the popup.
function askingNote({ status, payment }) {
  if (status === 'active') return 'They will not be able to use the user panel until you unblock them.';
  if (status === 'inactive') return 'They will be able to log in and use the user panel again.';
  return payment?.utr
    ? `Check that ₹${payment.amount} with UTR ${payment.utr} has reached your account.`
    : 'This user has not sent any payment details yet.';
}

export default function UserList() {
  const setNote = useAdminNote();
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [asking, setAsking] = useState(null); // the user whose Block / Unblock / Activate popup is open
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
    setAsking(null);
    const res = await fetch(`/api/users/${user._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus })
    });
    if (!res.ok) { setNote('Could not update status.'); return; }
    const updated = await res.json();
    setUsers((list) => list.map((u) => (u._id === updated._id ? { ...updated, payment: u.payment && user.status === 'pending' ? { ...u.payment, status: 'success' } : u.payment } : u)));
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
      ['S/No', 'User ID', 'Mobile No', 'Name', 'Email ID', 'Wallet', 'User Type', 'Status', 'UTR Number'],
      ...found.map((u, i) => [i + 1, u.uid, u.phone, u.fullName, u.email, u.walletBalance, roleLabel[u.role] || u.role, u.status, u.payment?.utr || ''])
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
                <tr><th>S/No</th><th>User ID</th><th>Mobile No</th><th>Name</th><th>Email ID</th><th>Wallet</th><th>User Type</th><th>Status</th><th>UTR Number</th><th className="no-print">Screenshot</th><th className="no-print">Toggle</th><th className="no-print">Action</th></tr>
              </thead>
              <tbody>
                {loading && <tr><td colSpan={12} className="a-empty">Loading...</td></tr>}
                {!loading && users.length === 0 && <tr><td colSpan={12} className="a-empty">No users yet — add one from "Add User".</td></tr>}
                {users.length > 0 && found.length === 0 && <tr><td colSpan={12} className="a-empty">No user matches your search.</td></tr>}
                {found.map((u, i) => (
                  <tr key={u._id}>
                    <td>{i + 1}</td>
                    <td>{u.uid}</td>
                    <td>{u.phone}</td>
                    <td>{u.fullName}</td>
                    <td>{u.email}</td>
                    <td><span className="pill info">₹{u.walletBalance}</span></td>
                    <td><span className={`pill ${u.role === 'operator' ? 'info' : 'violet'}`}>{roleLabel[u.role] || u.role}</span></td>
                    <td><span className={`pill ${statusLook[u.status][0]}`}>{statusLook[u.status][1]}</span></td>
                    <td>{u.payment?.utr || '-'}</td>
                    <td className="no-print">{u.payment?.hasScreenshot ? <a href={`/api/payments/${u.payment.id}`} target="_blank" rel="noreferrer">View Screenshot</a> : '-'}</td>
                    <td className="no-print"><button type="button" data-toggle="" className={`btn xs ${u.status === 'active' ? 'red' : 'green'}`} onClick={() => setAsking(u)}>{statusLook[u.status][2]}</button></td>
                    <td className="no-print">
                      <div className="row-actions">
                        <button type="button" className="btn xs blue" onClick={() => router.push(`/admin/users/letter?id=${u._id}`)}><Icon name="fileCheck" size={13} /> Approval Letter</button>
                        <button type="button" className="icon-btn-plain" onClick={() => router.push(`/admin/users/add?id=${u._id}`)} aria-label="Edit"><Icon name="edit" size={15} /></button>
                        <button type="button" className="icon-btn-plain" onClick={() => remove(u)} aria-label="Delete"><Icon name="trash" size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {asking && (
        <Modal small onClose={() => setAsking(null)}>
          <div className="alert">
            <h2>Do you want to {statusLook[asking.status][2].toLowerCase()} this user?</h2>
            <p><b>{asking.fullName}</b> ({asking.uid})</p>
            <p>{askingNote(asking)}</p>
            <div className="confirm-actions">
              <button type="button" className={`btn ${asking.status === 'active' ? 'red' : 'green'}`} onClick={() => toggle(asking)}>Yes, {statusLook[asking.status][2]}</button>
              <button type="button" className="btn ghost" onClick={() => setAsking(null)} autoFocus>Cancel</button>
            </div>
          </div>
        </Modal>
      )}
    </AdminLayout>
  );
}
