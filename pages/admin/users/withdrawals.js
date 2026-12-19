import { useEffect, useState } from 'react';
import AdminLayout, { useAdminNote } from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';

export default function Withdrawals() {
  const setNote = useAdminNote();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState({});

  useEffect(() => {
    fetch('/api/withdrawals')
      .then((r) => r.json())
      .then(setRows)
      .catch(() => setNote('Could not load withdrawal requests.'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function act(id, status) {
    const res = await fetch(`/api/withdrawals/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (!res.ok) { setNote('Could not update this request.'); return; }
    const updated = await res.json();
    setRows((list) => list.map((r) => (r._id === id ? updated : r)));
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
    setRows((list) => list.map((r) => (r._id === id ? updated : r)));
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
                    <td style={{ display: 'flex', gap: 8 }}>
                      <button type="button" className="btn xs green" onClick={() => act(r._id, 'approved')}>Approve</button>
                      <button type="button" className="btn xs red" onClick={() => act(r._id, 'rejected')}>Reject</button>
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
