import AdminLayout from '../../../components/AdminLayout';
import RequestForm from '../../../components/RequestForm';
import { aadhaarService } from '../../../lib/aadhaarService';
import { findService } from '../../../lib/requestServices';

export default function AadhaarApply() {
  return (
    <AdminLayout active="/admin/aadhaar/apply">
      <div className="a-page">
        <div className="a-pan">
          <RequestForm service={aadhaarService} info={findService(aadhaarService)} />
        </div>
      </div>
    </AdminLayout>
  );
}
