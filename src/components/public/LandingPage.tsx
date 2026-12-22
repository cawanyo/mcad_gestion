'use client';

import React from 'react';
import { ArrowRight, Calendar, CheckSquare, Clock, GraduationCap, Layers, MapPin, Bell } from 'lucide-react';
import { LightField } from '@/components/visual/LightField';

interface LandingPageProps {
  onGoToLogin: () => void;
  onGoToRegister: () => void;
}

const FEATURES = [
  {
    icon: Calendar,
    title: 'Plannings des cultes',
    body: 'Chaque pôle voit qui sert, quand et à quel poste. Les absences déclarées sont prises en compte.',
  },
  {
    icon: CheckSquare,
    title: 'Checklists de service',
    body: 'Les étapes de chaque poste, cochées sur le téléphone pendant le culte.',
  },
  {
    icon: GraduationCap,
    title: 'Formations',
    body: 'Des parcours courts, en vidéo et en quiz, pour se préparer avant de servir.',
  },
];

const STEPS = [
  { title: 'Créez votre compte', body: 'Avec votre numéro de téléphone.' },
  { title: 'Rejoignez un pôle', body: 'Son responsable valide votre demande.' },
  { title: 'Recevez vos affectations', body: 'Et un rappel la veille de chaque service à 18 h.' },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onGoToLogin, onGoToRegister }) => {
  return (
    <div className="min-h-[100dvh] bg-zinc-50 text-zinc-900">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm">
        Aller au contenu
      </a>

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-zinc-900 text-zinc-50">
        <LightField />

        <header className="relative pt-safe">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:h-20 sm:px-8">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-zinc-50/10 font-display text-base text-gold-300 ring-1 ring-inset ring-zinc-50/15">
                M
              </span>
              <span className="text-sm font-semibold tracking-wide">MCAD</span>
            </div>
            <nav className="flex items-center gap-1 sm:gap-2" aria-label="Compte">
              <button
                onClick={onGoToLogin}
                className="h-10 rounded-xl px-3.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-50/10 hover:text-white"
              >
                Connexion
              </button>
              <button
                onClick={onGoToRegister}
                className="hidden h-10 rounded-xl bg-zinc-50 px-4 text-sm font-semibold text-zinc-900 transition-colors hover:bg-white sm:inline-flex sm:items-center"
              >
                Créer un compte
              </button>
            </nav>
          </div>
        </header>

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-10 sm:px-8 sm:pb-24 sm:pt-16 lg:min-h-[calc(100dvh-5rem)] lg:grid-cols-[1.15fr_1fr] lg:pb-28 lg:pt-8">
          <div className="space-y-7 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <h1
              className="text-[2.6rem] leading-[1.04] text-zinc-50 sm:text-6xl lg:text-7xl"
              style={{ fontVariationSettings: '"opsz" 144, "SOFT" 80' }}
            >
              Servir ensemble,
              <br />
              <span className="text-gold-300">chaque semaine.</span>
            </h1>
            <p className="max-w-md text-base leading-relaxed text-zinc-300 sm:text-lg">
              L’espace des équipes de service du MCAD : cultes, pôles, formations et checklists, au même endroit.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                onClick={onGoToLogin}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-blue-500"
              >
                Se connecter
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
              <button
                onClick={onGoToRegister}
                className="inline-flex h-12 items-center justify-center rounded-xl px-6 text-sm font-semibold text-zinc-50 ring-1 ring-inset ring-zinc-50/25 transition-colors hover:bg-zinc-50/10"
              >
                Créer un compte
              </button>
            </div>
          </div>

          {/* The app's own "next service" card, as members see it */}
          <div className="relative mx-auto w-full max-w-sm lg:mr-0" aria-hidden="true">
            <div className="rounded-[26px] bg-zinc-50/[0.07] p-2 ring-1 ring-inset ring-zinc-50/15 backdrop-blur-sm">
              <div className="space-y-4 rounded-[20px] bg-zinc-50 p-5 text-zinc-900 shadow-2xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-blue-700">Prochain service</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-600">
                    <Bell className="h-3 w-3" />
                    Rappel samedi 18 h
                  </span>
                </div>
                <div>
                  <p className="font-display text-2xl leading-tight">Culte dominical</p>
                  <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm text-zinc-500">
                    <span>Dimanche</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="h-3.5 w-3.5" />
                      09:30–12:30
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      Temple Principal
                    </span>
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <span className="rounded-lg bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-700">Accueil</span>
                  <span className="rounded-lg bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">Membre</span>
                </div>
                <div className="space-y-2 border-t border-zinc-200 pt-4">
                  {['Ouvrir les portes à 9 h', 'Préparer les programmes', 'Accueillir les visiteurs'].map((t, i) => (
                    <div key={t} className="flex items-center gap-2.5 text-sm">
                      <span
                        className={`grid h-5 w-5 place-items-center rounded-md border ${
                          i < 2 ? 'border-blue-600 bg-blue-600 text-white' : 'border-zinc-300 bg-white'
                        }`}
                      >
                        {i < 2 && (
                          <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M2.5 6.5l2.2 2.2 4.8-5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </span>
                      <span className={i < 2 ? 'text-zinc-400 line-through' : 'text-zinc-800'}>{t}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main id="contenu">
        {/* Features */}
        <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
          <h2 className="max-w-xl font-display text-3xl leading-tight text-zinc-900 sm:text-4xl">
            Tout ce qu’il faut pour préparer le service.
          </h2>
          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-5 text-base font-semibold text-zinc-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Steps */}
        <section className="border-y border-zinc-200/80 bg-zinc-100/60">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[1fr_1.4fr]">
            <div className="space-y-4">
              <h2 className="font-display text-3xl leading-tight text-zinc-900 sm:text-4xl">Rejoindre une équipe</h2>
              <p className="max-w-sm text-base leading-relaxed text-zinc-600">
                Trois étapes, depuis votre téléphone. Installez ensuite MCAD sur l’écran d’accueil pour recevoir les notifications.
              </p>
            </div>
            <ol className="grid gap-4 sm:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-zinc-200/80">
                  <span className="font-display text-3xl text-blue-600 tabular-nums">{i + 1}</span>
                  <p className="mt-4 text-base font-semibold text-zinc-900">{s.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Close */}
        <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="relative isolate overflow-hidden rounded-[28px] bg-zinc-900 px-6 py-14 text-center text-zinc-50 sm:px-12 sm:py-20">
            <LightField />
            <div className="relative mx-auto max-w-lg space-y-6">
              <Layers className="mx-auto h-7 w-7 text-gold-300" aria-hidden />
              <h2 className="font-display text-3xl leading-tight sm:text-4xl">Votre pôle vous attend.</h2>
              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                <button
                  onClick={onGoToRegister}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                >
                  Créer un compte
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
                <button
                  onClick={onGoToLogin}
                  className="inline-flex h-12 items-center justify-center rounded-xl px-6 text-sm font-semibold text-zinc-50 ring-1 ring-inset ring-zinc-50/25 transition-colors hover:bg-zinc-50/10"
                >
                  J’ai déjà un compte
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200/80">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-8 text-sm text-zinc-500 sm:flex-row sm:px-8">
          <span className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-zinc-900 font-display text-sm text-gold-300">M</span>
            MCAD
          </span>
          <button onClick={onGoToLogin} className="font-medium text-zinc-700 hover:text-zinc-900">
            Connexion
          </button>
        </div>
      </footer>
    </div>
  );
};
