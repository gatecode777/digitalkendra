import { useEffect, useState } from 'react';
import AdminLayout, { useAdminNote } from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';
import { categories } from '../../../config/site';

let initialId = 1;
const seedRows = categories.flatMap((c) =>
  c.items.map(([name, price, time]) => ({ id: initialId++, category: c.title, name, price, time }))
);

const categoryOptions = categories.map((c) => c.title);

export default function ServicePriceList() {
  const setNote = useAdminNote();
  const [rows, setRows] = useState(seedRows);
  const [filterCat, setFilterCat] = useState('');
  const [newRow, setNewRow] = useState({ category: categoryOptions[0] || '', name: '', price: '', time: 'Instant' });
  const [saving, setSaving] = useState(false);

  // Merge saved DB rows with default categories so all 17 categories are editable.
  useEffect(() => {
    fetch('/api/prices')
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => {
        if (Array.isArray(body?.rows) && body.rows.length > 0) {
          const savedCats = new Set(body.rows.map((r) => r.category));
          let nextId = body.rows.reduce((max, r) => Math.max(max, Number(r.id) || 0), 0) + 1;
          const missing = seedRows
            .filter((r) => !savedCats.has(r.category))
            .map((r) => ({ ...r, id: nextId++ }));
          setRows([...body.rows, ...missing]);
        }
      })
      .catch(() => null);
  }, []);

  async function save(list, done) {
    setSaving(true);
    const res = await fetch('/api/prices', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rows: list })
    }).catch(() => null);
    setSaving(false);
    setNote(res?.ok ? done : 'Could not save the price list.');
    return Boolean(res?.ok);
  }

  function update(id, field, value) {
    setRows((list) => list.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  }

  async function addService(e) {
    e.preventDefault();
    const name = newRow.name.trim();
    const category = newRow.category.trim();
    if (!category || !name) {
      setNote('Please enter both category and service name.');
      return;
    }
    const maxId = rows.reduce((max, r) => Math.max(max, Number(r.id) || 0), 0);
    const added = {
      id: maxId + 1,
      category,
      name,
      price: Number(newRow.price) || 0,
      time: newRow.time.trim() || 'Instant'
    };
    const nextList = [...rows, added];
    if (await save(nextList, 'New service added and saved.')) {
      setRows(nextList);
      setNewRow({ ...newRow, name: '', price: '' });
    }
  }

  async function remove(row) {
    if (!window.confirm(`Delete ${row.name} from the price list? This cannot be undone.`)) return;
    const nextList = rows.filter((r) => r.id !== row.id);
    if (await save(nextList, 'Successfully deleted.')) {
      setRows(nextList);
    }
  }

  const allCategories = [...new Set([...categoryOptions, ...rows.map((r) => r.category)])];
  const visibleRows = filterCat ? rows.filter((r) => r.category === filterCat) : rows;

  return (
    <AdminLayout active="/admin/users/service-price-list">
      <div className="a-page">
        <div className="a-panel">
          <div className="a-panel-head"><Icon name="tag" /> Service Price Setup Panel</div>
          <p style={{ padding: '14px 22px 0', color: '#64748b', fontSize: 13.5 }}>
            Add, edit or delete service prices below. Changes are saved in the database and automatically updated everywhere on the home page.
          </p>

          <form onSubmit={addService} style={{ padding: '16px 22px', borderBottom: '1px solid #eef2f6', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-end' }}>
            <div className="a-field" style={{ flex: '1 1 200px' }}>
              <label htmlFor="new-cat">Category</label>
              <select id="new-cat" value={newRow.category} onChange={(e) => setNewRow({ ...newRow, category: e.target.value })}>
                {allCategories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="a-field" style={{ flex: '1 1 200px' }}>
              <label htmlFor="new-name">Service Name</label>
              <input id="new-name" placeholder="e.g. New Service" value={newRow.name} onChange={(e) => setNewRow({ ...newRow, name: e.target.value })} required />
            </div>
            <div className="a-field" style={{ width: 120 }}>
              <label htmlFor="new-price">Price (₹)</label>
              <input id="new-price" type="number" min="0" placeholder="0" value={newRow.price} onChange={(e) => setNewRow({ ...newRow, price: e.target.value })} required />
            </div>
            <div className="a-field" style={{ width: 150 }}>
              <label htmlFor="new-time">Time Required</label>
              <input id="new-time" placeholder="Instant" value={newRow.time} onChange={(e) => setNewRow({ ...newRow, time: e.target.value })} />
            </div>
            <button type="submit" className="btn green" disabled={saving}>+ Add Service</button>
          </form>

          <div style={{ padding: '12px 22px', display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <label htmlFor="filter-cat" style={{ fontSize: 13.5, fontWeight: 600, color: '#334155' }}>Filter Category:</label>
              <select id="filter-cat" value={filterCat} onChange={(e) => setFilterCat(e.target.value)} style={{ border: '1px solid #cbd5e1', borderRadius: 6, padding: '6px 10px' }}>
                <option value="">All Categories ({rows.length})</option>
                {allCategories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <button type="button" className="btn" disabled={saving} onClick={() => save(rows, 'Price list successfully saved.')}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>

          <div className="a-table-wrap">
            <table className="a-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Category</th>
                  <th>Sub-Service</th>
                  <th>Price (₹)</th>
                  <th>Time Required</th>
                  <th>Delete</th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.id}</td>
                    <td>{r.category}</td>
                    <td>
                      <input
                        style={{ minWidth: 180, border: '1px solid #cbd5e1', borderRadius: 6, padding: '6px 8px' }}
                        value={r.name}
                        onChange={(e) => update(r.id, 'name', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        style={{ width: 95, border: '1px solid #cbd5e1', borderRadius: 6, padding: '6px 8px' }}
                        type="number"
                        min="0"
                        value={r.price}
                        onChange={(e) => update(r.id, 'price', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        style={{ width: 150, border: '1px solid #cbd5e1', borderRadius: 6, padding: '6px 8px' }}
                        value={r.time}
                        onChange={(e) => update(r.id, 'time', e.target.value)}
                      />
                    </td>
                    <td>
                      <button type="button" className="btn xs red" onClick={() => remove(r)}>Delete</button>
                    </td>
                  </tr>
                ))}
                {visibleRows.length === 0 && (
                  <tr><td colSpan={6} className="a-empty">No services found in this category.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
