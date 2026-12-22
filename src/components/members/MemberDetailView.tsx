'use client';

import React from 'react';
import {
  ArrowLeft,
  Clock,
  Star,
  Layers,
  Phone,
  Send,
  Shield,
  Crown,
  KeyRound,
  Lock,
  Trash2,
  AlertCircle,
  RefreshCw,
  Award
} from 'lucide-react';
import { useQuery, useMutation, useAction } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { Id } from '../../../convex/_generated/dataModel';
import { User, Pole, UserRole } from '@/types';
import { Avatar, Badge, Modal, ConfirmModal, Toast, ToastState } from '@/components/ui';
import { convexErrorMessage } from '@/lib/convexErrors';

interface MemberDetailViewProps {
  memberId: string;
  currentUser: User | null;
  poles: Pole[];
  onBack: () => void;
  onRefreshAll?: () => void;
}

const ROLES_CONFIG: Record<
  string,
  { label: string; bg: string; description: string; badgeColor: string }
> = {
  MEMBER: {
    label: 'Membre',
    bg: 'bg-zinc-100 text-zinc-700 border-zinc-200',
    badgeColor: '#64748b',
    description: 'Calendrier, checklists, validation de ses services et absences.'
  },
  POLE_LEADER: {
    label: 'Responsable de pôle',
    bg: 'bg-blue-100 text-blue-800 border-blue-200',
    badgeColor: '#3b82f6',
    description: 'Gère les membres, affectations et checklists de son pôle.'
  },
  CALENDAR_MANAGER: {
    label: 'Gestionnaire du calendrier',
    bg: 'bg-blue-100 text-blue-800 border-blue-200',
    badgeColor: '#6366f1',
    description: 'Crée et planifie les cultes et événements.'
  },
  DEPARTMENT_LEADER: {
    label: 'Responsable de département',
    bg: 'bg-blue-100 text-blue-800 border-blue-200',
    badgeColor: '#a855f7',
    description: 'Supervise tous les pôles, les membres, les rôles et les statistiques.'
  },
  SUPER_ADMIN: {
    label: 'Administrateur',
    bg: 'bg-rose-100 text-rose-800 border-rose-200',
    badgeColor: '#e11d48',
    description: 'Accès complet à toute l\'application.'
  }
};

const TRAINING_STATUS = {
  COMPLETED: { label: 'Terminée', text: 'text-emerald-700' },
  IN_PROGRESS: { label: 'En cours', text: 'text-blue-700' },
  NOT_STARTED: { label: 'Non commencée', text: 'text-zinc-500' },
} as const;

