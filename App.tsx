// Main application entry point - Triggering redeploy 3 (Cache bust)
import React, { Suspense, lazy } from 'react';

/**
 * After a deploy, a tab that was already open still points at the old page files,
 * which no longer exist, so opening another page fails ("Failed to fetch
 * dynamically imported module"). Reload once to pick up the new version; the
 * session flag stops a reload loop if the failure is real (e.g. offline).
 */
const RELOAD_FLAG = 'abe.chunkReload';
function lazyReload<T extends React.ComponentType<any>>(load: () => Promise<{ default: T }>) {
  // a failed preload rejects here too, so this is the only handler; clear the guard only after a real module arrives
  return lazy(() => load().then(m => { if (m && m.default) sessionStorage.removeItem(RELOAD_FLAG); return m; }, err => {
    if (!sessionStorage.getItem(RELOAD_FLAG)) {
      sessionStorage.setItem(RELOAD_FLAG, '1');
      window.location.reload();
      return new Promise<{ default: T }>(() => {}); // wait for the reload
    }
    throw err;
  }));
}

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import Layout from './components/Layout';
import PermissionDenied from './pages/PermissionDenied';
import ProtectedRoute from './components/ProtectedRoute';
import Delight from './components/Delight';
import ParentalGate from './components/ParentalGate';
import ScrollToTop from './components/ScrollToTop';
import HomeScreenIdentity from './components/HomeScreenIdentity';
import RouteTitle from './components/RouteTitle';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { tr } from './lib/lang';
import { FESTIVAL_EVENT_PATH } from './lib/festival/store';

// Simple cache-buster to ensure mobile users get the latest scrolling fixes
const VersionWatcher = () => {
    React.useEffect(() => {
        const checkVersion = async () => {
            try {
                // Fetch current version from public/version.json
                const response = await fetch('/version.json?t=' + Date.now(), { cache: 'no-store' });
                const data = await response.json();
                const remoteVersion = data.version;
                const localVersion = localStorage.getItem('app_version');

                // a first visit already has the newest files: remember the version, don't reload
                // (reloading here made every new visitor load the page, and analytics, twice)
                if (remoteVersion && !localVersion) {
                    localStorage.setItem('app_version', remoteVersion);
                    return;
                }

                if (remoteVersion && remoteVersion !== localVersion) {
                    // [SENTRY] GUARD: Never refresh if we are currently landing with auth tokens
                    const hasAuthTokens = window.location.search.includes('userId') || window.location.hash.includes('userId');
                    
                    if (hasAuthTokens) {
                        console.warn('ABE: New version detected, but delaying refresh for Auth Handshake.');
                        localStorage.setItem('app_version', remoteVersion); // Silently update version so it doesn't loop
                        return;
                    }

                    console.log('ABE: New version detected, refreshing cache...', remoteVersion);
                    localStorage.setItem('app_version', remoteVersion);
                    // Force a hard reload to clear stubborn mobile cache
                    window.location.reload();
                }
            } catch (e) {
                // Silent fail if version file is missing during dev
            }
        };
        checkVersion();
    }, []);
    return null;
};

// Internal component to handle post-login redirects cleanly through React Router
/**
 * A stray double slash — aariasblueelephant.org//InclusionFestival/admin — does
 * not match any route, so the page renders as a bare header and footer with
 * nothing in between. It looks exactly like a broken build. Collapse repeated
 * slashes before the router ever sees the path.
 */
const SlashNormaliser = () => {
  React.useEffect(() => {
    const { pathname, search, hash } = window.location;
    const clean = pathname.replace(/\/{2,}/g, '/');
    if (clean !== pathname) window.history.replaceState(null, '', clean + search + hash);
  }, []);
  return null;
};

const AuthRedirector = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (user) {
      const returnTo = localStorage.getItem('authReturnTo');
      if (returnTo && returnTo !== '/') {
        localStorage.removeItem('authReturnTo');
        // Defer execution slightly to ensure Router is fully mounted and ready
        setTimeout(() => {
          navigate(returnTo, { replace: true });
        }, 100);
      }
    }
  }, [user, navigate]);

  return null;
};

// Component to handle external redirects (e.g. Google Forms)
const ExternalRedirect = ({ url, message = tr("Taking you to your destination...", "Llevándote a tu destino...") }: { url: string, message?: string }) => {
  React.useEffect(() => {
    window.location.replace(url);
  }, [url]);
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center bg-slate-50 dark:bg-brand-dark transition-colors duration-500">
      <div className="h-12 w-12 border-4 border-brand-cyan border-t-transparent rounded-full animate-spin mb-4"></div>
      <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">{tr('Redirecting you...', 'Redirigiéndote...')}</h2>
      <p className="text-slate-500 dark:text-slate-400 mt-2">{message}</p>
    </div>
  );
};

