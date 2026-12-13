'use client';

import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ExternalLink, Phone, Mail, Sun, Moon, HeartPulse, UserCircle, LogIn, LogOut, LayoutDashboard, Stars, Mountain, Home, Heart, ChevronRight, Gamepad2, GraduationCap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import StickerIcon from './StickerIcon';
import Button from './Button';
import Logo from './Logo';
import DonationQR from './DonationQR';
import { useAuth } from '../context/AuthContext';
import { tr, toggleLang, langLabel, isEs } from '../lib/lang';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  // Handle theme initialization and toggle
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // 1. Check localStorage for saved preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      return savedTheme === 'dark';
    }

    // 2. Fallback to time-based default (7 PM - 7 AM is dark)
    const hour = new Date().getHours();
    return hour >= 19 || hour < 7;
  });

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [showDashboardPrompt, setShowDashboardPrompt] = useState(false);
  const { user, logout, isBoard } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // Check if we should show the dashboard prompt
    // User requested to show it on every refresh, not just first sign-in
    // not on the festival screens: a family is standing at a shop counter with
    // the redeem button or their code on screen, and the toast would sit on it
    const atCounter = location.pathname.startsWith('/r/') || location.pathname.startsWith('/InclusionFestival');
    if (user && location.pathname !== '/dashboard' && !atCounter) {
      const timer = setTimeout(() => setShowDashboardPrompt(true), 1500); // Wait 1.5s for page to settle
      
      const hideTimer = setTimeout(() => {
        setShowDashboardPrompt(false);
      }, 10000); // Show for 10s
      
      return () => {
        clearTimeout(timer);
        clearTimeout(hideTimer);
      };
    } else {
      setShowDashboardPrompt(false);
    }
  }, [user, location.pathname]);

  const handleLogout = async () => {
    await logout();
    setIsProfileOpen(false);
    navigate('/');
  };

  // Handle theme application and persistence
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  // When clicking a link to the current page, React Router doesn't trigger a navigation event
  // that would normally fire ScrollToTop. This ensures we scroll up if already there.
  const handleNavClick = (path: string, e: React.MouseEvent) => {
    /* The Games tab goes through sign-in first. Bringing families into an
       account is the point of the tab — Login carries returnTo and drops them
       straight onto /games once they are in, so the trip costs one tap and they
       still land where they were headed.

       Typing /games still works, and the games themselves are still free and
       account-free. A nudge, not a gate. */
    if (path === '/games' && !user) {
      e.preventDefault();
      setIsOpen(false);
      navigate('/login', { state: { returnTo: '/games' } });
      return;
    }
    if (location.pathname === path) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setIsOpen(false);
    }
  };

  // Five tabs. Pages that used to be tabs of their own now live under one, and
  // light it up: Circle of Friends + Get Involved under Events; Resources (and
  // its guides) under the Learning Center, which opens on the videos.
  const navLinks: { name: string; path: string; icon: any; color: string; also?: string[] }[] = [
    { name: tr('Home', 'Inicio'), path: '/', icon: Home, color: '#0ea5e9' },
    { name: tr('Our Story', 'Nuestra Historia'), path: '/about', icon: Heart, color: '#f43f5e' },
    { name: tr('Events', 'Eventos'), path: '/events', icon: Stars, color: '#8b5cf6', also: ['/events/', '/circle-of-friends', '/volunteer'] },
    { name: tr('Games', 'Juegos'), path: '/games', icon: Gamepad2, color: '#ec4899' },
    { name: tr('Learning Center', 'Centro de Aprendizaje'), path: '/videos', icon: GraduationCap, color: '#14b8a6', also: ['/resources'] },
  ];

  const isActive = (path: string) => {
    if (location.pathname === path) return true;
    const link = navLinks.find(l => l.path === path);
    return !!link?.also?.some(prefix => location.pathname.startsWith(prefix));
  };

  return (
    <header className="sticky top-0 w-full z-50 transition-all duration-300">

      <nav className="w-full border-b border-sky-800/10 dark:border-sky-800/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl transition-colors">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10">
          <div className="flex min-h-[90px] lg:h-24 items-center justify-between py-4 lg:py-0">
            {/* Zone 1: Identity (Logo & QR) */}
            <div className="flex items-center gap-4 sm:gap-6 flex-1 justify-start relative">
              <Link id="elephant-mascot" to="/" onClick={(e) => handleNavClick('/', e)} className="flex flex-col items-center gap-2 shrink-0 group relative z-10 -mt-1.5">
                <div className="relative">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-16 sm:w-48 sm:w-56 h-24 pointer-events-none z-30 overflow-visible transition-transform duration-500 group-hover:scale-105">
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 100 40" fill="none">
                      <defs>
                        <linearGradient id="iridescent-flow" x1="0%" y1="0%" x2="200%" y2="0%">
                          <stop offset="0%" stopColor="#10b981" />
                          <stop offset="25%" stopColor="#14b8a6" />
                          <stop offset="50%" stopColor="#8b5cf6" />
                          <stop offset="75%" stopColor="#f59e0b" />
                          <stop offset="100%" stopColor="#10b981" />
                          <animate attributeName="x1" values="0%;-100%" dur="3s" repeatCount="indefinite" />
                          <animate attributeName="x2" values="200%;100%" dur="3s" repeatCount="indefinite" />
                        </linearGradient>
                        <filter id="subtle-glow" x="-50%" y="-50%" width="200%" height="200%">
                          <feGaussianBlur stdDeviation="1" result="blur" />
                          <feComposite in="SourceGraphic" in2="blur" operator="over" />
                        </filter>
                      </defs>
                      <path d="M 25 20 C 10 20, 10 35, 25 35 C 40 35, 50 20, 50 20 C 50 20, 60 5, 75 5 C 90 5, 90 20, 75 20 C 60 20, 50 35, 50 35 C 50 35, 40 20, 25 20 Z" stroke="url(#iridescent-flow)" strokeOpacity="0.25" strokeWidth="1" strokeLinecap="round" filter="url(#subtle-glow)" className="transition-all duration-700 group-hover:strokeOpacity-45" />
                      <path d="M 25 35 C 40 35, 50 20, 50 20 C 50 20, 60 20, 75 20" stroke="url(#iridescent-flow)" strokeOpacity="0.55" strokeWidth="1.5" strokeLinecap="round" filter="url(#subtle-glow)" className="group-hover:strokeOpacity-85 transition-opacity duration-700" />
                      <path d="M 75 20 C 130 20, 160 20, 260 20" stroke="url(#iridescent-flow)" strokeWidth="1" strokeOpacity="0.55" strokeLinecap="round" className="opacity-45 xl:opacity-65 group-hover:opacity-100 transition-opacity duration-700 delay-100 stroke-dasharray-[160] stroke-dashoffset-0 group-hover:animate-[dash_2s_linear]" filter="url(#subtle-glow)" />
                    </svg>
                  </div>
                  <div className="relative z-10 h-16 w-16 sm:h-20 sm:w-20 lg:h-14 lg:w-14 rounded-2xl bg-white p-1.5 flex items-center justify-center shadow-lg border border-slate-200 dark:border-none group-hover:scale-105 transition-transform duration-300 group-hover:shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                    <Logo src="/logo.webp" className="h-full w-full relative z-10" alt="Organization Logo" />
                  </div>
                </div>
                <span className="font-bold text-slate-800 dark:text-white text-xs sm:text-sm lg:text-xs tracking-tight whitespace-nowrap z-10 relative mt-1 lg:mt-0.5 text-center sm:text-left hidden xs:block">Aaria's Blue Elephant</span>
              </Link>

              {/* Navbar QR Code CTA */}
              <div className="hidden xl:flex flex-col items-center gap-1.5 pl-4 sm:pl-6 border-l border-slate-200 dark:border-slate-800 shrink-0">
                <a href="https://www.zeffy.com/en-US/donation-form/aariasblueelephant" target="_blank" rel="noopener noreferrer" className="group relative shrink-0" title={tr('Make a donation', 'Haz una donación')}>
                  <div className="absolute -inset-2 bg-sky-500/40 rounded-2xl blur-md opacity-0 group-hover:opacity-100 transition duration-500 group-hover:duration-200 animate-pulse"></div>
                  <div className="relative z-10 h-16 w-16 sm:h-20 sm:w-20 lg:h-[68px] lg:w-[68px] bg-white rounded-2xl border-2 border-sky-500/40 shadow-[0_0_20px_rgba(14,165,233,0.2)] group-hover:shadow-[0_0_25px_rgba(14,165,233,0.5)] transition-all duration-300 ring-4 ring-sky-500/10 group-hover:ring-sky-500 overflow-hidden flex items-center justify-center">
                    {/* The Actual QR Code */}
                    <img
                      src="https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=https://www.zeffy.com/en-US/donation-form/aariasblueelephant&margin=2"
                      alt={tr('Donation QR code', 'Código QR para donar')}
                      className="w-full h-full object-contain relative z-20"
                      loading="lazy"
                      decoding="async"
                    />

                    {/* Scanning Animation */}
                    <div className="absolute top-0 left-0 w-full h-[2px] bg-sky-400 shadow-[0_0_12px_#0ea5e9,0_0_20px_#0ea5e9] animate-[scan_2.5s_ease-in-out_infinite] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50"></div>

                    {/* Restored Frosted Glass Overlay */}
                    <div className="absolute inset-0 flex items-center justify-center bg-transparent backdrop-blur-[2px] transition-all duration-500 group-hover:opacity-0 group-hover:backdrop-blur-none z-30 ring-inset ring-1 ring-white/5 text-slate-800">
                      {/* Horizontal Strip */}
                      <div className="w-full bg-white/90 dark:bg-slate-800/90 py-1.5 shadow-lg border-y border-slate-200/50 dark:border-slate-700/50 transform transition-transform group-hover:scale-95 flex flex-col items-center justify-center">
                        <span className="font-sans font-black uppercase text-slate-900 dark:text-white tracking-[0.1em] text-[10px] lg:text-[8px] leading-none">
                          {tr('CLICK OR SCAN', 'TOCA O ESCANEA')}
                        </span>
                      </div>
                    </div>
                  </div>
                </a>
                <a href="https://www.zeffy.com/en-US/donation-form/aariasblueelephant" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center select-none cursor-pointer mt-1">
                  <span className="font-bold text-slate-800 dark:text-white text-sm sm:text-base lg:text-xs tracking-tight whitespace-nowrap hover:text-sky-600 dark:hover:text-sky-400 transition-colors">Signify Impact</span>
                </a>
              </div>
            </div>

            {/* Vertical Divider 1 */}
            <div className="hidden min-[1440px]:block w-px h-8 bg-slate-200 dark:bg-white/10 mx-4"></div>

            {/* Zone 2: Navigation Links */}
            <div className="hidden lg:flex flex-none justify-center shrink-0 min-w-0 mx-auto">
              <div className="flex items-center gap-2 xl:gap-3 min-[1440px]:gap-5 min-[1900px]:gap-8 px-0 min-[1440px]:px-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    to={link.path}
                    onClick={(e) => handleNavClick(link.path, e)}
                    className={`group/nav rounded-2xl px-2 min-[1440px]:px-3 min-[1900px]:px-5 py-2 transition-all flex flex-col items-center gap-2 hover:bg-sky-50/50 dark:hover:bg-slate-800/50 ${isActive(link.path)
                      ? 'text-sky-600 dark:text-sky-400'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                  >
                    <StickerIcon
                      icon={link.icon}
                      size={24}
                      color={isActive(link.path) ? link.color : '#94a3b8'}
                      className="transition-all"
                    />
                    <span className="hidden xl:block text-[9px] min-[1900px]:text-[11px] font-black uppercase tracking-[0.05em] min-[1900px]:tracking-[0.15em]" title={link.name}>{link.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Vertical Divider 2 */}
            <div className="hidden min-[1440px]:block w-px h-8 bg-slate-200 dark:bg-white/10 mx-4"></div>

            {/* Zone 3: Utilities & Donate Tagline */}
            <div className="hidden lg:flex flex-1 justify-end items-center gap-2 min-[1440px]:gap-3">
              {/* Auth Section - Only visible when signed in */}
              <div className="flex items-center gap-3 mr-2">
                {user && (
                  <div className="flex flex-col items-center gap-1.5 min-w-0">
                    <div className="relative">
                      <button
                        onClick={() => setIsProfileOpen(!isProfileOpen)}
                        className="flex items-center justify-center h-10 w-10 rounded-full ring-2 ring-sky-500/20 hover:ring-sky-500/50 transition-all overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0"
                      >
                        {user.avatar ? (
                          <img
                            src={user.avatar}
                            alt={user.name}
                            className="h-full w-full object-cover"
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <UserCircle className="h-6 w-6 text-slate-400" />
                        )}
                      </button>

                      {isProfileOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-2 z-50">
                          <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700 mb-1">
                            <p className="font-bold text-slate-800 dark:text-white truncate">{user.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                          </div>
                          <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 font-medium transition-colors"
                          >
                            <LogOut className="h-4 w-4" /> {tr('Sign Out', 'Cerrar sesión')}
                          </button>
                        </div>
                      )}
                    </div>
                    {/* Always Visible Dashboard Link */}
                    <Link
                      to="/dashboard"
                      className="flex items-center gap-1 text-[10px] font-bold text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 transition-colors uppercase tracking-tight"
                    >
                      <LayoutDashboard className="h-3 w-3" /> {isBoard ? tr('Admin Dashboard', 'Panel de administración') : tr('Dashboard', 'Panel')}
                    </Link>
                  </div>
                )}
                {/* Signed out: the ONLY way into /login from the nav. Without this the
                    login page is unreachable unless you guess the URL or land on a
                    protected route — families never find it. */}
                {!user && (
                  <Link
                    to="/login"
                    className="flex items-center gap-2 px-4 lg:px-5 py-2.5 lg:py-3 rounded-full border-2 border-sky-600 dark:border-sky-400 text-sky-700 dark:text-sky-300 hover:bg-sky-600 hover:text-white dark:hover:bg-sky-500 dark:hover:text-white font-bold text-xs lg:text-sm tracking-wide transition-all hover:scale-105 shadow-sm whitespace-nowrap"
                  >
                    <LogIn className="h-4 w-4 shrink-0" /> {tr('Sign In', 'Iniciar sesión')}
                  </Link>
                )}
              </div>

              <div className="flex flex-col items-center gap-1 shrink-0">
                <a href="https://www.zeffy.com/en-US/donation-form/aariasblueelephant" target="_blank" rel="noopener noreferrer" className="shrink-0 group">
                  <span className="px-5 lg:px-6 py-2.5 lg:py-3 rounded-full bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs lg:text-sm tracking-wide transition-all group-hover:scale-105 shadow-md flex items-center gap-2 whitespace-nowrap">
                    {tr('Donate', 'Dona')} <span className="hidden min-[1900px]:inline">{tr('for the Cause', 'por la causa')}</span> <HeartPulse className="h-4 w-4 shrink-0" />
                  </span>
                </a>
                <div className="hidden min-[1900px]:flex flex-col items-center leading-tight">
                  <span className="font-bold text-slate-500 dark:text-slate-400 text-[9px] xl:text-[11px] tracking-tight whitespace-nowrap uppercase">
                    {tr('100% Free. Fully Inclusive.', '100% gratis. Totalmente inclusivo.')}
                  </span>
                  <span className="font-bold text-slate-500 dark:text-slate-400 text-[9px] xl:text-[11px] tracking-tight whitespace-nowrap uppercase">
                    {tr('All Welcome', 'Todos son bienvenidos')}
                  </span>
                </div>
              </div>

              {/* Language Toggle - Desktop */}
              <div className="flex items-center pl-1 border-l border-slate-200 dark:border-slate-800 ml-1">
                <button
                  onClick={toggleLang}
                  className="px-2 py-2 rounded-full text-[11px] font-black uppercase tracking-wide text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-50/50 dark:hover:bg-slate-800/50 transition-colors whitespace-nowrap"
                  aria-label={tr('Switch language to Spanish', 'Cambiar idioma a inglés')}
                  title={tr('Ver el sitio en español', 'View this site in English')}
                >
                  <span className="hidden min-[1900px]:inline">{langLabel()}</span>
                  <span className="min-[1900px]:hidden">🌐 {isEs() ? 'EN' : 'ES'}</span>
                </button>
              </div>

              {/* Theme Toggle Slider - Desktop */}
              <div className="flex items-center pl-1 border-l border-slate-200 dark:border-slate-800 ml-1">
                <button
                  onClick={toggleTheme}
                  className="group relative inline-flex h-9 w-16 flex-shrink-0 cursor-pointer items-center justify-center rounded-full p-1 transition-all duration-500 ease-in-out bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-inner overflow-hidden shrink-0"
                  aria-label={tr('Toggle light or dark theme', 'Cambiar tema claro u oscuro')}
                  title="Toggle Theme"
                >
                  <div className="absolute inset-0 flex items-center justify-between px-2.5 pointer-events-none opacity-40 transition-opacity group-hover:opacity-100">
                    <Mountain className={`h-3 w-3 text-slate-400 transition-all duration-500 transform ${isDarkMode ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`} />
                    <Stars className={`h-3.5 w-3.5 text-sky-400 transition-all duration-500 transform ${!isDarkMode ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`} />
                  </div>
                  <div className={`flex h-7 w-7 items-center justify-center rounded-full bg-white dark:bg-slate-900 shadow-lg transform transition-all duration-500 ease-in-out z-10 ${isDarkMode ? 'translate-x-3.5' : '-translate-x-3.5'}`}>
                    {isDarkMode ? (
                      <Sun className="h-4 w-4 text-amber-500" />
                    ) : (
                      <Moon className="h-4 w-4 text-sky-600" />
                    )}
                  </div>
                </button>
              </div>
            </div>

            {/* Mobile Actions Container */}
            <div className="flex lg:hidden items-center gap-3">
              {/* Language Toggle - Mobile */}
              <button
                onClick={toggleLang}
                className="flex h-10 items-center justify-center rounded-xl px-2 text-[10px] font-black uppercase tracking-wide bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-all active:scale-95 shadow-sm whitespace-nowrap"
                aria-label={tr('Switch language to Spanish', 'Cambiar idioma a inglés')}
              >
                {langLabel()}
              </button>
              {/* Dashboard Shortcut - Mobile */}
              {user && (
                <Link
                  to="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800 transition-all active:scale-95 shadow-sm"
                  aria-label={isBoard ? "Admin Dashboard" : "Dashboard"}
                >
                  <LayoutDashboard className="h-5 w-5" />
                </Link>
              )}
              {/* Sign In - Mobile. Icon-only below sm and hidden entirely under 360px:
                  measured, a visible label here shoves the hamburger off-screen (in
                  Spanish "Iniciar sesión" pushes it to x=398 on a 390px phone, so the
                  menu vanishes). Icon-only costs zero width at >=360px. Phones get the
                  full labelled entry at the top of the drawer instead. */}
              {!user && (
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="hidden min-[360px]:flex h-10 items-center justify-center gap-1.5 rounded-xl px-2.5 bg-sky-600 text-white border border-sky-700 transition-all active:scale-95 shadow-sm"
                  aria-label={tr('Sign In', 'Iniciar sesión')}
                >
                  <LogIn className="h-5 w-5 shrink-0" />
                  <span className="hidden sm:inline text-xs font-black uppercase tracking-wide whitespace-nowrap">{tr('Sign In', 'Iniciar sesión')}</span>
                </Link>
              )}
              {/* Theme Toggle Slider - Mobile */}
              <button
                onClick={toggleTheme}
                className="group relative inline-flex h-8 w-14 flex-shrink-0 cursor-pointer items-center justify-center rounded-full p-1 transition-all duration-500 ease-in-out bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-inner overflow-hidden shrink-0"
                aria-label={tr('Toggle light or dark theme', 'Cambiar tema claro u oscuro')}
              >
                <div className="absolute inset-0 flex items-center justify-between px-2 pointer-events-none opacity-40">
                  <Mountain className={`h-2.5 w-2.5 text-slate-400 transition-all duration-500 transform ${isDarkMode ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`} />
                  <Stars className={`h-3 w-3 text-sky-400 transition-all duration-500 transform ${!isDarkMode ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`} />
                </div>
                <div className={`flex h-6 w-6 items-center justify-center rounded-full bg-white dark:bg-slate-900 shadow-lg transform transition-all duration-500 ease-in-out z-10 ${isDarkMode ? 'translate-x-[11px]' : '-translate-x-[11px]'}`}>
                  {isDarkMode ? (
                    <Sun className="h-3.5 w-3.5 text-amber-500" />
                  ) : (
                    <Moon className="h-3.5 w-3.5 text-sky-600" />
                  )}
                </div>
              </button>

              {/* Mobile menu button */}
              <div className="-mr-2 flex items-center">
                <button
                  onClick={() => setIsOpen(!isOpen)}
                  className="inline-flex items-center justify-center p-3 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-200 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-sky-500 transition-colors"
                  aria-expanded={isOpen}
                >
                  {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile menu panel: never taller than the screen, and it scrolls on its own
            (the header is sticky, so a taller panel left the last links unreachable) */}
        {isOpen && (
          <div className="lg:hidden bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 max-h-[calc(100dvh-90px)] overflow-y-auto overscroll-contain">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-col gap-2 scale-90 origin-left">
              <a href="tel:4242548402" className="flex items-center gap-2 text-slate-600 dark:text-slate-400 text-sm font-medium">
                <Phone className="h-4 w-4" /> 424-254-8402
              </a>
              <a href="mailto:info@aariasblueelephant.org" className="flex items-center gap-2 text-slate-600 dark:text-slate-400 text-sm font-medium">
                <Mail className="h-4 w-4" /> info@aariasblueelephant.org
              </a>
            </div>
            <div className="space-y-1 px-2 pb-3 pt-2 sm:px-3">
              {/* Mobile Dashboard Shortcut - Top of Menu */}
              {user && (
                <Link
                  to="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-4 rounded-2xl px-4 py-3 text-base font-black text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-900/20 mb-2 border border-sky-100 dark:border-sky-800/50"
                >
                  <LayoutDashboard className="h-6 w-6" />
                  <span className="uppercase tracking-widest text-sm">{isBoard ? tr('Admin Dashboard', 'Panel de administración') : tr('Dashboard', 'Panel')}</span>
                </Link>
              )}
              {!user && (
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-4 rounded-2xl px-4 py-3 text-base font-black text-white bg-sky-600 mb-2 shadow-md"
                >
                  <LogIn className="h-6 w-6 shrink-0" />
                  <span className="flex flex-col leading-tight">
                    <span className="uppercase tracking-widest text-sm">{tr('Sign In', 'Iniciar sesión')}</span>
                    <span className="text-[11px] font-bold normal-case tracking-normal text-sky-100">
                      {tr('One tap with Google', 'Un toque con Google')}
                    </span>
                  </span>
                </Link>
              )}

              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={(e) => {
                    handleNavClick(link.path, e);
                    setIsOpen(false);
                  }}
                  className={`flex items-center gap-4 rounded-2xl px-4 py-1.5 text-base font-bold mb-1 transition-all ${isActive(link.path)
                    ? 'bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-400 shadow-inner'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                    }`}
                >
                  <StickerIcon
                    icon={link.icon}
                    size={24}
                    color={link.color}
                    className="shadow-md scale-90"
                  />
                  <span className="uppercase tracking-widest text-sm">{link.name}</span>
                </Link>
              ))}
              
              <a
                href="https://www.zeffy.com/en-US/donation-form/aariasblueelephant"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-4 rounded-2xl px-4 py-3 text-base font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
              >
                <HeartPulse className="h-6 w-6 text-red-500" />
                <span className="uppercase tracking-widest text-sm">{tr('Donate', 'Donar')} <span className="normal-case tracking-normal font-semibold text-slate-400">· Signify Impact</span></span>
              </a>

              {/* Mobile Auth Links */}
              {user && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 mt-6">
                  <div className="space-y-1">
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 w-full px-3 py-3 rounded-md text-base font-bold text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <LogOut className="h-5 w-5" /> {tr('Sign Out', 'Cerrar sesión')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Dashboard Prompt Bubble */}
      <AnimatePresence>
        {showDashboardPrompt && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.4 } }}
            className="fixed bottom-8 right-6 lg:top-24 lg:right-10 lg:bottom-auto z-[70] pointer-events-auto"
          >
            <div className="relative group">
              <Link 
                to="/dashboard"
                className="flex items-center gap-4 bg-sky-500 text-white p-5 pr-10 rounded-2xl shadow-2xl border-2 border-white/20 backdrop-blur-md transition-all active:scale-95 group-hover:bg-sky-600 block min-w-[280px]"
              >
                {/* Animated background glow */}
                <div className="absolute -inset-1 bg-white/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="h-10 w-10 sm:h-12 sm:w-12 bg-white/20 rounded-full flex items-center justify-center shrink-0 border border-white/30">
                  <LayoutDashboard className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className="font-black text-sm sm:text-base leading-tight uppercase tracking-wide">{tr('Welcome to the herd!', '¡Bienvenido a la manada!')}</p>
                  <p className="text-[10px] sm:text-[11px] text-sky-50 font-bold mt-1 opacity-90 leading-tight">
                    {tr('Visit your dashboard to track your impact.', 'Visita tu panel para ver tu impacto.')}
                  </p>
                  <div className="mt-2 text-[9px] font-black uppercase tracking-widest text-sky-100 flex items-center gap-1">
                    {tr('Tap to Enter', 'Toca para entrar')} <ChevronRight className="h-3 w-3" />
                  </div>
                </div>
              </Link>
              
              <button 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowDashboardPrompt(false);
                  localStorage.setItem('showDashboardPrompt_dismissed', 'true');
                }}
                className="absolute -top-2 -right-2 h-8 w-8 bg-slate-900 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-slate-800 transition-all z-20 border-2 border-white active:scale-90"
                aria-label="Dismiss"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {/* Connector arrow for desktop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="hidden lg:block absolute -top-2 right-12 w-4 h-4 bg-sky-500 rotate-45 border-t border-l border-white/20"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
