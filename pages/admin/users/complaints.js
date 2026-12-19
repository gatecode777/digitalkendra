import { useEffect, useState } from 'react';
import AdminLayout, { useAdminNote } from '../../../components/AdminLayout';
import ComplaintTable from '../../../components/ComplaintTable';
import Icon from '../../../components/Icon';

// Inside AdminLayout so it can use the message bar.
function Complaints() {
  const note = useAdminNote();
  const [rows, setRows] = useState(null);

  useEffect(() => {
    fetch('/api/complaints')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setRows)
      .catch(() => { setRows([]); note('Could not load the complaints.'); });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function resolve(row) {
    const res = await fetch(`/api/complaints/${row._id}`, { method: 'PATCH' }).catch(() => null);
    if (!res?.ok) { note('Could not mark it resolved.'); return; }
    setRows((list) => list.map((c) => (c._id === row._id ? { ...c, status: 'resolved' } : c)));
  }

  return <ComplaintTable rows={rows} admin onResolve={resolve} />;
}

export default function ComplaintsPage() {
  return (
    <AdminLayout active="/admin/users/complaints">
      <div className="a-page">
        <div className="a-panel">
          <div className="a-panel-head"><Icon name="messageSquare" /> Complaint Management Dashboard</div>
          <div className="a-panel-body" style={{ paddingTop: 0 }}>
            <p style={{ color: '#64748b', fontSize: 13.5, marginBottom: 14 }}>View and manage all user complaints</p>
          </div>
          <Complaints />
        </div>
      </div>
    </AdminLayout>
  );
}
