import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';

// "Today", "Yesterday" or the date, so the list reads in groups.
function dayLabel(value) {
  const day = new Date(value).toDateString();
  if (day === new Date().toDateString()) return 'Today';
  if (day === new Date(Date.now() - 864e5).toDateString()) return 'Yesterday';
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function NotificationBell() {
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  // A click or tap anywhere outside the bell, or the Escape key, closes the list.
  useEffect(() => {
    if (!open) return;
    const outside = (e) => { if (!box.current.contains(e.target)) setOpen(false); };
    const escape = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  async function load() {
    try {
      const res = await fetch('/api/notifications');
      if (res.ok) setRows(await res.json());
    } catch {
      // Offline or server restarting: the next action or page change tries again.
    }
  }

  // No timer. The list loads with the page, when the bell is opened,
  // and after anything on this page saves, changes or deletes data.
  useEffect(() => {
    load();
    const original = window.fetch;
    window.fetch = async (input, init) => {
      const res = await original(input, init);
      const method = (init?.method || 'GET').toUpperCase();
      if (method !== 'GET' && !String(input).startsWith('/api/notifications') && res.ok && String(input).startsWith('/api/')) load();
      return res;
    };
    return () => { window.fetch = original; };
  }, []);

  function toggle() {
    if (!open) load();
    setOpen(!open);
  }

  async function markRead(body) {
    // Show it at once, then save it so it stays read after a reload.
    setRows((all) => all.map((r) => (body.all || r._id === body.id ? { ...r, read: true } : r)));
    await fetch('/api/notifications', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
  }

  const unread = rows.filter((r) => !r.read).length;
  let lastDay = '';

  return (
    <div className="a-bell" ref={box}>
      <button type="button" className="a-icon-btn" aria-label="Notifications" aria-expanded={open} onClick={toggle}>
        <Icon name="bell" size={22} />
        <span className="a-badge">{unread}</span>
      </button>
      {open && (
        <div className="a-bell-list">
          <div className="a-bell-head">
            <strong>Notifications{unread > 0 && <span className="a-bell-count">{unread} new</span>}</strong>
            <button type="button" className="a-bell-all" disabled={!unread} onClick={() => markRead({ all: true })}>Mark all as read</button>
          </div>
          <div className="a-bell-body">
            {rows.length === 0 && <div className="a-bell-empty">No notifications yet.</div>}
            {rows.map((r) => {
              const day = dayLabel(r.createdAt);
              const heading = day !== lastDay;
              lastDay = day;
              return (
                <div key={r._id}>
                  {heading && <div className="a-bell-day">{day}</div>}
                  <div className={`a-bell-item${r.read ? '' : ' unread'}`}>
                    <span className="a-bell-dot" aria-hidden="true" />
                    <div className="a-bell-text">
                      <p>{r.message}</p>
                      <small>{new Date(r.createdAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</small>
                      {!r.read && <button type="button" className="a-bell-one" onClick={() => markRead({ id: r._id })}>Mark as read</button>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
