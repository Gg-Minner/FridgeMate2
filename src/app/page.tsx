'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { db } from '@/lib/db';

export default function HomePage() {
  const router = useRouter();
  const { isLoading, user } = db.useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (user) router.replace('/fridge');
    else router.replace('/login');
  }, [isLoading, user, router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-slate-400">Loading...</p>
    </div>
  );
}
