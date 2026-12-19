import { useEffect, useState } from 'react';
import AdminLayout, { useAdminNote } from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';
import { mobileProps } from '../../../lib/validation';

function Transfer() {
  const note = useAdminNote();
  const [mobile, setMobile] = useState('');
  const [user, setUser] = useState(null);
  const [amount, setAmount] = useState('');
  const [history, setHistory] = useState(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await fetch('/api/transactions').catch(() => null);
    setHistory(res?.ok ? (await res.json()).filter((t) => t.type === 'credit') : []);
  }

  useEffect(() => { load(); }, []);

  async function fetchBalance(e) {
    e.preventDefault();
    setUser(null);
    const res = await fetch('/api/users').catch(() => null);
    if (!res?.ok) { note('Could not load the users.'); return; }
    const found = (await res.json()).find((u) => u.phone === mobile.trim());
    if (found) setUser(found);
    else note(`No user found with mobile number "${mobile}".`);
  }

  async function send(e) {
    e.preventDefault();
    if (!window.confirm(`Add ₹${amount} to ${user.fullName} (${user.uid})?`)) return;
    setBusy(true);
    const res = await fetch('/api/balance/credit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid: user.uid, amount })
    }).catch(() => null);
    const body = await res?.json().catch(() => null);
    setBusy(false);
    if (!res?.ok) { note(body?.error || 'Could not transfer the money.'); return; }
    setUser(body.user);
    setAmount('');
    note(`₹${amount} added. New balance: ₹${body.user.walletBalance}.`);
    load();
  }

  return (
    <>
      <div className="a-panel">
        <div className="a-panel-head"><Icon name="userCircle" /> User Wallet Balance Transfer</div>
        <form className="a-panel-body" onSubmit={fetchBalance}>
          <div className="a-field" style={{ maxWidth: 360, marginBottom: 16 }}>
            <label>Enter user mobile no only</label>
            <input required {...mobileProps} placeholder="Enter beneficiary mobile no" value={mobile} onChange={(e) => { setMobile(e.target.value); setUser(null); }} />
          </div>
          <button type="submit" className="btn green">Fetch Balance</button>
        </form>
        {user && (
          <form className="a-panel-body" onSubmit={send}>
            <p style={{ marginBottom: 12 }}><b>{user.fullName}</b> ({user.uid}) has ₹{user.walletBalance}</p>
            <div className="a-field" style={{ maxWidth: 360, marginBottom: 16 }}>
              <label>Amount to transfer (₹)</label>
              <input type="number" min="1" required value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <button type="submit" className="btn" disabled={busy}>{busy ? 'Sending...' : 'Transfer'}</button>
          </form>
        )}
      </div>

      <div className="a-panel">
        <div className="a-panel-head"><Icon name="rotate" /> Wallet Transfer History</div>
        <div className="a-table-wrap">
          <table className="a-table">
            <thead><tr><th>S.No</th><th>User Name</th><th>Mobile</th><th>Email</th><th>Amount</th><th>New Wallet</th><th>Transferred At</th></tr></thead>
            <tbody>
              {!history?.length && <tr><td colSpan={7} className="a-empty">{history ? 'No transfers yet.' : 'Loading...'}</td></tr>}
              {history?.map((t, i) => (
                <tr key={t._id}>
                  <td>{i + 1}</td><td>{t.user?.fullName || '-'}</td><td>{t.user?.phone || '-'}</td><td>{t.user?.email || '-'}</td><td>₹{t.amount}</td>
                  <td><span className="pill info">₹{t.newBalance}</span></td><td>{new Date(t.createdAt).toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default function BalanceTransfer() {
  return (
    <AdminLayout active="/admin/users/balance-transfer">
      <div className="a-page"><Transfer /></div>
    </AdminLayout>
  );
}
