import { useEffect, useState } from 'react';
import LanguageSwitch from '../components/LanguageSwitch';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { plans } from '../config/site';
import PasswordInput from '../components/PasswordInput';
import { emailProps, mobileProps } from '../lib/validation';

export default function Login() {
  const router = useRouter();
  const [register, setRegister] = useState(false);
  const [userId, setUserId] = useState('');
  const [message, setMessage] = useState('');
  // Browsers do not autofill a read-only box, so a saved login is not put in. A click unlocks it.
  const [locked, setLocked] = useState(true);
  const manual = { readOnly: locked, onFocus: () => setLocked(false) };

  // Generated in the browser so server and client HTML match.
  useEffect(() => {
    setUserId('UID' + String(Math.floor(Math.random() * 100000)).padStart(5, '0'));
  }, []);

  useEffect(() => {
    if (router.query.changed) setMessage('Password changed. Log in with your new password.');
  }, [router.query.changed]);

  function switchTo(value) {
    setRegister(value);
    setMessage('');
  }

  async function onLogin(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: data.get('username'), password: data.get('password') })
    }).catch(() => null);
    if (res?.ok) {
      router.push('/admin');
      return;
    }
    const body = await res?.json().catch(() => null);
    // Registered but not paid yet: back to the QR screen.
    if (body?.pay) { router.push({ pathname: '/payment', query: body.pay }); return; }
    setMessage(body?.error || 'Could not log in. Please try again.');
  }

  async function onRegister(e) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    }).catch(() => null);
    if (res?.ok) {
      const { order, key } = await res.json();
      router.push({ pathname: '/payment', query: { plan: form.role, order, key } });
      return;
    }
    const body = await res?.json().catch(() => null);
    setMessage(body?.error || 'Could not register. Please try again.');
  }

  return (
    <div className="auth-page">
      <LanguageSwitch />
      <Link href="/" className="back">← Home</Link>
      <div className={register ? 'auth register' : 'auth'}>
        <form className="panel login-panel" onSubmit={onLogin} inert={register}>
          <h1>Login</h1>
          <input name="username" placeholder="Username/Email/Phone" autoComplete="off" required {...manual} />
          <PasswordInput name="password" placeholder="Password" autoComplete="new-password" required {...manual} />
          <button type="button" className="forgot" onClick={() => setMessage('To reset your password, message us on WhatsApp from the home page.')}>Forgot password?</button>
          <button type="submit" className="btn block">Login</button>
          {!register && message && <p className="msg" role="status">{message}</p>}
        </form>

        <form className="panel register-panel" onSubmit={onRegister} inert={!register}>
          <h1>Registration</h1>
          <input name="fullName" placeholder="Full Name" autoComplete="name" required />
          <input name="phone" placeholder="Phone number" {...mobileProps} required />
          <input name="email" placeholder="Email" autoComplete="email" {...emailProps} required />
          <input name="userId" value={userId} readOnly aria-label="User ID" />
          <PasswordInput name="password" placeholder="Password" minLength="6" autoComplete="new-password" required />
          <select name="role" defaultValue="" required>
            <option value="" disabled>-- Select Role --</option>
            {plans.map((p) => <option key={p.id} value={p.id}>{p.label} - ₹{p.price}.00</option>)}
          </select>
          <button type="submit" className="btn block">Register &amp; Pay</button>
          {register && message && <p className="msg" role="status">{message}</p>}
        </form>

        <div className="slider">
          <img src="/logo.svg" alt="" width="72" height="72" />
          <h2>{register ? 'Welcome Back!' : 'Hello, Welcome!'}</h2>
          <p>{register ? 'Already have an account?' : "Don't have an account?"}</p>
          <button type="button" className="btn light" onClick={() => switchTo(!register)}>
            {register ? 'Login' : 'Register'}
          </button>
        </div>
      </div>
    </div>
  );
}
