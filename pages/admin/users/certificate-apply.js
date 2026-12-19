import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import AdminLayout, { useAdminNote } from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';

function toDateInput(d) {
  if (!d) return '';
  return new Date(d).toISOString().slice(0, 10);
}

export default function CertificateApply() {
  const setNote = useAdminNote();
  const router = useRouter();
  const editId = router.query.id;
  const isEdit = Boolean(editId);

  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [form, setForm] = useState({
    fullName: '', designation: 'Centre Operator cum Supervisor', employeeId: '',
    registrationCode: '', department: 'Customer Service Operations', issueDate: '', expiryDate: ''
  });

  useEffect(() => {
    if (!editId) return;
    fetch(`/api/certificates/${editId}`)
      .then((r) => r.json())
      .then((c) => setForm({
        fullName: c.fullName || '',
        designation: c.designation || '',
        employeeId: c.employeeId || '',
        registrationCode: c.registrationCode || '',
        department: c.department || '',
        issueDate: toDateInput(c.issueDate),
        expiryDate: toDateInput(c.expiryDate)
      }))
      .catch(() => setNote('Could not load this application.'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editId]);

  function change(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch(isEdit ? `/api/certificates/${editId}` : '/api/certificates', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'Could not save application.');
      if (isEdit) {
        router.push('/admin/users/certificate-list');
        return;
      }
      setNote('Application successfully submitted.');
      setForm({ fullName: '', designation: 'Centre Operator cum Supervisor', employeeId: '', registrationCode: '', department: 'Customer Service Operations', issueDate: '', expiryDate: '' });
    } catch (err) {
      setNote(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <AdminLayout active="/admin/users/certificate-apply">
        <div className="a-page"><div className="a-panel"><div className="a-panel-body">Loading...</div></div></div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout active="/admin/users/certificate-apply">
      <div className="a-page">
        <div className="a-panel">
          <div className="a-panel-head"><Icon name="userPlus" /> {isEdit ? 'Edit Operator ID Card' : 'Operator ID Card Application'}</div>
          <form className="a-panel-body" onSubmit={submit}>
            <p style={{ color: '#64748b', fontSize: 13.5, marginBottom: 18 }}>
              For your own centre staff / operators only — an internal ID badge, not a government document.
            </p>
            <div className="a-form-grid single" style={{ marginBottom: 18 }}>
              <div className="a-field"><label>Full Name</label><input name="fullName" placeholder="Operator's full name" value={form.fullName} onChange={change} required /></div>
            </div>
            <div className="a-form-grid" style={{ marginBottom: 18 }}>
              <div className="a-field"><label>Designation</label><input name="designation" value={form.designation} onChange={change} /></div>
              <div className="a-field">
                <label>Language</label>
                <select defaultValue="Hindi"><option>Hindi</option><option>English</option></select>
              </div>
            </div>
            <div className="a-form-grid" style={{ marginBottom: 18 }}>
              <div className="a-field"><label>Employee ID</label><input name="employeeId" placeholder="e.g. OP230001" value={form.employeeId} onChange={change} /></div>
              <div className="a-field"><label>Registration Code</label><input name="registrationCode" placeholder="e.g. 101" value={form.registrationCode} onChange={change} /></div>
            </div>
            <div className="a-form-grid" style={{ marginBottom: 18 }}>
              <div className="a-field"><label>Issue Date</label><input name="issueDate" type="date" value={form.issueDate} onChange={change} /></div>
              <div className="a-field"><label>Expiry Date</label><input name="expiryDate" type="date" value={form.expiryDate} onChange={change} /></div>
            </div>
            <div className="a-form-grid" style={{ marginBottom: 18 }}>
              <div className="a-field"><label>Department</label><input name="department" value={form.department} onChange={change} /></div>
              <div className="a-field"><label>Centre / UID</label><input placeholder="e.g. UID05959" /></div>
            </div>
            <div className="a-form-grid single" style={{ marginBottom: 20 }}>
              <div className="a-field"><label>Upload Photo (JPG/PNG, max 2MB)</label><input type="file" accept="image/png,image/jpeg" /></div>
            </div>
            <button type="submit" className="btn" disabled={busy}>{busy ? 'Saving...' : isEdit ? 'Save Changes' : 'Submit Application'}</button>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
