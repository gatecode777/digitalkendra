import { useEffect, useState } from 'react';
import LanguageSwitch from '../components/LanguageSwitch';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { site, plans, activationFee } from '../config/site';
import { readBase64, tooBig } from '../lib/attachments';
import { findService } from '../lib/requestServices';
import { listHref } from '../lib/serviceActions';
import { driverGroup, driverListHref } from '../lib/driverService';
import { locationFee } from '../lib/aadhaarService';

// The payer's UTR number and screenshot, for the admin to check.
function Proof({ order, orderKey, registering, request, back, onNext }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const file = data.get('screenshot');
    const large = tooBig(file);
    setError(large);
    if (large) return;
    setBusy(true);
    const res = await readBase64(file).then((screenshot) => fetch('/api/payments/proof', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order, key: orderKey, utr: data.get('utr'), screenshot })
    })).catch(() => null);
    const body = await res?.json().catch(() => null);
    setBusy(false);
    if (!res?.ok) { setError(body?.error || 'Could not send the details. Please try again.'); return; }
    if (onNext) onNext();
    else setDone(true);
  }

  if (done) {
    return (
      <div className="pay-proof" role="status">
        <p className="a-pan-ok">Payment details sent. {registering ? 'You can log in after the admin checks the payment and activates your account.' : 'The admin will check the payment.'}</p>
        <Link href={back} className="btn block">{registering ? 'Go to login' : 'Continue'}</Link>
      </div>
    );
  }

  return (
    <form className="pay-proof" onSubmit={submit}>
      <h3>After paying, send the details</h3>
      <p className="pay-must" role="note"><b>Important:</b> {registering ? 'your registration reaches the admin only after you submit the UTR number and payment screenshot. Until then you cannot log in.' : request ? 'submit the UTR number and payment screenshot now. Without them the admin cannot confirm your payment.' : 'your request reaches the admin only after you submit the UTR number and payment screenshot.'}</p>
      <div className="a-field">
        <label htmlFor="utr">UTR Number <span className="a-req">*</span></label>
        <input id="utr" name="utr" required autoComplete="off" minLength={12} maxLength={22} pattern="[A-Za-z0-9]{12,22}" title="12 to 22 letters or digits" placeholder="UTR / Transaction number" />
      </div>
      <div className="a-field">
        <label htmlFor="screenshot">Payment Screenshot <span className="a-req">*</span></label>
        <input id="screenshot" name="screenshot" type="file" required accept=".jpg,.jpeg,.png" />
      </div>
      <p className="pay-note">JPG or PNG, up to 2 MB.</p>
      {error && <p className="a-pan-error" role="alert">{error}</p>}
      <button type="submit" className="btn block" disabled={busy}>{busy ? 'Sending...' : 'Submit Payment Details'}</button>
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

  // Every QR screen needs a saved payment, so that the UTR number and screenshot can be sent.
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
          {/* Stays when the timer ends: the payer may already have paid. */}
          <Proof
            key={order}
            order={order}
            orderKey={orderKey}
            registering={Boolean(plan && !recharge)}
            request={Boolean(service)}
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
