import Link from 'next/link';
import { useRouter } from 'next/router';
import AdminLayout from '../../components/AdminLayout';
import RequestTable from '../../components/RequestTable';
import { requestStatuses } from '../../lib/requestServices';

// Every submitted service form in one place, newest first. Only the admin can open it.
export default function AllRequests() {
  const { query } = useRouter();
  const status = requestStatuses.includes(query.status) ? query.status : '';

  return (
    <AdminLayout active="/admin/all-requests">
      <div className="a-page">
        <h2 className="a-rep-title">All Requests</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          {['', ...requestStatuses].map((s) => (
            <Link key={s || 'all'} href={{ pathname: '/admin/all-requests', query: s ? { status: s } : {} }} className={s === status ? 'btn xs blue' : 'btn xs ghost'}>
              {s ? s[0].toUpperCase() + s.slice(1) : 'All'}
            </Link>
          ))}
        </div>
        <RequestTable status={status} />
      </div>
    </AdminLayout>
  );
}
