import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import AdminLayout, { useAdminNote } from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';

function fmt(d) {
  return d ? new Date(d).toLocaleDateString() : '-';
}

export default function CertificateList() {
  const setNote = useAdminNote();
  const router = useRouter();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/certificates')
      .then((r) => r.json())
      .then(setRows)
      .catch(() => setNote('Could not load applications.'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function remove(row) {
    if (!window.confirm(`Delete ${row.fullName}'s ID card application? This cannot be undone.`)) return;
    const res = await fetch(`/api/certificates/${row._id}`, { method: 'DELETE' });
    if (!res.ok) { setNote('Could not delete this application.'); return; }
    setRows((list) => list.filter((r) => r._id !== row._id));
    setNote(`${row.fullName}'s application deleted.`);
  }

  return (
    <AdminLayout active="/admin/users/certificate-list">
      <div className="a-page">
        <div className="a-panel">
          <div className="a-panel-head"><Icon name="fileText" /> Operator ID Card List</div>
          <div className="a-table-wrap">
            <table className="a-table">
              <thead>
                <tr><th>ID</th><th>Photo</th><th>Name</th><th>Employee ID</th><th>UID</th><th>Issue Date</th><th>Expiry Date</th><th>Department</th><th>Action</th></tr>
              </thead>
              <tbody>
                {loading && <tr><td colSpan={9} className="a-empty">Loading...</td></tr>}
                {!loading && rows.length === 0 && <tr><td colSpan={9} className="a-empty">No records found</td></tr>}
                {rows.map((r, i) => (
                  <tr key={r._id}>
                    <td>{i + 1}</td>
                    <td><Icon name="userCircle" size={22} /></td>
                    <td>{r.fullName}</td>
                    <td>{r.employeeId || '-'}</td>
                    <td>{r.registrationCode || '-'}</td>
                    <td>{fmt(r.issueDate)}</td>
                    <td>{fmt(r.expiryDate)}</td>
                    <td>{r.department || '-'}</td>
                    <td>
                      <div className="row-actions">
                        <button type="button" className="icon-btn-plain" onClick={() => router.push(`/admin/users/certificate-apply?id=${r._id}`)} aria-label="Edit"><Icon name="edit" size={15} /></button>
                        <button type="button" className="icon-btn-plain" onClick={() => remove(r)} aria-label="Delete"><Icon name="trash" size={15} /></button>
                      </div>
                    </td>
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
