'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/lib/db';
import { generateSalt, hashPassword } from '@/lib/auth-utils';
import FridgeLogo from '@/components/FridgeLogo';

export default function SettingsPage() {
  const router = useRouter();
  const { user, isLoading } = db.useAuth();
  const { data } = db.useQuery(
    user ? { userProfiles: { $: { where: { userId: user.id } } } } : null
  );
  const profiles = data?.userProfiles ?? [];
  const profile = profiles[0];

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const limitChars = (value: string, maxChars = 50) => {
    if (!value) return '';
    if (value.length <= maxChars) return value;
    return value.slice(0, maxChars);
  };

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
  }, [isLoading, user, router]);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match');
      return;
    }
    if (!profile?.salt || !profile?.passwordHash) {
      setError('No password set. Use magic code to sign in and set a password in setup.');
      return;
    }
    setLoading(true);
    try {
      const currentHash = await hashPassword(currentPassword, profile.salt);
      if (currentHash !== profile.passwordHash) {
        setError('Current password is incorrect');
        setLoading(false);
        return;
      }
      const salt = generateSalt();
      const passwordHash = await hashPassword(newPassword, salt);
      await db.transact([
        db.tx.userProfiles[profile.id].update({ passwordHash, salt }),
      ]);
      setSuccess('Password updated.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-slate-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen p-4">
      <nav className="relative z-10 mb-6 flex items-center justify-between rounded-xl border border-slate-700/60 bg-slate-900/60 px-4 py-3 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <Link href="/fridge" className="flex items-center gap-3">
            <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-accent/20 text-slate-100">
              <FridgeLogo size={28} />
            </span>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-100">FridgeMate</h1>
              <p className="text-xs text-slate-400">Settings</p>
            </div>
          </Link>
        </div>
        <div className="flex gap-2">
          <Link href="/fridge" className="btn-secondary">Fridge</Link>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              db.auth.signOut();
              router.replace('/login');
            }}
          >
            Sign out
          </button>
        </div>
      </nav>

      <div className="relative z-10 mx-auto max-w-md">
        <div className="card">
          <h2 className="card-header text-sm font-semibold text-slate-200">Change password</h2>
          <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
            <div>
              <label className="label">Current password</label>
              <input
                type="password"
                className="input"
                placeholder="••••••••"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(limitChars(e.target.value))}
                required
              />
            </div>
            <div>
              <label className="label">New password (at least 8 characters)</label>
              <input
                type="password"
                className="input"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(limitChars(e.target.value))}
                minLength={8}
                required
              />
            </div>
            <div>
              <label className="label">Confirm new password</label>
              <input
                type="password"
                className="input"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(limitChars(e.target.value))}
                minLength={8}
                required
              />
            </div>
            {error && <p className="text-sm text-red-400">{error}</p>}
            {success && <p className="text-sm text-green-400">{success}</p>}
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Updating...' : 'Change password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
