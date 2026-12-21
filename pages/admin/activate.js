import { useRouter } from 'next/router';
import Link from 'next/link';
import AdminLayout from '../../components/AdminLayout';
import { activationFee } from '../../config/site';
import { startPayment } from '../../lib/startPayment';

export default function Activate() {
  const router = useRouter();

  async function addMoney(e) {
    e.preventDefault();
    const { error, order, key } = await startPayment('activation', activationFee);
    if (error) { window.alert(error); return; }
    router.push({ pathname: '/payment', query: { amount: activationFee, for: 'activation', order, key } });
  }

  return (
    <AdminLayout active="/admin">
      <div className="a-page">
        <form className="a-recharge" onSubmit={addMoney}>
          <Link href="/admin" className="a-recharge-back">← Back</Link>
          <h2>Service Activation Charge: ₹{activationFee}</h2>
          <input type="number" readOnly value={activationFee} aria-label="Amount" />
          <button type="submit">Add Money</button>
          <p>Thank you for your prompt action!</p>
          <p>For assistance, please contact support.</p>
        </form>
      </div>
    </AdminLayout>
  );
}
