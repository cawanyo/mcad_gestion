'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useConvexAuth } from 'convex/react';
import { useAuthActions } from '@convex-dev/auth/react';
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { AuthShell, authInputClass, authLabelClass, authButtonClass } from '@/components/auth/AuthShell';
import { PhoneInputWithCountry } from '@/components/ui';

export default function LoginPage() {
  const router = useRouter();
  const { signIn } = useAuthActions();
  const { isAuthenticated } = useConvexAuth();
  const [phone, setPhone] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signIn('phone-password', { phone, password, flow: 'signIn' });
      router.push('/dashboard');
    } catch {
      setError('Numéro de téléphone ou mot de passe incorrect.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Connexion"
      subtitle="Avec votre numéro de téléphone."
      footer={
        <>
          Nouveau membre ?{' '}
          <a href="/register" className="font-semibold text-blue-700 hover:underline underline-offset-4">
            Créer un compte
          </a>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate={false}>
        {error && (
          <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className={authLabelClass} htmlFor="login-phone">Téléphone</label>
          <PhoneInputWithCountry
            id="login-phone"
            value={phone}
            onChange={(fullPhone) => setPhone(fullPhone)}
            placeholder="6 12 34 56 78"
            required
          />
        </div>

        <div>
          <label className={authLabelClass} htmlFor="login-password">Mot de passe</label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${authInputClass} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800"
              aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={loading} className={authButtonClass}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
          <span>{loading ? 'Connexion…' : 'Se connecter'}</span>
        </button>
      </form>
    </AuthShell>
  );
}
