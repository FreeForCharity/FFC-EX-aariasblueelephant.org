import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { resetInstallPrompt } from '../lib/installPrompt';

/**
 * Two home-screen apps from one site: the Games page installs as "Aaria's Games"
 * (games.webmanifest, opens /games), every other page as "Aaria's Blue Elephant"
 * (manifest.webmanifest, opens the home page). Swaps the manifest, the iPhone
 * icon and the iPhone home-screen title as the route changes.
 */
const SITE = { manifest: '/manifest.webmanifest', icon: '/icons/site-apple-touch-icon.png', title: "Aaria's Blue Elephant" };
const GAMES = { manifest: '/games.webmanifest', icon: '/icons/apple-touch-icon.png', title: "Aaria's Games" };

/** Returns true when the value actually changed. */
const setAttr = (selector: string, attr: string, value: string) => {
  const el = document.head.querySelector(selector);
  if (!el || el.getAttribute(attr) === value) return false;
  el.setAttribute(attr, value);
  return true;
};

const HomeScreenIdentity: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    const id = /^\/games(\/|$)/i.test(pathname) ? GAMES : SITE;
    // a cached install event belongs to the old manifest; the browser sends a new one
    if (setAttr('link[rel="manifest"]', 'href', id.manifest)) resetInstallPrompt();
    setAttr('link[rel="apple-touch-icon"]', 'href', id.icon);
    setAttr('meta[name="apple-mobile-web-app-title"]', 'content', id.title);
  }, [pathname]);
  return null;
};

export default HomeScreenIdentity;
