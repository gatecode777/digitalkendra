import Link from 'next/link';
import AdminLayout, { useAccount } from '../components/AdminLayout';

function AadhaarEmblem() {
  return (
    <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
      <path d="M10 27c4-9 24-9 28 0" fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
      <path d="M15 27c3-5.5 15-5.5 18 0" fill="none" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M24 10l2 4 4.4.6-3.2 3.1.8 4.3-4-2.1-4 2.1.8-4.3-3.2-3.1 4.4-.6z" fill="#f59e0b" />
      <text x="24" y="37" textAnchor="middle" fill="#dc2626" fontSize="6.5" fontWeight="800" fontFamily="Segoe UI, sans-serif">AADHAAR</text>
    </svg>
  );
}

function PanEmblem() {
  return (
    <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
      <rect x="6" y="13" width="36" height="22" rx="3" fill="#e0f2fe" stroke="#64748b" strokeWidth="1.2" />
      <rect x="6" y="13" width="36" height="6" rx="2" fill="#2563eb" />
      <rect x="10" y="22" width="14" height="3" rx="1" fill="#475569" />
      <rect x="10" y="27" width="10" height="2.5" rx="1" fill="#94a3b8" />
      <rect x="30" y="21" width="9" height="10" rx="1" fill="#f59e0b" opacity="0.85" />
    </svg>
  );
}

function WalletEmblem() {
  return (
    <svg viewBox="0 0 48 48" width="36" height="36" aria-hidden="true">
      <rect x="8" y="14" width="32" height="22" rx="4" fill="#1d6fd6" />
      <path d="M8 18c0-2.2 1.8-4 4-4h22v4H8z" fill="#0f4fa8" />
      <rect x="28" y="22" width="12" height="7" rx="2" fill="#38bdf8" />
      <circle cx="32.5" cy="25.5" r="1.5" fill="#fff" />
    </svg>
  );
}

function BankEmblem() {
  return (
    <svg viewBox="0 0 48 48" width="36" height="36" aria-hidden="true">
      <path d="M10 21l14-8 14 8H10z" fill="#334155" />
      <rect x="12" y="23" width="4" height="11" fill="#475569" />
      <rect x="22" y="23" width="4" height="11" fill="#475569" />
      <rect x="32" y="23" width="4" height="11" fill="#475569" />
      <rect x="8" y="34" width="32" height="3.5" rx="1" fill="#1e293b" />
      <text x="15" y="17" fontSize="9" fontWeight="800" fill="#1e293b">₹</text>
      <text x="29" y="17" fontSize="9" fontWeight="800" fill="#1e293b">$</text>
    </svg>
  );
}

function MarksheetEmblem() {
  return (
    <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
      <circle cx="24" cy="24" r="15" fill="#dcfce7" stroke="#2563eb" strokeWidth="2" />
      <circle cx="24" cy="24" r="10" fill="#bbf7d0" stroke="#16a34a" strokeWidth="1.5" />
      <path d="M24 16l3 6-3 10-3-10z" fill="#f59e0b" />
    </svg>
  );
}

function PrintEmblem() {
  return (
    <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
      <circle cx="24" cy="24" r="16" fill="#fff" stroke="#cbd5e1" strokeWidth="1.5" />
      <text x="24" y="27" textAnchor="middle" fill="#1e3a8a" fontSize="9" fontWeight="800" fontFamily="Segoe UI, sans-serif">PRINT</text>
      <line x1="12" y1="30" x2="36" y2="30" stroke="#dc2626" strokeWidth="1.5" />
    </svg>
  );
}

