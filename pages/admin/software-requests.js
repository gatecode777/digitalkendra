import AdminLayout from '../../components/AdminLayout';
import SoftwareRequests from '../../components/SoftwareRequests';

export default function SoftwareRequestsPage() {
  return (
    <AdminLayout active="/admin/software-requests">
      <div className="a-page">
        <SoftwareRequests />
      </div>
    </AdminLayout>
  );
}
