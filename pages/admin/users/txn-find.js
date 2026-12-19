import { useState } from 'react';
import AdminLayout from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';

export default function TxnFind() {
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState(null);
  const [message, setMessage] = useState('');

  async function search(e) {
    e.preventDefault();
    const value = query.trim().toLowerCase();
    setRows(null);
    setMessage('Searching...');
    const res = await fetch('/api/transactions').catch(() => null);
    if (!res?.ok) { setMessage('Could not load the wallet history.'); return; }
    const found = (await res.json()).filter((t) => t.user?.uid?.toLowerCase() === value || t.user?.phone === value);
    setRows(found);
    setMessage(found.length ? '' : `No wallet history found for "${query}".`);
  }

  return (
    <AdminLayout active="/admin/users/txn-find">
      <div className="a-page">
        <div className="a-panel">
          <div className="a-panel-head"><Icon name="search" /> Search Wallet History</div>
          <form className="a-panel-body" onSubmit={search} style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <input
              required
              style={{ flex: 1, minWidth: 220, border: '1px solid #cbd5e1', borderRadius: 8, padding: '11px 14px' }}
              placeholder="Enter UserID or Phone Number"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="btn">Search</button>
          </form>
          {message && <p style={{ padding: '0 22px 22px', color: '#64748b' }}>{message}</p>}
          {rows?.length > 0 && (
            <div className="a-table-wrap">
              <table className="a-table">
                <thead><tr><th>#</th><th>Name</th><th>Note</th><th>Old Balance</th><th>Amount</th><th>New Balance</th><th>Date</th></tr></thead>
                <tbody>
                  {rows.map((t, i) => (
                    <tr key={t._id}>
                      <td>{i + 1}</td><td>{t.user.fullName}</td><td>{t.note || '-'}</td><td>₹{t.oldBalance}</td>
                      <td><span className={`pill ${t.type === 'credit' ? 'ok' : 'bad'}`}>{t.type === 'credit' ? '+' : '-'}₹{t.amount}</span></td>
                      <td>₹{t.newBalance}</td><td>{new Date(t.createdAt).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
