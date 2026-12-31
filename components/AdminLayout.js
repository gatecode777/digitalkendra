import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Icon from './Icon';
import NotificationBell from './NotificationBell';
import { site } from '../config/site';
import { nav, userNav, userMayOpen } from '../lib/adminNav';

// Pages render AdminLayout themselves, so they sit outside it and cannot read a context from it.
// The layout on screen registers its message bar here instead.
let showNote = () => { };
const adminNote = (text) => showNote(text);
export const useAdminNote = () => adminNote;

const AccountContext = createContext(null);
export const useAccount = () => useContext(AccountContext);

// Remembered between pages so the panel does not blank out on every click.
let lastAccount = null;

function parentFor(path) {
  return nav.find((n) => n.children?.some((c) => c.href === path))?.label || null;
}

function AadhaarBrandLogo() {
  return (
    <svg viewBox="0 0 110 78" width="66" height="47" aria-hidden="true" className="a-aadhaar-svg">
      {/* Golden sun rays */}
      <g fill="#dca815">
        <path d="M55 2l6 12H49z" />
        <path d="M29 9l10 10-9 5z" />
        <path d="M81 9l-1 15-9-5z" />
        <path d="M12 27l13 3-5 10z" />
        <path d="M98 27L90 40l-5-10z" />
        <path d="M3 49l13-4v10H3z" />
        <path d="M107 49v6H94V45z" />
      </g>
      {/* Yellow outer right dome swoosh */}
      <path d="M23 55C23 30 43 16 63 22c14 4 22 18 24 33h-9c-2-13-9-23-20-26-14-4-27 8-27 26z" fill="#dca815" />
      {/* Red fingerprint curved arcs */}
      <g fill="none" stroke="#c0262d" strokeLinecap="round">
        <path d="M25 55c0-18 14-31 31-28 9 2 15 8 19 16" strokeWidth="4.2" />
        <path d="M32 55c1-13 11-22 23-20 7 1 12 6 15 13" strokeWidth="4" />
        <path d="M40 55c1-8 7-14 15-13 5 1 9 4 11 9" strokeWidth="3.8" />
        <path d="M48 55c1-4 4-7 8-6 3 .5 5 2.5 6 5.5" strokeWidth="3.6" />
        <path d="M22 50c1-6 3.5-11 7-15" strokeWidth="3" strokeDasharray="3 4" />
      </g>
      {/* Bold red AADHAAR label */}
      <text x="55" y="73" textAnchor="middle" fill="#b92329" fontSize="16.5" fontWeight="800" letterSpacing="0.8" fontFamily="Segoe UI, Arial, sans-serif">AADHAAR</text>
    </svg>
  );
}

function WhatsAppSmallIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
      <path fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" />
      <path fill="#fff" d="M9.2 7.6c.3 0 .5 0 .7.5l.8 2c.1.2 0 .4-.1.6l-.6.7c.8 1.6 2 2.7 3.6 3.4l.7-.8c.2-.2.4-.2.6-.1l1.9.9c.2.1.3.3.3.5 0 1-.9 1.9-2 1.9-3.4-.2-7.2-3.8-7.4-6.8 0-1.3.8-2.8 1.5-2.8z" />
    </svg>
  );
}

function AdminAvatar() {
  return (
    <svg viewBox="0 0 40 40" width="32" height="32" aria-hidden="true" className="a-avatar-svg">
      <circle cx="20" cy="20" r="20" fill="#e2e8f0" />
      <circle cx="20" cy="15" r="6.5" fill="#d9a082" />
      <path d="M13.5 14c0-5 13-5 13 0 0-2-2-6-6.5-6s-6.5 4-6.5 6z" fill="#334155" />
      <path d="M8 35c1.5-7 6-11 12-11s10.5 4 12 11z" fill="#2563eb" />
    </svg>
  );
}

