import React from 'react';
import { Link } from 'react-router-dom';
import { tr } from '../lib/lang';

/**
 * Home page, right under the December giving banner: the other way to give.
 * Volunteer time can become a donation through the volunteer's employer.
 * Never promise a match: "many companies" / "may".
 */
const GiveTimeStrip: React.FC = () => (
  <Link
    to="/volunteer/opportunities"
    className="group block bg-[#0C4A6E] px-4 py-2.5 text-center text-white hover:bg-[#0a3d5b]"
  >
    <span className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm font-semibold">
      <span>🙌 {tr('Give your time too: many companies turn volunteer hours into a donation.', 'Dona también tu tiempo: muchas empresas convierten las horas de voluntariado en una donación.')}</span>
      <span className="rounded-full bg-[#F5C542] px-3 py-0.5 text-xs font-black text-[#0C4A6E] group-hover:bg-amber-300">
        {tr('Volunteer for an hour →', 'Sé voluntario una hora →')}
      </span>
    </span>
  </Link>
);

export default GiveTimeStrip;
