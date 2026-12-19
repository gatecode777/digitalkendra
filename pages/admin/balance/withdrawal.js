import { useEffect, useState } from 'react';
import AdminLayout, { useAccount, useAdminNote } from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';
import RowActions from '../../../components/RowActions';
import EditModal from '../../../components/EditModal';
import { sendRow } from '../../../lib/sendRow';

const editFields = [
  { key: 'amount', label: 'Amount', required: true, type: 'number', min: 1 },
  { key: 'method', label: 'Withdraw Method', required: true, options: ['UPI', 'Bank Transfer'] }
];

// A user can change their own request until the admin has handled it.
function ActionCell({ row, onEdit, onDelete }) {
  if (useAccount().admin) return null;
  return <td>{row.status === 'pending' ? <RowActions onEdit={onEdit} onDelete={onDelete} /> : '-'}</td>;
}

function ActionHead() {
  return useAccount().admin ? null : <th>Action</th>;
}

function UidField() {
  const account = useAccount();
  return (
    <div className="a-field">
      <label>User ID *</label>
      <input name="uid" placeholder="e.g. UID10001" required readOnly={!account.admin} defaultValue={account.admin ? '' : account.uid} />
    </div>
  );
}

export default function BalanceWithdrawal() {
  const setNote = useAdminNote();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);

  function load() {
    fetch('/api/withdrawals')
      .then((r) => r.json())
      .then(setRows)
      .catch(() => setNote('Could not load withdrawal history.'))
      .finally(() => setLoading(false));
  }

  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const uid = data.get('uid');
    const amount = data.get('amount');
    const method = data.get('method');
    if (!uid || !amount || !method) { setNote('Enter a User ID, amount and withdraw method.'); return; }
    setBusy(true);
    try {
      const res = await fetch('/api/withdrawals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid, amount, method })
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'Could not submit request.');
      setNote('Withdrawal request successfully submitted.');
      form.reset();
      load();
    } catch (err) {
      setNote(err.message);
    } finally {
      setBusy(false);
    }
  }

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

  return (
    <AdminLayout active="/admin/balance/withdrawal">
      <div className="a-page">
        <div className="a-panel">
          <div className="a-panel-head"><Icon name="dollar" /> Withdrawal Request</div>
          <form className="a-panel-body" onSubmit={submit}>
            <div className="a-form-grid" style={{ marginBottom: 18 }}>
              <UidField />
              <div className="a-field"><label>Amount *</label><input name="amount" type="number" min="1" placeholder="Enter amount" required /></div>
              <div className="a-field">
                <label>Withdraw Method *</label>
                <select name="method" defaultValue="" required>
                  <option value="" disabled>Select</option>
                  <option value="UPI">UPI</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn green" disabled={busy}><Icon name="send" size={15} /> {busy ? 'Submitting...' : 'Submit Request'}</button>
          </form>
        </div>

        <div className="a-panel">
          <div className="a-panel-head"><Icon name="rotate" /> Withdrawal History</div>
          <div className="a-table-wrap">
            <table className="a-table">
              <thead><tr><th>User</th><th>Method</th><th>Details</th><th>Amount</th><th>Status</th><th>Date</th><ActionHead /></tr></thead>
              <tbody>
                {loading && <tr><td colSpan={6} className="a-empty">Loading...</td></tr>}
                {!loading && rows.length === 0 && <tr><td colSpan={6} className="a-empty">No records found.</td></tr>}
                {rows.map((r) => (
                  <tr key={r._id}>
                    <td>{r.user?.uid}</td>
                    <td>{r.method}</td><td>{r.upiOrAccountDetails}</td><td>₹{r.amount}</td>
                    <td><span className={`pill ${r.status === 'approved' ? 'ok' : r.status === 'rejected' ? 'bad' : 'wait'}`}>{r.status}</span></td>
                    <td>{new Date(r.createdAt).toLocaleString()}</td>
                    <ActionCell row={r} onEdit={() => setEditing(r)} onDelete={() => remove(r)} />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {editing && <EditModal title="Edit Withdrawal Request" fields={editFields} values={editing} onSave={save} onClose={() => setEditing(null)} />}
    </AdminLayout>
  );
}
