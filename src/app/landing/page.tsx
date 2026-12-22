'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useConvexAuth } from 'convex/react';
import { LandingPage } from '@/components/public/LandingPage';

// Signed-out visitors get the public page; a session that appears
// client-side (e.g. just signed in elsewhere) goes on to the dashboard.
export default function LandingRoute() {
  const router = useRouter();
  const { isAuthenticated } = useConvexAuth();

  React.useEffect(() => {
    if (isAuthenticated) router.replace('/dashboard');
  }, [isAuthenticated, router]);

  return <LandingPage onGoToLogin={() => router.push('/login')} onGoToRegister={() => router.push('/register')} />;
}