function BirthEmblem() {
  return (
    <svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
      <circle cx="19" cy="21" r="6" fill="#111827" />
      <circle cx="29" cy="27" r="6" fill="#111827" />
      <path d="M13 28c3 7 13 9 20 5" fill="none" stroke="#111827" strokeWidth="3" strokeLinecap="round" />
      <path d="M35 20c-3-7-13-9-20-5" fill="none" stroke="#111827" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function SearchEmblem() {
  return (
    <svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
      <circle cx="21" cy="21" r="9" fill="#e0f2fe" stroke="#111827" strokeWidth="3" />
      <line x1="27.5" y1="27.5" x2="37" y2="37" stroke="#111827" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

function AyushmanEmblem() {
  return (
    <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
      <circle cx="24" cy="24" r="15" fill="#fff" stroke="#16a34a" strokeWidth="1.5" strokeDasharray="3 2" />
      <circle cx="24" cy="24" r="9" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.5" />
      <path d="M24 18v12M18 24h12" stroke="#16a34a" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

function BiometricEmblem() {
  return (
    <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
      <circle cx="24" cy="21" r="11" fill="#ecfdf5" />
      <path d="M18 23a6 6 0 0112 0M20 26a4 4 0 018 0M22 28v-5" fill="none" stroke="#15803d" strokeWidth="2" strokeLinecap="round" />
      <rect x="13" y="33" width="22" height="5" rx="1.5" fill="#16a34a" opacity="0.25" />
      <text x="24" y="37" textAnchor="middle" fill="#166534" fontSize="4.8" fontWeight="800" fontFamily="Segoe UI, sans-serif">BIOMETRIC</text>
    </svg>
  );
}

// Exact 14 dashboard service cards in exact Reference Screenshot order.
const cards = [
  { title: 'New Pan Card Apply Via Ekyc', emblem: <PanEmblem />, href: '/admin/services/new-pan-card-apply', live: true },
  { title: 'Aadhaar Update Via Finger', emblem: <AadhaarEmblem />, href: '/admin/aadhaar/apply', live: true },
  { title: 'Without otp aadhar', emblem: <AadhaarEmblem />, href: '/admin/activate', live: true },
  { title: 'without finger aadhar', emblem: <AadhaarEmblem />, href: '/admin/activate', live: true },
  { title: 'without doc aadhar', emblem: <AadhaarEmblem />, href: '/admin/activate', live: true },
  { title: 'Aadhaar Update Via otp', emblem: <AadhaarEmblem />, href: '/admin/activate', button: 'Click here', live: false },
  { title: 'Bank Account Opening', emblem: <BankEmblem />, href: '/admin/services/nsdl-account-opening', live: true },
  { title: 'Marksheet Service', emblem: <MarksheetEmblem />, href: '/admin/services/marksheet-print', live: true },
  { title: 'Menual Print Services', emblem: <PrintEmblem />, href: '/admin/services/manual-print-services', live: true },
  { title: 'Birth Certificate', emblem: <BirthEmblem />, href: '/admin/services/birth-certificate', live: true },
  { title: 'Print Portal Service', emblem: <SearchEmblem />, href: '/admin/services/find-services', live: true },
  { title: 'Aayushman Services', emblem: <AyushmanEmblem />, href: '/admin/services/ayushman-services', live: true },
  { title: 'Biometric Device Purchase', emblem: <BiometricEmblem />, href: '/admin/services/biometric-device', live: true }
];

function WalletCard() {
  const account = useAccount();
  return (
    <Link href="/admin/add-fund" className="dash-card wallet-card">
      <div className="dash-icon"><WalletEmblem /></div>
      <h4>Wallet ₹ {account.walletBalance}</h4>
      <span className="btn small">Add Fund</span>
    </Link>
  );
}

export default function Admin() {
  return (
    <AdminLayout active="/admin">
      <div className="a-grid">
        <WalletCard />
        {cards.map((c) => (
          <Link href={c.href} className="dash-card" key={c.title}>
            {c.live && <span className="live-badge">LIVE</span>}
            <div className="dash-icon">{c.emblem}</div>
            <h4>{c.title}</h4>
            <span className="btn small">{c.button || 'Use Service'}</span>
          </Link>
        ))}
      </div>

      <footer className="a-foot">Copyright © superfastdigitalkendra.com 2023</footer>
    </AdminLayout>
  );
}
