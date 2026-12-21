import { useEffect, useState } from 'react';
import { useAccount, useAdminNote } from './AdminLayout';
import Modal from './Modal';
import RowActions from './RowActions';
import EditModal from './EditModal';
import { sendRow } from '../lib/sendRow';
import { findService } from '../lib/requestServices';
import { aadhaarService } from '../lib/aadhaarService';
import { driverGroup } from '../lib/driverService';
import { fieldsFor } from '../lib/requestFields';
import { keepsFiles, tooBig, uploadFiles } from '../lib/attachments';
import { statusLabel, statusMoves, moveButton } from '../lib/requestStatus';

const pill = { pending: 'wait', success: 'ok', rejected: 'bad' };

// Saved requests for one service, a whole group, or everything when neither is given. Must be used inside AdminLayout.
export default function RequestTable({ service, group, status }) {
  const account = useAccount();
  const note = useAdminNote();
  const [rows, setRows] = useState(null);
  const [open, setOpen] = useState(null);
  const [editing, setEditing] = useState(null);
  const [version, setVersion] = useState(0);
  // The Aadhaar and driver lists show every detail, each in its own column. Aadhaar also has a second payment.
  const twoStep = service === aadhaarService;
  const driver = Boolean(service) && findService(service)?.group === driverGroup;
  const full = twoStep || driver;
  const extra = twoStep
    ? [['Address', 'address'], ['District', 'district'], ['State', 'state'], ['PIN Code', 'pincode'], ['Remarks', 'remarks']]
    : driver
      ? [['Email', 'email'], ['District', 'district'], ['State', 'state'], ['PIN Code', 'pincode'], ['Operating System', 'os'], ['Quantity', 'quantity'], ['Serial Number', 'serial'], ['Remarks', 'remarks']]
      : [];
  const columns = ['#', 'Order ID', ...(service ? [] : ['Service']), 'Name', 'Mobile', ...extra.map(([label]) => label), 'Status', 'Amount',
    'UTR Number', 'Screenshot',
    ...(twoStep ? ['Location Fee', 'Location UTR', 'Location Screenshot'] : []),
    'Added On', ...(account.admin ? ['Added By'] : []), 'Action'];
  const query = new URLSearchParams(Object.entries({ service, group, status }).filter(([, v]) => v)).toString();

  useEffect(() => {
    let live = true;
    setRows(null);
    fetch(`/api/requests?${query}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((list) => { if (live) setRows(list); })
      .catch(() => { if (live) { setRows([]); note('Could not load the requests.'); } });
    return () => { live = false; };
  }, [query, version]); // eslint-disable-line react-hooks/exhaustive-deps

  const link = (url, text = 'View Screenshot') => (url ? <a href={url} target="_blank" rel="noreferrer">{text}</a> : '-');
  async function mark(row, next) {
    const res = await fetch(`/api/requests/${row._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: next })
    }).catch(() => null);
    if (!res?.ok) { note((await res?.json().catch(() => null))?.error || 'Could not change the status.'); return; }
    setRows((list) => (status && status !== next
      ? list.filter((r) => r._id !== row._id)
      : list.map((r) => (r._id === row._id ? { ...r, status: next } : r))));
  }

  async function save(data) {
    const entries = Object.entries(data);
    const values = Object.fromEntries(entries.filter(([, v]) => typeof v === 'string'));
    const files = entries.filter(([, v]) => typeof v !== 'string' && v.size > 0);
    const large = files.map(([, file]) => tooBig(file)).find(Boolean);
    if (large) return large;
    const failed = (await sendRow(`/api/requests/${editing._id}`, 'PATCH', { values })) || (await uploadFiles(editing._id, files));
    if (failed) return failed;
    // Read the list again: an edited request goes back to pending and may have new files.
    setEditing(null);
    setVersion((v) => v + 1);
    return '';
  }

  async function removeFile(file) {
    if (!window.confirm(`Delete the file ${file.name}? This cannot be undone.`)) return;
    const failed = await sendRow(`/api/files/${file._id}`, 'DELETE');
    if (failed) { note(failed); return; }
    setOpen((row) => ({ ...row, files: row.files.filter((f) => f._id !== file._id) }));
    setVersion((v) => v + 1);
  }

  async function remove(row) {
    if (!window.confirm(`Delete request ${row.orderId}? This cannot be undone.`)) return;
    const failed = await sendRow(`/api/requests/${row._id}`, 'DELETE');
    if (failed) { note(failed); return; }
    setRows((list) => list.filter((r) => r._id !== row._id));
  }

  return (
    <div className="a-panel a-table-wrap">
      <table className="a-table a-rep-table">
        <thead><tr>{columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>
          {!rows?.length && <tr><td colSpan={columns.length} className="a-empty">{rows ? 'No requests here yet.' : 'Loading...'}</td></tr>}
          {rows?.map((r, i) => (
            <tr key={r._id}>
              <td>{i + 1}</td>
              <td>{r.orderId}</td>
              {!service && <td>{r.service}</td>}
              <td>{r.values.name || r.values.applicationNo || '-'}</td>
              <td>{r.values.mobile || '-'}</td>
              {extra.map(([, key]) => <td key={key}>{r.values[key] || '-'}</td>)}
              <td><span className={`pill ${pill[r.status]}`}>{statusLabel[r.status]}</span></td>
              <td>₹{r.price}</td>
              <td>{r.utr || '-'}</td>
              {/* A list of many services keeps both of an Aadhaar entry's screenshots in this one column. */}
              <td>{!twoStep && r.location?.screenshot
                ? <>{link(r.screenshot, 'View Payment')}{' | '}{link(r.location.screenshot, 'View Location')}</>
                : link(r.screenshot)}</td>
              {twoStep && (
                <>
                  <td>{r.location?.fee ? `₹${r.location.fee}` : '-'}</td>
                  <td>{r.location?.utr || '-'}</td>
                  <td>{link(r.location?.screenshot)}</td>
                </>
              )}
              <td>{new Date(r.createdAt).toLocaleString('en-IN')}</td>
              {account.admin && <td>{r.addedBy}</td>}
              <td>
                <button type="button" className="btn xs blue" onClick={() => setOpen(r)}>View</button>
                {' '}<RowActions onEdit={() => setEditing(r)} onDelete={() => remove(r)} disabled={!r.mine || r.locked} />
                {account.admin && statusMoves[r.status].map((next) => (
                  <span key={next}>{' '}<button type="button" className={`btn xs ${moveButton[next][0]}`} onClick={() => mark(r, next)}>{moveButton[next][1]}</button></span>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {editing && (
        <EditModal
          title={`Edit ${editing.service}`}
          fields={fieldsFor(editing.service, findService(editing.service)?.kind).filter((f) => (f.type !== 'file' || keepsFiles(editing.group)) && !(f.key === 'amount' && findService(editing.service)?.pay) && !(f.key === 'quantity' && (findService(editing.service)?.kind === 'device' || findService(editing.service)?.fixed)))}
          values={editing.values}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
      {open && (
        <Modal onClose={() => setOpen(null)}>
          <div className="a-pan-card">
            <h2 className="a-pan-title">{open.service}</h2>
            {fieldsFor(open.service, findService(open.service)?.kind)
              .filter((f) => open.values[f.key])
              .map((f) => <p key={f.key}><b>{f.label}:</b> {open.values[f.key]}</p>)}
            {open.price > 0 && <p><b>Charge:</b> ₹{open.price}</p>}
            {open.files?.map((file) => (
              <p key={file._id}>
                <b>{fieldsFor(open.service, findService(open.service)?.kind).find((f) => f.key === file.key)?.label || file.key}:</b>{' '}
                <a href={`/api/files/${file._id}`}>{file.name}</a>{' '}
                {open.mine && !open.locked && <button type="button" className="btn xs red" onClick={() => removeFile(file)}>Delete file</button>}
              </p>
            ))}
            <button type="button" className="btn ghost" onClick={() => setOpen(null)}>Close</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
