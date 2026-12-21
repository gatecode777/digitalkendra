import { useState } from 'react';
import PanPage from '../../../components/PanPage';

export default function PanStatus() {
  const [orderId, setOrderId] = useState('');
  const [row, setRow] = useState(null);
  const [error, setError] = useState('');

  async function check(e) {
    e.preventDefault();
    setRow(null);
    setError('');
    try {
      const res = await fetch(`/api/pan?orderId=${encodeURIComponent(orderId)}`);
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      setRow(body);
    } catch (err) {
      setError(err.message || 'Could not check the status.');
    }
  }

  return (
    <PanPage>
      <form className="a-pan-card" onSubmit={check}>
        <h2 className="a-pan-heading">🔍 Check PAN Application Details</h2>
        <div className="a-field">
          <label htmlFor="orderId">Enter Order ID:</label>
          <input id="orderId" required inputMode="numeric" maxLength={15} pattern="[0-9]{15}" title="Enter the 15-digit order number" placeholder="Enter your 15-digit order number" value={orderId} onChange={(e) => setOrderId(e.target.value.trim())} />
        </div>
        <button type="submit" className="btn" style={{ alignSelf: 'flex-start' }}>Check Status</button>
        {error && <p className="a-pan-error" role="status">{error}</p>}
        {row && (
          <p className="a-pan-ok" role="status">
            Status: <b>{{ pending: 'Pending', success: 'Complete', rejected: 'Rejected' }[row.status]}</b><br />{row.type}, {row.mode}, ₹{row.amount}<br />Applied on {new Date(row.createdAt).toLocaleString('en-IN')}
          </p>
        )}
      </form>
    </PanPage>
  );
}
