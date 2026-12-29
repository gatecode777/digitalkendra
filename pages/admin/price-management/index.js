import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import AdminLayout, { useAccount, useAdminNote } from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';
import Modal from '../../../components/Modal';

const PAGE_SIZE = 20;

function formatDateTime(value) {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
}

function ManagePricesContent() {
  const account = useAccount();
  const setNote = useAdminNote();
  const [rows, setRows] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);

  const [editing, setEditing] = useState(null);
  const [newPrice, setNewPrice] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadPrices() {
    setLoading(true);
    try {
      const res = await fetch('/api/price-management');
      if (!res.ok) throw new Error('Could not load service prices.');
      const data = await res.json();
      setRows(data.rows || []);
      setCategories(data.categories || []);
    } catch (e) {
      setNote(e.message || 'Could not load service prices.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (account?.admin) loadPrices();
  }, [account?.admin]); // eslint-disable-line react-hooks/exhaustive-deps

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (category && r.category !== category) return false;
      if (q && !`${r.name} ${r.category} ${r.id}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, search, category]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function openEdit(row) {
    setEditing(row);
    setNewPrice(String(row.price));
    setError('');
  }

  async function savePrice(e) {
    e.preventDefault();
    const parsed = Number(newPrice);
    if (newPrice.trim() === '' || !Number.isFinite(parsed)) {
      setError('Enter a valid numeric price.');
      return;
    }
    if (parsed < 0) {
      setError('Price cannot be negative.');
      return;
    }
    if (parsed === Number(editing.price)) {
      setError('New price is the same as the current price.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/price-management', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editing.id, newPrice: parsed })
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body.error || 'Could not update the price.');
        setSaving(false);
        return;
      }
      setRows((list) => list.map((r) => (r.id === body.service.id ? body.service : r)));
      setNote(`Price updated for ${body.service.name}: ₹${body.service.previousPrice} → ₹${body.service.price}`);
      setEditing(null);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  if (!account?.admin) {
    return (
      <div className="a-page">
        <div className="a-panel">
          <div className="a-panel-head"><Icon name="lock" /> Access Denied</div>
          <div className="a-panel-body">Only authorized administrators can manage service prices.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="a-page">
      <div className="a-panel">
        <div className="a-panel-head">
          <Icon name="tag" size={18} />
          <span>Manage Service Prices</span>
          <span className="pill info" style={{ marginLeft: 'auto' }}>Total Services: {rows.length}</span>
          <Link href="/admin/price-management/history" className="a-back" style={{ marginLeft: 8 }}>Activity Log →</Link>
        </div>

        <div className="a-toolbar">
          <div className="a-search-box">
            <Icon name="search" size={16} />
            <input
              placeholder="Search by service name..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <select
              value={category}
              onChange={(e) => { setCategory(e.target.value); setPage(1); }}
              style={{ border: '1px solid #cbd5e1', borderRadius: 6, padding: '8px 12px', fontSize: 13.5, background: '#fff' }}
            >
              <option value="">All Categories ({categories.length})</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <span style={{ fontSize: 13, color: '#64748b' }}>
              Showing {filtered.length} service{filtered.length === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        <div className="a-table-wrap">
          <table className="a-table a-rep-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Category</th>
                <th>Service Name</th>
                <th>Current Price</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={5} className="a-empty">Loading service prices...</td></tr>
              )}
              {!loading && pageRows.length === 0 && (
                <tr><td colSpan={5} className="a-empty">No services match your filter.</td></tr>
              )}
              {!loading && pageRows.map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td>{r.category}</td>
                  <td><strong>{r.name}</strong></td>
                  <td><span className="pill ok">₹{Number(r.price).toLocaleString('en-IN')}</span></td>
                  <td>
                    <button type="button" className="btn xs blue" onClick={() => openEdit(r)}>
                      Edit Price
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="a-set-foot" style={{ justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 13, color: '#64748b' }}>Page {currentPage} of {totalPages}</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn xs outline-dark" disabled={currentPage <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
              <button type="button" className="btn xs outline-dark" disabled={currentPage >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
            </div>
          </div>
        )}
      </div>

      {editing && (
        <Modal small onClose={() => !saving && setEditing(null)}>
          <div className="a-panel" style={{ margin: 0, boxShadow: 'none' }}>
            <div className="a-panel-head">
              <Icon name="edit" size={16} /> Edit Service Price
            </div>
            <form className="a-panel-body" onSubmit={savePrice} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="a-field">
                <label>Category</label>
                <input value={editing.category} readOnly />
              </div>
              <div className="a-field">
                <label>Service Name</label>
                <input value={editing.name} readOnly />
              </div>
              <div className="a-field">
                <label>Current Price</label>
                <input value={`₹${Number(editing.price).toLocaleString('en-IN')}`} readOnly />
              </div>
              <div className="a-field">
                <label htmlFor="new-service-price">New Price (₹) <span className="a-req">*</span></label>
                <input
                  id="new-service-price"
                  type="number"
                  min="0"
                  step="any"
                  required
                  autoFocus
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                />
              </div>
              {error && <p className="a-pan-error" role="alert">{error}</p>}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 4 }}>
                <button type="button" className="btn ghost" disabled={saving} onClick={() => setEditing(null)}>Cancel</button>
                <button type="submit" className="btn" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
              </div>
            </form>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default function ManageServicePricesPage() {
  return (
    <AdminLayout active="/admin/price-management">
      <ManagePricesContent />
    </AdminLayout>
  );
}
