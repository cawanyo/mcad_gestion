'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useConvex, useConvexAuth, useQuery } from 'convex/react';
import { ConvexError } from 'convex/values';
import { useAuthActions } from '@convex-dev/auth/react';
import { api } from '../../../convex/_generated/api';
import { adaptPole } from '@/lib/convexAdapters';
import { User, Lock, Calendar, Check, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { PhoneInputWithCountry } from '@/components/ui';
import { AuthShell, authInputClass, authLabelClass, authButtonClass } from '@/components/auth/AuthShell';
import { Pole } from '@/types';

export default function RegisterPage() {
  const router = useRouter();
  const { signIn } = useAuthActions();
  const convex = useConvex();
  const { isAuthenticated } = useConvexAuth();
  const [firstName, setFirstName] = React.useState('');
  const [lastName, setLastName] = React.useState('');
  const [gender, setGender] = React.useState<'HOMME' | 'FEMME'>('HOMME');
  const [phone, setPhone] = React.useState('');
  const [birthDate, setBirthDate] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const polesRaw = useQuery(api.poles.list, {});
  const poles = React.useMemo(() => (polesRaw || []).map(adaptPole) as Pole[], [polesRaw]);
  const [selectedPoles, setSelectedPoles] = React.useState<string[]>([]);
  const [motivation, setMotivation] = React.useState('');
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, router]);

  const togglePole = (poleId: string) => {
    setSelectedPoles((prev) =>
      prev.includes(poleId) ? prev.filter((id) => id !== poleId) : [...prev, poleId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    if (!phone.trim()) {
      setError('Le numéro de téléphone est obligatoire.');
      return;
    }

    if (password.length < 4) {
      setError('Le mot de passe doit comporter au moins 4 caractères.');
      return;
    }

    setLoading(true);

    try {
      if (await convex.query(api.registration.isPhoneRegistered, { phone })) {
        setError('Ce numéro est déjà inscrit. Connectez-vous, ou demandez à un responsable de réinitialiser votre mot de passe.');
        return;
      }
      await signIn('phone-password', {
        firstName,
        lastName,
        gender,
        phone,
        birthDate,
        password,
        poleIds: selectedPoles,
        motivation,
        flow: 'signUp',
      });
      router.push('/dashboard');
    } catch (err) {
      // The auth library wraps authorize() errors; pull our message back out.
      const raw = err instanceof ConvexError && typeof err.data === 'string' ? err.data : String((err as Error)?.message ?? '');
      const msg = raw.match(/ConvexError: ([^\n]+)/)?.[1] ?? (err instanceof ConvexError ? raw : '');
      setError(msg || 'La création du compte a échoué. Vérifiez votre connexion et réessayez.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Inscription"
      subtitle="Un responsable validera votre compte."
      footer={
        <>
          Déjà inscrit ?{' '}
          <a href="/login" className="font-semibold text-blue-700 hover:underline underline-offset-4">
            Se connecter
          </a>
        </>
      }
    >
          {error && (
            <div role="alert" className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Nom & Prénom */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={authLabelClass}>Prénom</label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Prénom"
                    className={`${authInputClass} pl-10`}
                  />
                </div>
              </div>

              <div>
                <label className={authLabelClass}>Nom</label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Nom"
                    className={`${authInputClass} pl-10`}
                  />
                </div>
              </div>
            </div>

            {/* Sexe */}
            <div>
              <label className={authLabelClass}>Genre</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setGender('HOMME')}
                  className={`h-11 px-3 rounded-xl border text-sm font-medium flex items-center justify-center gap-1.5 transition-colors ${
                    gender === 'HOMME'
                      ? 'bg-blue-50 border-blue-500 text-blue-800 ring-1 ring-blue-500'
                      : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300'
                  }`}
                >
                  <span>Homme</span>
                  {gender === 'HOMME' && <Check className="w-3 h-3" />}
                </button>

                <button
                  type="button"
                  onClick={() => setGender('FEMME')}
                  className={`h-11 px-3 rounded-xl border text-sm font-medium flex items-center justify-center gap-1.5 transition-colors ${
                    gender === 'FEMME'
                      ? 'bg-blue-50 border-blue-500 text-blue-800 ring-1 ring-blue-500'
                      : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300'
                  }`}
                >
                  <span>Femme</span>
                  {gender === 'FEMME' && <Check className="w-3 h-3" />}
                </button>
              </div>
            </div>

            {/* Téléphone & Date de naissance */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={authLabelClass}>Téléphone</label>
                <PhoneInputWithCountry
                  value={phone}
                  onChange={(fullPhone) => setPhone(fullPhone)}
                  placeholder="6 12 34 56 78"
                  required
                />
              </div>

              <div>
                <label className={authLabelClass}>Date de naissance</label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className={`${authInputClass} pl-10`}
                  />
                </div>
              </div>
            </div>

            {/* Mot de passe */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={authLabelClass}>Mot de passe</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`${authInputClass} pl-10 pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800"
                    aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className={authLabelClass}>Confirmation</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`${authInputClass} pl-10 pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800"
                    aria-label={showConfirmPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Sélection des pôles */}
            {poles.length > 0 && (
              <div className="pt-4 border-t border-zinc-200 space-y-1.5">
                <label className={authLabelClass}>
                  Pôles souhaités <span className="font-normal text-zinc-500">(facultatif)</span>
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {poles.map((p) => {
                    const isSelected = selectedPoles.includes(p.id);
                    return (
                      <button
                        type="button"
                        key={p.id}
                        onClick={() => togglePole(p.id)}
                        className={`h-11 px-3 rounded-xl border text-sm text-left flex items-center justify-between transition-colors ${
                          isSelected
                            ? 'bg-blue-50 border-blue-500 text-blue-800 ring-1 ring-blue-500'
                            : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300'
                        }`}
                      >
                        <span className="truncate">{p.name}</span>
                        {isSelected && <Check className="w-4 h-4 text-blue-700 flex-shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`${authButtonClass} mt-2`}
            >
              <span>{loading ? 'Création…' : 'Créer mon compte'}</span>
            </button>
          </form>
    </AuthShell>
  );
}