export default function AdminLayout({ children, active }) {
  const router = useRouter();
  const [account, setAccount] = useState(lastAccount);
  const [note, setNote] = useState('');
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState(false);
  const [openMenus, setOpenMenus] = useState(() => {
    const p = parentFor(active);
    return p ? { [p]: true } : {};
  });
  // Phones and tablets: the side menu slides in from the ☰ button.
  const [drawer, setDrawer] = useState(false);

  useEffect(() => { setDrawer(false); }, [router.asPath]);

  useEffect(() => {
    if (!drawer) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && setDrawer(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [drawer]);

  useEffect(() => {
    showNote = setNote;
  }, []);

  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(''), 1500);
    return () => clearTimeout(t);
  }, [note]);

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

  const blocked = account && !account.admin && !userMayOpen(router.asPath.split('?')[0].replace(/^\/user(?=\/|$)/, '/admin'));
  useEffect(() => {
    if (blocked) router.replace('/admin');
  }, [blocked]); // eslint-disable-line react-hooks/exhaustive-deps

  async function logout() {
    await fetch('/api/logout', { method: 'POST' }).catch(() => null);
    lastAccount = null;
    router.push('/login');
  }

  function toggleMenu(label) {
    setOpenMenus((prev) => (prev[label] ? {} : { [label]: true }));
  }

  function clickNav(n) {
    if (n.children) { toggleMenu(n.label); return; }
    if (n.href) { setDrawer(false); router.push(n.href); return; }
    setNote(`"${n.label}" is not wired up in this demo.`);
  }

  function clickChild(c) {
    if (c.href) { setDrawer(false); router.push(c.href); return; }
    setNote(`"${c.label}" is not wired up in this demo.`);
  }

  function handleSearch(e) {
    e.preventDefault();
    const q = search.trim().toLowerCase();
    if (!q) return;
    const menu = account?.admin ? nav : userNav;
    for (const item of menu) {
      if (item.href && item.label.toLowerCase().includes(q)) {
        router.push(item.href);
        return;
      }
      if (item.children) {
        const hit = item.children.find((c) => c.label.toLowerCase().includes(q));
        if (hit?.href) {
          router.push(hit.href);
          return;
        }
      }
    }
    setNote(`No menu item found for "${search.trim()}".`);
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (!account || blocked) return null;

  const waHref = `https://wa.me/${site.whatsapp.replace(/\D/g, '')}`;

  return (
    <AccountContext.Provider value={account}>
      <div className={`admin${collapsed ? ' is-collapsed' : ''}`}>
        {/* Full-width top dark-blue navbar */}
        <header className="a-top">
          <div className="a-top-left">
            <button type="button" className="a-menu-btn" onClick={() => setDrawer(true)} aria-label="Open menu" aria-expanded={drawer} aria-controls="side-menu">
              <Icon name="menu" size={22} />
            </button>
            <Link href="/admin" className="a-top-brand" title="superfastdigitalkendra.com">
              <AadhaarBrandLogo />
              <span>SUPERFASTDIGITALKENDRA.COM</span>
            </Link>
            <a href={waHref} target="_blank" rel="noopener noreferrer" className="a-helpline">
              <WhatsAppSmallIcon />
              <span>Helpline Number</span>
            </a>
            <form className="a-search-group" onSubmit={handleSearch}>
              <input
                className="a-search"
                placeholder="Search for..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="submit" className="a-search-btn" aria-label="Search">
                <Icon name="search" size={15} />
              </button>
            </form>
          </div>

          <div className="a-top-right">
            <button type="button" className="a-nav-btn a-pw-btn" onClick={() => router.push('/admin/change-password')} aria-label="Password Change">
              <Icon name="key" size={14} />
              <span className="a-wide">Password Change</span>
            </button>
            <button type="button" className="a-nav-btn a-out-btn" onClick={logout} aria-label="Logout">
              <Icon name="logOut" size={14} />
              <span className="a-wide">Logout</span>
            </button>
            <NotificationBell />
            <button type="button" className="a-icon-btn" onClick={() => setNote('No new messages.')} aria-label="Messages">
              <Icon name="mail" size={19} />
              <span className="a-badge">0</span>
            </button>
            <button type="button" className="a-user-pill" title="My Profile" aria-label={`My Profile: ${account.name}`} onClick={() => router.push('/admin/profile')}>
              <span className="a-wide">{account.admin ? 'ADMIN' : account.name}</span>
              <AdminAvatar />
            </button>
          </div>
        </header>

        <div className="a-body">
          {drawer && <div className="a-backdrop" onClick={() => setDrawer(false)} />}
          <aside id="side-menu" className={`a-side${drawer ? ' open' : ''}${collapsed ? ' collapsed' : ''}`}>
            <button type="button" className="a-close" onClick={() => setDrawer(false)} aria-label="Close menu">
              <Icon name="x" size={20} />
            </button>
            <nav className="a-nav">
              {(account.admin ? nav : userNav).map((n) => {
                const isOpen = Boolean(openMenus[n.label]);
                const isActive = (n.href && n.href === active) || isOpen;
                return (
                  <div className="a-nav-wrap" key={n.label}>
                    <button
                      type="button"
                      className={`a-nav-item${isActive ? ' active' : ''}`}
                      title={collapsed ? n.label : undefined}
                      onClick={() => clickNav(n)}
                    >
                      <Icon name={n.icon} size={16} />
                      <span className="a-nav-label">{n.label}</span>
                      {n.children && (
                        <Icon name="chevronDown" size={13} className={`a-chevron${isOpen ? ' open' : ''}`} />
                      )}
                    </button>
                    {n.children && isOpen && !collapsed && (
                      <div className="a-submenu">
                        {n.children.map((c) => (
                          <button
                            key={c.label}
                            type="button"
                            className={c.href === active ? 'active' : ''}
                            onClick={() => clickChild(c)}
                          >
                            <Icon name={c.icon} size={14} />
                            <span>{c.label}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            <button type="button" className="a-logout" onClick={logout}>
              <Icon name="logOut" size={16} />
              <span className="a-nav-label">Logout</span>
            </button>
            <button
              type="button"
              className="a-collapse-btn"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              onClick={() => setCollapsed((c) => !c)}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                {collapsed ? <path d="M9 18l6-6-6-6" /> : <path d="M15 18l-6-6 6-6" />}
              </svg>
            </button>
          </aside>
          <main className="a-main">
            {children}
          </main>
        </div>
        {note && (
          <div className="a-toast" role="status" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span>{note}</span>
            <button type="button" aria-label="Close" onClick={() => setNote('')} style={{ background: 'none', border: 0, color: '#fff', fontWeight: 700, cursor: 'pointer', fontSize: 16, lineHeight: 1 }}>✕</button>
          </div>
        )}

        <button type="button" className="a-scroll-top no-print" aria-label="Scroll to top" onClick={scrollToTop}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 15l-6-6-6 6" />
          </svg>
        </button>
      </div>
    </AccountContext.Provider>
  );
}
