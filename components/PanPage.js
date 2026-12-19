import Link from 'next/link';
import AdminLayout from './AdminLayout';

export default function PanPage({ children, narrow }) {
  return (
    <AdminLayout active="/admin/services/new-pan-card-apply">
      <div className="a-page">
        <div className={narrow ? 'a-pan narrow' : 'a-pan'}>
          <Link href="/admin/services/new-pan-card-apply" className="a-pan-back">← Back</Link>
          {children}
        </div>
      </div>
    </AdminLayout>
  );
}
