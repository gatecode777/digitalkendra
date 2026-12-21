import Link from 'next/link';
import { useRouter } from 'next/router';
import AdminLayout from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';
import RequestForm from '../../../components/RequestForm';
import { drivers } from '../../../lib/driverService';
import { findService } from '../../../lib/requestServices';

export default function DriverPage() {
  const router = useRouter();
  // Apply Now opens that device's form on this page.
  const chosen = drivers.find((d) => d.name === router.query.apply);

  return (
    <AdminLayout active="/admin/driver/apply">
      <div className="a-page">
        {chosen ? (
          <div className="a-pan">
            <RequestForm key={chosen.name} service={chosen.name} info={findService(chosen.name)} onCancel={() => router.push('/admin/driver/apply')} />
          </div>
        ) : (
          <div className="a-panel">
            <div className="a-panel-head">
              <Icon name="download" size={18} /> Driver
            </div>
            <div className="a-poster-grid">
              {drivers.map((d) => (
                <div className="a-poster-card" key={d.name}>
                  <h4>{d.name}</h4>
                  <div className="a-poster-banner" style={{ background: d.bg }}>
                    <img src={d.img} alt={d.name} className="a-poster-img" />
                  </div>
                  <p style={{ fontWeight: 700, margin: '0 0 12px' }}>₹{d.price}</p>
                  <Link className="btn xs navy" href={{ pathname: '/admin/driver/apply', query: { apply: d.name } }}>Apply Now</Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
