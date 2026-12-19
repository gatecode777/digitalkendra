import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Icon from './Icon';
import NotificationBell from './NotificationBell';
import { site } from '../config/site';
import { nav, userNav, userMayOpen } from '../lib/adminNav';

// Pages render AdminLayout themselves, so they sit outside it and cannot read a context from it.
// The layout on screen registers its message bar here instead.
let showNote = () => {};
const adminNote = (text) => showNote(text);
export const useAdminNote = () => adminNote;

const AccountContext = createContext(null);
export const useAccount = () => useContext(AccountContext);

// Remembered between pages so the panel does not blank out on every click.
let lastAccount = null;

function parentFor(path) {
  return nav.find((n) => n.children?.some((c) => c.href === path))?.label || null;
}

export default function AdminLayout({ children, active }) {
  const router = useRouter();
  const [account, setAccount] = useState(lastAccount);
  const [note, setNote] = useState('');
  const [openMenu, setOpenMenu] = useState(() => parentFor(active));

  useEffect(() => {
    showNote = setNote;
  }, []);

  useEffect(() => {
    let live = true;
    fetch('/api/me')
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((me) => {
        if (!live) return;
        lastAccount = me;
        setAccount(me);
        if (!me) router.replace('/login');
      });
    return () => { live = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const blocked = account && !account.admin && !userMayOpen(router.asPath.split('?')[0]);
  useEffect(() => {
    if (blocked) router.replace('/admin');
  }, [blocked]); // eslint-disable-line react-hooks/exhaustive-deps

  async function logout() {
    await fetch('/api/logout', { method: 'POST' }).catch(() => null);
    lastAccount = null;
    router.push('/login');
  }

  function clickNav(n) {
    if (n.children) { setOpenMenu(openMenu === n.label ? null : n.label); return; }
    if (n.href) { router.push(n.href); return; }
    setNote(`"${n.label}" is not wired up in this demo.`);
  }

  function clickChild(c) {
    if (c.href) { router.push(c.href); return; }
    setNote(`"${c.label}" is not wired up in this demo.`);
  }

  if (!account || blocked) return null;

  return (
    <AccountContext.Provider value={account}>
      <div className="admin">
        <aside className="a-side">
          <div className="a-brand">
            <img src="/logo.svg" alt="" width="34" height="34" />
            <span>{site.name}</span>
          </div>
          <nav>
            {(account.admin ? nav : userNav).map((n) => {
              const parentActive = (n.href && n.href === active) || openMenu === n.label;
              return (
                <div className="a-nav-wrap" key={n.label}>
                  <button type="button" className={`a-nav-item ${parentActive ? 'active' : ''}`} onClick={() => clickNav(n)}>
                    <Icon name={n.icon} /> {n.label}
                    {n.children && <Icon name="chevronDown" size={14} className={`a-chevron ${openMenu === n.label ? 'open' : ''}`} />}
                  </button>
                  {n.children && openMenu === n.label && (
                    <div className="a-submenu">
                      {n.children.map((c) => (
                        <button key={c.label} type="button" className={c.href === active ? 'active' : ''} onClick={() => clickChild(c)}>
                          <Icon name={c.icon} size={16} />{c.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
          <button type="button" className="a-logout" onClick={logout}><Icon name="logOut" /> Logout</button>
        </aside>

        <main className="a-main">
          <header className="a-top">
            <span className="a-helpline"><Icon name="phone" size={14} /> Helpline: {site.phone}</span>
            <input className="a-search" placeholder="Search for..." onChange={() => {}} />
            <div className="a-top-right">
              {!account.admin && <button type="button" className="btn ghost" onClick={() => router.push('/admin/change-password')}><Icon name="key" size={15} /> Password Change</button>}
              <button type="button" className="btn" style={{ background: '#dc2626', borderColor: '#dc2626' }} onClick={logout}><Icon name="logOut" size={15} /> Logout</button>
              <NotificationBell />
              <button type="button" className="a-icon-btn" onClick={() => setNote('No new messages in this demo.')}><Icon name="mail" size={22} /><span className="a-badge">0</span></button>
              <span className="a-pill"><Icon name="userCircle" size={15} /> {account.name}</span>
            </div>
          </header>

          {note && <div className="a-note">{note} <button type="button" onClick={() => setNote('')}>✕</button></div>}

          {children}
        </main>
      </div>
    </AccountContext.Provider>
  );
}
