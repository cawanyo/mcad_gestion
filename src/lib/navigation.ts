/**
 * Navigation map: the one place that says which pages exist and how they
 * are grouped. The sidebar, the mobile tab bar, the "Plus" page and the
 * in-section tabs all read from here.
 *
 * Four spaces (Accueil, Planning, Équipes, Formations) plus "Plus" for the
 * rest. View components still navigate with the historical tab ids
 * (`onNavigateTab('poles')`), so TAB_PATHS keeps every old id working.
 */
import type { User } from '@/types';

export const TAB_PATHS: Record<string, string> = {
  dashboard: '/dashboard',
  home: '/dashboard',
  calendar: '/calendar',
  events: '/calendar',
  training: '/training',
  service_hub: '/poles',
  poles: '/poles',
  checklists: '/checklists',
  unavailability: '/unavailabilities',
  unavailabilities: '/unavailabilities',
  life_hub: '/more',
  more: '/more',
  birthdays: '/birthdays',
  stats: '/stats',
  statistics: '/stats',
  leader_hub: '/more',
  leader_dashboard: '/leader-dashboard',
  admin_dashboard: '/leader-dashboard',
  training_management: '/leader/training',
  leader_training: '/leader/training',
  members: '/members',
  requests: '/requests',
  settings: '/settings',
  equipment: '/equipment',
};

export function tabToPath(tabId: string): string {
  return TAB_PATHS[tabId] || '/dashboard';
}

export function isLeader(user: User | null | undefined): boolean {
  if (!user) return false;
  return (
    user.role === 'SUPER_ADMIN' ||
    user.role === 'DEPARTMENT_LEADER' ||
    user.role === 'POLE_LEADER' ||
    user.role === 'CALENDAR_MANAGER' ||
    (user.poleLeaderships?.length ?? 0) > 0
  );
}

export type SpaceId = 'home' | 'planning' | 'teams' | 'training' | 'more';

export interface SectionTab {
  href: string;
  label: string;
  leaderOnly?: boolean;
  /** extra paths that keep this tab selected (sub-pages) */
  match?: string[];
}

export interface Space {
  id: SpaceId;
  label: string;
  href: string;
  tabs: SectionTab[];
}

export const SPACES: Space[] = [
  { id: 'home', label: 'Accueil', href: '/dashboard', tabs: [] },
  {
    id: 'planning',
    label: 'Planning',
    href: '/calendar',
    tabs: [
      { href: '/calendar', label: 'Calendrier', match: ['/calendar/'] },
      { href: '/unavailabilities', label: 'Absences' },
    ],
  },
  {
    id: 'teams',
    label: 'Équipes',
    href: '/poles',
    tabs: [
      { href: '/poles', label: 'Pôles', match: ['/poles/'] },
      { href: '/checklists', label: 'Checklists', match: ['/checklists/'] },
      { href: '/members', label: 'Membres', leaderOnly: true, match: ['/members/'] },
      { href: '/requests', label: 'Demandes', leaderOnly: true },
    ],
  },
  {
    id: 'training',
    label: 'Formations',
    href: '/training',
    tabs: [
      { href: '/training', label: 'Mes formations', match: ['/training/'] },
      { href: '/leader/training', label: 'Gérer', leaderOnly: true, match: ['/leader/training/'] },
    ],
  },
  {
    id: 'more',
    label: 'Plus',
    href: '/more',
    tabs: [],
  },
];

/** Pages reached from "Plus" (and listed in the sidebar's lower group). */
export interface MoreLink {
  href: string;
  label: string;
  description: string;
  leaderOnly?: boolean;
}

export const MORE_LINKS: MoreLink[] = [
  { href: '/leader-dashboard', label: 'Vue d’ensemble', description: 'Activité du département', leaderOnly: true },
  { href: '/birthdays', label: 'Anniversaires', description: 'Les dates à souhaiter' },
  { href: '/stats', label: 'Statistiques', description: 'Services et engagement' },
  { href: '/equipment', label: 'Matériel', description: 'Inventaire et retours' },
  { href: '/settings', label: 'Mon compte', description: 'Profil, notifications, mot de passe' },
];

function tabMatches(tab: SectionTab, pathname: string): boolean {
  if (pathname === tab.href) return true;
  return (tab.match || []).some((m) => pathname.startsWith(m));
}

/** Which space a path belongs to (for the tab bar and sidebar highlight). */
export function getSpaceForPath(pathname: string): SpaceId {
  if (pathname === '/dashboard') return 'home';
  for (const space of SPACES) {
    if (space.tabs.some((t) => tabMatches(t, pathname))) return space.id;
  }
  return 'more';
}

/** The tabs to show at the top of a page, filtered for the user's role. */
export function getSectionTabs(pathname: string, leader: boolean): { tabs: SectionTab[]; active: string | null } {
  const space = SPACES.find((s) => s.tabs.some((t) => tabMatches(t, pathname)));
  if (!space) return { tabs: [], active: null };
  const tabs = space.tabs.filter((t) => leader || !t.leaderOnly);
  const active = tabs.find((t) => tabMatches(t, pathname))?.href ?? null;
  return { tabs, active };
}

/** Kept for older callers. */
export function getBottomTabForPath(pathname: string): string {
  return getSpaceForPath(pathname);
}
