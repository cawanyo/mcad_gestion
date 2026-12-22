'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { tabToPath } from '@/lib/navigation';
import {
  LayoutDashboard,
  Calendar,
  Layers,
  Users,
  UserPlus,
  CheckSquare,
  Clock,
  Cake,
  BarChart3,
  Settings,
  LogOut,
  X,
  Home,
  GraduationCap,
  Loader2,
  Package,
  Smartphone,
  Download
} from 'lucide-react';
import { User as UserType } from '@/types';
import { Avatar } from '@/components/ui';
import { usePwa } from '@/components/pwa/PwaProvider';

interface SidebarProps {
  currentUser: UserType | null;
  pendingRequestsCount?: number;
  onCloseMobile?: () => void;
  onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentUser,
  pendingRequestsCount = 0,
  onCloseMobile,
  onLogout
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const { isInstalled, showInstallPrompt } = usePwa();
  const [isPending, startTransition] = React.useTransition();
  const [pendingTabId, setPendingTabId] = React.useState<string | null>(null);

  const isLeaderOrAdmin =
    currentUser?.role === 'SUPER_ADMIN' ||
    currentUser?.role === 'DEPARTMENT_LEADER' ||
    currentUser?.role === 'POLE_LEADER' ||
    currentUser?.role === 'CALENDAR_MANAGER' ||
    ((currentUser?.poleLeaderships?.length ?? 0) > 0);

  // Concise navigation items
  const navItems = isLeaderOrAdmin
    ? [
        { id: 'dashboard', label: 'Accueil', icon: Home },
        { id: 'leader_dashboard', label: 'Vue d\'ensemble', icon: LayoutDashboard },
        { id: 'calendar', label: 'Calendrier', icon: Calendar },
        { id: 'poles', label: 'Pôles', icon: Layers },
        { id: 'equipment', label: 'Matériel', icon: Package },
        { id: 'members', label: 'Membres', icon: Users },
        { id: 'requests', label: 'Demandes', icon: UserPlus, badge: pendingRequestsCount },
        { id: 'training', label: 'Formations', icon: GraduationCap },
        { id: 'checklists', label: 'Checklists', icon: CheckSquare },
        { id: 'unavailabilities', label: 'Indisponibilités', icon: Clock },
        { id: 'birthdays', label: 'Anniversaires', icon: Cake },
        { id: 'statistics', label: 'Statistiques', icon: BarChart3 },
        { id: 'settings', label: 'Paramètres', icon: Settings },
      ]
    : [
        { id: 'dashboard', label: 'Accueil', icon: Home },
        { id: 'calendar', label: 'Cultes', icon: Calendar },
        { id: 'training', label: 'Formations', icon: GraduationCap },
        { id: 'checklists', label: 'Checklists', icon: CheckSquare },
        { id: 'unavailabilities', label: 'Indisponibilités', icon: Clock },
        { id: 'poles', label: 'Pôles', icon: Layers },
        { id: 'equipment', label: 'Matériel', icon: Package },
        { id: 'birthdays', label: 'Anniversaires', icon: Cake },
        { id: 'statistics', label: 'Statistiques', icon: BarChart3 },
        { id: 'settings', label: 'Mon compte', icon: Settings },
      ];

  const getRoleLabel = (role?: string) => {
    switch (role) {
      case 'DEPARTMENT_LEADER': return 'Responsable';
      case 'POLE_LEADER': return 'Responsable Pôle';
      case 'CALENDAR_MANAGER': return 'Gestionnaire';
      case 'SUPER_ADMIN': return 'Administrateur';
      default: return 'Membre';
    }
  };

  const handleSelectTab = (id: string) => {
    setPendingTabId(id);
    startTransition(() => {
      router.push(tabToPath(id));
    });
    if (onCloseMobile) onCloseMobile();
  };

  React.useEffect(() => {
    if (!isPending) setPendingTabId(null);
  }, [isPending, pathname]);

  return (
    <aside className="w-64 bg-zinc-900 text-zinc-300 flex flex-col flex-shrink-0 h-full select-none">
      {/* Brand Header */}
      <div className="px-5 pt-6 pb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-zinc-50/10 ring-1 ring-inset ring-zinc-50/15 grid place-items-center font-display text-base text-gold-300">
            M
          </div>
          <div>
            <p className="font-semibold text-zinc-50 text-sm tracking-wide leading-tight">MCAD</p>
            <p className="text-[11px] text-zinc-400">
              {isLeaderOrAdmin ? 'Administration' : 'Espace membre'}
            </p>
          </div>
        </div>

        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-50/10"
            aria-label="Fermer le menu"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav aria-label="Navigation principale" className="flex-1 px-3 pb-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === tabToPath(item.id);
          const isLoading = pendingTabId === item.id && isPending;
          return (
            <button
              key={item.id}
              onClick={() => handleSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium transition-colors ${
                isActive
                  ? 'bg-zinc-50/[0.09] text-zinc-50 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-full before:bg-gold-400'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-50/5'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Icon className={`w-4 h-4 ${isActive ? 'text-gold-300' : ''}`} />
                )}
                <span>{item.label}</span>
              </div>
              {item.badge && item.badge > 0 ? (
                <span
                  className="text-[10px] min-w-5 px-1.5 py-0.5 rounded-full font-bold tabular-nums text-center bg-blue-500 text-white"
                >
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* User Profile Card & Actions */}
      <div className="p-3 border-t border-zinc-50/10 space-y-2">
        {!isInstalled && (
          <button
            type="button"
            onClick={showInstallPrompt}
            className="w-full flex items-center justify-between p-2.5 rounded-xl bg-gold-400/10 ring-1 ring-inset ring-gold-400/25 hover:bg-gold-400/15 transition-colors text-left"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Smartphone className="w-4 h-4 text-gold-300 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">Installer l'app</p>
                <p className="text-[11px] text-zinc-400 truncate">Notifications et plein écran</p>
              </div>
            </div>
            <Download className="w-3.5 h-3.5 text-gold-300 shrink-0" />
          </button>
        )}

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => router.push('/settings')}
            className="flex-1 min-w-0 flex items-center gap-2.5 p-2 rounded-xl text-left hover:bg-zinc-50/5 transition-colors"
            aria-label="Mon compte"
          >
            <Avatar
              src={currentUser?.avatar}
              name={currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : ''}
              size="sm"
            />
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold text-zinc-50 truncate">
                {currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : ''}
              </span>
              <span className="block text-[11px] text-zinc-400 truncate">{getRoleLabel(currentUser?.role)}</span>
            </span>
          </button>
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="shrink-0 grid h-9 w-9 place-items-center rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-50/10 transition-colors"
              aria-label="Se déconnecter"
              title="Se déconnecter"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
