import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { tr } from '../lib/lang';
import { defaultTitle } from '../lib/usePageTitle';

/**
 * Gives each main page its own browser-tab title ("About us | Aaria's Blue Elephant"),
 * so search results, shared links and analytics can tell the pages apart.
 * Pages with their own title (usePageTitle) override this: they render after it,
 * so their effect runs later.
 */
const titles = (): Record<string, string> => ({
  '/about': tr('About us', 'Sobre nosotros'),
  '/events': tr('Events and classes', 'Eventos y clases'),
  '/events/2027': tr('Our 2027 plan', 'Nuestro plan 2027'),
  '/impact-report': tr('First-Year Impact Report 2025–2026', 'Informe de impacto del primer año 2025–2026'),
  '/donate': tr('Donate', 'Donar'),
  '/volunteer': tr('Volunteer with us', 'Sé voluntario con nosotros'),
  '/volunteer/feedback': tr('Volunteer feedback', 'Comentarios de voluntarios'),
  '/resources': tr('Resources and guides', 'Recursos y guías'),
  '/resources/understanding': tr('Understanding autism and coping', 'Entendiendo el autismo y el afrontamiento'),
  '/resources/interventions': tr('Interventions and therapies', 'Intervenciones y terapias'),
  '/resources/screening': tr('Screening and diagnosis', 'Detección y diagnóstico'),
  '/circle-of-friends': tr('Circle of Friends', 'Círculo de Amigos'),
  '/videos': tr('Watch and learn', 'Mira y aprende'),
  '/games': "Aaria's Games",
  '/wheel': tr('Wheel of Fun', 'Rueda de la Diversión'),
  '/privacy-policy': tr('Privacy policy and legal agreements', 'Política de privacidad y acuerdos legales'),
  '/join': tr('Join the Herd', 'Únete a la Manada'),
  '/login': tr('Sign in', 'Iniciar sesión'),
  '/dashboard': tr('Dashboard', 'Panel'),
  '/inclusionfestival': tr('Inclusion Festival', 'Festival de Inclusión'),
  '/inclusionfestival/join': tr('Join the Inclusion Festival', 'Únete al Festival de Inclusión'),
  '/inclusionfestival/youngfounders': tr('Young Founders | Inclusion Festival', 'Jóvenes Emprendedores | Festival de Inclusión'),
  '/inclusionfestival/youngfounders/join': tr('Young Founders | Inclusion Festival', 'Jóvenes Emprendedores | Festival de Inclusión'),
});

const RouteTitle: React.FC = () => {
  const { pathname } = useLocation();
  // "/volunteer/" and "/volunteer" are the same page: only a real page change resets the title
  const key = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  useEffect(() => {
    const t = titles()[key];
    document.title = t ? `${t} | Aaria's Blue Elephant` : defaultTitle();
  }, [key]);
  return null;
};

export default RouteTitle;
