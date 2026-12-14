import React from 'react';
import { Heart, Building2 } from 'lucide-react';
import DonationQR from '../components/DonationQR';
import { tr } from '../lib/lang';
import { BENEVITY_CAUSE_URL } from '../data/volunteer/program';

const Donate: React.FC = () => {
  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-pink-500/20 mb-6">
          <Heart className="h-8 w-8 text-brand-pink" />
        </div>
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">{tr('Support Our Mission', 'Apoya Nuestra Misión')}</h1>
        <p className="text-xl text-slate-600 dark:text-slate-300">
          {tr(
            'Your contribution directly funds inclusive events and resources for neurodivergent kids and their families across California.',
            'Tu contribución financia directamente eventos y recursos inclusivos para niños neurodivergentes y sus familias en toda California.'
          )}
        </p>
        <a href="#match" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 underline decoration-sky-300 underline-offset-4 hover:decoration-sky-700 dark:text-sky-300">
          <Building2 className="h-4 w-4" aria-hidden="true" /> {tr('Want your company to match it? See how', '¿Quieres que tu empresa iguale tu donación? Mira cómo')}
        </a>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 md:p-12 shadow-xl text-center">
        <p className="text-slate-600 dark:text-slate-300 mb-8 max-w-lg mx-auto">
          {tr(
            'We use Zeffy, a 100% free fundraising platform for nonprofits, so that 100% of your donation goes directly to our mission.',
            'Usamos Zeffy, una plataforma de recaudación de fondos 100% gratuita para organizaciones sin fines de lucro, para que el 100% de tu donación vaya directamente a nuestra misión.'
          )}
        </p>

        <div className="flex flex-col items-center justify-center gap-6">
          <DonationQR />
          <a
            href="https://www.zeffy.com/en-US/donation-form/aariasblueelephant"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block w-full sm:w-auto bg-sky-700 hover:bg-sky-800 text-white font-bold py-3 px-8 rounded-lg text-lg transition-transform hover:-translate-y-1 shadow-lg"
          >
            {tr('Or Click Here to Donate', 'O Haz Clic Aquí para Donar')}
          </a>
        </div>

        <p className="mt-8 text-center text-xs text-slate-600 dark:text-slate-400">
          {tr(
            "Aaria's Blue Elephant is a registered 501(c)(3) nonprofit organization. Contributions are tax-deductible to the extent allowed by law.",
            'Aaria\'s Blue Elephant es una organización sin fines de lucro registrada bajo la sección 501(c)(3). Las contribuciones son deducibles de impuestos en la medida permitida por la ley.'
          )}
        </p>
      </div>

      <div id="match" className="mt-8 scroll-mt-28 rounded-2xl border border-amber-200 bg-amber-50 p-6 dark:border-amber-500/30 dark:bg-amber-500/10 sm:p-8">
        <div className="flex items-start gap-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-amber-600 dark:bg-slate-900"><Building2 className="h-5 w-5" aria-hidden="true" /></span>
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{tr('Want your company to match it?', '¿Quieres que tu empresa iguale tu donación?')}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700 dark:text-slate-300">
              <li>{tr('Give through your company\u2019s giving portal, such as Benevity: search "Aaria\u2019s Blue Elephant" or EIN 39-4799956. The portal handles the match. ', 'Dona desde el portal de donaciones de tu empresa, como Benevity: busca "Aaria\u2019s Blue Elephant" o el EIN 39-4799956. El portal se encarga de la igualación. ')}<a href={BENEVITY_CAUSE_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-sky-700 underline underline-offset-2 dark:text-sky-300">{tr('See us on Benevity', 'Míranos en Benevity')}</a></li>
              <li>{tr('Or give here. Zeffy emails you an official tax receipt right away; then request the match in your company\u2019s portal.', 'O dona aquí. Zeffy te envía por correo un recibo fiscal oficial al instante; luego pide la igualación en el portal de tu empresa.')}</li>
            </ul>
            <p className="mt-3 text-xs leading-5 text-slate-600 dark:text-slate-400">{tr('Rules differ by company. HR question? Email Liji Chalatil, our Founder and Director, at info@aariasblueelephant.org. We reply within 24 hours.', 'Las reglas cambian según la empresa. ¿Una pregunta de RR. HH.? Escribe a Liji Chalatil, nuestra Fundadora y Directora, a info@aariasblueelephant.org. Respondemos en 24 horas.')}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Donate;