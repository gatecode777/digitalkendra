import Link from 'next/link';
import { useRouter } from 'next/router';
import AdminLayout from '../../../components/AdminLayout';
import RequestForm from '../../../components/RequestForm';
import { findService } from '../../../lib/requestServices';
import { slugify } from '../../../lib/slug';

export default function NewRequest() {
  const { isReady, query } = useRouter();
  const service = String(query.service || '');
  const info = findService(service);
  const back = info ? `/admin/services/${slugify(info.group)}` : '/admin';

  return (
    <AdminLayout active={back}>
      <div className="a-page">
        <div className="a-pan">
          <Link href={back} className="a-pan-back">← Back</Link>
          {info && <RequestForm key={service} service={service} info={info} />}
          {isReady && !info && <p>This service does not exist.</p>}
        </div>
      </div>
    </AdminLayout>
  );
}
