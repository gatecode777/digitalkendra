import { useState } from 'react';
import { useRouter } from 'next/router';
import Modal from '../components/Modal';
import WhatsAppButton from '../components/WhatsAppButton';
import { NoticeAlert, FraudAlert } from '../components/Alerts';
import { site, categories as defaultCategories } from '../config/site';
import { connectDB } from '../lib/mongodb';
import Setting from '../models/Setting';

const TECHNICAL_TITLES = new Set([
  'Without Customer Aadhar Update',
  'Indus Bank Without Finger'
]);

function StarIcon({ className = '', size = 40 }) {
  return (
    <svg className={className} viewBox="0 0 576 512" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d="M316.9 18C311.6 7 300.4 0 288.1 0s-23.4 7-28.8 18L195 150.3 51.4 171.5c-12 1.8-22 10.2-25.7 21.7s-.7 24.2 7.9 32.7L137.8 329 113.2 474.7c-2 12 3 24.2 12.9 31.3s23 8 33.8 2.3l128.3-68.5 128.3 68.5c10.8 5.7 23.9 4.9 33.8-2.3s14.9-19.3 12.9-31.3L438.5 329 542.7 225.9c8.6-8.5 11.7-21.2 7.9-32.7s-13.7-19.9-25.7-21.7L381.2 150.3 316.9 18z" />
    </svg>
  );
}

function LaptopCodeIcon({ className = '', size = 42 }) {
  return (
    <svg className={className} viewBox="0 0 640 512" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d="M128 32C92.7 32 64 60.7 64 96V352h64V96H512V352h64V96c0-35.3-28.7-64-64-64H128zM19.2 384C8.6 384 0 392.6 0 403.2C0 445.6 34.4 480 76.8 480H563.2c42.4 0 76.8-34.4 76.8-76.8c0-10.6-8.6-19.2-19.2-19.2H19.2zM261.2 165.2c6.2-6.2 6.2-16.4 0-22.6s-16.4-6.2-22.6 0l-64 64c-6.2 6.2-6.2 16.4 0 22.6l64 64c6.2 6.2 16.4 6.2 22.6 0s6.2-16.4 0-22.6L208.6 218l52.7-52.7zm117.6-22.6c-6.2-6.2-16.4-6.2-22.6 0s-6.2 16.4 0 22.6L408.8 218l-52.7 52.7c-6.2 6.2-6.2 16.4 0 22.6s16.4 6.2 22.6 0l64-64c6.2-6.2 6.2-16.4 0-22.6l-64-64z" />
    </svg>
  );
}

function LoginIcon() {
  return (
    <svg viewBox="0 0 512 512" width="14" height="14" fill="currentColor" aria-hidden="true">
      <path d="M217.9 105.9L340.7 228.7c7.2 7.2 11.3 17.1 11.3 27.3s-4.1 20.1-11.3 27.3L217.9 406.1c-6.4 6.4-15 9.9-24 9.9c-18.7 0-33.9-15.2-33.9-33.9l0-62.1L32 320c-17.7 0-32-14.3-32-32l0-64c0-17.7 14.3-32 32-32l128 0 0-62.1c0-18.7 15.2-33.9 33.9-33.9c9 0 17.6 3.6 24 9.9zM352 416l64 0c17.7 0 32-14.3 32-32l0-256c0-17.7-14.3-32-32-32l-64 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l64 0c53 0 96 43 96 96l0 256c0 53-43 96-96 96l-64 0c-17.7 0-32-14.3-32-32s14.3-32 32-32z" />
    </svg>
  );
}

function CategoryIcon({ type, size = 40 }) {
  return type === 'laptop' ? <LaptopCodeIcon size={size} /> : <StarIcon size={size} />;
}

