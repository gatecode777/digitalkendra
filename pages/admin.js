import Link from 'next/link';
import { useEffect, useState } from 'react';
import Icon from '../components/Icon';
import AdminLayout, { useAccount } from '../components/AdminLayout';
import { site } from '../config/site';

// Dashboard cards, in the order they are shown.
const cards = [
  { title: 'New Pan Card Apply Via Ekyc', icon: 'idCard', color: '#ea580c', slug: 'new-pan-card-apply' },
  { title: 'Aadhaar Update Via Finger', icon: 'fingerprint', color: '#dc2626', slug: 'aadhaar-via-finger' },
  { title: 'Aadhaar Without OTP', icon: 'phone', color: '#dc2626', slug: 'aadhaar-without-otp' },
  { title: 'Aadhaar Without Finger', icon: 'fingerprint', color: '#dc2626', slug: 'aadhaar-without-finger', href: '/admin/activate' },
  { title: 'Aadhaar Without Document', icon: 'users', color: '#dc2626', slug: 'aadhaar-without-document', href: '/admin/activate' },
  { title: 'Aadhaar Update Via otp', icon: 'phone', color: '#dc2626', slug: 'aadhaar-via-otp', href: '/admin/activate', button: 'Click here', live: false },
  { title: 'Bank Account Opening', icon: 'bank', color: '#1f2937', slug: 'nsdl-account-opening' },
  { title: 'Marksheet Service', icon: 'fileText', color: '#15803d', slug: 'marksheet-print' },
  { title: 'Menual Print Services', icon: 'printer', color: '#4338ca', slug: 'manual-print-services' },
  { title: 'Birth Certificate', icon: 'fileCheck', color: '#111827', slug: 'birth-certificate' },
  { title: 'Print Portal Service', icon: 'search', color: '#2563eb', slug: 'find-services' },
  { title: 'Aayushman Services', icon: 'heart', color: '#15803d', slug: 'ayushman-services' },
  { title: 'Biometric Device Purchase', icon: 'fingerprint', color: '#0f7a63', slug: 'biometric-device' }
];

function WalletCard() {
  const account = useAccount();
  return (
    <div className="dash-card wallet-card">
      <div className="dash-icon"><Icon name="wallet" size={26} /></div>
      <h4>Wallet ₹ {account.walletBalance}</h4>
      <Link href="/admin/add-fund" className="btn small">Add Fund</Link>
    </div>
  );
}

// Admin only: payments that have a UTR number and still need checking.
function VerifyCard() {
  const account = useAccount();
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!account.admin) return;
    fetch('/api/recharges')
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => setCount(rows.filter((r) => r.status === 'pending' && r.utr).length))
      .catch(() => null);
  }, [account.admin]);

  if (!account.admin) return null;
  return (
    <div className="dash-card">
      <div className="dash-icon"><Icon name="shield" size={30} /></div>
      <h4>Payments to Verify: {count}</h4>
      <Link href="/admin/users/recharge-history" className="btn small">Check Now</Link>
    </div>
  );
}

export default function Admin() {
  return (
    <AdminLayout active="/admin">
      <div className="a-grid">
        <WalletCard />
        <VerifyCard />

        {cards.map((c) => (
          <div className="dash-card" key={c.title}>
            {c.live !== false && <span className="live-badge">LIVE</span>}
            <div className="dash-icon"><span style={{ color: c.color, display: 'flex' }}><Icon name={c.icon} size={30} /></span></div>
            <h4>{c.title}</h4>
            <Link href={c.href || `/admin/services/${c.slug}`} className="btn small">{c.button || 'Use Service'}</Link>
          </div>
        ))}
      </div>

      <footer className="a-foot">Copyright &copy; {site.name} {new Date().getFullYear()}</footer>
    </AdminLayout>
  );
}
