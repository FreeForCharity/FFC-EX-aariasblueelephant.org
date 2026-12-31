import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.38.4'

/**
 * The one email the admin gets about event registrations, once a day (cron job
 * admin-daily-registration-digest). send-registration-email no longer sends a
 * note per sign-up — that burned the daily email quota on busy days.
 *
 *   new         registrations in the last 24 hours, any status, grouped by event
 *   waiting     registrations still Pending, whatever their age (events with an
 *               approval step; the Inclusion Festival is approved on sign-up)
 *   volunteer   "How did it go?" reports (volunteer_feedback) from the last 24
 *               hours, with the volunteer's sign-in email so staff can match the
 *               work they emailed in; plus reports still waiting on a staff
 *               decision (public quote not yet approved, or company name asked
 *               for but no written OK recorded yet)
 *
 * Nothing new and nothing waiting -> no email at all.
 */

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
const ADMIN_EMAIL = Deno.env.get('ADMIN_EMAIL'); // User needs to set this secret
const SITE = 'https://aariasblueelephant.org';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE',
}

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

const th = 'padding: 10px 12px; color: #718096; text-transform: uppercase; font-size: 12px; letter-spacing: 0.05em;';
const td = 'padding: 10px 12px; color: #2d3748; border-bottom: 1px solid #edf2f7;';

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Service role key to bypass RLS
    const supabase = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
    const since = new Date(Date.now() - 24 * 3600_000).toISOString();

    const [recent, waiting, volNew, volWait] = await Promise.all([
      supabase.from('event_registrations').select('*, events(title)').gte('created_at', since).order('created_at', { ascending: true }),
      supabase.from('event_registrations').select('*, events(title)').eq('status', 'Pending').order('created_at', { ascending: true }),
      supabase.from('volunteer_feedback').select('*').gte('created_at', since).order('created_at', { ascending: true }),
      supabase.from('volunteer_feedback').select('id, opp_id, display_name, company, created_at, consent_public, approved, consent_company, company_ok')
        .or('and(consent_public.eq.true,approved.eq.false),and(consent_company.eq.true,company_ok.eq.false)')
        .order('created_at', { ascending: true }).limit(50),
    ]);
    if (recent.error) throw recent.error;
    if (waiting.error) throw waiting.error;
    // volunteer reports are an add-on: if that table is unavailable, still send the registrations digest
    const vFresh: any[] = volNew.error ? [] : (volNew.data || []);
    const vWait: any[] = volWait.error ? [] : (volWait.data || []);

    const fresh: any[] = recent.data || [];
    const pending: any[] = waiting.data || [];
    if (fresh.length === 0 && pending.length === 0 && vFresh.length === 0 && vWait.length === 0) {
      return new Response('Nothing new or pending to report', { status: 200, headers: corsHeaders });
    }

    // sign-in email for each new volunteer report (service role; admin-only email)
    const emailOf = new Map<string, string>();
    await Promise.all([...new Set(vFresh.map((f) => f.user_id))].map(async (uid) => {
      try { const { data } = await supabase.auth.admin.getUserById(uid); if (data?.user?.email) emailOf.set(uid, data.user.email); } catch { /* leave blank */ }
    }));

    // new sign-ups, grouped by event
    const byEvent = new Map<string, any[]>();
    for (const r of fresh) {
      const t = r.events?.title || 'Unknown event';
      byEvent.set(t, [...(byEvent.get(t) || []), r]);
    }
    const newSection = fresh.length === 0 ? '' : [...byEvent.entries()].map(([title, regs]) => `
      <h2 style="color: #0C4A6E; font-size: 18px; margin: 28px 0 4px;">${esc(title)} — ${regs.length} new</h2>
      <table style="width: 100%; border-collapse: collapse;">
        <thead><tr style="background-color: #f7fafc; text-align: left;">
          <th style="${th}">Name</th><th style="${th}">Email</th><th style="${th}">Status</th><th style="${th}">Needs?</th>
        </tr></thead>
        <tbody>${regs.map((r) => `
          <tr><td style="${td}">${esc(r.user_name)}</td><td style="${td}">${esc(r.user_email)}</td>
              <td style="${td}">${esc(r.status)}</td><td style="${td}">${r.special_needs ? '<strong>Yes</strong>' : 'No'}</td></tr>`).join('')}
        </tbody>
      </table>`).join('');

    const waitingSection = pending.length === 0 ? '' : `
      <h2 style="color: #92400E; font-size: 18px; margin: 32px 0 4px;">Waiting for your approval — ${pending.length}</h2>
      <table style="width: 100%; border-collapse: collapse;">
        <tbody>${pending.map((r) => `
          <tr><td style="${td}">${esc(r.user_name)}</td><td style="${td}">${esc(r.events?.title || 'Unknown event')}</td>
              <td style="${td}">${esc(new Date(r.created_at).toISOString().slice(0, 10))}</td></tr>`).join('')}
        </tbody>
      </table>
      <div style="margin-top: 24px; text-align: center;">
        <a href="${SITE}/dashboard?view=manage-registrations" style="background-color: #00AEEF; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Review in the dashboard</a>
      </div>`;

    const volSection = vFresh.length === 0 && vWait.length === 0 ? '' : `
      <h2 style="color: #047857; font-size: 18px; margin: 32px 0 4px;">Volunteer reports ("How did it go?") — ${vFresh.length} new</h2>
      ${vFresh.length === 0 ? '' : `<table style="width: 100%; border-collapse: collapse;">
        <thead><tr style="background-color: #f7fafc; text-align: left;">
          <th style="${th}">Project</th><th style="${th}">Volunteer</th><th style="${th}">Hours</th><th style="${th}">Handed in</th><th style="${th}">Asks</th>
        </tr></thead>
        <tbody>${vFresh.map((f) => `
          <tr><td style="${td}"><a href="${SITE}/volunteer/opportunities/${esc(f.opp_id)}">${esc(f.opp_id)}</a> · ${esc(f.session_date)}</td>
              <td style="${td}">${esc(f.display_name)}${f.company ? ` (${esc(f.company)})` : ''}<br><span style="color:#718096;font-size:12px;">${esc(emailOf.get(f.user_id) || '')}</span></td>
              <td style="${td}">${esc(f.hours)} h × ${esc(f.people)}</td>
              <td style="${td}">${esc(f.handed_in || '—')}</td>
              <td style="${td}">${[f.consent_public ? 'show quote' : '', f.consent_company ? 'show company' : ''].filter(Boolean).join(', ') || '—'}${f.rating ? `<br>${'★'.repeat(f.rating)}` : ''}</td></tr>
          ${f.improve ? `<tr><td colspan="5" style="${td} color:#4a5568; font-size: 13px;"><em>Could do better (private):</em> ${esc(f.improve)}</td></tr>` : ''}`).join('')}
        </tbody>
      </table>`}
      ${vWait.length === 0 ? '' : `<p style="color: #92400E; font-size: 14px; margin: 16px 0 4px;"><strong>Waiting for your decision — ${vWait.length}:</strong> ${vWait.map((f) =>
        `${esc(f.opp_id)} ${esc(f.display_name)} (${[f.consent_public && !f.approved ? 'quote' : '', f.consent_company && !f.company_ok ? 'company OK' : ''].filter(Boolean).join(' + ')})`).join(' · ')}</p>`}
      <p style="color: #4a5568; font-size: 13px; margin: 8px 0 0;">Confirm hours only for work you actually received. Company names and logos only with the company's written OK.</p>
      <div style="margin-top: 16px; text-align: center;">
        <a href="${SITE}/dashboard?view=vol-projects" style="background-color: #047857; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Review volunteer reports</a>
      </div>`;

    const subject = [
      fresh.length ? `${fresh.length} new registration${fresh.length === 1 ? '' : 's'}` : '',
      pending.length ? `${pending.length} waiting for approval` : '',
      vFresh.length ? `${vFresh.length} volunteer report${vFresh.length === 1 ? '' : 's'}` : '',
      !vFresh.length && vWait.length ? `${vWait.length} volunteer report${vWait.length === 1 ? '' : 's'} to review` : '',
    ].filter(Boolean).join(' · ');

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${RESEND_API_KEY}` },
      body: JSON.stringify({
        from: "ABE Notifications <hello@aariasblueelephant.org>",
        to: [ADMIN_EMAIL],
        subject: `Daily digest: ${subject}`,
        html: `
          <div style="font-family: sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
            <h1 style="color: #00AEEF; font-size: 24px; margin-bottom: 4px;">Last 24 hours</h1>
            <p style="color: #4a5568; font-size: 15px; margin-top: 0;">Registrations: ${fresh.length} new, ${pending.length} waiting for approval. Volunteer reports: ${vFresh.length} new, ${vWait.length} waiting for a decision.</p>
            ${newSection}
            ${waitingSection}
            ${volSection}
            <p style="color: #a0aec0; font-size: 12px; margin-top: 32px;">One email a day, and none on days with nothing to report.</p>
          </div>`,
      }),
    });

    const emailResult = await res.json();
    return new Response(JSON.stringify({ success: true, new: fresh.length, waiting: pending.length, volunteerNew: vFresh.length, volunteerWaiting: vWait.length, emailResult }), { status: 200, headers: corsHeaders });

  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: corsHeaders });
  }
});
