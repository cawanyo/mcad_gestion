'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  Home,
  CalendarDays,
  GraduationCap,
  HandHeart,
  Loader2
} from 'lucide-react';
import { User } from '@/types';
import { tabToPath, getBottomTabForPath } from '@/lib/navigation';

export interface TabItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface BottomTabBarProps {
  currentUser?: User | null;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = () => {
  const router = useRouter();
  const pathname = usePathname();

  const currentParentTab = getBottomTabForPath(pathname);

  const [isPending, startTransition] = React.useTransition();
  const [pendingTabId, setPendingTabId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!isPending) setPendingTabId(null);
  }, [isPending, pathname]);

  const handleSelectTab = (id: string) => {
    setPendingTabId(id);
    startTransition(() => {
      router.push(tabToPath(id));
    });
  };

  const tabs: TabItem[] = [
    {
      id: 'dashboard',
      label: 'Accueil',
      icon: Home,
    },
    {
      id: 'calendar',
      label: 'Cultes',
      icon: CalendarDays,
    },
    {
      id: 'training',
      label: 'Formations',
      icon: GraduationCap,
    },
    {
      id: 'service_hub',
      label: 'Service',
      icon: HandHeart,
    },
  ];

  return (
    <nav
      aria-label="Navigation mobile"
      className="lg:hidden fixed bottom-[max(0.85rem,calc(env(safe-area-inset-bottom)+0.35rem))] left-3 right-3 max-w-sm mx-auto z-40 select-none"
    >
      <div className="bg-zinc-900/95 backdrop-blur-xl ring-1 ring-zinc-50/10 rounded-[22px] shadow-xl p-1.5 flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentParentTab === tab.id;
          const isLoading = pendingTabId === tab.id && isPending;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex-1 flex flex-col items-center justify-center min-h-[52px] px-1 rounded-2xl transition-colors relative ${
                isActive
                  ? 'bg-zinc-50/10 text-zinc-50 font-medium'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <div className="relative">
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin text-gold-300" />
                ) : (
                  <Icon className={`w-5 h-5 ${isActive ? 'text-gold-300' : ''}`} />
                )}
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="absolute -top-1 -right-1.5 w-2 h-2 bg-blue-500 rounded-full ring-2 ring-zinc-900" />
                )}
              </div>
              <span className="text-[11px] mt-1 leading-none">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