// Lazy load pages for better performance
const Home = lazyReload(() => import('./pages/Home'));
const About = lazyReload(() => import('./pages/About'));
const Events = lazyReload(() => import('./pages/Events'));
const EventDetails = lazyReload(() => import('./pages/EventDetails'));
const Plan2027 = lazyReload(() => import('./pages/Plan2027'));
const ImpactReport = lazyReload(() => import('./pages/ImpactReport'));
const Login = lazyReload(() => import('./pages/Login'));
const Join = lazyReload(() => import('./pages/Join'));
const Dashboard = lazyReload(() => import('./pages/Dashboard'));
const Donate = lazyReload(() => import('./pages/Donate'));
const Volunteer = lazyReload(() => import('./pages/Volunteer'));
const VolunteerOpportunities = lazyReload(() => import('./pages/VolunteerOpportunities'));
const VolunteerOpportunity = lazyReload(() => import('./pages/VolunteerOpportunity'));
const VolunteerFeedback = lazyReload(() => import('./pages/VolunteerFeedback'));
const VolunteerCertificate = lazyReload(() => import('./pages/VolunteerCertificate'));
const PrivacyPolicy = lazyReload(() => import('./pages/PrivacyPolicy'));
const WheelPage = lazyReload(() => import('./pages/WheelPage'));
const Resources = lazyReload(() => import('./pages/Resources'));
const Videos = lazyReload(() => import('./pages/Videos'));
const UnderstandingAutism = lazyReload(() => import('./pages/UnderstandingAutism'));
const Interventions = lazyReload(() => import('./pages/Interventions'));
const Screening = lazyReload(() => import('./pages/Screening'));
const CircleOfFriends = lazyReload(() => import('./pages/CircleOfFriends'));
const BelusWorld = lazyReload(() => import('./pages/BelusWorld'));
const Games = lazyReload(() => import('./pages/Games'));
const Playtest = lazyReload(() => import('./pages/Playtest'));
const Festival = lazyReload(() => import('./pages/Festival'));
const FestivalShopJoin = lazyReload(() => import('./pages/FestivalShopJoin'));
const FestivalPass = lazyReload(() => import('./pages/FestivalPass'));
const FestivalMyShop = lazyReload(() => import('./pages/FestivalMyShop'));
const FestivalRedeem = lazyReload(() => import('./pages/FestivalRedeem'));
const FestivalOnlineCode = lazyReload(() => import('./pages/FestivalOnlineCode'));
const FestivalPrintStory = lazyReload(() => import('./pages/FestivalPrintStory'));

// Loading fallback
const PageLoader = () => (
  <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center bg-slate-50 dark:bg-brand-dark transition-colors duration-500">
    <div className="relative mb-6">
      <div className="h-20 w-20 border-4 border-slate-200 dark:border-slate-800 rounded-full"></div>
      <div className="absolute top-0 left-0 h-20 w-20 border-4 border-brand-cyan border-t-transparent rounded-full animate-spin"></div>
      <div className="absolute inset-0 flex items-center justify-center">
        <img src="/logo.webp" alt="ABE" className="h-10 w-10 opacity-70 animate-pulse" />
      </div>
    </div>
    <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-2">{tr('Creating an Inclusive World', 'Creando un Mundo Inclusivo')}</h2>
    <p className="text-slate-500 dark:text-slate-400 max-w-xs mx-auto animate-pulse">{tr('Making sure everything is perfect for you...', 'Asegurándonos de que todo esté perfecto para ti...')}</p>
  </div>
);

