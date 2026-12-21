import { useEffect, useState } from 'react';
import Link from 'next/link';
import AdminLayout, { useAccount, useAdminNote } from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';
import Modal from '../../../components/Modal';
import { usePaymentActions } from '../../../components/usePaymentActions';
import RowActions from '../../../components/RowActions';

// Inside AdminLayout, so that it knows whether the admin is looking.
function History() {
  const { admin } = useAccount();
  const setNote = useAdminNote();
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState([]); // Add Fund payments that are not added yet
  const [asking, setAsking] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => Promise.all(['/api/transactions', '/api/recharges'].map((url) => fetch(url).then((r) => (r.ok ? r.json() : Promise.reject()))))
    .then(([transactions, payments]) => {
      setRows(transactions);
      setRequests(payments.filter((p) => p.purpose === 'wallet' && p.status === 'pending'));
    })
    .catch(() => setNote('Could not load wallet history.'))
    .finally(() => setLoading(false));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { actions, popup } = usePaymentActions(load, setNote);

  async function addFund(request) {
    setBusy(true);
    const res = await fetch(`/api/recharges/${request._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'success' })
    }).catch(() => null);
    const body = await res?.json().catch(() => null);
    await load();
    setBusy(false);
    setAsking(null);
    setNote(res?.ok ? `₹${request.amount} added to ${request.user?.fullName}'s wallet.` : body?.error || 'Could not add the fund.');
  }

  const matches = (text) => text.toLowerCase().includes(query.toLowerCase());
  const waiting = requests.filter((r) => matches(`Add Fund Request ${r.user?.fullName || ''} ${r.utr || ''}`));
  const filtered = rows.filter((r) => matches(`${r.note || ''} ${r.user?.fullName || ''}`));
  const columns = 12;

  return (
    <>
      <div className="a-page">
        <div className="a-panel">
          <div className="a-panel-head"><Icon name="rotate" /> My Wallet History</div>
          <div className="a-toolbar">
            <div className="a-search-box"><Icon name="search" size={16} /><input placeholder="Search by service or name" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
            <button type="button" className="btn"><Icon name="search" size={15} /> Search</button>
          </div>
          <div className="a-table-wrap">
            <table className="a-table">
              <thead><tr><th>ID</th><th>Service</th><th>Customer Name</th><th>User ID</th><th>UTR Number</th><th>Screenshot</th><th>Old Balance</th><th>Amount</th><th>New Balance</th><th>Type</th><th>Date</th><th>Action</th></tr></thead>
              <tbody>
                {loading && <tr><td colSpan={columns} className="a-empty">Loading...</td></tr>}
                {!loading && filtered.length === 0 && waiting.length === 0 && <tr><td colSpan={columns} className="a-empty">No wallet history found.</td></tr>}
                {waiting.map((r, i) => (
                  <tr key={r._id}>
                    <td>{i + 1}</td>
                    <td>Add Fund Request</td>
                    <td>{r.user?.fullName || '-'}</td>
                    <td>{r.user?.uid || '-'}</td>
                    <td>{r.utr || '-'}</td>
                    <td>{r.screenshot?.mime ? <a href={`/api/payments/${r._id}`} target="_blank" rel="noreferrer">View Screenshot</a> : '-'}</td>
                    <td>-</td>
                    <td><span className="pill info">₹{r.amount}</span></td>
                    <td>-</td>
                    <td>
                      <span className="pill wait">Pending</span>
                      {r.pay && <Link className="btn xs green" style={{ display: 'table', marginTop: 6 }} href={{ pathname: '/payment', query: { for: 'wallet', amount: r.amount, ...r.pay } }}>Send details</Link>}
                    </td>
                    <td>{new Date(r.createdAt).toLocaleString()}</td>
                    <td>
                      {admin && <><button type="button" className="btn xs green" onClick={() => setAsking(r)}>Add Fund</button>{' '}</>}
                      {actions(r)}
                    </td>
                  </tr>
                ))}
                {filtered.map((r, i) => (
                  <tr key={r._id}>
                    <td>{waiting.length + i + 1}</td>
                    <td>{r.service?.itemName || r.note || '-'}</td>
                    <td>{r.user?.fullName || '-'}</td>
                    <td>{r.user?.uid || '-'}</td>
                    <td>-</td>
                    <td>-</td>
                    <td>₹{r.oldBalance}</td>
                    <td><span className={`pill ${r.type === 'credit' ? 'ok' : 'bad'}`}>{r.type === 'credit' ? '+' : '-'}₹{r.amount}</span></td>
                    <td>₹{r.newBalance}</td>
                    <td><span className={`pill ${r.type === 'credit' ? 'ok' : 'info'}`}>{r.type === 'credit' ? 'Credit' : 'Debit'}</span></td>
                    <td>{new Date(r.createdAt).toLocaleString()}</td>
                    {/* Money already moved: this history cannot be edited or deleted. */}
                    <td><RowActions disabled /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {popup}
      {asking && (
        <Modal small onClose={() => setAsking(null)}>
          <div className="alert">
            <h2>Add fund to this user?</h2>
            <p><b>Name:</b> {asking.user?.fullName || '-'}<br />
              <b>User ID:</b> {asking.user?.uid || '-'}<br />
              <b>Mobile:</b> {asking.user?.phone || '-'}<br />
              <b>Email:</b> {asking.user?.email || '-'}<br />
              <b>Amount:</b> ₹{asking.amount}<br />
              <b>UTR Number:</b> {asking.utr || 'Not sent'}<br />
              <b>Date:</b> {new Date(asking.createdAt).toLocaleString()}</p>
            {asking.screenshot?.mime && <p><a href={`/api/payments/${asking._id}`} target="_blank" rel="noreferrer">View payment screenshot</a></p>}
            <p>{asking.utr ? 'Add only after the money has reached your account.' : 'This user has not sent any payment details. Check your account before adding.'}</p>
            <div className="confirm-actions">
              <button type="button" className="btn green" disabled={busy} onClick={() => addFund(asking)}>{busy ? 'Adding...' : 'Add Fund'}</button>
              <button type="button" className="btn ghost" onClick={() => setAsking(null)}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

export default function BalanceHistory() {
  return (
    <AdminLayout active="/admin/balance/history">
      <History />
    </AdminLayout>
  );
}
