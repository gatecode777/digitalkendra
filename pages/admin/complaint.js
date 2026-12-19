import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import ComplaintTable from '../../components/ComplaintTable';
import Icon from '../../components/Icon';
import EditModal from '../../components/EditModal';
import { sendRow } from '../../lib/sendRow';

const editFields = [
  { key: 'subject', label: 'Subject', required: true, maxLength: 120 },
  { key: 'message', label: 'Complaint', required: true, maxLength: 1000, multiline: true }
];

export default function UserComplaint() {
  const [rows, setRows] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);

  async function load() {
    const res = await fetch('/api/complaints').catch(() => null);
    setRows(res?.ok ? await res.json() : []);
  }

  useEffect(() => { load(); }, []);

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setResult(null);
    const res = await fetch('/api/complaints', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    }).catch(() => null);
    const body = await res?.json().catch(() => null);
    setBusy(false);
    if (!res?.ok) { setResult({ ok: false, text: body?.error || 'Could not send your complaint.' }); return; }
    form.reset();
    setResult({ ok: true, text: 'Your complaint was sent to the admin.' });
    load();
  }

  async function save(values) {
    const failed = await sendRow(`/api/complaints/${editing._id}`, 'PATCH', values);
    if (failed) return failed;
    setEditing(null);
    load();
    return '';
  }

  async function remove(row) {
    if (!window.confirm(`Delete the complaint "${row.subject}"? This cannot be undone.`)) return;
    const failed = await sendRow(`/api/complaints/${row._id}`, 'DELETE');
    if (failed) { setResult({ ok: false, text: failed }); return; }
    load();
  }

  return (
    <AdminLayout active="/admin/complaint">
      <div className="a-page">
        <div className="a-panel">
          <div className="a-panel-head"><Icon name="messageSquare" /> User Complaint</div>
          <form className="a-panel-body" onSubmit={submit}>
            <div className="a-field" style={{ marginBottom: 16 }}>
              <label htmlFor="subject">Subject <span className="a-req">*</span></label>
              <input id="subject" name="subject" maxLength={120} required placeholder="e.g. Wallet not updated" />
            </div>
            <div className="a-field" style={{ marginBottom: 16 }}>
              <label htmlFor="message">Complaint <span className="a-req">*</span></label>
              <textarea id="message" name="message" rows={5} maxLength={1000} required placeholder="Describe the problem" />
            </div>
            {result && <p className={result.ok ? 'a-pan-ok' : 'a-pan-error'} role="status" style={{ marginBottom: 12 }}>{result.text}</p>}
            <button type="submit" className="btn" disabled={busy}>{busy ? 'Sending...' : 'Submit'}</button>
          </form>
        </div>

        <div className="a-panel">
          <div className="a-panel-head"><Icon name="list" /> My Complaints</div>
          <ComplaintTable rows={rows} onEdit={setEditing} onDelete={remove} />
        </div>
      </div>
      {editing && <EditModal title="Edit Complaint" fields={editFields} values={editing} onSave={save} onClose={() => setEditing(null)} />}
    </AdminLayout>
  );
}
