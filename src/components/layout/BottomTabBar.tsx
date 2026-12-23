'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, CalendarDays, Users, GraduationCap, Menu } from 'lucide-react';
import { User } from '@/types';
import { getSpaceForPath, isLeader, SpaceId } from '@/lib/navigation';

interface BottomTabBarProps {
  currentUser?: User | null;
  pendingRequestsCount?: number;
}

const TABS: { id: SpaceId; href: string; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', href: '/dashboard', label: 'Accueil', icon: Home },
  { id: 'planning', href: '/calendar', label: 'Planning', icon: CalendarDays },
  { id: 'teams', href: '/poles', label: 'Équipes', icon: Users },
  { id: 'training', href: '/training', label: 'Formations', icon: GraduationCap },
  { id: 'more', href: '/more', label: 'Plus', icon: Menu },
];

export const BottomTabBar: React.FC<BottomTabBarProps> = ({ currentUser, pendingRequestsCount = 0 }) => {
  const pathname = usePathname();
  const current = getSpaceForPath(pathname);
  const showTeamsDot = isLeader(currentUser) && pendingRequestsCount > 0;

  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-3 bottom-[max(0.75rem,calc(env(safe-area-inset-bottom)+0.25rem))] z-40 mx-auto max-w-md select-none lg:hidden"
    >
      <ul className="flex items-stretch justify-around rounded-[22px] bg-zinc-900/95 p-1.5 shadow-xl ring-1 ring-zinc-50/10 backdrop-blur-xl">
        {TABS.map((tab) => {
          const active = tab.id === current;
          const Icon = tab.icon;
          return (
            <li key={tab.id} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-[52px] flex-col items-center justify-center rounded-2xl px-1 transition-colors ${
                  active ? 'bg-zinc-50/10 text-zinc-50' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <span className="relative">
                  <Icon className={`h-5 w-5 ${active ? 'text-gold-300' : ''}`} aria-hidden />
                  {tab.id === 'teams' && showTeamsDot && (
                    <span className="absolute -right-1.5 -top-1 h-2 w-2 rounded-full bg-blue-500 ring-2 ring-zinc-900" aria-label="Demandes en attente" />
                  )}
                </span>
                <span className="mt-1 text-[11px] leading-none">{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
