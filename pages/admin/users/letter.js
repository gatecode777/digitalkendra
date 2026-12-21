import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import AdminLayout from '../../../components/AdminLayout';
import { site } from '../../../config/site';
import { roleLabel } from '../../../lib/roles';

// A printable letter saying the person is registered with this business. Only the admin can open it.
export default function ApprovalLetter() {
  const id = String(useRouter().query.id || '');
  const [user, setUser] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/users/${encodeURIComponent(id)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setUser)
      .catch(() => setFailed(true));
  }, [id]);

  return (
    <AdminLayout active="/admin/users/list">
      <div className="a-page">
        <div className="a-pan narrow">
          <Link href="/admin/users/list" className="a-pan-back no-print">← Back</Link>
          {failed && <p>Could not load this user.</p>}
          {user && user.status !== 'active' && <p className="a-pan-error">This account is not active, so no letter can be printed.</p>}
          {user?.status === 'active' && (
            <>
              <div className="a-pan-card">
                <h2 className="a-pan-title">{site.name}</h2>
                <p>Date: {new Date().toLocaleDateString('en-IN')}</p>
                <h3>Approval Letter</h3>
                <p>This is to confirm that <b>{user.fullName}</b> (User ID {user.uid}) is registered with {site.name} as {roleLabel[user.role] || user.role} since {new Date(user.createdAt).toLocaleDateString('en-IN')}.</p>
                <p>Mobile: {user.phone}<br />Email: {user.email}</p>
                <p><small>{site.name} is a private service centre. This letter is not a government authorisation or licence.</small></p>
                <p>For {site.name}<br /><br />Authorised Signatory</p>
              </div>
              <button type="button" className="btn no-print" onClick={() => window.print()}>Print / Save as PDF</button>
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
