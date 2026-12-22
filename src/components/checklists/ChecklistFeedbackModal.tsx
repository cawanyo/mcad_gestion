'use client';

import { plural } from '@/lib/plural';
import React from 'react';
import {
  MessageSquare,
  CheckCircle2,
  Clock,
  User,
  X,
  Sparkles,
  Calendar,
  Layers,
  FileText
} from 'lucide-react';
import { useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { Id } from '../../../convex/_generated/dataModel';

interface ChecklistFeedbackModalProps {
  checklist: any;
  onClose: () => void;
}

export const ChecklistFeedbackModal: React.FC<ChecklistFeedbackModalProps> = ({
  checklist,
  onClose
}) => {
  const executionsRaw = useQuery(api.checklists.listExecutions, { checklistId: checklist.id as Id<'checklists'> });
  const loading = executionsRaw === undefined;
  const executions = React.useMemo(
    () => (executionsRaw || []).map((e) => ({ ...e, id: e._id, createdAt: e._creationTime })),
    [executionsRaw]
  );

  return (
    <div className="fixed inset-0 z-50 bg-zinc-900/70 backdrop-blur-xs flex items-center justify-center p-4 font-sans animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-zinc-200 overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-5 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-900">
                Retours & Historique d'exécution
              </h2>
              <p className="text-xs text-zinc-500">
                {checklist.title} • {plural(executions.length, 'exécution')}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4">
          {loading ? (
            <div className="py-12 text-center text-xs text-zinc-500 flex flex-col items-center justify-center gap-2">
              <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
              <span>Chargement des retours...</span>
            </div>
          ) : executions.length === 0 ? (
            <div className="py-12 text-center space-y-2 border-2 border-dashed border-zinc-100 rounded-3xl">
              <MessageSquare className="w-8 h-8 text-zinc-300 mx-auto" />
              <p className="text-xs text-zinc-600 font-medium">Aucune exécution enregistrée pour cette checklist.</p>
              <p className="text-[11px] text-zinc-400">
                Les retours et commentaires des membres s'afficheront ici lorsqu'ils utiliseront cette checklist.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {executions.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl border border-zinc-200 bg-zinc-50/60 space-y-3 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                        alt=""
                        className="w-10 h-10 rounded-full object-cover ring-2 ring-blue-500/20"
                      />
                      <div>
                        <p className="text-xs font-semibold text-zinc-900">
                          {item.user?.firstName} {item.user?.lastName}
                        </p>
                        <p className="text-[11px] text-zinc-500 font-mono">{item.user?.phone || 'Membre de service'}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-900 border border-zinc-200">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Validée</span>
                      </span>
                      <p className="text-[10px] text-zinc-400 mt-1">
                        {new Date(item.completedAt || item.createdAt).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Comment if provided */}
                  {item.comment ? (
                    <div className="p-3 bg-white rounded-xl border border-zinc-200 space-y-1">
                      <span className="text-[10px] font-semibold text-blue-600 uppercase tracking-wider block">
                        Commentaire / Observation :
                      </span>
                      <p className="text-xs text-zinc-700 leading-relaxed italic">
                        "{item.comment}"
                      </p>
                    </div>
                  ) : (
                    <p className="text-[11px] text-zinc-400 italic">
                      Aucun commentaire particulier laissé lors de cette exécution.
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-100 bg-zinc-50/80 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-xl text-xs font-bold transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
