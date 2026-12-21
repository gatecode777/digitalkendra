import { useEffect, useState } from 'react';
import AdminLayout, { useAdminNote } from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';

const purposeLabel = { wallet: 'Wallet top-up', software: 'Software recharge', activation: 'Service activation', service: 'Service application', registration: 'New registration', location: 'Location verification' };

function History() {
  const note = useAdminNote();
  const [rows, setRows] = useState(null);
  const [query, setQuery] = useState('');

  async function load() {
    const res = await fetch('/api/recharges').catch(() => null);
    if (!res?.ok) note('Could not load the recharge history.');
    setRows(res?.ok ? await res.json() : []);
  }

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function mark(row, status) {
    const amount = `₹${row.amount}`;
    if (status === 'success' && !window.confirm(`Have you received ${amount} for order ${row.orderId}?${row.utr ? ` UTR ${row.utr}.` : ' No UTR number has been sent.'}${row.purpose === 'wallet' ? ' It will be added to the wallet.' : ''}${row.purpose === 'registration' ? ' The account will be activated.' : ''}`)) return;
    const res = await fetch(`/api/recharges/${row._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    }).catch(() => null);
    if (!res?.ok) note('Could not change this recharge.');
    load();
  }

  const found = rows?.filter((r) => `${r.user?.fullName} ${r.user?.phone} ${r.user?.email} ${r.orderId} ${r.status} ${r.utr}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <>
      <div className="a-toolbar">
        <div className="a-search-box"><Icon name="search" size={16} /><input placeholder="Search by mobile, email, order ID, UTR or status" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
      </div>
      <div className="a-table-wrap">
        <table className="a-table">
          <thead><tr><th>#</th><th>Name</th><th>Mobile</th><th>Email</th><th>Amount</th><th>Order ID</th><th>UTR</th><th>Screenshot</th><th>For</th><th>Status</th><th>Recharge Date</th><th>Action</th></tr></thead>
          <tbody>
            {!found?.length && <tr><td colSpan={12} className="a-empty">{rows ? 'No recharges yet.' : 'Loading...'}</td></tr>}
            {found?.map((r, i) => (
              <tr key={r._id}>
                <td>{i + 1}</td><td>{r.user?.fullName || 'ADMIN'}</td><td>{r.user?.phone || '-'}</td><td>{r.user?.email || '-'}</td>
                <td>₹{r.amount}</td><td>{r.orderId}</td><td>{r.utr || '-'}</td><td>{r.screenshot?.mime ? <a href={`/api/payments/${r._id}`} target="_blank" rel="noreferrer">View Screenshot</a> : '-'}</td><td>{purposeLabel[r.purpose]}</td>
                <td><span className={`pill ${r.status === 'success' ? 'ok' : r.status === 'rejected' ? 'bad' : 'wait'}`}>{r.status}</span></td>
                <td>{new Date(r.createdAt).toLocaleString('en-IN')}</td>
                <td>
                  {r.status === 'pending' && (
                    <>
                      <button type="button" className="btn xs green" onClick={() => mark(r, 'success')}>Success</button>
                      {' '}<button type="button" className="btn xs red" onClick={() => mark(r, 'rejected')}>Reject</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function RechargeHistory() {
  return (
    <AdminLayout active="/admin/users/recharge-history">
      <div className="a-page">
        <div className="a-panel">
          <div className="a-panel-head"><Icon name="clock" /> Recharge History (Admin View)</div>
          <History />
        </div>
      </div>
    </AdminLayout>
  );
}
