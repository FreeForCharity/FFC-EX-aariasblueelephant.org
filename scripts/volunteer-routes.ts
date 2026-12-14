/**
 * Prints the volunteer project pages as JSON for prerender.js, so each
 * /volunteer/opportunities/<ID> gets a real page (HTTP 200) with its own
 * title and description for search engines, AI assistants and link previews.
 * Run: npx tsx scripts/volunteer-routes.ts
 */
import { OPPORTUNITIES, hoursLabel } from '../data/volunteer';

const clip = (s: string, n: number) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');

const pages = OPPORTUNITIES.map(o => {
  const where = o.where === 'remote' ? 'remote' : 'in person';
  return {
    id: o.id,
    heading: o.title[0],
    title: `${o.title[0]} | Volunteer with Aaria's Blue Elephant`,
    description: clip(`${o.summary[0]} ${hoursLabel(o, false)[0]}, ${where}. Free programs for neurodivergent kids and their families.`, 300),
  };
});

process.stdout.write(JSON.stringify(pages));
