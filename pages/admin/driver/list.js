import { useRouter } from 'next/router';
import AdminLayout from '../../../components/AdminLayout';
import RequestTable from '../../../components/RequestTable';
import { drivers, driverListHref } from '../../../lib/driverService';

export default function DriverList() {
  const router = useRouter();
  const active = (drivers.find((d) => d.name === router.query.device) || drivers[0]).name;

  return (
    <AdminLayout active="/admin/driver/list">
      <div className="a-page">
        <div className="a-pan">
          <h2 className="a-pan-heading">Driver Apply List</h2>
          {/* One tab and one list for each device */}
          <div role="tablist" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
            {drivers.map((d) => (
              <button key={d.name} type="button" role="tab" aria-selected={d.name === active} className={`btn small ${d.name === active ? '' : 'ghost'}`} onClick={() => router.replace(driverListHref(d.name))}>
                {d.name}
              </button>
            ))}
          </div>
          <RequestTable key={active} service={active} />
        </div>
      </div>
    </AdminLayout>
  );
}
