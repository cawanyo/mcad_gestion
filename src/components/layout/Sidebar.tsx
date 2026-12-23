'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  CalendarDays,
  Users,
  GraduationCap,
  LayoutDashboard,
  Cake,
  BarChart3,
  Package,
  LogOut,
  X,
  Smartphone,
  Download,
} from 'lucide-react';
import { User as UserType } from '@/types';
import { Avatar } from '@/components/ui';
import { usePwa } from '@/components/pwa/PwaProvider';
import { getSpaceForPath, isLeader, SpaceId } from '@/lib/navigation';

interface SidebarProps {
  currentUser: UserType | null;
  pendingRequestsCount?: number;
  onCloseMobile?: () => void;
  onLogout?: () => void;
}

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Administrateur',
  DEPARTMENT_LEADER: 'Responsable de département',
  POLE_LEADER: 'Responsable de pôle',
  CALENDAR_MANAGER: 'Gestionnaire du calendrier',
  MEMBER: 'Membre',
};

type Item = { href: string; label: string; icon: React.ComponentType<{ className?: string }>; space?: SpaceId; badge?: number };

export const Sidebar: React.FC<SidebarProps> = ({ currentUser, pendingRequestsCount = 0, onCloseMobile, onLogout }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { isInstalled, showInstallPrompt } = usePwa();
  const leader = isLeader(currentUser);
  const currentSpace = getSpaceForPath(pathname);

  const main: Item[] = [
    { href: '/dashboard', label: 'Accueil', icon: Home, space: 'home' },
    { href: '/calendar', label: 'Planning', icon: CalendarDays, space: 'planning' },
    { href: '/poles', label: 'Équipes', icon: Users, space: 'teams', badge: leader ? pendingRequestsCount : 0 },
    { href: '/training', label: 'Formations', icon: GraduationCap, space: 'training' },
  ];
  const secondary: Item[] = [
    ...(leader ? [{ href: '/leader-dashboard', label: 'Vue d’ensemble', icon: LayoutDashboard }] : []),
    { href: '/birthdays', label: 'Anniversaires', icon: Cake },
    { href: '/stats', label: 'Statistiques', icon: BarChart3 },
    { href: '/equipment', label: 'Matériel', icon: Package },
  ];

  const isActive = (item: Item) =>
    item.space ? item.space === currentSpace : pathname === item.href || pathname.startsWith(item.href + '/');

  const renderItem = (item: Item) => {
    const active = isActive(item);
    const Icon = item.icon;
    return (
      <li key={item.href}>
        <Link
          href={item.href}
          onClick={onCloseMobile}
          aria-current={active ? 'page' : undefined}
          className={`relative flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${
            active
              ? 'bg-zinc-50/[0.09] text-zinc-50 before:absolute before:left-0 before:top-2.5 before:bottom-2.5 before:w-[3px] before:rounded-full before:bg-gold-400'
              : 'text-zinc-400 hover:bg-zinc-50/5 hover:text-zinc-100'
          }`}
        >
          <Icon className={`h-[18px] w-[18px] shrink-0 ${active ? 'text-gold-300' : ''}`} aria-hidden />
          <span className="flex-1 truncate">{item.label}</span>
          {item.badge ? (
            <span className="min-w-5 rounded-full bg-blue-500 px-1.5 py-0.5 text-center text-[11px] font-bold tabular-nums text-white" aria-label={`${item.badge} demandes en attente`}>
              {item.badge}
            </span>
          ) : null}
        </Link>
      </li>
    );
  };

  return (
    <aside className="flex h-full w-64 shrink-0 select-none flex-col bg-zinc-900 text-zinc-300">
      <div className="flex items-center justify-between px-5 pb-6 pt-6">
        <Link href="/dashboard" className="flex items-center gap-3" onClick={onCloseMobile}>
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-zinc-50/10 font-display text-base text-gold-300 ring-1 ring-inset ring-zinc-50/15">
            M
          </span>
          <span className="text-sm font-semibold tracking-wide text-zinc-50">MCAD</span>
        </Link>
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-50/10 hover:text-white lg:hidden"
            aria-label="Fermer le menu"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav aria-label="Navigation principale" className="flex-1 space-y-6 overflow-y-auto px-3 pb-4">
        <ul className="space-y-0.5">{main.map(renderItem)}</ul>
        <div>
          <p className="px-3 pb-2 text-xs font-medium text-zinc-500">Église</p>
          <ul className="space-y-0.5">{secondary.map(renderItem)}</ul>
        </div>
      </nav>

      <div className="space-y-2 border-t border-zinc-50/10 p-3">
        {!isInstalled && (
          <button
            type="button"
            onClick={showInstallPrompt}
            className="flex w-full items-center justify-between rounded-xl bg-gold-400/10 p-2.5 text-left ring-1 ring-inset ring-gold-400/25 transition-colors hover:bg-gold-400/15"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Smartphone className="h-4 w-4 shrink-0 text-gold-300" aria-hidden />
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-white">Installer l’app</span>
                <span className="block truncate text-xs text-zinc-400">Pour les notifications</span>
              </span>
            </span>
            <Download className="h-4 w-4 shrink-0 text-gold-300" aria-hidden />
          </button>
        )}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              router.push('/settings');
              onCloseMobile?.();
            }}
            aria-current={pathname === '/settings' ? 'page' : undefined}
            className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-xl p-2 text-left transition-colors ${
              pathname === '/settings' ? 'bg-zinc-50/[0.09]' : 'hover:bg-zinc-50/5'
            }`}
            aria-label="Mon compte"
          >
            <Avatar src={currentUser?.avatar} name={currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : ''} size="sm" />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-zinc-50">
                {currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : ''}
              </span>
              <span className="block truncate text-xs text-zinc-400">{ROLE_LABELS[currentUser?.role || 'MEMBER'] || 'Membre'}</span>
            </span>
          </button>
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-50/10 hover:text-white"
              aria-label="Se déconnecter"
              title="Se déconnecter"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
