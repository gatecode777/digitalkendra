import { useEffect, useState } from 'react';
import PanPage from '../../../components/PanPage';
import RowActions from '../../../components/RowActions';
import EditModal from '../../../components/EditModal';
import { panModes, panTypes } from '../../../lib/panOptions';
import { indianMobileProps } from '../../../lib/validation';
import { sendRow } from '../../../lib/sendRow';
import { useAccount } from '../../../components/AdminLayout';
import { statusLabel, statusMoves, moveButton } from '../../../lib/requestStatus';

const columns = ['#', 'Order ID', 'Mode', 'Type', 'Amount', 'Status', 'Applied On'];

const editFields = [
  { key: 'mobile', label: 'Mobile Number', required: true, ...indianMobileProps },
  { key: 'mode', label: 'PAN Mode', required: true, options: panModes },
  { key: 'type', label: 'PAN Type', required: true, options: panTypes }
];

// Inside PanPage, so that it knows whether the admin is looking.
function Applications() {
  const { admin } = useAccount();
  const [editing, setEditing] = useState(null);
  const [rows, setRows] = useState([]);
  const [message, setMessage] = useState('Loading...');

  useEffect(() => {
    fetch('/api/pan')
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => { setRows(data); setMessage(data.length ? '' : 'No applications yet.'); })
      .catch(() => setMessage('Could not load applications.'));
  }, []);

  const headings = [...(admin ? [...columns, 'User ID'] : columns), 'Action'];

  const load = () => fetch('/api/pan')
    .then((res) => (res.ok ? res.json() : Promise.reject()))
    .then(setRows)
    .catch(() => null);

  async function mark(row, status) {
    const failed = await sendRow(`/api/pan/${row._id}`, 'PATCH', { status });
    if (failed) window.alert(failed);
    load();
  }

  async function openEdit(row) {
    // The list does not carry the mobile number, so fetch the whole application.
    const res = await fetch(`/api/pan/${row._id}`).catch(() => null);
    if (res?.ok) setEditing(await res.json());
    else window.alert('Could not open this application.');
  }

  async function save(values) {
    const failed = await sendRow(`/api/pan/${editing._id}`, 'PATCH', values);
    if (failed) return failed;
    load();
    setEditing(null);
    return '';
  }

  async function remove(row) {
    if (!window.confirm(`Delete application ${row.orderId}? This cannot be undone.`)) return;
    const failed = await sendRow(`/api/pan/${row._id}`, 'DELETE');
    if (failed) { window.alert(failed); return; }
    const left = rows.filter((r) => r._id !== row._id);
    setRows(left);
    if (!left.length) setMessage('No applications yet.');
  }

  return (
    <>
      <h2 className="a-pan-heading">PAN Applications</h2>
      <div className="a-panel a-table-wrap">
        <table className="a-table a-rep-table">
          <thead><tr>{headings.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>
            {message && <tr><td colSpan={headings.length} className="a-empty">{message}</td></tr>}
            {rows.map((r, i) => (
              <tr key={r.orderId}>
                <td>{i + 1}</td><td>{r.orderId}</td><td>{r.mode}</td><td>{r.type}</td><td>₹{r.amount}</td>
                <td><span className={`pill ${r.status === 'success' ? 'ok' : r.status === 'rejected' ? 'bad' : 'wait'}`}>{statusLabel[r.status]}</span></td>
                <td>{new Date(r.createdAt).toLocaleString('en-IN')}</td>
                {admin && <td>{r.userId}</td>}
                <td>
                  <RowActions onEdit={() => openEdit(r)} onDelete={() => remove(r)} disabled={!r.mine || r.locked} />
                  {admin && statusMoves[r.status].map((next) => (
                    <span key={next}>{' '}<button type="button" className={`btn xs ${moveButton[next][0]}`} onClick={() => mark(r, next)}>{moveButton[next][1]}</button></span>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && <EditModal title={`Edit application ${editing.orderId}`} fields={editFields} values={editing} onSave={save} onClose={() => setEditing(null)} />}
    </>
  );
}

export default function PanList() {
  return (
    <PanPage>
      <Applications />
    </PanPage>
  );
}
