import { useState } from 'react';
import AdminLayout, { useAdminNote } from '../../../components/AdminLayout';
import Icon from '../../../components/Icon';

export default function AddBalance() {
  const setNote = useAdminNote();
  const [uid, setUid] = useState('');
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const cleanUid = uid.trim();
    if (!cleanUid || !amount) { setNote('Enter a User ID and an amount first.'); return; }
    setBusy(true);
    try {
      const res = await fetch('/api/balance/credit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: cleanUid, amount })
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'Could not add money.');
      setNote(`₹${amount} added to ${body.user.uid}'s wallet. New balance: ₹${body.user.walletBalance}.`);
      setAmount('');
    } catch (err) {
      setNote(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminLayout active="/admin/balance/add">
      <div className="a-page">
        <div className="a-panel" style={{ maxWidth: 640, margin: '0 auto' }}>
          <div className="a-panel-body" style={{ textAlign: 'center' }}>
            <h2 style={{ color: 'var(--dark)', marginBottom: 14 }}>Add Amount to Wallet</h2>
            <p style={{ color: '#64748b', marginBottom: 20 }}>
              Enter the user&apos;s ID to credit their wallet. It will show up in Wallet History.
            </p>
            <form onSubmit={submit}>
              <div className="a-field" style={{ marginBottom: 16 }}>
                <label>User ID</label>
                <input placeholder="e.g. UID10001" value={uid} onChange={(e) => setUid(e.target.value)} style={{ textAlign: 'center' }} />
              </div>
              <div className="a-field" style={{ marginBottom: 16 }}>
                <input placeholder="Enter amount here" type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} style={{ textAlign: 'center' }} />
              </div>
              <button type="submit" className="btn block" style={{ marginBottom: 18 }} disabled={busy}><Icon name="plusCircle" size={15} /> {busy ? 'Adding...' : 'Add Money'}</button>
            </form>
            <p style={{ color: 'var(--main)', fontSize: 14 }}>Thank you for your prompt action!</p>
            <p style={{ color: 'var(--main)', fontSize: 14 }}>For assistance, please contact support.</p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
