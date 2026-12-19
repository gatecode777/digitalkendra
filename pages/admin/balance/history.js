import { useEffect, useState } from 'react';
import AdminLayout, { useAdminNote } from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';

export default function BalanceHistory() {
  const setNote = useAdminNote();
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/transactions')
      .then((r) => r.json())
      .then(setRows)
      .catch(() => setNote('Could not load wallet history.'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = rows.filter((r) => `${r.note || ''} ${r.user?.fullName || ''}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <AdminLayout active="/admin/balance/history">
      <div className="a-page">
        <div className="a-panel">
          <div className="a-panel-head"><Icon name="rotate" /> My Wallet History</div>
          <div className="a-toolbar">
            <div className="a-search-box"><Icon name="search" size={16} /><input placeholder="Search by service or name" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
            <button type="button" className="btn"><Icon name="search" size={15} /> Search</button>
          </div>
          <div className="a-table-wrap">
            <table className="a-table">
              <thead><tr><th>ID</th><th>Service</th><th>Customer Name</th><th>Old Balance</th><th>Amount</th><th>New Balance</th><th>Type</th><th>Date</th></tr></thead>
              <tbody>
                {loading && <tr><td colSpan={8} className="a-empty">Loading...</td></tr>}
                {!loading && filtered.length === 0 && <tr><td colSpan={8} className="a-empty">No wallet history found.</td></tr>}
                {filtered.map((r, i) => (
                  <tr key={r._id}>
                    <td>{i + 1}</td>
                    <td>{r.service?.itemName || r.note || '-'}</td>
                    <td>{r.user?.fullName || '-'} <span style={{ color: '#94a3b8' }}>({r.user?.uid})</span></td>
                    <td>₹{r.oldBalance}</td>
                    <td><span className={`pill ${r.type === 'credit' ? 'ok' : 'bad'}`}>{r.type === 'credit' ? '+' : '-'}₹{r.amount}</span></td>
                    <td>₹{r.newBalance}</td>
                    <td><span className={`pill ${r.type === 'credit' ? 'ok' : 'info'}`}>{r.type === 'credit' ? 'Credit' : 'Debit'}</span></td>
                    <td>{new Date(r.createdAt).toLocaleString()}</td>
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
