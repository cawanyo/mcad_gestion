'use client';

import { plural } from '@/lib/plural';
import { LightField } from '@/components/visual/LightField';
import React from 'react';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Calendar,
  Clock,
  Layers,
  Gift,
  ArrowRight,
  AlertCircle,
  CheckSquare,
  Plus,
  MapPin,
  CalendarDays,
  Play,
  Package, X
} from 'lucide-react';
import { useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { Id } from '../../../convex/_generated/dataModel';
import { convexErrorMessage } from '@/lib/convexErrors';
import { User, Pole } from '@/types';

interface MemberDashboardProps {
  currentUser: User | null;
  data: any;
  poles: Pole[];
  onNavigateTab: (tab: string) => void;
  onNavigateToEvent?: (event: any) => void;
  onNavigateToPole?: (poleId: string) => void;
  onOpenUnavailabilityModal: () => void;
}

export const MemberDashboard: React.FC<MemberDashboardProps> = ({
  currentUser,
  data,
  poles,
  onNavigateTab,
  onNavigateToEvent,
  onNavigateToPole,
  onOpenUnavailabilityModal
}) => {
  const router = useRouter();
  const memberData = data?.memberData;
  const myAssignments = memberData?.myAssignments || [];
  const myPoles = memberData?.myPoles || [];
  const birthdays = data?.birthdays || [];
  const nextService = memberData?.nextService;
  const pendingRequestsCount = data?.pendingRequests?.length || 0;
  const hasNoPoles = myPoles.length === 0;

  const [dashboardFeedback, setDashboardFeedback] = React.useState<string | null>(null);

  return (
    <div className="space-y-5 sm:space-y-6 max-w-6xl mx-auto mb-10">
      {/* Feedback Banner */}
      {dashboardFeedback && (
        <div className="p-3 bg-zinc-100 border border-zinc-300 text-zinc-900 rounded-xl text-xs font-medium flex items-center justify-between">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-zinc-900 shrink-0" />
            {dashboardFeedback}
          </span>
          <button
            onClick={() => setDashboardFeedback(null)}
            className="text-zinc-500 hover:text-zinc-900 text-xs ml-2"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="sr-only">Fermer</span>
          </button>
        </div>
      )}

      {/* Hero: greeting and the member's next service, under falling light */}
      <section className="relative isolate overflow-hidden rounded-[28px] bg-zinc-900 text-zinc-50 shadow-lg">
        <LightField />
        <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:p-10">
          <div className="space-y-4">
            <p className="text-sm text-zinc-300 first-letter:uppercase">
              {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
            <h1 className="text-3xl sm:text-4xl text-zinc-50" style={{ fontVariationSettings: '"opsz" 144, "SOFT" 80' }}>
              Bonjour, <span className="text-gold-300">{currentUser ? currentUser.firstName : ''}</span>
            </h1>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                onClick={onOpenUnavailabilityModal}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-50/10 px-3.5 text-sm font-medium text-zinc-50 ring-1 ring-inset ring-zinc-50/15 transition-colors hover:bg-zinc-50/15"
              >
                <Clock className="h-4 w-4 text-gold-300" aria-hidden />
                Signaler une absence
              </button>
              {currentUser && (currentUser.role !== 'MEMBER' || (currentUser.poleLeaderships?.length ?? 0) > 0) && (
                <button
                  onClick={() => onNavigateTab('leader_hub')}
                  className="lg:hidden inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-50/10 px-3.5 text-sm font-medium text-zinc-50 ring-1 ring-inset ring-zinc-50/15 transition-colors hover:bg-zinc-50/15"
                >
                  <ShieldCheck className="h-4 w-4 text-gold-300" aria-hidden />
                  Admin
                  {pendingRequestsCount > 0 && (
                    <span className="rounded-full bg-blue-500 px-1.5 text-[11px] font-bold tabular-nums text-white" aria-label={`${pendingRequestsCount} demandes en attente`}>
                      {pendingRequestsCount}
                    </span>
                  )}
                </button>
              )}
              <button
                onClick={() => onNavigateTab('equipment')}
                className="lg:hidden inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-50/10 px-3.5 text-sm font-medium text-zinc-50 ring-1 ring-inset ring-zinc-50/15 transition-colors hover:bg-zinc-50/15"
              >
                <Package className="h-4 w-4 text-gold-300" aria-hidden />
                Matériel
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-zinc-50/[0.07] p-5 ring-1 ring-inset ring-zinc-50/10 backdrop-blur-sm">
            <p className="text-xs font-medium text-gold-300">Prochain service</p>
            {nextService ? (
              <div className="mt-2 space-y-3">
                <button
                  type="button"
                  onClick={() => (onNavigateToEvent ? onNavigateToEvent(nextService) : onNavigateTab('calendar'))}
                  className="group block w-full text-left"
                >
                  <span className="block font-display text-2xl leading-tight text-zinc-50 group-hover:text-gold-300 transition-colors">
                    {nextService.title}
                  </span>
                  <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-300">
                    <span className="first-letter:uppercase">
                      {new Date(nextService.startsAt).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="h-3.5 w-3.5" aria-hidden />
                      {new Date(nextService.startsAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}–{new Date(nextService.endsAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {nextService.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" aria-hidden />
                        {nextService.location}
                      </span>
                    )}
                  </span>
                </button>
                <div className="flex flex-wrap items-center gap-1.5">
                  {memberData?.nextAssignmentPole?.name && (
                    <span className="rounded-lg bg-zinc-50/10 px-2 py-1 text-xs font-medium text-zinc-100">
                      {memberData.nextAssignmentPole.name}
                    </span>
                  )}
                  <span className="rounded-lg bg-gold-400/15 px-2 py-1 text-xs font-medium text-gold-300">
                    {memberData?.nextAssignmentRole || 'Membre'}
                  </span>
                </div>
                {memberData?.nextAssignmentChecklist && (
                  <div className="flex items-center justify-between gap-3 border-t border-zinc-50/10 pt-3">
                    <span className="flex min-w-0 items-center gap-2 text-sm text-zinc-200">
                      <CheckSquare className="h-4 w-4 shrink-0 text-gold-300" aria-hidden />
                      <span className="truncate">{memberData.nextAssignmentChecklist.title}</span>
                    </span>
                    <button
                      onClick={() =>
                        router.push(
                          `/checklists/${memberData.nextAssignmentChecklist.id}/run${nextService?.id ? `?eventId=${nextService.id}` : ''}`
                        )
                      }
                      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
                      Démarrer
                    </button>
                  </div>
                )}
                {myAssignments.length > 1 && (
                  <button
                    onClick={() => onNavigateTab('calendar')}
                    className="inline-flex items-center gap-1 text-sm text-zinc-300 hover:text-zinc-50"
                  >
                    +{plural(myAssignments.length - 1, 'autre service prévu', 'autres services prévus')}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-2 space-y-3">
                <p className="font-display text-xl leading-snug text-zinc-100">Aucun service prévu pour vous.</p>
                <button
                  onClick={() => onNavigateTab('calendar')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-gold-300 hover:text-gold-400"
                >
                  Voir le calendrier des cultes
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* My Poles */}
        <div className="bg-white p-5 rounded-2xl border border-zinc-200/80 shadow-xs flex flex-col">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-zinc-900">
                Mes pôles ({myPoles.length})
              </span>
              <button
                onClick={() => onNavigateTab('poles')}
                className="text-xs text-blue-600 font-medium hover:underline"
              >
                {myPoles.length === 0 ? 'Rejoindre un pôle' : 'Gérer'}
              </button>
            </div>

            {myPoles.length === 0 ? (
              <div className="py-6 text-center text-xs text-zinc-500">
                Vous n'êtes dans aucun pôle pour l'instant.
              </div>
            ) : (
              <div className="space-y-1.5">
                {myPoles.map((p: any) => (
                  <div
                    key={p.id}
                    onClick={() => onNavigateToPole?.(p.id)}
                    className="p-2.5 rounded-lg border border-zinc-100 bg-zinc-50/60 hover:bg-zinc-100 cursor-pointer transition-colors flex items-center justify-between text-xs"
                  >
                    <span className="font-medium text-zinc-900">{p.name}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Absences & Anniversaires */}
        {/* Absences */}
        <div className="bg-white p-5 rounded-2xl border border-zinc-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-zinc-900">
              Mes indisponibilités
            </span>
            <button
              onClick={onOpenUnavailabilityModal}
              className="text-xs text-blue-600 font-medium hover:underline flex items-center gap-1"
            >
              <Plus className="w-3 h-3" /> Déclarer
            </button>
          </div>

          {(!memberData?.myUnavailabilities || memberData.myUnavailabilities.length === 0) ? (
            <div className="py-6 text-center text-xs text-zinc-400">
              Aucune indisponibilité déclarée.
            </div>
          ) : (
            <div className="space-y-1.5">
              {memberData.myUnavailabilities.slice(0, 3).map((u: any) => (
                <div key={u.id} className="p-2.5 rounded-lg bg-zinc-50 border border-zinc-100 flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-800">{u.reason || 'Absence'}</span>
                  <span className="text-[11px] text-zinc-500">
                    {new Date(u.startsAt).toLocaleDateString('fr-FR')} - {new Date(u.endsAt).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Anniversaires */}
        <div className="bg-white p-5 rounded-2xl border border-zinc-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-zinc-900">
              Anniversaires
            </span>
            <button
              onClick={() => onNavigateTab('birthdays')}
              className="text-xs text-blue-600 font-medium hover:underline"
            >
              Tous
            </button>
          </div>

          {birthdays.length === 0 ? (
            <div className="py-6 text-center text-xs text-zinc-400">
              Aucun anniversaire à venir cette semaine.
            </div>
          ) : (
            <div className="space-y-1.5">
              {birthdays.slice(0, 3).map((b: any, i: number) => (
                <div key={i} className="flex items-center justify-between p-2 rounded-lg hover:bg-zinc-50 text-xs">
                  <div className="flex items-center gap-2">
                    <Gift className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    <span className="font-medium text-zinc-900">{b.name}</span>
                  </div>
                  <span className="text-[11px] text-zinc-500">
                    {b.countdownLabel || `${b.day} ${b.month}`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
