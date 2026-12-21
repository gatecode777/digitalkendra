import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAccount, useAdminNote } from './AdminLayout';
import Icon from './Icon';
import Modal from './Modal';
import { usePaymentActions } from './usePaymentActions';

const pill = { pending: 'wait', success: 'ok', rejected: 'bad' };
const label = { pending: 'Pending', success: 'Approved', rejected: 'Rejected' };

// Software recharge payments. The admin approves them; a user sees their own. Must be used inside AdminLayout.
export default function SoftwareRequests() {
  const { admin } = useAccount();
  const note = useAdminNote();
  const [rows, setRows] = useState(null);
  const [asking, setAsking] = useState(null); // { row, status } while the popup is open
  const [busy, setBusy] = useState(false);

  const load = () => fetch('/api/recharges')
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((list) => setRows(list.filter((r) => r.purpose === 'software')))
    .catch(() => { setRows([]); note('Could not load the recharge requests.'); });

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const { actions, popup } = usePaymentActions(load, note);

  async function mark({ row, status }) {
    setBusy(true);
    const res = await fetch(`/api/recharges/${row._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    }).catch(() => null);
    const body = await res?.json().catch(() => null);
    await load();
    setBusy(false);
    setAsking(null);
    note(res?.ok ? `Recharge ${row.orderId} ${label[status].toLowerCase()}.` : body?.error || 'Could not change this request.');
  }

  const columns = ['#', 'Name', 'User ID', 'Mobile', 'Amount', 'Order ID', 'UTR Number', ...(admin ? ['Screenshot'] : []), 'Status', 'Date', 'Action'];

  return (
    <div className="a-panel">
      <div className="a-panel-head"><Icon name="clock" /> {admin ? 'Software Recharge Requests' : 'My Software Recharge Requests'}</div>
      <div className="a-table-wrap">
        <table className="a-table">
          <thead><tr>{columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>
            {!rows?.length && <tr><td colSpan={columns.length} className="a-empty">{rows ? 'No requests yet.' : 'Loading...'}</td></tr>}
            {rows?.map((r, i) => (
              <tr key={r._id}>
                <td>{i + 1}</td>
                <td>{r.user?.fullName || 'ADMIN'}</td>
                <td>{r.user?.uid || '-'}</td>
                <td>{r.user?.phone || '-'}</td>
                <td>₹{r.amount}</td>
                <td>{r.orderId}</td>
                <td>{r.utr || '-'}</td>
                {admin && <td>{r.screenshot?.mime ? <a href={`/api/payments/${r._id}`} target="_blank" rel="noreferrer">View</a> : '-'}</td>}
                <td><span className={`pill ${pill[r.status]}`}>{label[r.status]}</span></td>
                <td>{new Date(r.createdAt).toLocaleString('en-IN')}</td>
                <td>
                  {admin && r.status === 'pending' && (
                    <>
                      <button type="button" className="btn xs green" onClick={() => setAsking({ row: r, status: 'success' })}>Approve</button>
                      {' '}<button type="button" className="btn xs red" onClick={() => setAsking({ row: r, status: 'rejected' })}>Reject</button>
                    </>
                  )}
                  {r.pay && <Link className="btn xs green" href={{ pathname: '/payment', query: { amount: r.amount, ...r.pay } }}>Send details</Link>}
                  {(r.pay || (admin && r.status === 'pending')) && ' '}
                  {actions(r)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {popup}
      {asking && (
        <Modal small onClose={() => setAsking(null)}>
          <div className="alert">
            <h2>{asking.status === 'success' ? 'Approve this recharge?' : 'Reject this recharge?'}</h2>
            <p><b>Name:</b> {asking.row.user?.fullName || 'ADMIN'}<br />
              <b>User ID:</b> {asking.row.user?.uid || '-'}<br />
              <b>Mobile:</b> {asking.row.user?.phone || '-'}<br />
              <b>Email:</b> {asking.row.user?.email || '-'}<br />
              <b>Amount:</b> ₹{asking.row.amount}<br />
              <b>UTR Number:</b> {asking.row.utr || 'Not sent'}<br />
              <b>Date:</b> {new Date(asking.row.createdAt).toLocaleString('en-IN')}</p>
            {asking.row.screenshot?.mime && <p><a href={`/api/payments/${asking.row._id}`} target="_blank" rel="noreferrer">View payment screenshot</a></p>}
            {asking.status === 'success' && <p>Approve only after the money has reached your account.</p>}
            <div className="confirm-actions">
              <button type="button" className={`btn ${asking.status === 'success' ? 'green' : 'red'}`} disabled={busy} onClick={() => mark(asking)}>{busy ? 'Saving...' : asking.status === 'success' ? 'Approve' : 'Reject'}</button>
              <button type="button" className="btn ghost" onClick={() => setAsking(null)}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
