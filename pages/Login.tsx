import React, { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import Logo from '../components/Logo';
import { tr } from '../lib/lang';
import { SUMMER_BUDDY_UP_ENABLED } from '../lib/features';
import { byId } from '../data/volunteer';
import { supabase } from '../lib/supabase';
import { canStartNow, type Slot } from '../lib/volunteerLive';

// Where a sign-in lands when nothing else was requested. Summer Buddy Up was the
// draw while the cohort was running; off-season it goes to Circle of Friends itself.
const DEFAULT_RETURN_TO = SUMMER_BUDDY_UP_ENABLED ? '/circle-of-friends?tab=summer-buddy-up' : '/circle-of-friends';

const Login: React.FC = () => {
  const { loginWithGoogle, user, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Capture returnTo from URL query params or router state
  const returnTo = location.state?.returnTo || new URLSearchParams(location.search).get('returnTo');
  // Coming from a volunteer project? Name it, and offer the no-account path when it has one.
  const volOpp = (() => { const m = (returnTo || '').match(/^\/volunteer\?opp=([A-Za-z0-9]+)/); return m ? byId(m[1]) : undefined; })();
  // same live check as the project page: staff may have marked it full/closed or set a spot limit
  const [startNow, setStartNow] = useState(false);
  useEffect(() => {
    setStartNow(false); // never show a previous project's result while checking this one
    if (!volOpp) return;
    let alive = true;
    supabase.from('volunteer_slots').select('*').eq('opp_id', volOpp.id).maybeSingle()
      .then(({ data, error }) => { if (alive) setStartNow(!error && canStartNow(volOpp, (data || undefined) as Slot | undefined)); }, () => { if (alive) setStartNow(false); });
    return () => { alive = false; };
  }, [volOpp?.id]);
  
  useEffect(() => {
    window.scrollTo(0, 0);
    
    // Save returnTo so it persists through the OAuth redirect
    if (returnTo) {
      localStorage.setItem('authReturnTo', returnTo);
    }
    
    // If user is already logged in, redirect them
    if (user && !isLoading) {
      const destination = localStorage.getItem('authReturnTo') || '/dashboard';
      localStorage.removeItem('authReturnTo');
      localStorage.setItem('showDashboardPrompt', 'true');
      navigate(destination, { replace: true });
    }
  }, [user, isLoading, navigate, returnTo]);

  const handleGoogleAuth = async () => {
    // Ensure returnTo is saved before navigating away for OAuth
    if (returnTo && !localStorage.getItem('authReturnTo')) {
      localStorage.setItem('authReturnTo', returnTo);
    }
    await loginWithGoogle();
  };

  const isLocalhost = typeof window !== 'undefined' && (
    window.location.hostname === 'localhost' || 
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname.startsWith('192.168.') ||
    localStorage.getItem('abe_show_dev_panel') === 'true'
  );

  const simulateLogin = (role: 'admin' | 'head_coach') => {
    localStorage.setItem('abe_use_simulation', 'true');
    
    let email = '';
    let name = '';
    let id = '';

    if (role === 'head_coach') {
      email = 'headcoach@aariasblueelephant.org';
      name = 'Jane Headcoach';
      id = 'hc-user-id';
    } else if (role === 'admin') {
      email = 'admin@aariasblueelephant.org';
      name = 'Board Administrator';
      id = 'admin-user-id';
    }

    const mockSession = {
      user: {
        id,
        email,
        email_confirmed_at: new Date().toISOString(),
        user_metadata: {
          full_name: name,
          avatar_url: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=00AEEF&color=fff`
        }
      }
    };
    
    localStorage.setItem('abe_sim_session', JSON.stringify(mockSession));
    
    // Check if there was a returnTo path saved
    let returnTo = localStorage.getItem('authReturnTo') || DEFAULT_RETURN_TO;
    if (!returnTo.startsWith('/') || returnTo.startsWith('//')) {
      returnTo = DEFAULT_RETURN_TO;
    }
    localStorage.removeItem('authReturnTo');
    localStorage.setItem('showDashboardPrompt', 'true');
    
    // Hard reload/redirect to ensure session is fully crystallized in memory
    window.location.href = returnTo;
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
      <div className="w-full max-w-md space-y-8 bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl relative overflow-hidden">
        {/* Decorative blur */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-2 bg-gradient-to-r from-sky-400 to-sky-600"></div>

        <div className="text-center">
          <div className="mx-auto h-24 w-24 rounded-full bg-white p-2 flex items-center justify-center mb-6 shadow-2xl ring-4 ring-sky-500/20">
            <Logo className="h-full w-full" alt="Organization Logo" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {tr('Welcome', 'Te damos la bienvenida')}
          </h2>
          {volOpp ? (
            <div className="mt-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900 dark:border-sky-800 dark:bg-sky-900/20 dark:text-sky-200">
              <p className="font-semibold">{tr('Saving your spot for:', 'Guardando tu lugar en:')} {volOpp.emoji} {tr(volOpp.title[0], volOpp.title[1])}</p>
              <p className="mt-1 text-xs">{tr('After you sign in, a short form (about 2 minutes) saves your spot. Our volunteer team reviews it, and you can see its status in your dashboard.', 'Después de iniciar sesión, un formulario corto (unos 2 minutos) guarda tu lugar. Nuestro equipo de voluntariado lo revisa y puedes ver su estado en tu panel.')}</p>
            </div>
          ) : (
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {tr('Sign in or create an account to manage events, donations, and more.', 'Inicia sesión o crea una cuenta para gestionar eventos, donaciones y más.')}
            </p>
          )}
        </div>

        <div className="mt-8 space-y-6">
          <div className="flex flex-col gap-3">
            <Button
              type="button"
              variant="outline"
              fullWidth
              onClick={handleGoogleAuth}
              disabled={isLoading}
              className="relative flex items-center justify-center gap-3 bg-white hover:bg-slate-50 border-slate-300 text-slate-900 shadow-sm google-login-btn font-semibold"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.26.81-.58z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              {isLoading ? tr('Connecting...', 'Conectando...') : tr('Continue with Google', 'Continuar con Google')}
            </Button>
            {volOpp && startNow && (
              <Link to={`/volunteer/opportunities/${volOpp.id}#start`} className="text-center text-sm font-semibold text-sky-700 hover:underline dark:text-sky-300">
                {tr('Or just start without an account →', 'O empieza sin cuenta →')}
              </Link>
            )}

            {isLocalhost && (
              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                <p className="text-[10px] text-amber-600 dark:text-amber-400 font-black uppercase tracking-[0.15em] mb-2 text-center">
                  {tr('Local Simulation Bypass', 'Omisión de simulación local')}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => simulateLogin('admin')}
                    className="flex justify-center items-center py-2 px-3 text-xs font-bold text-slate-700 hover:text-slate-900 dark:text-slate-350 dark:hover:text-white bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/20 dark:hover:bg-amber-950/40 border border-amber-250 dark:border-amber-900/60 rounded-xl transition cursor-pointer"
                  >
                    {tr('Simulate Admin', 'Simular Administrador')}
                  </button>
                  <button
                    type="button"
                    onClick={() => simulateLogin('head_coach')}
                    className="flex justify-center items-center py-2 px-3 text-xs font-bold text-slate-700 hover:text-slate-900 dark:text-slate-350 dark:hover:text-white bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/20 dark:hover:bg-sky-950/40 border border-sky-250 dark:border-sky-900/60 rounded-xl transition cursor-pointer"
                  >
                    {tr('Simulate Coach', 'Simular Entrenador')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;