export const MemberDetailView: React.FC<MemberDetailViewProps> = ({
  memberId,
  currentUser,
  poles,
  onBack,
  onRefreshAll
}) => {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = React.useState(currentYear);
  const [toast, setToast] = React.useState<ToastState | null>(null);

  // Modals
  const [showRoleModal, setShowRoleModal] = React.useState(false);
  const [selectedNewRole, setSelectedNewRole] = React.useState<UserRole>('MEMBER');
  const [savingRole, setSavingRole] = React.useState(false);
  const [showDeleteModal, setShowDeleteModal] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = React.useState(false);
  const [newPassword, setNewPassword] = React.useState('');
  const [resettingPassword, setResettingPassword] = React.useState(false);
  const [resetPasswordError, setResetPasswordError] = React.useState<string | null>(null);

  // Queries
  const membersRaw = useQuery(api.members.list, {});
  const member = React.useMemo(() => {
    return (membersRaw || []).find((m: any) => m._id === memberId);
  }, [membersRaw, memberId]);

  const statsData = useQuery(api.stats.get, {
    userId: memberId as Id<'users'>,
    year: selectedYear
  });

  const training = useQuery(api.training.memberProgress, { userId: memberId as Id<'users'> });

  const updateRoleMutation = useMutation(api.members.updateRole);
  const removeMemberMutation = useMutation(api.members.remove);
  const resetPasswordAction = useAction(api.auth.adminResetPassword);

  const isDeptLeaderOrAdmin =
    currentUser?.role === 'SUPER_ADMIN' || currentUser?.role === 'DEPARTMENT_LEADER';
  const isSuperAdmin = currentUser?.role === 'SUPER_ADMIN';
  const isSelf = currentUser?.id === memberId;

  const effectiveRole =
    member?.role === 'MEMBER' && (member?.poleLeaderships?.length ?? 0) > 0
      ? 'POLE_LEADER'
      : member?.role || 'MEMBER';
  const roleConfig = ROLES_CONFIG[effectiveRole] || ROLES_CONFIG.MEMBER;

  // Monthly stats helper
  const now = new Date();
  const currentMonthIdx = now.getMonth();
  const servicesThisMonth = statsData?.monthlyStats?.[currentMonthIdx]?.count || 0;
  const currentMonthName = statsData?.monthlyStats?.[currentMonthIdx]?.month || 'Mois en cours';

  const calculateAge = (timestamp?: number) => {
    if (!timestamp) return null;
    const bdate = new Date(timestamp);
    if (isNaN(bdate.getTime())) return null;
    return now.getFullYear() - bdate.getFullYear();
  };

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!member) return;
    try {
      setSavingRole(true);
      await updateRoleMutation({
        userId: member._id as Id<'users'>,
        role: selectedNewRole
      });
      setToast({ message: `Rôle mis à jour en "${ROLES_CONFIG[selectedNewRole]?.label || selectedNewRole}"`, type: 'success' });
      setShowRoleModal(false);
      if (onRefreshAll) onRefreshAll();
    } catch (err) {
      setToast({ message: convexErrorMessage(err, 'Erreur lors de la mise à jour du rôle'), type: 'error' });
    } finally {
      setSavingRole(false);
    }
  };

  const handleDeleteMember = async () => {
    if (!member) return;
    try {
      setIsDeleting(true);
      await removeMemberMutation({ userId: member._id as Id<'users'> });
      setToast({ message: `${member.firstName} ${member.lastName} a été supprimé`, type: 'success' });
      setShowDeleteModal(false);
      if (onRefreshAll) onRefreshAll();
      setTimeout(onBack, 800);
    } catch (err) {
      setToast({ message: convexErrorMessage(err, 'Erreur lors de la suppression'), type: 'error' });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!member) return;
    setResetPasswordError(null);
    try {
      setResettingPassword(true);
      await resetPasswordAction({ targetUserId: member._id as Id<'users'>, newPassword });
      setToast({ message: `Mot de passe de ${member.firstName} ${member.lastName} réinitialisé.`, type: 'success' });
      setShowResetPasswordModal(false);
      setNewPassword('');
    } catch (err) {
      setResetPasswordError(convexErrorMessage(err, 'Erreur lors de la réinitialisation du mot de passe'));
    } finally {
      setResettingPassword(false);
    }
  };

  if (!member) {
    return (
      <div className="p-8 max-w-5xl mx-auto text-center space-y-4">
        <button
          onClick={onBack}
          className="p-1.5 bg-zinc-100 hover:bg-zinc-200 rounded-lg text-zinc-800 transition-colors inline-flex"
          aria-label="Retour"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="py-16 text-zinc-400 text-xs">Chargement…</div>
      </div>
    );
  }

  const age = calculateAge(member.birthDate);
  const birthDateFormatted = member.birthDate
    ? new Date(member.birthDate).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    : null;

  const kpis = statsData?.kpis;
  const hasServices = (kpis?.totalServicesAllTime ?? 0) > 0;
  const monthly = statsData?.monthlyStats ?? [];
  const monthlyMax = Math.max(...monthly.map((m: any) => m.count || 0), 1);
  const metaParts = [
    member.gender ? (member.gender === 'FEMME' ? 'Femme' : 'Homme') : null,
    birthDateFormatted ? `Né${member.gender === 'FEMME' ? 'e' : ''} le ${birthDateFormatted}${age ? ` (${age} ans)` : ''}` : null,
  ].filter(Boolean);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-8">
      {toast && <Toast toast={toast} onClose={() => setToast(null)} />}

      <button
        onClick={onBack}
        className="btn-press -ml-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Membres
      </button>

      {/* Identité */}
      <section className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-4 min-w-0">
          <Avatar src={member.avatar} name={`${member.firstName} ${member.lastName}`} size="xl" />
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 text-balance">
                {member.firstName} {member.lastName}
              </h1>
              {isSelf && <Badge variant="primary" size="sm">Moi</Badge>}
              {member.status !== 'ACTIVE' && <Badge variant="warning" size="sm">Inactif</Badge>}
            </div>
            <p className="flex items-center gap-1.5 text-sm text-zinc-600">
              <Shield className="w-3.5 h-3.5 text-zinc-400" />
              {roleConfig.label}
            </p>
            {metaParts.length > 0 && <p className="text-sm text-zinc-500">{metaParts.join(' · ')}</p>}
          </div>
        </div>

        {isDeptLeaderOrAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setSelectedNewRole(member.role as UserRole);
                setShowRoleModal(true);
              }}
              className="btn-press inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
            >
              <KeyRound className="w-4 h-4 text-zinc-500" />
              Rôle
            </button>
            {isSuperAdmin && (
              <button
                onClick={() => {
                  setNewPassword('');
                  setResetPasswordError(null);
                  setShowResetPasswordModal(true);
                }}
                className="btn-press inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
              >
                <Lock className="w-4 h-4 text-zinc-500" />
                Mot de passe
              </button>
            )}
            {!isSelf && (
              <button
                onClick={() => setShowDeleteModal(true)}
                className="btn-press inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                aria-label="Supprimer le membre"
                title="Supprimer le membre"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </section>

      {/* Contact & pôles */}
      <dl className="grid grid-cols-1 gap-x-8 gap-y-4 border-y border-zinc-200 py-5 sm:grid-cols-2">
        <div className="space-y-2">
          <dt className="text-sm font-medium text-zinc-500">Téléphone</dt>
          <dd>
            {member.phone ? (
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`tel:${member.phone}`}
                  className="btn-press inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 px-3 text-sm font-medium tabular-nums text-zinc-800 hover:bg-zinc-50"
                >
                  <Phone className="w-4 h-4 text-zinc-500" />
                  {member.phone}
                </a>
                <a
                  href={`https://wa.me/${member.phone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-press inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 px-3 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
                >
                  <Send className="w-4 h-4 text-emerald-600" />
                  WhatsApp
                </a>
              </div>
            ) : (
              <span className="text-sm text-zinc-400">Non renseigné</span>
            )}
          </dd>
        </div>
        <div className="space-y-2">
          <dt className="text-sm font-medium text-zinc-500">Pôles</dt>
          <dd>
            {member.poleMemberships?.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {member.poleMemberships.map((pm: any) => {
                  const leads = member.poleLeaderships?.some((pl: any) => pl.poleId === pm.poleId);
                  return (
                    <span
                      key={pm._id || pm.poleId}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 text-sm text-zinc-800"
                    >
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: pm.pole?.color || '#2563eb' }} />
                      {pm.pole?.name}
                      {leads && (
                        <span title="Responsable du pôle" className="inline-flex">
                          <Crown className="w-3.5 h-3.5 text-amber-500" aria-label="Responsable du pôle" />
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
            ) : (
              <span className="text-sm text-zinc-400">Aucun pôle</span>
            )}
          </dd>
        </div>
      </dl>

      {/* Formations */}
      <section className="space-y-4" aria-labelledby="member-training">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="member-training" className="text-lg font-semibold text-zinc-900">Formations</h2>
          {training && training.summary.available > 0 && (
            <p className="text-sm text-zinc-500 tabular-nums">
              {training.summary.followed} suivie{training.summary.followed > 1 ? 's' : ''} · {training.summary.completed} terminée{training.summary.completed > 1 ? 's' : ''} · {training.summary.overallPercent} % au total
            </p>
          )}
        </div>

        {training === undefined ? (
          <div className="space-y-2" aria-busy="true">
            {[0, 1].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-zinc-100" />
            ))}
          </div>
        ) : training.modules.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-200 px-4 py-8 text-center text-sm text-zinc-500">
            Aucune formation disponible pour ce membre.
          </p>
        ) : (
          <ul className="divide-y divide-zinc-100 rounded-xl border border-zinc-200">
            {training.modules.map((m) => {
              const status = TRAINING_STATUS[m.status];
              return (
                <li key={m.moduleId} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_12rem_5.5rem]">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-900">{m.title}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-500">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: m.poleColor }} />
                      {m.poleName} · <span className="tabular-nums">{m.completedLessons}/{m.totalLessons} leçons</span>
                    </p>
                  </div>
                  <span className={`justify-self-end text-xs font-medium sm:order-last ${status.text}`}>{status.label}</span>
                  <div className="col-span-2 flex items-center gap-3 sm:col-span-1">
                    <div
                      className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100"
                      role="progressbar"
                      aria-valuenow={m.progressPercent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`Progression ${m.title}`}
                    >
                      <div
                        className={`h-full rounded-full ${m.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-blue-600'}`}
                        style={{ width: `${m.progressPercent}%` }}
                      />
                    </div>
                    <span className="w-10 text-right text-sm font-medium tabular-nums text-zinc-900">{m.progressPercent} %</span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Services */}
      <section className="space-y-5" aria-labelledby="member-services">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="member-services" className="text-lg font-semibold text-zinc-900">Services</h2>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            aria-label="Année"
            className="h-9 rounded-lg border border-zinc-200 bg-white px-2.5 text-sm text-zinc-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          >
            {[currentYear, currentYear - 1, currentYear - 2].map((yr) => (
              <option key={yr} value={yr}>{yr}</option>
            ))}
          </select>
        </div>

        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-zinc-200 bg-zinc-200 sm:grid-cols-4">
          {[
            { label: 'Ce mois-ci', value: selectedYear === currentYear ? servicesThisMonth : '—' },
            { label: `En ${selectedYear}`, value: kpis?.totalServicesYear ?? 0 },
            { label: 'Au total', value: kpis?.totalServicesAllTime ?? 0 },
            { label: 'Validés', value: hasServices ? `${kpis?.validationRate} %` : '—', hint: hasServices ? `Note ${kpis?.averageRating}/5` : undefined },
          ].map((k) => (
            <div key={k.label} className="bg-white px-4 py-3.5">
              <dt className="text-xs text-zinc-500">{k.label}</dt>
              <dd className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-semibold tabular-nums tracking-tight text-zinc-900">{k.value}</span>
                {k.hint && <span className="flex items-center gap-1 text-xs text-zinc-500"><Star className="w-3 h-3 fill-amber-400 text-amber-400" />{k.hint}</span>}
              </dd>
            </div>
          ))}
        </dl>

        {hasServices || (kpis?.totalServicesYear ?? 0) > 0 ? (
          <>
            <div className="rounded-xl border border-zinc-200 p-4 sm:p-5">
              <h3 className="text-sm font-medium text-zinc-700">Par mois</h3>
              <div className="mt-4 overflow-x-auto">
                <div className="grid h-32 min-w-[320px] grid-cols-12 items-end gap-1.5 sm:gap-3">
                  {monthly.map((m: any, idx: number) => {
                    const h = m.count > 0 ? Math.max((m.count / monthlyMax) * 100, 10) : 3;
                    const isCurrent = idx === currentMonthIdx && selectedYear === currentYear;
                    return (
                      <div key={m.monthNumber} className="flex h-full flex-col items-center justify-end gap-1.5" title={`${m.month} : ${m.count} service(s)`}>
                        <span className="text-[11px] tabular-nums text-zinc-600">{m.count > 0 ? m.count : ''}</span>
                        <div
                          className={`w-full max-w-[24px] rounded-md ${m.count > 0 ? (isCurrent ? 'bg-blue-600' : 'bg-blue-400') : 'bg-zinc-100'}`}
                          style={{ height: `${h}%` }}
                        />
                        <span className={`text-[11px] ${isCurrent ? 'font-medium text-zinc-900' : 'text-zinc-500'}`}>{m.month}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-zinc-200 p-4 sm:p-5">
                <h3 className="flex items-center gap-2 text-sm font-medium text-zinc-700">
                  <Layers className="w-4 h-4 text-zinc-400" /> Par pôle
                </h3>
                {!statsData?.poleBreakdown?.length ? (
                  <p className="py-6 text-center text-sm text-zinc-400">Aucun service en {selectedYear}.</p>
                ) : (
                  <ul className="mt-3 space-y-3">
                    {statsData.poleBreakdown.map((p: any) => (
                      <li key={p.poleId} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="flex items-center gap-1.5 text-zinc-800">
                            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
                            {p.name}
                          </span>
                          <span className="tabular-nums text-zinc-500">{p.count} · {p.percentage} %</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-zinc-100">
                          <div className="h-full rounded-full" style={{ width: `${p.percentage}%`, backgroundColor: p.color }} />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-xl border border-zinc-200 p-4 sm:p-5">
                <h3 className="flex items-center gap-2 text-sm font-medium text-zinc-700">
                  <Award className="w-4 h-4 text-zinc-400" /> Rôles tenus
                </h3>
                {!statsData?.topRoles?.length ? (
                  <p className="py-6 text-center text-sm text-zinc-400">Aucun rôle en {selectedYear}.</p>
                ) : (
                  <ul className="mt-2 divide-y divide-zinc-100">
                    {statsData.topRoles.map((r: any, idx: number) => (
                      <li key={idx} className="flex items-center justify-between py-2.5 text-sm">
                        <span className="text-zinc-800">{r.role}</span>
                        <span className="tabular-nums text-zinc-500">{r.count}×</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-zinc-200 p-4 sm:p-5">
              <h3 className="flex items-center gap-2 text-sm font-medium text-zinc-700">
                <Clock className="w-4 h-4 text-zinc-400" /> Derniers services
              </h3>
              {!statsData?.recentServices?.length ? (
                <p className="py-6 text-center text-sm text-zinc-400">Aucun service récent.</p>
              ) : (
                <ul className="mt-2 divide-y divide-zinc-100">
                  {statsData.recentServices.map((svc: any) => (
                    <li key={svc._id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-zinc-900">{svc.eventTitle || 'Culte'}</p>
                        <p className="text-xs text-zinc-500">
                          {svc.eventDate
                            ? new Date(svc.eventDate).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })
                            : 'Date inconnue'}
                          {svc.roleTag ? ` · ${svc.roleTag}` : ''}
                        </p>
                      </div>
                      {svc.poleName && (
                        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-zinc-600">
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: svc.poleColor || '#2563eb' }} />
                          {svc.poleName}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        ) : (
          <p className="rounded-xl border border-dashed border-zinc-200 px-4 py-8 text-center text-sm text-zinc-500">
            Aucun service enregistré en {selectedYear}.
          </p>
        )}
      </section>

      {/* ================= MODAL MODIFIER LE ROLE ================= */}
      {showRoleModal && (
        <Modal
          isOpen={showRoleModal}
          onClose={() => setShowRoleModal(false)}
          title="Modifier le rôle"
          subtitle={`${member.firstName} ${member.lastName}`}
          icon={<Shield className="w-5 h-5 text-white" />}
          headerGradient="from-blue-600 to-blue-700"
          maxWidth="lg"
        >
          <form onSubmit={handleSaveRole} className="space-y-4">

            <div className="space-y-2">
              {Object.entries(ROLES_CONFIG).map(([roleKey, config]) => {
                const isSelected = selectedNewRole === roleKey;
                return (
                  <label
                    key={roleKey}
                    onClick={() => setSelectedNewRole(roleKey as UserRole)}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition flex items-start gap-3 ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/50 shadow-xs'
                        : 'border-zinc-200 hover:bg-zinc-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="memberRoleDetail"
                      value={roleKey}
                      checked={isSelected}
                      onChange={() => setSelectedNewRole(roleKey as UserRole)}
                      className="mt-0.5 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-zinc-900">{config.label}</span>
                        
                      </div>
                      <p className="text-[11px] text-zinc-500 mt-1 leading-relaxed">{config.description}</p>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="pt-3 border-t border-zinc-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowRoleModal(false)}
                className="px-4 py-2 text-xs font-bold text-zinc-600 hover:bg-zinc-100 rounded-xl transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={savingRole}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center gap-1.5"
              >
                {savingRole ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Shield className="w-3.5 h-3.5" />}
                <span>Enregistrer le rôle</span>
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Réinitialisation du mot de passe */}
      {showResetPasswordModal && (
        <Modal
          isOpen={showResetPasswordModal}
          onClose={() => setShowResetPasswordModal(false)}
          title="Réinitialiser le mot de passe"
          subtitle={`${member.firstName} ${member.lastName}`}
          icon={<Lock className="w-5 h-5 text-white" />}
          headerGradient="from-amber-500 to-orange-600"
          maxWidth="sm"
        >
          <form onSubmit={handleResetPassword} className="space-y-4">
            <p className="text-xs text-zinc-600 font-medium leading-relaxed">
              Communiquez-le au membre : il servira dès sa prochaine connexion.
            </p>

            {resetPasswordError && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{resetPasswordError}</span>
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-zinc-700 block mb-1">Nouveau mot de passe *</label>
              <input
                type="text"
                required
                minLength={4}
                autoFocus
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Au moins 4 caractères"
                className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              />
            </div>

            <div className="pt-3 border-t border-zinc-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowResetPasswordModal(false)}
                className="px-4 py-2 text-xs font-bold text-zinc-600 hover:bg-zinc-100 rounded-xl transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={resettingPassword || newPassword.trim().length < 4}
                className="px-5 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center gap-1.5"
              >
                {resettingPassword ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Lock className="w-3.5 h-3.5" />}
                <span>Réinitialiser</span>
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Confirmation Suppression */}
      {showDeleteModal && (
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={handleDeleteMember}
          title="Supprimer ce membre ?"
          message={`${member.firstName} ${member.lastName}, ses affectations et ses validations seront effacés. Action irréversible.`}
          confirmText={isDeleting ? 'Suppression...' : 'Supprimer définitivement'}
          variant="danger"
          loading={isDeleting}
        />
      )}
    </div>
  );
};