const App: React.FC = () => {
  return (
    <AuthProvider>
      <DataProvider>
        <Router>
          <VersionWatcher />
          <ScrollToTop />
          <HomeScreenIdentity />
          <RouteTitle />
          <SlashNormaliser />
          <Layout>
            <Suspense fallback={<PageLoader />}>
              <AuthRedirector />
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/events" element={<Events />} />
                <Route path="/events/2027" element={<Plan2027 />} />
                <Route path="/impact-report" element={<ImpactReport />} />
                <Route path="/impactreport" element={<Navigate to="/impact-report" replace />} />
                <Route path="/report" element={<Navigate to="/impact-report" replace />} />
                <Route path="/events/:id" element={<EventDetails />} />
                <Route path="/login" element={<Login />} />
                <Route path="/join" element={<Join />} />
                <Route path="/signup" element={<Navigate to="/login" replace />} />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route path="/permission-denied" element={<PermissionDenied />} />
                <Route path="/donate" element={<Donate />} />
                <Route path="/volunteer" element={<Volunteer />} />
                {/* public catalog of volunteer projects (no sign-in to browse) */}
                <Route path="/volunteer/opportunities" element={<VolunteerOpportunities />} />
                <Route path="/volunteer/opportunities/:id" element={<VolunteerOpportunity />} />
                <Route path="/volunteer/feedback" element={<VolunteerFeedback />} />
                <Route path="/volunteer/certificate" element={<VolunteerCertificate />} />
                <Route path="/opportunities" element={<Navigate to="/volunteer/opportunities" replace />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/wheel" element={<WheelPage />} />
                <Route path="/resources" element={<Resources />} />
                <Route path="/resources/understanding" element={<UnderstandingAutism />} />
                <Route path="/resources/interventions" element={<Interventions />} />
                <Route path="/resources/screening" element={<Screening />} />
                <Route path="/circle-of-friends" element={<CircleOfFriends />} />
                <Route path="/videos" element={<Videos />} />
                <Route path="/games" element={<Games />} />

                {/* Inclusion Festival & Resource Fair — November offers, redeemed by QR */}
                <Route path="/InclusionFestival" element={<Festival />} />
                <Route path="/InclusionFestival/join" element={<FestivalShopJoin />} />
                {/* Young Founders: the festival page on its kids' tab, and the kids' sign-up form */}
                <Route path="/InclusionFestival/youngfounders" element={<Festival />} />
                <Route path="/InclusionFestival/youngfounders/join" element={<FestivalShopJoin />} />
                <Route path="/InclusionFestival/pass" element={<FestivalPass />} />
                <Route path="/InclusionFestival/myshop" element={<FestivalMyShop />} />
                {/* online offers: no counter to scan, so a personal code instead */}
                <Route path="/InclusionFestival/code/:shopId" element={<FestivalOnlineCode />} />
                {/* the QR on a shop's counter sign — kept short so the code stays easy to scan */}
                <Route path="/r/:token" element={<FestivalRedeem />} />
                {/* unlisted story post (4over4 promotion) — not linked from the navbar */}
                <Route path="/InclusionFestival/printing" element={<FestivalPrintStory />} />
                {/* the old till-screen link now lives on the shop owner's own page */}
                <Route path="/InclusionFestival/shop" element={<Navigate to="/InclusionFestival/myshop" replace />} />
                {/* the festival admin lives in the dashboard, not on its own page */}
                <Route path="/InclusionFestival/admin" element={<Navigate to="/dashboard?view=festival" replace />} />
                {/* aliases: a short link volunteers can read out loud, plus
                    lower-case and older spellings so no printed link ever dies */}
                {/* older Young Founders links land on the kids' tab */}
                <Route path="/youngfounders" element={<Navigate to="/InclusionFestival/youngfounders" replace />} />
                <Route path="/young-founders" element={<Navigate to="/InclusionFestival/youngfounders" replace />} />
                <Route path="/InclusionFestival/young-founders" element={<Navigate to="/InclusionFestival/youngfounders" replace />} />
                <Route path="/f" element={<Navigate to="/InclusionFestival" replace />} />
                {/* the festival day's event page: a short link that survives being pasted anywhere */}
                <Route path="/festivalday" element={<Navigate to={FESTIVAL_EVENT_PATH} replace />} />
                {/* families signing up for the festival day itself (the event page);
                    /InclusionFestival/join is for businesses */}
                <Route path="/InclusionFestival/signup" element={<Navigate to={FESTIVAL_EVENT_PATH} replace />} />
                <Route path="/InclusionFestival/signup.html" element={<Navigate to={FESTIVAL_EVENT_PATH} replace />} />
                <Route path="/InclusionFestival/register" element={<Navigate to={FESTIVAL_EVENT_PATH} replace />} />
                {/* the WhatsApp community, by a short address printed on business cards —
                    change the group link here and every card already out still works */}
                <Route path="/whatsapp" element={<ExternalRedirect url="https://chat.whatsapp.com/DTkgqjIUQRCALOPWCtvnFe" message={tr('Opening our WhatsApp community… 💬', 'Abriendo nuestra comunidad de WhatsApp… 💬')} />} />
                <Route path="/inclusionfestival" element={<Navigate to="/InclusionFestival" replace />} />
                <Route path="/festival" element={<Navigate to="/InclusionFestival" replace />} />
                <Route path="/festival/shops/join" element={<Navigate to="/InclusionFestival/join" replace />} />
                <Route path="/festival/admin" element={<Navigate to="/dashboard?view=festival" replace />} />
                <Route path="/playtest" element={<Playtest />} />
                <Route path="/nelus-world" element={<BelusWorld />} />
                {/* aliases: old link + likely spelling both land on the game */}
                <Route path="/belus-world" element={<Navigate to="/nelus-world" replace />} />
                <Route path="/nilus-world" element={<Navigate to="/nelus-world" replace />} />
                <Route path="/buddy" element={<Navigate to="/circle-of-friends" replace />} />
                <Route path="/story" element={<Navigate to="/?share=story" replace />} />

                {/* Short game links — aariasblueelephant.org/1, /2, … */}
                <Route path="/1" element={<ExternalRedirect url="/elly-tubbies/index.html" message={tr("Loading Aaria's Elly-Tubbies… 🐘☀️", "Cargando Aaria's Elly-Tubbies… 🐘☀️")} />} />
                <Route path="/2" element={<ExternalRedirect url="/blockcraft/index.html" message={tr("Loading Aaria's Block Craft 3D… 🧱🌈", "Cargando Aaria's Block Craft 3D… 🧱🌈")} />} />
                <Route path="/3" element={<Navigate to="/nelus-world" replace />} />
                <Route path="/4" element={<ExternalRedirect url="/roadsafety/index.html" message={tr("Loading Aaria's Road Safety Heroes… 🚲", "Cargando Aaria's Road Safety Heroes… 🚲")} />} />
                <Route path="/5" element={<ExternalRedirect url="/doughlab/index.html" message={tr("Loading Aaria's Dough Lab… 🍪", "Cargando Aaria's Dough Lab… 🍪")} />} />
                <Route path="/6" element={<ExternalRedirect url="/magnetblocks/index.html" message={tr("Loading Aaria's Magnet Blocks… 🧲🧱", "Cargando Aaria's Magnet Blocks… 🧲🧱")} />} />
                <Route path="/7" element={<ExternalRedirect url="/helpinghands/index.html" message={tr("Loading Aaria's Helping Hands… 🖐️💙", "Cargando Aaria's Helping Hands… 🖐️💙")} />} />
                <Route path="/8" element={<ExternalRedirect url="/grocery/index.html" message={tr("Loading Aaria's Grocery Store… 🛒🍎", "Cargando Aaria's Grocery Store… 🛒🍎")} />} />
                <Route path="/9" element={<ExternalRedirect url="/dayplanner/index.html" message={tr("Loading Aaria's Day Planner… 📅🌅", "Cargando Aaria's Day Planner… 📅🌅")} />} />
                <Route path="/10" element={<ExternalRedirect url="/feelings/index.html" message={tr("Loading Aaria's Feelings Faces… 🎭", "Cargando Aaria's Feelings Faces… 🎭")} />} />
                <Route path="/11" element={<ExternalRedirect url="/rhythm/index.html" message={tr("Loading Aaria's Rhythm & Calm… 🎵", "Cargando Aaria's Rhythm & Calm… 🎵")} />} />
                <Route path="/12" element={<ExternalRedirect url="/flying/index.html" message={tr("Loading Aaria's Flying Elephant… 🐘☁️", "Cargando Aaria's Flying Elephant… 🐘☁️")} />} />
                <Route path="/13" element={<ExternalRedirect url="/softball/index.html" message={tr("Loading Aaria's Softball Stars… 🥎🧤", "Cargando Aaria's Softball Stars… 🥎🧤")} />} />

                {/* External Redirects */}
                <Route path="/inclusion" element={<ExternalRedirect url="https://forms.gle/mCtYLoiJa3j1Ztqe9" message={tr("Taking you to our inclusion form.", "Llevándote a nuestro formulario de inclusión.")} />} />
                <Route path="/RSVP" element={<ExternalRedirect url="https://docs.google.com/forms/d/e/1FAIpQLSeanyQe-RaswGQ_jIti8PLquRKMjcQokBHt6-rZZXbkSQR7eg/viewform?usp=sharing&ouid=102650340016089261237" message={tr("Taking you to the RSVP form.", "Llevándote al formulario de RSVP.")} />} />
                <Route path="/rsvp" element={<ExternalRedirect url="https://docs.google.com/forms/d/e/1FAIpQLSeanyQe-RaswGQ_jIti8PLquRKMjcQokBHt6-rZZXbkSQR7eg/viewform?usp=sharing&ouid=102650340016089261237" message={tr("Taking you to the RSVP form.", "Llevándote al formulario de RSVP.")} />} />
                <Route path="/softball" element={<ExternalRedirect url="https://forms.gle/Ec5Y5N3uE7URZeE79" message={tr("Taking you to the Softball form.", "Llevándote al formulario de Softball.")} />} />
              </Routes>
            </Suspense>
          </Layout>
          <Delight />
          <ParentalGate />
        </Router>
      </DataProvider>
    </AuthProvider>
  );
};

export default App;