import Link from 'next/link';
import NotFoundClient from './not-found-client';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 p-4">
      <NotFoundClient />
      <h1 className="text-xl font-semibold text-foreground">Page not found</h1>
      <p className="text-sm text-slate-500">
        The page you’re looking for doesn’t exist or was moved.
      </p>
      <div className="flex gap-4">
        <Link href="/" className="btn-primary">
          Home
        </Link>
        <Link href="/login" className="btn-secondary">
          Log in
        </Link>
      </div>
    </div>
  );
}
