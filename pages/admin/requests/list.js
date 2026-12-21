import Link from 'next/link';
import { useRouter } from 'next/router';
import AdminLayout from '../../../components/AdminLayout';
import RequestTable from '../../../components/RequestTable';
import { findService, requestStatuses } from '../../../lib/requestServices';
import { slugify } from '../../../lib/slug';
import { statusLabel } from '../../../lib/requestStatus';

export default function RequestList() {
  const { isReady, query } = useRouter();
  const service = String(query.service || '');
  const status = requestStatuses.includes(query.status) ? query.status : '';
  const info = findService(service);
  const back = info ? `/admin/services/${slugify(info.group)}` : '/admin';

  return (
    <AdminLayout active={back}>
      <div className="a-page">
        <div className="a-pan">
          <Link href={back} className="a-pan-back">← Back</Link>
          <h2 className="a-pan-heading">{service} {status && `(${statusLabel[status]})`}</h2>
          {info && <RequestTable service={service} status={status} />}
          {isReady && !info && <p>This service does not exist.</p>}
        </div>
      </div>
    </AdminLayout>
  );
}
