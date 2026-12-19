import { useState } from 'react';
import { useRouter } from 'next/router';
import Modal from '../components/Modal';
import { NoticeAlert, FraudAlert } from '../components/Alerts';
import { site, categories as defaultCategories } from '../config/site';
import { connectDB } from '../lib/mongodb';
import Setting from '../models/Setting';

// Shows the saved price list. config/site.js is used until one is saved, or if the database is unreachable.
export async function getServerSideProps() {
  try {
    await connectDB();
    const saved = await Setting.findOne({ section: 'servicePrices' }).lean();
    const rows = saved?.values?.rows;
    if (rows) {
      const icons = Object.fromEntries(defaultCategories.map((c) => [c.title, c.icon]));
      const titles = [...new Set(rows.map((r) => r.category))];
      const categories = titles.map((title) => ({
        title,
        icon: icons[title] || '',
        items: rows.filter((r) => r.category === title).map((r) => [r.name, r.price, r.time])
      }));
      return { props: { categories } };
    }
  } catch (e) {
    console.error('Could not load the price list:', e.message);
  }
  return { props: { categories: defaultCategories } };
}

export default function Home({ categories }) {
  const router = useRouter();
  const [showNotice, setShowNotice] = useState(true);
  const [showFraud, setShowFraud] = useState(false);
  const [selected, setSelected] = useState(null);

  return (
    <>
      <header className="hero">
        <img src="/logo.svg" alt="" width="64" height="64" />
        <h1>{site.name}</h1>
        <p>{site.tagline}</p>
      </header>

      <nav className="topbar">
        <button type="button" className="btn outline" onClick={() => setShowFraud(true)}>➜] Login &amp; Register</button>
      </nav>

      <div className="ticker red"><span>Pay only through this website. Never share your OTP or password.</span></div>
      <div className="ticker green"><span>No hidden charges. A receipt is given for every service.</span></div>
      <div className="strip">Government fees, where they apply, are extra. We are a private service centre, not a government office.</div>

      <main className="grid">
        {categories.map((c) => (
          <article className="card" key={c.title}>
            <div className="card-icon">{c.icon}</div>
            <h3>{c.title}</h3>
            <p>Quality services for your needs</p>
            <button type="button" className="chip" onClick={() => setSelected(c)}>View Services</button>
          </article>
        ))}
      </main>

      <footer>
        <div>📞 Helpline: <strong>{site.phone}</strong></div>
        <div>✉️ <a href={`mailto:${site.email}`}>{site.email}</a></div>
      </footer>

      <a className="whatsapp" href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">💬</a>

      {selected && (
        <Modal wide onClose={() => setSelected(null)}>
          <h2 className="modal-title">{selected.icon} {selected.title}</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Service Name</th><th>Price</th><th>Time</th></tr></thead>
              <tbody>
                {selected.items.map(([name, price, time]) => (
                  <tr key={name}><td>{name}</td><td>₹{price}</td><td>{time}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="modal-foot">
            <button type="button" className="btn ghost" onClick={() => setSelected(null)}>Close</button>
          </div>
        </Modal>
      )}

      {showNotice && <NoticeAlert onContinue={() => setShowNotice(false)} />}
      {showFraud && <FraudAlert onContinue={() => router.push('/login')} />}
    </>
  );
}
