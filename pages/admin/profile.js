import Link from 'next/link';
import { useEffect, useState } from 'react';
import AdminLayout, { useAccount } from '../../components/AdminLayout';
import Icon from '../../components/Icon';
import { roleLabel } from '../../lib/roles';

function Details() {
  const account = useAccount();
  const [profile, setProfile] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch('/api/profile')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setProfile)
      .catch(() => setFailed(true));
  }, []);

  if (failed) return <div className="a-panel-body">Could not load your profile.</div>;
  if (!profile) return <div className="a-panel-body">Loading...</div>;

  const rows = [
    ['Name', profile.fullName],
    [account.admin && !profile.email ? 'Username' : 'User ID', profile.uid],
    ['Role', roleLabel[profile.role] || profile.role],
    ['Email', profile.email],
    ['Mobile Number', profile.phone],
    ['Wallet Balance', profile.walletBalance === undefined ? '' : `₹${profile.walletBalance}`],
    ['Status', { active: 'Active', inactive: 'Blocked', pending: 'Pending' }[profile.status]],
    ['Created By', profile.createdBy],
    ['Joined On', profile.createdAt && new Date(profile.createdAt).toLocaleDateString('en-IN')]
  ].filter(([, value]) => value);

  return (
    <>
      <div className="a-table-wrap">
        <table className="a-table a-profile">
          <tbody>{rows.map(([label, value]) => <tr key={label}><th>{label}</th><td>{value}</td></tr>)}</tbody>
        </table>
      </div>
      {!account.admin && <div className="a-panel-body"><Link href="/admin/change-password" className="btn">Password Change</Link></div>}
    </>
  );
}

export default function ProfilePage() {
  return (
    <AdminLayout active="/admin/profile">
      <div className="a-page">
        <div className="a-pan narrow">
          <div className="a-panel">
            <div className="a-panel-head"><Icon name="userCircle" /> My Profile</div>
            <Details />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
