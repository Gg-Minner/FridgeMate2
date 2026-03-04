'use client';

import { useState } from 'react';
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

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await db.auth.sendMagicCode({ email });
      setStep('code');
    } catch (err) {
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
      await db.auth.signInWithMagicCode({ email, code });
      router.replace('/fridge');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid code');
    } finally {
      setLoading(false);
    }
  };

  const foodItems = [
    { emoji: '🍎', className: 'top-[8%] left-[5%] text-7xl opacity-20' },
    { emoji: '🥕', className: 'top-[12%] right-[8%] text-6xl opacity-25' },
    { emoji: '🍞', className: 'top-[25%] left-[12%] text-8xl opacity-15' },
    { emoji: '🧀', className: 'top-[18%] right-[15%] text-5xl opacity-20' },
    { emoji: '🥛', className: 'bottom-[35%] left-[3%] text-7xl opacity-20' },
    { emoji: '🥚', className: 'bottom-[40%] right-[5%] text-6xl opacity-25' },
    { emoji: '🍋', className: 'bottom-[25%] left-[10%] text-8xl opacity-15' },
    { emoji: '🥦', className: 'bottom-[30%] right-[12%] text-7xl opacity-20' },
    { emoji: '🍇', className: 'top-[5%] left-[25%] text-5xl opacity-20' },
    { emoji: '🍳', className: 'top-[35%] right-[4%] text-7xl opacity-15' },
    { emoji: '🥬', className: 'bottom-[15%] right-[22%] text-6xl opacity-25' },
    { emoji: '🍌', className: 'bottom-[20%] left-[20%] text-7xl opacity-20' },
    { emoji: '🍅', className: 'top-[40%] left-[6%] text-6xl opacity-20' },
    { emoji: '🧅', className: 'top-[15%] right-[28%] text-5xl opacity-15' },
    { emoji: '🥒', className: 'bottom-[45%] left-[15%] text-6xl opacity-25' },
  ];

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center gap-8 overflow-hidden p-4">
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
        <h1 className="text-2xl font-bold tracking-tight text-foreground">FridgeMate</h1>
        <p className="text-sm text-slate-500">Fridge · Recipes · Grocery</p>
      </div>
      <div className="relative z-10 card w-full max-w-sm">
        {step === 'email' ? (
          <form onSubmit={handleSendCode} className="flex flex-col gap-4">
            <label className="label">Email</label>
            <input
              type="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {error && <p className="text-sm text-red-400">{error}</p>}
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Sending...' : 'Send magic code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyCode} className="flex flex-col gap-4">
            <label className="label">Enter the code we sent to {email}</label>
            <input
              type="text"
              className="input"
              placeholder="123456"
              value={code}
              onChange={(e) => setCode(e.target.value)}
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
      <Link href="/" className="relative z-10 text-sm text-slate-400 hover:text-slate-300">
        Back
      </Link>
    </div>
  );
}
