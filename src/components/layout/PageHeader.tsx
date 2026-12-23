'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { useAppShell } from '@/contexts/AppShellContext';
import { getSectionTabs } from '@/lib/navigation';

interface PageHeaderProps {
  title: React.ReactNode;
  /** a count shown after the title, quieter */
  count?: number;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  /** `true` goes back in history; a string goes to that path */
  back?: boolean | string;
  backLabel?: string;
  /** hide the space tabs (e.g. on a full-screen sub-page) */
  hideTabs?: boolean;
}

/**
 * Every page starts with this: title, optional count and actions, then the
 * tabs of the space the page belongs to (Planning, Équipes, Formations).
 */
export function PageHeader({ title, count, description, actions, back, backLabel = 'Retour', hideTabs }: PageHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { isLeaderOrAdmin } = useAppShell();
  const { tabs, active } = getSectionTabs(pathname, isLeaderOrAdmin);
  const showTabs = !hideTabs && !back && tabs.length > 1;

  return (
    <header className="mb-6 sm:mb-8">
      {back && (
        <button
          type="button"
          onClick={() => (typeof back === 'string' ? router.push(back) : router.back())}
          className="-ml-2 mb-3 inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {backLabel}
        </button>
      )}

      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 className="text-[2rem] leading-tight text-zinc-900 sm:text-4xl text-balance">
            {title}
            {typeof count === 'number' && (
              <span className="ml-2.5 align-baseline font-sans text-lg font-medium tabular-nums text-zinc-400">{count}</span>
            )}
          </h1>
          {description && <p className="mt-1.5 max-w-2xl text-sm text-zinc-500 text-pretty">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>

      {showTabs && (
        <nav aria-label="Sections" className="-mx-1 mt-5 overflow-x-auto border-b border-zinc-200 scrollbar-none">
          <ul className="flex min-w-max gap-1 px-1">
            {tabs.map((tab) => {
              const isActive = tab.href === active;
              return (
                <li key={tab.href}>
                  <Link
                    href={tab.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative inline-flex h-11 items-center px-3 text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-zinc-900 after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:rounded-full after:bg-blue-600'
                        : 'text-zinc-500 hover:text-zinc-900'
                    }`}
                  >
                    {tab.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}

/** Shared control styles, so every page speaks the same visual language. */
export const ui = {
  btnPrimary:
    'inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:opacity-50',
  btnSecondary:
    'inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-800 shadow-xs transition-colors hover:border-zinc-300 hover:bg-zinc-50 disabled:opacity-50',
  btnGhost:
    'inline-flex h-10 items-center justify-center gap-2 rounded-xl px-3 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900',
  card: 'rounded-2xl border border-zinc-200/80 bg-white shadow-xs',
  input:
    'h-10 w-full rounded-xl border border-zinc-200 bg-white px-3.5 text-base sm:text-sm text-zinc-900 placeholder:text-zinc-400 shadow-xs transition-colors focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100',
};
