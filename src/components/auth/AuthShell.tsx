'use client';

import React from 'react';
import { LightField } from '@/components/visual/LightField';

/** Login and sign-up frame: a navy panel of falling light, then the form on ivory. */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="min-h-[100dvh] bg-zinc-50 lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside className="relative isolate overflow-hidden bg-zinc-900 text-zinc-50 pt-safe">
        <LightField />
        <div className="relative flex h-full min-h-[34dvh] flex-col justify-between gap-10 px-6 py-8 sm:px-10 lg:min-h-[100dvh] lg:px-14 lg:py-12">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-zinc-50/10 ring-1 ring-inset ring-zinc-50/20 font-display text-base text-gold-300">
              M
            </span>
            <span className="text-sm font-semibold tracking-wide">MCAD</span>
          </div>

          <div className="max-w-md space-y-3 pb-2 lg:pb-10">
            <p className="font-display text-3xl leading-[1.1] text-zinc-50 sm:text-4xl lg:text-5xl" style={{ fontVariationSettings: '"opsz" 144, "SOFT" 80' }}>
              Servir ensemble,
              <br />
              <span className="text-gold-300">chaque semaine.</span>
            </p>
            <p className="hidden text-sm leading-relaxed text-zinc-300 sm:block">
              Plannings des cultes, pôles, formations et checklists des équipes.
            </p>
          </div>
        </div>
      </aside>

      <main className="flex items-start justify-center px-5 py-10 sm:px-8 lg:items-center lg:py-16">
        <div className="w-full max-w-sm animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="mb-7 space-y-1.5">
            <h1 className="text-3xl text-zinc-900">{title}</h1>
            {subtitle && <p className="text-sm text-zinc-500">{subtitle}</p>}
          </div>
          {children}
          {footer && <div className="mt-8 border-t border-zinc-200 pt-5 text-sm text-zinc-500">{footer}</div>}
        </div>
      </main>
    </div>
  );
}

/** Shared field styles for the auth forms (light, roomy, 16px on phones so iOS doesn't zoom). */
export const authInputClass =
  'w-full h-11 rounded-xl border border-zinc-200 bg-white px-3.5 text-base sm:text-sm text-zinc-900 placeholder:text-zinc-400 shadow-xs transition-colors focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100';
export const authLabelClass = 'mb-1.5 block text-sm font-medium text-zinc-800';
export const authButtonClass =
  'flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-50';
