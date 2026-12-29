import { useRouter } from 'next/router';
import AdminLayout from '../../components/AdminLayout';
import Icon from '../../components/Icon';

const tiles = [
  { title: 'Full Website Setup', slug: 'general', bg: '#1e3a5f', type: 'text', big: 'GENERAL SETTING' },
  { title: 'Services Price Setup', slug: 'prices', bg: '#fef2f2', img: '/price-tag.webp' },
  { title: 'Whatsapp API Setup', slug: 'whatsapp', bg: '#fff', img: '/whatsapp-api.png' },
  { title: 'Payment Gateway Setup', slug: 'payment', bg: '#fff', img: '/payment-gateway.png' },
  { title: 'Print Portal Api', slug: 'print-portal', bg: '#fff', img: '/print-portal.png' }
];

export default function WebsiteSettingPage() {
  const router = useRouter();

  return (
    <AdminLayout active="/admin/website-setting">
      <div className="a-page">
        <div className="a-panel">
          <div className="a-panel-head">
            <Icon name="settings" size={18} /> Website Setting
          </div>
          <div className="a-poster-grid">
            {tiles.map((t) => (
              <div
                className="a-poster-card"
                key={t.title}
                role="button"
                tabIndex={0}
                onClick={() => router.push(`/admin/settings/${t.slug}`)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); router.push(`/admin/settings/${t.slug}`); } }}
              >
                <h4>{t.title}</h4>
                <div className="a-poster-banner" style={{ background: t.bg }}>
                  {t.type === 'text'
                    ? <span className="a-poster-big" style={{ color: '#fff' }}>{t.big}</span>
                    : <img src={t.img} alt={t.title} className="a-poster-img" />}
                </div>
                <button type="button" className="btn xs navy" onClick={(e) => { e.stopPropagation(); router.push(`/admin/settings/${t.slug}`); }}>Click Here</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
