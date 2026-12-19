import { useEffect, useState } from 'react';
import AdminLayout, { useAdminNote } from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';
import { categories } from '../../../config/site';

let nextId = 1;
const seedRows = categories.flatMap((c) => c.items.map(([name, price, time]) => ({ id: nextId++, category: c.title, name, price, time })));

export default function ServicePriceList() {
  const setNote = useAdminNote();
  const [rows, setRows] = useState(seedRows);

  // The saved list replaces the starting one from config/site.js.
  useEffect(() => {
    fetch('/api/prices')
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => { if (body?.rows) setRows(body.rows); })
      .catch(() => null);
  }, []);

  async function save(list, done) {
    const res = await fetch('/api/prices', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rows: list }) }).catch(() => null);
    setNote(res?.ok ? done : 'Could not save the price list.');
    return Boolean(res?.ok);
  }

  function update(id, field, value) {
    setRows((list) => list.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  }

  async function remove(row) {
    if (!window.confirm(`Delete ${row.name} from the price list? This cannot be undone.`)) return;
    if (await save(rows.filter((r) => r.id !== row.id), 'Successfully deleted.')) {
      setRows((list) => list.filter((r) => r.id !== row.id));
    }
  }

  return (
    <AdminLayout active="/admin/users/service-price-list">
      <div className="a-page">
        <div className="a-panel">
          <div className="a-panel-head"><Icon name="tag" /> Service Price Setup Panel</div>
          <p style={{ padding: '14px 22px 0', color: '#64748b', fontSize: 13.5 }}>
            Press Save Changes to keep your edits. Delete removes a row straight away. The home page shows the saved list.
          </p>
          <div style={{ padding: '12px 22px' }}><button type="button" className="btn" onClick={() => save(rows, 'Price list successfully saved.')}>Save Changes</button></div>
          <div className="a-table-wrap">
            <table className="a-table">
              <thead><tr><th>ID</th><th>Category</th><th>Sub-Service</th><th>Price (₹)</th><th>Time Required</th><th>Delete</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.id}</td>
                    <td>{r.category}</td>
                    <td>{r.name}</td>
                    <td><input style={{ width: 90, border: '1px solid #cbd5e1', borderRadius: 6, padding: '6px 8px' }} type="number" value={r.price} onChange={(e) => update(r.id, 'price', e.target.value)} /></td>
                    <td><input style={{ width: 140, border: '1px solid #cbd5e1', borderRadius: 6, padding: '6px 8px' }} value={r.time} onChange={(e) => update(r.id, 'time', e.target.value)} /></td>
                    <td><button type="button" className="btn xs red" onClick={() => remove(r)}>Delete</button></td>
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
