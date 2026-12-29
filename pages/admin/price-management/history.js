import { useEffect, useState } from 'react';
import Link from 'next/link';
import AdminLayout, { useAccount, useAdminNote } from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';
import Modal from '../../../components/Modal';
import { downloadCsv } from '../../../lib/exportTable';

function formatDate(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

function formatTime(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function formatDiff(diff) {
  const n = Number(diff) || 0;
  if (n > 0) return `+₹${n.toLocaleString('en-IN')}`;
  if (n < 0) return `-₹${Math.abs(n).toLocaleString('en-IN')}`;
  return '₹0';
}

function PriceHistoryContent() {
  const account = useAccount();
  const setNote = useAdminNote();

  const [logs, setLogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [details, setDetails] = useState(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [adminId, setAdminId] = useState('');
  const [direction, setDirection] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  async function loadHistory(targetPage = page) {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(targetPage),
        limit: '20',
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(category ? { category } : {}),
        ...(adminId ? { admin: adminId } : {}),
        ...(direction ? { direction } : {}),
        ...(fromDate ? { from: fromDate } : {}),
        ...(toDate ? { to: toDate } : {})
      });
      const res = await fetch(`/api/price-management/history?${qs.toString()}`);
      if (!res.ok) throw new Error('Could not load activity log.');
      const data = await res.json();
      setLogs(data.logs || []);
      setTotal(data.total || 0);
      setPage(data.page || 1);
      setTotalPages(data.totalPages || 1);
      setCategories(data.categories || []);
      setAdmins(data.admins || []);
    } catch (e) {
      setNote(e.message || 'Could not load activity log.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (account?.admin) loadHistory(page);
  }, [account?.admin, page, category, adminId, direction, fromDate, toDate]); // eslint-disable-line react-hooks/exhaustive-deps

  function handleSearch(e) {
    e.preventDefault();
    setPage(1);
    loadHistory(1);
  }

  function resetFilters() {
    setSearch('');
    setCategory('');
    setAdminId('');
    setDirection('');
    setFromDate('');
    setToDate('');
    setPage(1);
  }

  function exportCsv() {
    if (!logs.length) {
      setNote('No activity records to export.');
      return;
    }
    const header = ['Log ID', 'Admin Name', 'Admin ID', 'Service Category', 'Service Name', 'Old Price', 'New Price', 'Price Difference', 'Date', 'Time'];
    const rows = logs.map((l) => [
      l.logId,
      l.changedByAdminName,
      l.changedByAdminId,
      l.serviceCategory,
      l.serviceName,
      l.oldPrice,
      l.newPrice,
      formatDiff(l.priceDiff),
      formatDate(l.changedAt),
      formatTime(l.changedAt)
    ]);
    downloadCsv('price-change-activity-log.csv', [header, ...rows]);
  }

  if (!account?.admin) {
    return (
      <div className="a-page">
        <div className="a-panel">
          <div className="a-panel-head"><Icon name="lock" /> Access Denied</div>
          <div className="a-panel-body">Only authorized administrators can view the price change activity log.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="a-page">
      <div className="a-panel">
        <div className="a-panel-head">
          <Icon name="clock" size={18} />
          <span>Price Change Activity Log</span>
          <span className="pill info" style={{ marginLeft: 'auto' }}>Total Records: {total}</span>
          <Link href="/admin/price-management" className="a-back" style={{ marginLeft: 8 }}>← Manage Prices</Link>
        </div>

        <form className="a-toolbar" onSubmit={handleSearch} style={{ gap: 10 }}>
          <div className="a-search-box" style={{ maxWidth: 300 }}>
            <Icon name="search" size={16} />
            <input
              placeholder="Search service, admin or Log ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} style={{ border: '1px solid #cbd5e1', borderRadius: 6, padding: '8px 10px', fontSize: 13 }}>
            <option value="">All Categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={adminId} onChange={(e) => { setAdminId(e.target.value); setPage(1); }} style={{ border: '1px solid #cbd5e1', borderRadius: 6, padding: '8px 10px', fontSize: 13 }}>
            <option value="">All Admins</option>
            {admins.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.id})</option>)}
          </select>
          <select value={direction} onChange={(e) => { setDirection(e.target.value); setPage(1); }} style={{ border: '1px solid #cbd5e1', borderRadius: 6, padding: '8px 10px', fontSize: 13 }}>
            <option value="">All Changes</option>
            <option value="increase">Price Increase</option>
            <option value="decrease">Price Decrease</option>
          </select>
          <input type="date" aria-label="From date" value={fromDate} onChange={(e) => { setFromDate(e.target.value); setPage(1); }} style={{ border: '1px solid #cbd5e1', borderRadius: 6, padding: '7px 10px', fontSize: 13 }} />
          <input type="date" aria-label="To date" value={toDate} onChange={(e) => { setToDate(e.target.value); setPage(1); }} style={{ border: '1px solid #cbd5e1', borderRadius: 6, padding: '7px 10px', fontSize: 13 }} />
          <button type="submit" className="btn xs blue">Search</button>
          <button type="button" className="btn xs outline-dark" onClick={resetFilters}>Reset</button>
          <button type="button" className="btn xs green" onClick={exportCsv}>Export CSV</button>
        </form>

        <div className="a-table-wrap">
          <table className="a-table a-rep-table">
            <thead>
              <tr>
                <th>Log ID</th>
                <th>Admin Name</th>
                <th>Admin ID</th>
                <th>Service Category</th>
                <th>Service Name</th>
                <th>Old Price</th>
                <th>New Price</th>
                <th>Price Difference</th>
                <th>Date</th>
                <th>Time</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={11} className="a-empty">Loading activity log...</td></tr>
              )}
              {!loading && logs.length === 0 && (
                <tr><td colSpan={11} className="a-empty">No price changes recorded yet.</td></tr>
              )}
              {!loading && logs.map((l) => (
                <tr key={l._id || l.logId}>
                  <td>{l.logId}</td>
                  <td><strong>{l.changedByAdminName}</strong></td>
                  <td>{l.changedByAdminId}</td>
                  <td>{l.serviceCategory}</td>
                  <td>{l.serviceName}</td>
                  <td>₹{Number(l.oldPrice).toLocaleString('en-IN')}</td>
                  <td>₹{Number(l.newPrice).toLocaleString('en-IN')}</td>
                  <td>
                    <span className={`pill ${l.priceDiff > 0 ? 'ok' : l.priceDiff < 0 ? 'bad' : 'info'}`}>
                      {formatDiff(l.priceDiff)}
                    </span>
                  </td>
                  <td>{formatDate(l.changedAt)}</td>
                  <td>{formatTime(l.changedAt)}</td>
                  <td>
                    <button type="button" className="btn xs blue" onClick={() => setDetails(l)}>View Details</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="a-set-foot" style={{ justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 13, color: '#64748b' }}>Page {page} of {totalPages}</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn xs outline-dark" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
              <button type="button" className="btn xs outline-dark" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
            </div>
          </div>
        )}
      </div>

      {details && (
        <Modal small onClose={() => setDetails(null)}>
          <div className="a-panel" style={{ margin: 0, boxShadow: 'none' }}>
            <div className="a-panel-head">
              <Icon name="fileText" size={16} /> Price Change Details
            </div>
            <div className="a-panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14 }}>
              <p><b>Log ID:</b> {details.logId}</p>
              <p><b>Admin Name:</b> {details.changedByAdminName}</p>
              <p><b>Admin ID:</b> {details.changedByAdminId}</p>
              <p><b>Service Category:</b> {details.serviceCategory}</p>
              <p><b>Service Name:</b> {details.serviceName}</p>
              <p><b>Service ID:</b> {details.serviceId}</p>
              <p><b>Previous Price:</b> ₹{Number(details.oldPrice).toLocaleString('en-IN')}</p>
              <p><b>New Price:</b> ₹{Number(details.newPrice).toLocaleString('en-IN')}</p>
              <p>
                <b>Price Difference:</b>{' '}
                <span className={`pill ${details.priceDiff > 0 ? 'ok' : details.priceDiff < 0 ? 'bad' : 'info'}`}>
                  {formatDiff(details.priceDiff)}
                </span>
              </p>
              <p><b>Date:</b> {formatDate(details.changedAt)}</p>
              <p><b>Time:</b> {formatTime(details.changedAt)}</p>
              <p><b>Timestamp:</b> {new Date(details.changedAt).toISOString()}</p>
              <p><b>Source:</b> {details.source || 'price_management'}</p>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="btn ghost" onClick={() => setDetails(null)}>Close</button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default function PriceHistoryPage() {
  return (
    <AdminLayout active="/admin/price-management/history">
      <PriceHistoryContent />
    </AdminLayout>
  );
}
