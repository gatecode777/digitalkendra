import AdminLayout from '../../../components/AdminLayout';
import RequestTable from '../../../components/RequestTable';
import { aadhaarService } from '../../../lib/aadhaarService';

export default function AadhaarList() {
  return (
    <AdminLayout active="/admin/aadhaar/list">
      <div className="a-page">
        <div className="a-pan">
          <h2 className="a-pan-heading">Aadhaar Service List</h2>
          <RequestTable service={aadhaarService} />
        </div>
      </div>
    </AdminLayout>
  );
}
