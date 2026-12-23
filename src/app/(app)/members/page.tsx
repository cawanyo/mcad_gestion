'use client';

import { MembersManagement } from '@/components/members/MembersManagement';
import { useAppShell } from '@/contexts/AppShellContext';
import { useRequireLeaderOrAdmin } from '@/hooks/useRequireLeaderOrAdmin';

export default function MembersPage() {
  const allowed = useRequireLeaderOrAdmin();
  const { currentUser, poles, fetchData } = useAppShell();

  if (!currentUser || !allowed) return null;

  return <MembersManagement poles={poles} currentUser={currentUser} onRefresh={fetchData} />;
}
