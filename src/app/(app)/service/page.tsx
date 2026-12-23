'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

// Former hub page: its links now live in the tabs and in "Plus".
export default function Redirect() {
  const router = useRouter();
  React.useEffect(() => {
    router.replace('/poles');
  }, [router]);
  return null;
}