// Loads saved service prices and client branding from MongoDB.
// Falls back to config/site.js defaults until saved or if DB is unreachable.
export async function getServerSideProps() {
  const brand = {
    name: site.name,
    logo: site.logo || '/logo.svg',
    phone: site.phone,
    whatsapp: site.whatsapp,
    url: site.url,
    whatsappGroup: site.whatsappGroup
  };
  let categories = defaultCategories;

  try {
    await connectDB();
    const [savedPrices, savedGeneral] = await Promise.all([
      Setting.findOne({ section: 'servicePrices' }).lean(),
      Setting.findOne({ section: 'general' }).lean()
    ]);

    const rows = savedPrices?.values?.rows;
    if (Array.isArray(rows) && rows.length > 0) {
      const grouped = new Map();
      for (const r of rows) {
        if (!grouped.has(r.category)) grouped.set(r.category, []);
        grouped.get(r.category).push([r.name, r.price, r.time]);
      }
      categories = defaultCategories.map((c) => ({
        ...c,
        items: grouped.has(c.title) ? grouped.get(c.title) : c.items
      }));
    }

    const gen = savedGeneral?.values;
    if (gen) {
      if (gen.websiteName) brand.name = gen.websiteName;
      if (gen.websiteLogo) brand.logo = gen.websiteLogo;
      if (gen.whatsappNumber) {
        brand.phone = gen.whatsappNumber;
        brand.whatsapp = gen.whatsappNumber.length === 10 ? `91${gen.whatsappNumber}` : gen.whatsappNumber;
      }
      if (gen.websiteUrl) brand.url = gen.websiteUrl;
      if (gen.whatsappGroup) brand.whatsappGroup = gen.whatsappGroup;
    }
  } catch (e) {
    console.error('Could not load settings from DB:', e.message);
  }

  return { props: { categories, brand } };
}

export default function Home({ categories, brand }) {
  const router = useRouter();
  const [showNotice, setShowNotice] = useState(true);
  const [showFraud, setShowFraud] = useState(false);
  const [selected, setSelected] = useState(null);

  return (
    <div className="ref-page">
      <header className="hero">
        <h1>superfastdigitalkendra.com</h1>
        <p>Choose from our wide range of professional services</p>
      </header>

      <nav className="topbar">
        <div className="topbar-inner">
          <button type="button" className="login-btn" onClick={() => setShowFraud(true)}>
            <LoginIcon />
            <span>Login &amp; Register</span>
          </button>
        </div>
      </nav>

      <div className="banners">
        <div className="ticker red">
          <span>Users with ₹0 wallet will not be able to login after 24 hours.</span>
        </div>
        <div className="ticker green">
          <span>No hidden charges. Certificate will also be provided for each service.</span>
        </div>
        <div className="strip">
          ₹599 Minimum Wallet Balance Required to Unlock All Services
        </div>
      </div>

      <main className="grid-wrap">
        <div className="grid">
          {categories.map((c) => (
            <article className="card" key={c.title} onClick={() => setSelected(c)}>
              <div className="card-body">
                <div className="card-icon">
                  <CategoryIcon type={c.icon} size={c.icon === 'laptop' ? 40 : 36} />
                </div>
                <h3>{c.title}</h3>
                <p>{c.description || (c.icon === 'laptop' ? 'Technical solutions for your digital needs' : 'Quality services for your needs')}</p>
                <button type="button" className="chip" onClick={(e) => { e.stopPropagation(); setSelected(c); }}>
                  View Services
                </button>
              </div>
            </article>
          ))}
        </div>
      </main>

      <footer className="ref-footer">
        <p className="footer-line">
          <span aria-hidden="true">🔗</span> Official Website:{' '}
          <a href="https://superfastdigitalkendra.com/" target="_blank" rel="noopener noreferrer">https://superfastdigitalkendra.com/</a>
        </p>
        <p className="footer-line">
          <span className="pink-phone" aria-hidden="true">📞</span> Helpline:{' '}
          <strong>{brand?.phone || site.phone}</strong>
        </p>
      </footer>

      <WhatsAppButton whatsapp={brand?.whatsapp || site.whatsapp} />

      {selected && (
        <Modal wide onClose={() => setSelected(null)}>
          <div className="ref-modal-head">
            <h2 className="ref-modal-title">
              <CategoryIcon type={selected.icon} size={20} />
              <span>{selected.title}</span>
            </h2>
            <button type="button" className="ref-modal-x" aria-label="Close" onClick={() => setSelected(null)}>×</button>
          </div>
          <div className="table-wrap ref-modal-body">
            <table className="ref-modal-table">
              <thead>
                <tr>
                  <th>Service Name</th>
                  <th className="col-price">Price</th>
                  <th className="col-time">Time</th>
                </tr>
              </thead>
              <tbody>
                {selected.items.map(([name, price, time]) => (
                  <tr key={name}>
                    <td><strong>{name}</strong></td>
                    <td className="col-price">₹{Number(price).toLocaleString('en-IN')}</td>
                    <td className="col-time">{time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="modal-foot">
            <button type="button" className="btn ghost" onClick={() => setSelected(null)}>Close</button>
          </div>
        </Modal>
      )}

      {showNotice && <NoticeAlert brand={brand} onContinue={() => setShowNotice(false)} />}
      {showFraud && <FraudAlert brand={brand} onContinue={() => router.push('/login')} />}
    </div>
  );
}
