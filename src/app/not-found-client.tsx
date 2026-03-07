'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function NotFoundClient() {
  const pathname = usePathname();

  // #region agent log
  useEffect(() => {
    fetch('http://127.0.0.1:7415/ingest/1d7f79e2-50a9-4dc2-b678-edb3115a7dab', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': 'ffc04f' },
      body: JSON.stringify({
        sessionId: 'ffc04f',
        location: 'not-found-client.tsx:404',
        message: '404 page shown',
        data: { pathname: pathname ?? '(null)' },
        timestamp: Date.now(),
        hypothesisId: '404-path',
      }),
    }).catch(() => {});
  }, [pathname]);
  // #endregion

  return null;
}
