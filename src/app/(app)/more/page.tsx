'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight, LayoutDashboard, Cake, BarChart3, Package, UserCog, LogOut, Smartphone } from 'lucide-react';
import { useAppShell } from '@/contexts/AppShellContext';
import { usePwa } from '@/components/pwa/PwaProvider';
import { PageHeader } from '@/components/layout/PageHeader';
import { MORE_LINKS } from '@/lib/navigation';
import { Avatar } from '@/components/ui';

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  '/leader-dashboard': LayoutDashboard,
  '/birthdays': Cake,
  '/stats': BarChart3,
  '/equipment': Package,
  '/settings': UserCog,
};

// "Plus" on phones: everything outside the four main spaces.
export default function MorePage() {
  const { currentUser, isLeaderOrAdmin, handleLogout } = useAppShell();
  const { isInstalled, showInstallPrompt } = usePwa();
  const links = MORE_LINKS.filter((l) => isLeaderOrAdmin || !l.leaderOnly);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Plus" />

      {currentUser && (
        <Link
          href="/settings"
          className="mb-6 flex items-center gap-4 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs transition-colors hover:border-zinc-300"
        >
          <Avatar src={currentUser.avatar} name={`${currentUser.firstName} ${currentUser.lastName}`} size="lg" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-base font-semibold text-zinc-900">
              {currentUser.firstName} {currentUser.lastName}
            </span>
            <span className="block truncate text-sm text-zinc-500">{currentUser.phone}</span>
          </span>
          <ChevronRight className="h-5 w-5 text-zinc-400" aria-hidden />
        </Link>
      )}

      <ul className="divide-y divide-zinc-100 overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs">
        {links.map((l) => {
          const Icon = ICONS[l.href] || ChevronRight;
          return (
            <li key={l.href}>
              <Link href={l.href} className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-zinc-50">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-zinc-100 text-zinc-700">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-zinc-900">{l.label}</span>
                  <span className="block truncate text-sm text-zinc-500">{l.description}</span>
                </span>
                <ChevronRight className="h-4 w-4 text-zinc-400" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 space-y-2">
        {!isInstalled && (
          <button
            type="button"
            onClick={showInstallPrompt}
            className="flex w-full items-center gap-4 rounded-2xl bg-zinc-900 px-4 py-3.5 text-left text-zinc-50 transition-colors hover:bg-zinc-800"
          >
            <Smartphone className="h-5 w-5 text-gold-300" aria-hidden />
            <span className="flex-1">
              <span className="block text-sm font-semibold">Installer l’app</span>
              <span className="block text-sm text-zinc-400">Pour recevoir les notifications</span>
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-4 rounded-2xl px-4 py-3.5 text-left text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
        >
          <LogOut className="h-5 w-5" aria-hidden />
          Se déconnecter
        </button>
      </div>
    </div>
  );
}
