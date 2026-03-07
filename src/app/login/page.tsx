'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/lib/db';
import FridgeLogo from '@/components/FridgeLogo';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'email' | 'phone'>('email');

  const limitChars = (value: string, maxChars = 50) => {
    if (!value) return '';
    if (value.length <= maxChars) return value;
    return value.slice(0, maxChars);
  };

  // #region agent log
  useEffect(() => {
    fetch('http://127.0.0.1:7415/ingest/1d7f79e2-50a9-4dc2-b678-edb3115a7dab', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': 'ffc04f' }, body: JSON.stringify({ sessionId: 'ffc04f', location: 'login/page.tsx:mount', message: 'Login page mounted', data: { initialStep: step }, timestamp: Date.now(), hypothesisId: 'A' }) }).catch(() => {});
  }, []);
  // #endregion

  useEffect(() => {
    try {
      const raw = localStorage.getItem('fridgemateLogin');
      if (!raw) return;
      const saved = JSON.parse(raw) as {
        email?: string;
        phone?: string;
        deliveryMethod?: 'email' | 'phone';
      };
      if (typeof saved.email === 'string') {
        setEmail(saved.email);
      }
      if (typeof saved.phone === 'string') {
        setPhone(saved.phone);
      }
      if (saved.deliveryMethod === 'email' || saved.deliveryMethod === 'phone') {
        setDeliveryMethod(saved.deliveryMethod);
      }
    } catch {
      // ignore localStorage parse errors
    }
  }, []);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^\+?[0-9()\-\s]{7,20}$/;

    if (deliveryMethod === 'email') {
      if (!emailPattern.test(email)) {
        setError('Please enter a valid email address.');
        return;
      }
    } else {
      if (!phonePattern.test(phone)) {
        setError('Please enter a valid phone number.');
        return;
      }
    }

    // #region agent log
    fetch('http://127.0.0.1:7415/ingest/1d7f79e2-50a9-4dc2-b678-edb3115a7dab', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': 'ffc04f' }, body: JSON.stringify({ sessionId: 'ffc04f', location: 'login/page.tsx:handleSendCode:entry', message: 'handleSendCode called', data: { emailLength: email.length, phoneLength: phone.length, deliveryMethod, stepBefore: step }, timestamp: Date.now(), hypothesisId: 'B' }) }).catch(() => {});
    // #endregion
    setLoading(true);
    try {
      // remember login details locally for next time
      try {
        localStorage.setItem(
          'fridgemateLogin',
          JSON.stringify({ email, phone, deliveryMethod })
        );
      } catch {
        // ignore storage errors
      }
      // #region agent log
      fetch('http://127.0.0.1:7415/ingest/1d7f79e2-50a9-4dc2-b678-edb3115a7dab', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': 'ffc04f' }, body: JSON.stringify({ sessionId: 'ffc04f', location: 'login/page.tsx:beforeSendMagicCode', message: 'About to call sendMagicCode', data: { deliveryMethod }, timestamp: Date.now(), hypothesisId: 'C' }) }).catch(() => {});
      // #endregion
      if (deliveryMethod === 'phone') {
        // Ensure profile exists (start-login creates/updates it with email + phone)
        const startRes = await fetch('/api/auth/start-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, phone }),
        });
        if (!startRes.ok) {
          const data = await startRes.json().catch(() => ({}));
          throw new Error(typeof data.error === 'string' ? data.error : 'Failed to start login');
        }
        const res = await fetch('/api/auth/send-magic-code', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: email, channel: 'phone', phone }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(typeof data.error === 'string' ? data.error : 'Failed to send code');
        }
      } else {
        await db.auth.sendMagicCode({ email });
      }
      // #region agent log
      fetch('http://127.0.0.1:7415/ingest/1d7f79e2-50a9-4dc2-b678-edb3115a7dab', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': 'ffc04f' }, body: JSON.stringify({ sessionId: 'ffc04f', location: 'login/page.tsx:sendMagicCodeSuccess', message: 'sendMagicCode resolved', data: {}, timestamp: Date.now(), hypothesisId: 'C,D' }) }).catch(() => {});
      // #endregion
      setStep('code');
      // #region agent log
      fetch('http://127.0.0.1:7415/ingest/1d7f79e2-50a9-4dc2-b678-edb3115a7dab', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': 'ffc04f' }, body: JSON.stringify({ sessionId: 'ffc04f', location: 'login/page.tsx:afterSetStepCode', message: 'setStep(code) called', data: {}, timestamp: Date.now(), hypothesisId: 'D' }) }).catch(() => {});
      // #endregion
    } catch (err) {
      // #region agent log
      fetch('http://127.0.0.1:7415/ingest/1d7f79e2-50a9-4dc2-b678-edb3115a7dab', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': 'ffc04f' }, body: JSON.stringify({ sessionId: 'ffc04f', location: 'login/page.tsx:sendMagicCodeCatch', message: 'sendMagicCode threw', data: { errName: err instanceof Error ? err.name : 'unknown', errMessage: err instanceof Error ? err.message : String(err) }, timestamp: Date.now(), hypothesisId: 'C' }) }).catch(() => {});
      // #endregion
      setError(err instanceof Error ? err.message : 'Failed to send code');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      // Code is always tied to email (whether sent by email or SMS via our API)
      await db.auth.signInWithMagicCode({ email, code });
      router.replace('/fridge');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid code');
    } finally {
      setLoading(false);
    }
  };

  const foodItems = [
    { emoji: '🍎', className: 'top-[8%] left-[5%] text-7xl opacity-55' },
    { emoji: '🥕', className: 'top-[12%] right-[8%] text-6xl opacity-60' },
    { emoji: '🍞', className: 'top-[25%] left-[12%] text-8xl opacity-50' },
    { emoji: '🧀', className: 'top-[18%] right-[15%] text-5xl opacity-55' },
    { emoji: '🥛', className: 'bottom-[35%] left-[3%] text-7xl opacity-55' },
    { emoji: '🥚', className: 'bottom-[40%] right-[5%] text-6xl opacity-60' },
    { emoji: '🍋', className: 'bottom-[25%] left-[10%] text-8xl opacity-50' },
    { emoji: '🥦', className: 'bottom-[30%] right-[12%] text-7xl opacity-55' },
    { emoji: '🍇', className: 'top-[5%] left-[25%] text-5xl opacity-55' },
    { emoji: '🍳', className: 'top-[35%] right-[4%] text-7xl opacity-50' },
    { emoji: '🥬', className: 'bottom-[15%] right-[22%] text-6xl opacity-60' },
    { emoji: '🍌', className: 'bottom-[20%] left-[20%] text-7xl opacity-55' },
    { emoji: '🍅', className: 'top-[40%] left-[6%] text-6xl opacity-55' },
    { emoji: '🧅', className: 'top-[15%] right-[28%] text-5xl opacity-50' },
    { emoji: '🥒', className: 'bottom-[45%] left-[15%] text-6xl opacity-60' },
  ];

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center gap-8 overflow-hidden bg-[#166534] p-4">
      {/* Scattered food background */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {foodItems.map((item, i) => (
          <span
            key={i}
            className={`absolute select-none ${item.className}`}
          >
            {item.emoji}
          </span>
        ))}
      </div>

      <div className="relative z-10 flex flex-col items-center gap-2">
        <span className="flex h-28 w-28 items-center justify-center rounded-2xl bg-accent/20 text-foreground">
          <FridgeLogo size={96} />
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-white">FridgeMate</h1>
        <p className="text-sm text-white">Fridge · Recipes · Grocery</p>
      </div>
      <div className="relative z-10 card w-full max-w-sm">
        {step === 'email' ? (
          <form onSubmit={handleSendCode} className="flex flex-col gap-4">
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(limitChars(e.target.value))}
                required
              />
            </div>
            <div>
              <label className="label">Phone number</label>
              <input
                type="tel"
                className="input"
                placeholder="(555) 123-4567"
                value={phone}
                onChange={(e) => setPhone(limitChars(e.target.value))}
                required
              />
            </div>
            <div>
              <label className="label">Where should we send your code?</label>
              <p className="mb-1 text-xs text-slate-500">
                Choose whether to receive your magic code by email or phone.
              </p>
              <div className="flex gap-3 text-sm text-slate-200">
                <label className="inline-flex items-center gap-1">
                  <input
                    type="radio"
                    name="delivery"
                    value="email"
                    checked={deliveryMethod === 'email'}
                    onChange={() => setDeliveryMethod('email')}
                  />
                  <span>Email</span>
                </label>
                <label className="inline-flex items-center gap-1">
                  <input
                    type="radio"
                    name="delivery"
                    value="phone"
                    checked={deliveryMethod === 'phone'}
                    onChange={() => setDeliveryMethod('phone')}
                  />
                  <span>Phone</span>
                </label>
              </div>
            </div>
            {error && <p className="text-sm text-red-400">{error}</p>}
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Sending...' : 'Send magic code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyCode} className="flex flex-col gap-4">
            <label className="label">Enter the code we sent to {deliveryMethod === 'phone' ? phone : email}</label>
            <input
              type="text"
              className="input"
              placeholder="123456"
              value={code}
              onChange={(e) => setCode(limitChars(e.target.value))}
              required
            />
            {error && <p className="text-sm text-red-400">{error}</p>}
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Verifying...' : 'Sign in'}
            </button>
            <button
              type="button"
              className="btn-secondary text-sm"
              onClick={() => { setStep('email'); setCode(''); setError(''); }}
            >
              Use a different email
            </button>
          </form>
        )}
      </div>
      <Link href="/" className="relative z-10 text-sm text-white hover:text-slate-200">
        Back
      </Link>
    </div>
  );
}
