import { useEffect, useState } from 'react';
import AdminLayout, { useAccount, useAdminNote } from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';
import RowActions from '../../../components/RowActions';
import EditModal from '../../../components/EditModal';
import Modal from '../../../components/Modal';
import { sendRow } from '../../../lib/sendRow';
import { minWithdrawal, withdrawalFields } from '../../../lib/withdrawalFields';

// Edit and Delete work for whoever made the request, until it is approved.
function ActionCell({ row, onEdit, onDelete, onWithdraw }) {
  const { admin } = useAccount();
  return (
    <td style={{ whiteSpace: 'nowrap' }}>
      {/* The admin pays the user, then takes the amount out of the wallet. */}
      {admin && row.status === 'pending' && <><button type="button" className="btn xs green" onClick={onWithdraw}>Withdraw</button>{' '}</>}
      <RowActions onEdit={onEdit} onDelete={onDelete} disabled={!row.mine || row.status === 'approved'} />
    </td>
  );
}

// Users have a minimum amount; the admin does not.
function AmountField() {
  const { admin } = useAccount();
  return (
    <div className="a-field">
      <label>Amount *</label>
      <input name="amount" type="number" min={admin ? 1 : minWithdrawal} placeholder={admin ? 'Enter amount' : `Minimum ₹${minWithdrawal}`} required />
    </div>
  );
}

function EditRequest(props) {
  const { admin } = useAccount();
  const fields = admin ? withdrawalFields : withdrawalFields.map((f) => (f.key === 'amount' ? { ...f, min: minWithdrawal } : f));
  return <EditModal title="Edit Withdrawal Request" fields={fields} {...props} />;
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
  const [asking, setAsking] = useState(null);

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
    const upiOrAccountDetails = data.get('upiOrAccountDetails');
    if (!uid || !amount || !method || !upiOrAccountDetails) { setNote('Enter a User ID, amount, withdraw method and UPI ID or bank details.'); return; }
    setBusy(true);
    try {
      const res = await fetch('/api/withdrawals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid, amount, method, upiOrAccountDetails })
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

  async function withdraw(row) {
    setBusy(true);
    const failed = await sendRow(`/api/withdrawals/${row._id}`, 'PATCH', { status: 'approved' });
    setBusy(false);
    setAsking(null);
    setNote(failed || `₹${row.amount} withdrawn from ${row.user?.fullName}'s wallet.`);
    load();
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
              <AmountField />
              <div className="a-field">
                <label>Withdraw Method *</label>
                <select name="method" defaultValue="" required>
                  <option value="" disabled>Select</option>
                  <option value="UPI">UPI</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>
              <div className="a-field"><label>UPI ID / Bank Details *</label><input name="upiOrAccountDetails" autoComplete="off" placeholder="UPI ID, or account number and IFSC" required /></div>
            </div>
            <button type="submit" className="btn green" disabled={busy}><Icon name="send" size={15} /> {busy ? 'Submitting...' : 'Submit Request'}</button>
          </form>
        </div>

        <div className="a-panel">
          <div className="a-panel-head"><Icon name="rotate" /> Withdrawal History</div>
          <div className="a-table-wrap">
            <table className="a-table">
              <thead><tr><th>User</th><th>Method</th><th>Details</th><th>Amount</th><th>Status</th><th>Date</th><th>Action</th></tr></thead>
              <tbody>
                {loading && <tr><td colSpan={7} className="a-empty">Loading...</td></tr>}
                {!loading && rows.length === 0 && <tr><td colSpan={7} className="a-empty">No records found.</td></tr>}
                {rows.map((r) => (
                  <tr key={r._id}>
                    <td>{r.user?.uid}</td>
                    <td>{r.method}</td><td>{r.upiOrAccountDetails}</td><td>₹{r.amount}</td>
                    <td><span className={`pill ${r.status === 'approved' ? 'ok' : r.status === 'rejected' ? 'bad' : 'wait'}`}>{r.status}</span></td>
                    <td>{new Date(r.createdAt).toLocaleString()}</td>
                    <ActionCell row={r} onEdit={() => setEditing(r)} onDelete={() => remove(r)} onWithdraw={() => setAsking(r)} />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {editing && <EditRequest values={editing} onSave={save} onClose={() => setEditing(null)} />}
      {asking && (
        <Modal small onClose={() => setAsking(null)}>
          <div className="alert">
            <h2>Withdraw from this user?</h2>
            <p><b>Name:</b> {asking.user?.fullName || '-'}<br />
              <b>User ID:</b> {asking.user?.uid || '-'}<br />
              <b>Mobile:</b> {asking.user?.phone || '-'}<br />
              <b>Email:</b> {asking.user?.email || '-'}<br />
              <b>Wallet Balance:</b> ₹{asking.user?.walletBalance ?? 0}<br />
              <b>Amount:</b> ₹{asking.amount}<br />
              <b>{asking.method}:</b> {asking.upiOrAccountDetails}<br />
              <b>Date:</b> {new Date(asking.createdAt).toLocaleString()}</p>
            <p>Send the money first. This takes ₹{asking.amount} out of the wallet.</p>
            <div className="confirm-actions">
              <button type="button" className="btn red" disabled={busy} onClick={() => withdraw(asking)}>{busy ? 'Withdrawing...' : 'Withdraw'}</button>
              <button type="button" className="btn ghost" onClick={() => setAsking(null)}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}
    </AdminLayout>
  );
}
