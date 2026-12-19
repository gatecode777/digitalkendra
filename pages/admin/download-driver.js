import { useRouter } from 'next/router';
import AdminLayout, { useAdminNote } from '../../components/AdminLayout';
import Icon from '../../components/Icon';

const drivers = [
  { title: 'Mantra L0 Driver', img: '/mantra-lo.webp', bg: '#eff6ff', btn: 'Download Now' },
  { title: 'Mantra L1 Driver', img: '/mantra-lo.webp', bg: '#eff6ff', btn: 'Download Now' },
  { title: 'Morpho L0 Driver', img: '/morpho.webp', bg: '#fef2f2', btn: 'Download Now' },
  { title: 'Morpho L1 Driver', img: '/morpho.webp', bg: '#fef2f2', btn: 'Download Now' },
  { title: 'Startek L0 Driver', img: '/startek.webp', bg: '#eef2f5', btn: 'Download Now' },
  { title: 'Startek L1 Driver', img: '/startek.webp', bg: '#eef2f5', btn: 'Download Now' },
  { title: 'Software Recharge', img: '/software%20recharge.png', bg: '#fff7ed', btn: 'Recharge Now', href: '/admin/software-recharge' }
];

export default function DownloadDriverPage() {
  const note = useAdminNote();
  const router = useRouter();

  return (
    <AdminLayout active="/admin/download-driver">
      <div className="a-page">
        <div className="a-panel">
          <div className="a-panel-head">
            <Icon name="download" size={18} /> Download Driver
          </div>
          <div className="a-poster-grid">
            {drivers.map((d) => (
              <div className="a-poster-card" key={d.title}>
                <h4>{d.title}</h4>
                <div className="a-poster-banner" style={{ background: d.bg }}>
                  {d.img
                    ? <img src={d.img} alt={d.title} className="a-poster-img" />
                    : <Icon name={d.icon} size={48} style={{ color: d.color }} />}
                </div>
                <button type="button" className="btn xs navy" onClick={() => (d.href ? router.push(d.href) : note(`"${d.btn}" for ${d.title} is not wired up in this demo.`))}>{d.btn}</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
