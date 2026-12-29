import { useEffect, useState } from 'react';
import LanguageSwitch from '../components/LanguageSwitch';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { site, plans, activationFee } from '../config/site';
import { findService } from '../lib/requestServices';
import { listHref } from '../lib/serviceActions';
import { driverGroup, driverListHref } from '../lib/driverService';
import { locationFee } from '../lib/aadhaarService';

// Confirms payment completion without requiring UTR number or screenshot upload.
function ConfirmPayment({ order, orderKey, registering, back, onNext }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const res = await fetch('/api/payments/proof', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order, key: orderKey })
    }).catch(() => null);
    const body = await res?.json().catch(() => null);
    setBusy(false);
    if (!res?.ok) { setError(body?.error || 'Could not confirm the payment. Please try again.'); return; }
    if (onNext) onNext();
    else setDone(true);
  }

  if (done) {
    return (
      <div className="pay-proof" role="status">
        <p className="a-pan-ok">Payment request submitted. {registering ? 'You can log in after the admin activates your account.' : 'The admin will check and confirm your payment.'}</p>
        <Link href={back} className="btn block">{registering ? 'Go to login' : 'Continue'}</Link>
      </div>
    );
  }

  return (
    <form className="pay-proof" onSubmit={submit}>
      <h3>After paying, confirm below</h3>
      <p className="pay-must" role="note"><b>Order ID:</b> {order}. Click the button below once you have completed the payment.</p>
      {error && <p className="a-pan-error" role="alert">{error}</p>}
      <button type="submit" className="btn block" disabled={busy}>{busy ? 'Submitting...' : 'Confirm Payment'}</button>
    </form>
  );
}

export default function Payment() {
  const router = useRouter();
  const { query, isReady } = router;
  const plan = plans.find((p) => p.id === query.plan);
  const [left, setLeft] = useState(300);

  useEffect(() => {
    const timer = setInterval(() => setLeft((s) => Math.max(s - 1, 0)), 1000);
    return () => clearInterval(timer);
  }, []);
  // A new step gets a fresh session time.
  useEffect(() => { setLeft(300); }, [query.order]);

  if (!isReady) return null;

  // Software Recharge, Add Fund and Service Activation send an amount instead of a registration plan.
  const wallet = query.for === 'wallet';
  const activation = query.for === 'activation';
  // The application forms, PAN included.
  const pan = query.for === 'service' && query.service === 'PAN application';
  const service = query.for === 'service' && (pan || findService(String(query.service))) ? String(query.service) : '';
  // Aadhaar Service is paid in two steps: the application, then location verification.
  const info = service && !pan ? findService(service) : null;
  const step = info?.locationFee ? (query.step === '2' ? 2 : 1) : 0;
  const sent = activation ? activationFee : step === 2 ? locationFee : Number(query.amount) || 0;
  const recharge = sent >= (wallet ? 600 : 1) ? sent : 0;
  const back = pan ? '/admin/pan/list' : step ? '/admin/aadhaar/list' : info?.group === driverGroup ? driverListHref(service) : service ? listHref(service) : activation ? '/admin/activate' : wallet ? '/admin/add-fund' : recharge ? '/admin/software-recharge' : '/login';

  if (wallet && !recharge) {
    return (
      <div className="pay-page">
        <LanguageSwitch />
        <div className="pay-card pay-body">
          <p>The minimum amount to add is ₹600.</p>
          <Link href="/admin/add-fund" className="btn block">Enter amount</Link>
        </div>
      </div>
    );
  }

  if (!plan && !recharge) {
    return (
      <div className="pay-page">
        <LanguageSwitch />
        <div className="pay-card pay-body">
          <p>Please select a plan first.</p>
          <Link href="/login" className="btn block">Go to registration</Link>
        </div>
      </div>
    );
  }

  const amount = `₹${(recharge || plan.price).toFixed(2)}`;
  const order = String(query.order || '');
  const orderKey = String(query.key || '');

  if (!order || !orderKey) {
    return (
      <div className="pay-page">
        <LanguageSwitch />
        <div className="pay-card pay-body">
          <p>Please start your payment again.</p>
          <Link href={back} className="btn block">Go back</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pay-page">
      <LanguageSwitch />
      <div className="pay-card with-proof">
        <div className="pay-head">
          <img src="/logo.svg" alt="" width="48" height="48" />
          <div><small>Paying to</small><strong>{site.name}</strong><small>{service || (activation ? 'Service Activation' : wallet ? 'Wallet top-up' : recharge ? 'Software Recharge' : `${plan.label} plan`)}</small></div>
          <Link href={back} className="pay-close" aria-label="Close">✕</Link>
        </div>

        <div className="pay-amount">
          {step > 0 && <p style={{ fontWeight: 700, marginBottom: 8 }}>Step {step} of 2: {step === 1 ? 'Application fee' : 'Location verification'}</p>}
          <small>AMOUNT TO PAY</small>
          <b>{amount}</b>
          <span className="timer">
            {left ? `● Session expires in ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Session expired'}
          </span>
        </div>

        <div className="pay-columns">
          <div className="pay-body">
            {step === 1 && <p className="pay-must" role="note"><b>Note:</b> after this payment you also need to do location verification for this service. It has a separate payment of ₹{locationFee}.</p>}
            {left ? (
              <>
                <img className="qr" src={site.qrImage} alt="Payment QR code" />
                <p className="hint">📱 Open any UPI app, scan the QR code and pay {amount}.</p>
              </>
            ) : (
              <button type="button" className="btn block" onClick={() => setLeft(300)}>Start again</button>
            )}
          </div>
          <ConfirmPayment
            key={order}
            order={order}
            orderKey={orderKey}
            registering={Boolean(plan && !recharge)}
            back={back}
            onNext={step === 1 && query.order2
              ? () => router.replace({ pathname: '/payment', query: { for: 'service', service, step: '2', order: query.order2, key: query.key2 } })
              : undefined}
          />
        </div>
      </div>
    </div>
  );
}
