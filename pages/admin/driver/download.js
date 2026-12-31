import Link from 'next/link';
import AdminLayout from '../../../components/AdminLayout';
import { drivers } from '../../../lib/driverService';

export default function DownloadDriverPage() {
  return (
    <AdminLayout active="/admin/driver/download">
      <div className="a-page">
        <div className="a-driver-grid">
          {drivers.map((d) => (
            <a
              key={d.name}
              href={d.file}
              download={d.filename}
              className="a-driver-card"
            >
              <h3>{d.name}</h3>
              <div className="a-driver-img-wrap">
                <img src={d.img} alt={d.name} />
              </div>
              <span className="a-driver-btn">Download Now</span>
            </a>
          ))}

          <Link href="/admin/software-recharge" className="a-driver-card">
            <h3>Software Recharge</h3>
            <div className="a-driver-img-wrap">
              <img src="/software recharge.png" alt="Software Recharge" />
            </div>
            <span className="a-driver-btn">Recharge Now</span>
          </Link>
        </div>
      </div>

      <footer className="a-foot">Copyright © superfastdigitalkendra.com 2023</footer>
    </AdminLayout>
  );
}
