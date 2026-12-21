import RowActions from './RowActions';

// Complaints as saved in the database. The admin also sees who sent each one.
export default function ComplaintTable({ rows, admin, onResolve, onEdit, onDelete }) {
  const columns = [...(admin ? ['Name', 'User ID', 'Mobile'] : []), 'Subject', 'Complaint', 'Status', 'Date', 'Actions'];
  return (
    <div className="a-table-wrap">
      <table className="a-table">
        <thead><tr>{columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>
          {!rows?.length && <tr><td colSpan={columns.length} className="a-empty">{rows ? 'No complaints yet.' : 'Loading...'}</td></tr>}
          {rows?.map((c) => (
            <tr key={c._id}>
              {admin && <><td>{c.user?.fullName || 'Deleted user'}</td><td>{c.user?.uid || '-'}</td><td>{c.user?.phone || '-'}</td></>}
              <td><b>{c.subject}</b></td>
              <td style={{ whiteSpace: 'pre-wrap', minWidth: 220 }}>{c.message}</td>
              <td><span className={`pill ${c.status === 'resolved' ? 'ok' : 'wait'}`}>{c.status === 'resolved' ? 'Resolved' : 'Open'}</span></td>
              <td>{new Date(c.createdAt).toLocaleString('en-IN')}</td>
              <td>
                {admin && c.status === 'open' && <><button type="button" className="btn xs green" onClick={() => onResolve(c)}>Mark Resolved</button>{' '}</>}
                <RowActions onEdit={() => onEdit(c)} onDelete={() => onDelete(c)} disabled={admin || c.status === 'resolved'} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
