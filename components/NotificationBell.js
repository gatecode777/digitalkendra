import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';

const SEEN_KEY = 'ssp_notifications_seen';

export default function NotificationBell() {
  const [rows, setRows] = useState([]);
  const [seen, setSeen] = useState('');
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
    setSeen(localStorage.getItem(SEEN_KEY) || '');
    load();

    const original = window.fetch;
    window.fetch = async (input, init) => {
      const res = await original(input, init);
      const method = (init?.method || 'GET').toUpperCase();
      if (method !== 'GET' && res.ok && String(input).startsWith('/api/')) load();
      return res;
    };
    return () => { window.fetch = original; };
  }, []);

  function toggle() {
    if (!open) load();
    setOpen(!open);
  }

  // While the list is open, everything in it counts as read.
  useEffect(() => {
    if (!open || !rows.length) return;
    localStorage.setItem(SEEN_KEY, rows[0].createdAt);
    setSeen(rows[0].createdAt);
  }, [open, rows]);

  const unread = rows.filter((r) => r.createdAt > seen).length;

  return (
    <div className="a-bell" ref={box}>
      <button type="button" className="a-icon-btn" aria-label="Notifications" onClick={toggle}>
        <Icon name="bell" size={22} />
        <span className="a-badge">{unread}</span>
      </button>
      {open && (
        <div className="a-bell-list">
          <strong>Notifications</strong>
          {rows.length === 0 && <p>No notifications yet.</p>}
          {rows.map((r) => (
            <p key={r._id}>{r.message}<small>{new Date(r.createdAt).toLocaleString('en-IN')}</small></p>
          ))}
        </div>
      )}
    </div>
  );
}
