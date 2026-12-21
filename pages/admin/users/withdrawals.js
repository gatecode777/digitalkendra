import { useEffect, useState } from 'react';
import AdminLayout, { useAdminNote } from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';
import RowActions from '../../../components/RowActions';
import EditModal from '../../../components/EditModal';
import { sendRow } from '../../../lib/sendRow';
import { withdrawalFields } from '../../../lib/withdrawalFields';

export default function Withdrawals() {
  const setNote = useAdminNote();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState({});
  const [editing, setEditing] = useState(null);

  const load = () => fetch('/api/withdrawals')
    .then((r) => r.json())
    .then(setRows)
    .catch(() => setNote('Could not load withdrawal requests.'))
    .finally(() => setLoading(false));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save(values) {
    const failed = await sendRow(`/api/withdrawals/${editing._id}`, 'PATCH', values);
    if (failed) return failed;
    setEditing(null);
    load();
    return '';
  }

  async function remove(row) {
    if (!window.confirm(`Delete the ₹${row.amount} withdrawal request? This cannot be undone.`)) return;
    const failed = await sendRow(`/api/withdrawals/${row._id}`, 'DELETE');
    if (failed) setNote(failed);
    load();
  }

  async function act(id, status) {
    const res = await fetch(`/api/withdrawals/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (!res.ok) { setNote((await res.json().catch(() => null))?.error || 'Could not update this request.'); return; }
    const updated = await res.json();
    setRows((list) => list.map((r) => (r._id === id ? { ...updated, mine: r.mine } : r)));
    setNote(`Request marked ${status}.`);
  }

  async function sendReply(id) {
    const adminReply = reply[id];
    if (!adminReply) return;
    const res = await fetch(`/api/withdrawals/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adminReply })
    });
    if (!res.ok) { setNote('Could not send reply.'); return; }
    const updated = await res.json();
    setRows((list) => list.map((r) => (r._id === id ? { ...updated, mine: r.mine } : r)));
    setNote('Reply successfully saved.');
  }

  return (
    <AdminLayout active="/admin/users/withdrawals">
      <div className="a-page">
        <div className="a-panel">
          <div className="a-panel-head"><Icon name="dollar" /> Admin Withdrawal Requests</div>
          <div className="a-table-wrap">
            <table className="a-table">
              <thead><tr><th>User ID</th><th>Method</th><th>Details</th><th>Amount</th><th>Status</th><th>Reply</th><th>Action</th></tr></thead>
              <tbody>
                {loading && <tr><td colSpan={7} className="a-empty">Loading...</td></tr>}
                {!loading && rows.length === 0 && <tr><td colSpan={7} className="a-empty">No withdrawal requests yet.</td></tr>}
                {rows.map((r) => (
                  <tr key={r._id}>
                    <td>{r.user?.uid}</td>
                    <td>{r.method}</td>
                    <td>{r.upiOrAccountDetails}</td>
                    <td><span className="pill info">₹{r.amount}</span></td>
                    <td><span className={`pill ${r.status === 'approved' ? 'ok' : r.status === 'rejected' ? 'bad' : 'wait'}`}>{r.status}</span></td>
                    <td>
                      <div className="a-reply-box">
                        <input placeholder="Type reply..." value={reply[r._id] ?? r.adminReply ?? ''} onChange={(e) => setReply((m) => ({ ...m, [r._id]: e.target.value }))} />
                        <button type="button" className="btn xs blue" onClick={() => sendReply(r._id)}>Send</button>
                      </div>
                    </td>
                    <td><div className="row-actions">
                      <RowActions onEdit={() => setEditing(r)} onDelete={() => remove(r)} disabled={!r.mine || r.status === 'approved'} />
                      {r.status !== 'pending' ? null : (
                        <>
                          <button type="button" className="btn xs green" onClick={() => window.confirm(`Approve? ₹${r.amount} will be taken out of the wallet.`) && act(r._id, 'approved')}>Approve</button>
                          <button type="button" className="btn xs red" onClick={() => act(r._id, 'rejected')}>Reject</button>
                        </>
                      )}
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {editing && <EditModal title="Edit Withdrawal Request" fields={withdrawalFields} values={editing} onSave={save} onClose={() => setEditing(null)} />}
    </AdminLayout>
  );
}
