'use client';

import React from 'react';
import { X, Calendar, AlertCircle, CheckSquare, Repeat, Info } from 'lucide-react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { Id } from '../../../convex/_generated/dataModel';
import { adaptEvent, adaptChecklist } from '@/lib/convexAdapters';
import { convexErrorMessage } from '@/lib/convexErrors';
import { Pole, Event } from '@/types';

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  poles: Pole[];
  editingEvent?: any | null;
  // Which date to default the "Date" field to when creating a new event
  // (YYYY-MM-DD). Callers should pass a date within whatever month is
  // currently being viewed — otherwise this always defaults to today,
  // which silently creates the event in today's month even if the user
  // opened the form while browsing a different one, making the new event
  // look like it "didn't show up" on the calendar they were looking at.
  defaultDate?: string;
  // Receives the created/updated event straight from the API response
  // (or an array, for a recurring series) — callers use this to update
  // their own state immediately instead of relying solely on a follow-up
  // refetch to pick up the change.
  onEventCreated: (result?: any) => void;
}

export const EventModal: React.FC<EventModalProps> = ({
  isOpen,
  onClose,
  poles,
  editingEvent,
  defaultDate,
  onEventCreated
}) => {
  const todayStr = defaultDate || new Date().toISOString().split('T')[0];

  const [title, setTitle] = React.useState('Culte dominical');
  const [date, setDate] = React.useState(todayStr);
  const [startTime, setStartTime] = React.useState('09:30');
  const [endTime, setEndTime] = React.useState('12:30');
  const [location, setLocation] = React.useState('Temple Principal');
  const [description, setDescription] = React.useState('Culte de célébration et louange.');
  const [poleRequirements, setPoleRequirements] = React.useState<Record<string, number>>({});
  const [poleChecklists, setPoleChecklists] = React.useState<Record<string, string>>({});
  const allChecklistsRaw = useQuery(api.checklists.list, isOpen ? {} : 'skip');
  const allChecklists = React.useMemo(() => (allChecklistsRaw || []).map(adaptChecklist), [allChecklistsRaw]);

  // Recurrence state
  const [recurrenceRule, setRecurrenceRule] = React.useState<'NONE' | 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY'>('NONE');
  const [recurrenceCount, setRecurrenceCount] = React.useState<number>(4);
  const [loading, setLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const createEvent = useMutation(api.events.create);
  const updateEvent = useMutation(api.events.update);

  const wasOpenRef = React.useRef(false);

  React.useEffect(() => {
    if (isOpen) setErrorMessage(null);
  }, [isOpen]);

  // Initialize form state ONLY when modal first opens or editingEvent changes
  React.useEffect(() => {
    if (!isOpen) {
      wasOpenRef.current = false;
      return;
    }

    // Only run initialization on first open or if editingEvent changes
    if (wasOpenRef.current) return;
    wasOpenRef.current = true;

    if (editingEvent) {
      setTitle(editingEvent.title);
      setDescription(editingEvent.description || '');
      
      const start = new Date(editingEvent.startsAt);
      const end = new Date(editingEvent.endsAt);
      
      setDate(start.toISOString().split('T')[0]);
      setStartTime(start.toTimeString().slice(0, 5));
      setEndTime(end.toTimeString().slice(0, 5));
      setLocation(editingEvent.location || 'Temple Principal');
      setRecurrenceRule('NONE');

      const reqMap: Record<string, number> = {};
      (editingEvent.requirements || []).forEach((r: any) => {
        reqMap[r.poleId] = r.requiredCount;
      });
      setPoleRequirements(reqMap);

      const chkMap: Record<string, string> = {};
      (editingEvent.eventChecklists || []).forEach((ec: any) => {
        if (ec.checklist?.poleId) {
          chkMap[ec.checklist.poleId] = ec.checklistId;
        }
      });
      setPoleChecklists(chkMap);
    } else {
      setTitle('Culte dominical');
      setDescription('Culte de célébration et louange.');
      setDate(todayStr);
      setStartTime('09:30');
      setEndTime('12:30');
      setLocation('Temple Principal');
      setRecurrenceRule('NONE');
      setRecurrenceCount(4);

      const defaultReq: Record<string, number> = {};
      poles.forEach((p) => {
        defaultReq[p.id] = 2;
      });
      setPoleRequirements(defaultReq);
      setPoleChecklists({});
    }
  }, [isOpen, editingEvent, poles, todayStr]);

  if (!isOpen) return null;

  const handleQuotaChange = (poleId: string, delta: number) => {
    setPoleRequirements((prev) => {
      const current = prev[poleId] || 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [poleId]: next };
    });
  };

  const handlePoleChecklistChange = (poleId: string, checklistId: string) => {
    setPoleChecklists((prev) => {
      if (!checklistId) {
        const next = { ...prev };
        delete next[poleId];
        return next;
      }
      return { ...prev, [poleId]: checklistId };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    try {
      const startsAt = new Date(`${date}T${startTime}:00`).getTime();
      const endsAt = new Date(`${date}T${endTime}:00`).getTime();

      const requirements = Object.entries(poleRequirements)
        .filter(([_, count]) => count > 0)
        .map(([poleId, requiredCount]) => ({ poleId: poleId as Id<'poles'>, requiredCount }));

      const checklistIds = Object.values(poleChecklists).filter(Boolean) as Id<'checklists'>[];

      if (editingEvent) {
        const updated = await updateEvent({
          eventId: editingEvent.id as Id<'events'>,
          title,
          description,
          startsAt,
          endsAt,
          location,
          requirements,
          checklistIds
        });
        onEventCreated(adaptEvent(updated));
        onClose();
      } else {
        const created = await createEvent({
          title,
          description,
          startsAt,
          endsAt,
          location,
          requirements,
          checklistIds,
          recurrenceRule,
          recurrenceCount: recurrenceRule === 'NONE' ? 1 : recurrenceCount
        });
        onEventCreated(Array.isArray(created) ? created.map(adaptEvent) : adaptEvent(created));
        onClose();
      }
    } catch (err) {
      console.error(err);
      setErrorMessage(convexErrorMessage(err, editingEvent ? 'Erreur lors de la mise à jour de l\'événement' : 'Erreur lors de la création de l\'événement'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-zinc-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto font-sans">
      <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-zinc-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-white border-b border-zinc-200 text-zinc-900 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-900">
              <Calendar className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-zinc-900">
              {editingEvent ? 'Modifier le culte' : 'Nouveau culte'}
            </h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-zinc-100 text-zinc-400 hover:text-zinc-900 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Title */}
          <div>
            <label className="text-xs font-bold text-zinc-700 block mb-1">Titre de l'événement *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              placeholder="ex: Culte dominical, Soirée de louange..."
            />
          </div>

          {/* Date & Hours */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-zinc-700 block mb-1">Date {recurrenceRule !== 'NONE' ? '(1ère occurrence)' : ''} *</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-medium"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-zinc-700 block mb-1">Heure début *</label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-medium"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-zinc-700 block mb-1">Heure fin *</label>
              <input
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-medium"
              />
            </div>
          </div>

          {/* RECURRENCE SECTION (when creating) */}
          {!editingEvent && (
            <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-900">
                <Repeat className="w-4 h-4 text-blue-600" />
                <span>Récurrence</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-zinc-700 block mb-1">Type de récurrence</label>
                  <select
                    value={recurrenceRule}
                    onChange={(e) => setRecurrenceRule(e.target.value as any)}
                    className="w-full p-2 bg-white border border-zinc-200 rounded-xl text-xs font-medium"
                  >
                    <option value="NONE">Événement unique (1 fois)</option>
                    <option value="WEEKLY">Hebdomadaire (Chaque semaine - ex: dimanches)</option>
                    <option value="BIWEEKLY">Toutes les 2 semaines</option>
                    <option value="MONTHLY">Mensuel (Chaque mois)</option>
                  </select>
                </div>

                {recurrenceRule !== 'NONE' && (
                  <div>
                    <label className="text-[11px] font-bold text-zinc-700 block mb-1">Nombre d'occurrences à créer</label>
                    <select
                      value={recurrenceCount}
                      onChange={(e) => setRecurrenceCount(Number(e.target.value))}
                      className="w-full p-2 bg-white border border-zinc-200 rounded-xl text-xs font-medium"
                    >
                      <option value={4}>4 occurrences (~1 mois)</option>
                      <option value={8}>8 occurrences (~2 mois)</option>
                      <option value={12}>12 occurrences (~3 mois / Trimestre)</option>
                      <option value={24}>24 occurrences (~6 mois / Semestre)</option>
                      <option value={52}>52 occurrences (1 an complet)</option>
                    </select>
                  </div>
                )}
              </div>

              {recurrenceRule !== 'NONE' && (
                <div className="flex items-center gap-2 text-[11px] text-blue-700 bg-white/80 p-2.5 rounded-xl border border-blue-100">
                  <Info className="w-3.5 h-3.5 flex-shrink-0" />
                  <p>{recurrenceCount} cultes identiques seront créés.</p>
                </div>
              )}
            </div>
          )}

          {/* Lieu */}
          <div>
            <label className="text-xs font-bold text-zinc-700 block mb-1">Lieu *</label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-medium"
              placeholder="ex: Temple Principal, Salle Polyvalente"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-bold text-zinc-700 block mb-1">Description / Notes</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-medium"
              placeholder="Précisions sur le déroulement du culte..."
            />
          </div>

          {/* Quotas & Checklists par Pôle */}
          <div className="space-y-3 pt-3 border-t border-zinc-100">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-zinc-800">Besoins par pôle</h3>
              <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                {Object.values(poleRequirements).reduce((a, b) => a + b, 0)} STAR(S)
              </span>
            </div>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {poles.map((p) => {
                const count = poleRequirements[p.id] || 0;
                const poleAvailableChecklists = allChecklists.filter((c) => c.poleId === p.id);
                const selectedChecklistId = poleChecklists[p.id] || '';

                return (
                  <div
                    key={p.id}
                    className="p-3.5 bg-zinc-50 rounded-2xl border border-zinc-200/80 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-3 h-3 rounded-full flex-shrink-0"
                          style={{ backgroundColor: p.color || '#4f46e5' }}
                        />
                        <span className="text-xs font-bold text-zinc-900">{p.name}</span>
                      </div>

                      {/* Quota +/- */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleQuotaChange(p.id, -1)}
                          className="w-7 h-7 rounded-lg bg-white border border-zinc-200 text-zinc-600 flex items-center justify-center font-bold hover:bg-zinc-100 text-xs"
                        >
                          -
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-zinc-900">{count}</span>
                        <button
                          type="button"
                          onClick={() => handleQuotaChange(p.id, 1)}
                          className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center font-bold hover:bg-blue-100 text-xs"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Checklist selector for this pole */}
                    <div className="flex items-center gap-2 pt-1 border-t border-zinc-200/50">
                      <CheckSquare className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                      <div className="flex-1">
                        <select
                          value={selectedChecklistId}
                          onChange={(e) => handlePoleChecklistChange(p.id, e.target.value)}
                          className="w-full p-1.5 bg-white border border-zinc-200 rounded-lg text-[11px] font-medium text-zinc-700"
                        >
                          <option value="">-- Aucune checklist associée --</option>
                          {poleAvailableChecklists.map((chk) => (
                            <option key={chk.id} value={chk.id}>
                              {chk.title} ({chk.steps?.length || 0} étapes)
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Error banner */}
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl flex items-center justify-between">
              <span className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {errorMessage}
              </span>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="text-rose-400 hover:text-rose-700 text-xs font-bold ml-2"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="sr-only">Fermer</span>
              </button>
            </div>
          )}

          {/* Submit */}
          <div className="flex justify-end gap-2 pt-4 border-t border-zinc-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-zinc-600 hover:text-zinc-900 rounded-lg"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs disabled:opacity-50 flex items-center gap-1.5 transition-colors"
            >
              {loading ? (
                <span>Enregistrement...</span>
              ) : editingEvent ? (
                <span>Mettre à jour</span>
              ) : recurrenceRule !== 'NONE' ? (
                <>
                  <Repeat className="w-3.5 h-3.5" />
                  <span>Créer la série ({recurrenceCount} cultes)</span>
                </>
              ) : (
                <span>Créer le culte</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
