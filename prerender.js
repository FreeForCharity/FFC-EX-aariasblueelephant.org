import puppeteer from 'puppeteer';
import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs/promises';
import { execFileSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3055;
const distPath = path.resolve(__dirname, 'dist');

// Routes to pre-render
const routesToPrerender = [
    '/',
    '/about',
    '/volunteer',
    '/events/2027',
    '/impact-report',
    '/privacy-policy',
    '/donate',
    '/wheel',
    '/resources',
    '/resources/understanding',
    '/resources/interventions',
    '/resources/screening',
    '/InclusionFestival/printing',
    // festival pages get shared on Facebook: a real page (200, not the 404
    // fallback) so link previews work, each with its own preview card
    '/InclusionFestival',
    '/InclusionFestival/join',
    '/InclusionFestival/youngfounders',
    '/InclusionFestival/youngfounders/join',
    // listed in sitemap.xml: give search engines a real page (200), not the 404 fallback
    '/events',
    '/games',
    '/videos',
    '/circle-of-friends',
    // volunteer catalog and certificate: shared on LinkedIn and with HR teams
    '/volunteer/opportunities',
    '/volunteer/certificate'
];

const SITE = 'https://aariasblueelephant.org';
const FESTIVAL = 'Inclusion Festival & Special Needs Resource Fair';
const YOUNG = {
    title: 'Young Founders — get your business featured | Inclusion Festival',
    description: 'Kid-run business (under 18)? Get a free spot on our Inclusion Festival page: your offer for festival families, a QR sign for your stall, online through Nov 30, and an optional video. A parent signs up in 2 minutes.',
    image: '/og-young-founders.jpg', size: 1080,
};
/** what a shared link shows on Facebook and elsewhere, per page */
const previews = {
    '/InclusionFestival': {
        title: `${FESTIVAL} — Sun, Nov 1 · Mountain House`,
        description: 'Special offers from local businesses and young founders for festival families, all through November. Free for families and businesses.',
    },
    '/InclusionFestival/join': {
        title: 'Join the Inclusion Festival — free for local businesses',
        description: 'Offer festival families something special through November. Free, two minutes, no account: a QR sign for your counter and a personal code for online orders.',
    },
    '/InclusionFestival/youngfounders': YOUNG,
    '/InclusionFestival/youngfounders/join': YOUNG,
    '/impact-report': {
        title: "Every Star Shines: our First-Year Impact Report 2025–2026 | Aaria's Blue Elephant",
        description: 'Flip through our first year: 35+ free events, 150+ families, our first Special Olympics softball season, the Inclusion Festival and our plan for 2027. Download the PDF.',
        image: '/og-impact-report.jpg', width: 1200, height: 630,
    },
    '/volunteer/opportunities': {
        title: "Volunteer from anywhere | Aaria's Blue Elephant",
        description: 'Ready-made volunteer projects for neurodivergent kids and their families: many take 1 hour, from home, with no sign-up. Team projects and certificates for HR. 501(c)(3), EIN 39-4799956.',
    },
    '/volunteer/certificate': {
        title: "Volunteer certificate | Aaria's Blue Elephant",
        description: 'Download a volunteer certificate for yourself or your team (PDF or PNG, English or Spanish) after volunteering with Aaria\'s Blue Elephant.',
    },
};

// Analytics must not run in the build's browser (no fake visits), and the
// tags the analytics loader adds to the page must not be saved into the HTML,
// or every visitor would load them twice.
const ANALYTICS = /googletagmanager\.com|google-analytics\.com|analytics\.google\.com|doubleclick\.net/;
/** the page's HTML without the script tags the analytics loader added at runtime */
const pageHtml = async (page) => {
    await page.evaluate(() => document.querySelectorAll('script[src^="https://www.googletagmanager.com/"]').forEach((s) => s.remove()));
    return page.content();
};
const openPage = async (browser) => {
    const page = await browser.newPage();
    await page.setRequestInterception(true);
    page.on('request', (req) => (ANALYTICS.test(req.url()) ? req.abort() : req.continue()));
    return page;
};

/** swap the site-wide preview tags for a page's own */
const withPreview = (html, route, p) => {
    const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    const set = (attr, key, value) => {
        html = html.replace(new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`), `$1${esc(value)}$2`);
    };
    const image = SITE + (p.image || '/og-image.jpg');
    set('name', 'description', p.description);
    set('property', 'og:url', SITE + route);
    set('property', 'og:title', p.title);
    set('property', 'og:description', p.description);
    set('property', 'og:image', image);
    set('property', 'og:image:secure_url', image);
    set('property', 'og:image:width', p.width || p.size || 1024);
    set('property', 'og:image:height', p.height || p.size || 1024);
    set('name', 'twitter:url', SITE + route);
    set('name', 'twitter:title', p.title);
    set('name', 'twitter:description', p.description);
    set('name', 'twitter:image', image);
    return html.replace(/<title>[^<]*<\/title>/, `<title>${esc(p.title)}</title>`);
};

async function prerender() {
    console.log('Starting prerender process...');

    // the plain app shell, read before '/' is prerendered over it
    const shellHtml = await fs.readFile(path.resolve(distPath, 'index.html'), 'utf-8');

    // Start server
    const app = express();

    // Serve static files from dist
    app.use(express.static(distPath));

    // Fallback to index.html for CSR routes
    app.use((req, res, next) => {
        if (req.path.includes('.')) return next();
        res.sendFile(path.resolve(distPath, 'index.html'));
    });

    const server = app.listen(PORT, async () => {
        console.log(`Server running at http://localhost:${PORT}`);

        try {
            const browser = await puppeteer.launch({
                headless: 'new',
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            });

            for (const route of routesToPrerender) {
                const page = await openPage(browser);
                const url = `http://localhost:${PORT}${route}`;
                console.log(`Prerendering ${url}...`);

                // networkidle0 can hang on analytics keep-alives — retry with a looser wait
                try {
                    await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });
                } catch (e) {
                    console.warn(`  networkidle0 timed out for ${route}, retrying with networkidle2…`);
                    await page.goto(url, { waitUntil: 'networkidle2', timeout: 45000 });
                }

                // Ensure animations/hydration complete
                await new Promise(r => setTimeout(r, 1500));

                let html = await pageHtml(page);
                await page.close();
                if (previews[route]) html = withPreview(html, route, previews[route]);

                // Save to file
                const routePath = route === '/' ? 'index.html' : `${route}/index.html`;
                const fullPath = path.resolve(distPath, routePath.replace(/^\//, ''));

                // Ensure directory exists
                await fs.mkdir(path.dirname(fullPath), { recursive: true });

                await fs.writeFile(fullPath, html);
                console.log(`Saved ${fullPath}`);
            }

            // Volunteer project pages: rendered like the routes above (a few at a time),
            // so search engines, AI assistants that don't run JavaScript, and link
            // previews get the project's real content and its own title/description.
            // If one fails to render, it still gets the app shell with its own head.
            const projects = JSON.parse(execFileSync('npx', ['tsx', 'scripts/volunteer-routes.ts'], { cwd: __dirname, encoding: 'utf-8' }));
            const queue = [...projects];
            let fallbacks = 0;
            const worker = async () => {
                const page = await openPage(browser);
                for (let pj; (pj = queue.shift());) {
                    const route = `/volunteer/opportunities/${pj.id}`;
                    let html;
                    try {
                        await page.goto(`http://localhost:${PORT}${route}`, { waitUntil: 'networkidle2', timeout: 30000 });
                        // the project's own heading, not the homepage the server fallback starts with
                        await page.waitForFunction(t => document.querySelector('#main-content h1')?.textContent.trim() === t, { timeout: 10000 }, pj.heading);
                        await new Promise(r => setTimeout(r, 300));
                        html = await pageHtml(page);
                    } catch (e) {
                        console.warn(`  ${route} did not render (${e.message}); writing the app shell`);
                        html = shellHtml; fallbacks++;
                    }
                    const file = path.resolve(distPath, route.replace(/^\//, ''), 'index.html');
                    await fs.mkdir(path.dirname(file), { recursive: true });
                    await fs.writeFile(file, withPreview(html, route, pj));
                }
                await page.close();
            };
            await Promise.all(Array.from({ length: 6 }, worker));
            const sitemapPath = path.resolve(distPath, 'sitemap.xml');
            const sitemap = await fs.readFile(sitemapPath, 'utf-8');
            const urls = projects.map(pj => `  <url><loc>${SITE}/volunteer/opportunities/${pj.id}/</loc><changefreq>monthly</changefreq><priority>0.5</priority></url>`).join('\n');
            await fs.writeFile(sitemapPath, sitemap.replace('</urlset>', `${urls}\n</urlset>`));
            console.log(`Wrote ${projects.length} volunteer project pages (${fallbacks} as shell) and added them to sitemap.xml`);

            // Create 404.html from index.html for GH Pages fallback
            const indexHtml = await fs.readFile(path.resolve(distPath, 'index.html'), 'utf-8');
            await fs.writeFile(path.resolve(distPath, '404.html'), indexHtml);
            console.log('Created 404.html for GitHub Pages fallback');

            await browser.close();
            console.log('Prerendering completed successfully!');
        } catch (error) {
            console.error('Error during prerendering:', error);
            process.exit(1);
        } finally {
            server.close();
        }
    });
}

prerender();
