
// Construit tout le site dans dist/ à partir des articles Supabase.
const fs = require('fs'), p = require('path'), crypto = require('crypto');
const DA = require('./lib.js');
const { SITE, esc, slugify } = DA;
const ICONS = require('./content/icons.js');
const here = f => p.join(__dirname, f);
const read = f => fs.readFileSync(here(f), 'utf8');
const DIST = here('dist'), CACHE = here('.cache/img');
const PAGE_SIZE = 9;
const icon = n => `<span class="icon-svg" aria-hidden="true">${ICONS[n]}</span>`;
const CIRCUITS = [
    ['atp', 'ATP', 'Circuit ATP', "Toute l'actualité du circuit ATP : résultats, analyses et portraits des joueurs du tennis masculin."],
    ['wta', 'WTA', 'Circuit WTA', "Toute l'actualité du circuit WTA : résultats, analyses et portraits des joueuses du tennis féminin."],
    ['itf', 'ITF', 'Circuit ITF', "Toute l'actualité du circuit ITF : résultats, analyses et portraits de la relève du tennis mondial."],
    ['divers', 'DIVERS', 'Divers', "L'actualité tennis en dehors des circuits ATP, WTA et ITF : matériel, coulisses et exhibitions."]
];
const version = crypto.createHash('md5').update(['lib.js', 'assets/styles.css', 'assets/js/app.js', 'assets/js/admin.js'].map(read).join('')).digest('hex').slice(0, 8);
const v = f => `${f}?v=${version}`;

function layout({ file, title, description, main, active = '', image, type = 'website', noindex, canonical = true, head = '', scripts = '' }) {
    const url = `${SITE.url}/${file === 'index.html' ? '' : file}`;
    const og = image || `${SITE.url}/rect1.svg`;
    const nav = (href, key, label) => `<a href="${href}" class="nav-btn${active === key ? ' nav-btn-active' : ''}"${active === key ? ' aria-current="page"' : ''}>${label}</a>`;
    const social = `<div class="social-links">
<a href="https://www.instagram.com/deuceactu/" target="_blank" rel="noopener" class="social-btn social-instagram" aria-label="Deuce Actu sur Instagram">${icon('instagram')}</a>
<a href="https://www.linkedin.com/in/deuce-actu-1061b2228" target="_blank" rel="noopener" class="social-btn social-linkedin" aria-label="Deuce Actu sur LinkedIn">${icon('linkedin')}</a></div>`;
    return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
${canonical && !noindex ? `<link rel="canonical" href="${esc(url)}">` : ''}
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="Deuce Actu">
<meta property="og:locale" content="fr_FR">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(og)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="google-adsense-account" content="${SITE.adsClient}">
<link rel="icon" type="image/svg+xml" href="/rect1.svg">
<link rel="preload" href="/assets/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/fraunces-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${v('/assets/styles.css')}">
${head}
</head>
<body class="bg-slate-50 text-slate-800 min-h-screen flex flex-col justify-between">
<a class="skip-link" href="#contenu">Aller au contenu</a>
<header id="site-header-root">
<nav class="bg-emerald-700 text-white shadow-lg" aria-label="Menu principal">
<div class="max-w-6xl mx-auto px-4 flex justify-between items-center h-16 gap-4">
<a href="/" class="logo flex items-center gap-2 shrink-0"><span class="text-yellow-300 text-2xl">${icon('tennisBall')}</span><span class="font-bold text-xl tracking-wider">DEUCE <span class="text-yellow-300">ACTU</span></span></a>
<div class="desktop-nav items-center gap-2 text-sm">
${nav('/', 'home', 'Accueil')}
<div class="nav-dropdown"><button type="button" class="nav-btn flex items-center gap-1${CIRCUITS.some(c => c[0] === active) ? ' nav-btn-active' : ''}" data-menu="circuits-menu" aria-expanded="false" aria-controls="circuits-menu">Circuits ${icon('chevronDown')}</button>
<div id="circuits-menu" class="nav-dropdown-menu hidden">${CIRCUITS.map(c => `<a href="/${c[0]}.html">${c[2]}</a>`).join('')}</div></div>
${nav('/a-propos.html', 'about', 'À propos')}
${nav('/contact.html', 'contact', 'Contact')}
</div>
<div class="flex items-center gap-2 shrink-0">
<a href="/admin.html" class="admin-link" rel="nofollow">${icon('lock')}<span>Admin</span></a>
<button type="button" class="hamburger-btn" data-menu="mobile-menu" aria-label="Menu" aria-expanded="false" aria-controls="mobile-menu">${icon('bars')}</button>
</div></div>
<div id="mobile-menu" class="mobile-menu-panel hidden"><a href="/">Accueil</a>${CIRCUITS.map(c => `<a href="/${c[0]}.html">${c[2]}</a>`).join('')}<a href="/a-propos.html">À propos</a><a href="/contact.html">Contact</a></div>
</nav>
</header>
<main id="contenu" class="flex-grow w-full">
${main}
</main>
<footer class="bg-slate-900 text-slate-300 pt-10 pb-5 text-sm mt-8">
<div class="max-w-6xl mx-auto px-4 footer-grid mb-8">
<div><p class="font-bold text-white tracking-wider mb-3">DEUCE <span class="text-yellow-300">ACTU</span></p>
<p class="text-xs leading-relaxed">L'actualité indépendante des circuits ATP, WTA et ITF : analyses, résultats et portraits, publiés au fil de l'eau.</p>${social}</div>
<div><p class="footer-title">Navigation</p><ul><li><a href="/">Accueil</a></li>${CIRCUITS.map(c => `<li><a href="/${c[0]}.html">${c[2]}</a></li>`).join('')}<li><a href="/tous-les-articles.html">Tous les articles</a></li></ul></div>
<div><p class="footer-title">Informations</p><ul><li><a href="/a-propos.html">À propos</a></li><li><a href="/contact.html">Nous contacter</a></li><li><a href="/confidentialite.html">Politique de confidentialité</a></li><li><a href="/mentions-legales.html">Mentions légales</a></li><li><button type="button" class="link-btn" data-consent="open">Gérer les cookies</button></li></ul></div>
</div>
<p class="max-w-6xl mx-auto px-4 pt-4 footer-copy">&copy; ${new Date().getFullYear()} Deuce Actu. Tous droits réservés.</p>
</footer>
<div id="cookie-banner" class="cookie-banner hidden" role="region" aria-label="Choix des cookies">
<p>Avec votre accord, nous utilisons des cookies pour mesurer l'audience (Google Analytics)${SITE.adsEnabled ? ' et afficher des publicités (Google AdSense)' : ''}. Ces outils ne sont pas chargés sans votre accord. <a href="/confidentialite.html">En savoir plus</a></p>
<div><button type="button" data-consent="refused">Refuser</button><button type="button" data-consent="accepted">Accepter</button></div>
</div>
<script src="${v('/assets/lib.js')}" defer></script>
<script src="${v('/assets/js/app.js')}" defer></script>
${scripts}
</body>
</html>
`;
}

const write = (file, html) => {
    const out = p.join(DIST, file);
    fs.mkdirSync(p.dirname(out), { recursive: true });
    fs.writeFileSync(out, html);
};
const hero = (title, eyebrow) => `<section class="hero-band court-pattern py-12 px-4 text-center">${eyebrow ? `<p class="hero-eyebrow">${icon('tennisBall')}${eyebrow}</p>` : ''}<h1 class="font-display text-3xl md:text-4xl font-bold mt-4">${title}</h1></section>`;
const grid = (list, level, attrs = '') => `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6"${attrs}>${list.map(a => DA.card(a, level)).join('\n')}</div>`;

async function fetchArticles() {
    if (process.env.MOCK) return require(p.resolve(process.env.MOCK));
    const all = [];
    for (;;) {
        const res = await fetch(`${SITE.supabaseUrl}/rest/v1/articles?select=*&order=id.desc&limit=500&offset=${all.length}`, { headers: { apikey: SITE.supabaseKey } });
        if (!res.ok) throw new Error(`Supabase a répondu ${res.status} : ${await res.text()}`);
        const batch = await res.json();
        if (!batch.length) return all;
        all.push(...batch);
    }
}

// Crée des photos légères (WebP). En cas d'échec, la photo d'origine est utilisée.
async function optimizeImages(articles) {
    let sharp;
    try { sharp = require('sharp'); } catch { console.warn('sharp absent : photos non allégées'); return; }
    fs.mkdirSync(CACHE, { recursive: true });
    fs.mkdirSync(p.join(DIST, 'img'), { recursive: true });
    let failed = 0;
    for (let i = 0; i < articles.length; i += 6) {
        await Promise.all(articles.slice(i, i + 6).map(async a => {
            if (!/^https?:/.test(a.image || '')) return;
            const id = crypto.createHash('md5').update(a.image).digest('hex').slice(0, 16);
            const files = [480, 960, 1600].map(w => [w, `${id}-${w}.webp`]);
            try {
                if (!files.every(([, f]) => fs.existsSync(p.join(CACHE, f)))) {
                    const res = await fetch(a.image, { signal: AbortSignal.timeout(20000) });
                    if (!res.ok) throw new Error(res.status);
                    const buffer = Buffer.from(await res.arrayBuffer());
                    for (const [w, f] of files) await sharp(buffer).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 70 }).toFile(p.join(CACHE, f));
                }
                const set = [], seen = new Set();
                for (const [, f] of files) {
                    fs.copyFileSync(p.join(CACHE, f), p.join(DIST, 'img', f));
                    const { width } = await sharp(p.join(CACHE, f)).metadata();
                    if (!seen.has(width)) { seen.add(width); set.push(`/img/${f} ${width}w`); }
                }
                a.img = { src: `/img/${files[1][1]}`, srcset: set.join(', ') };
            } catch { failed++; }
        }));
    }
    if (failed) console.warn(`${failed} photo(s) non allégée(s) : version d'origine utilisée`);
}

function isoDate(d) {
    const months = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    const m = /^(\d{1,2})(?:er)?\s+(\S+)\s+(\d{4})$/i.exec((d || '').trim());
    const n = m ? months.indexOf(m[2].toLowerCase()) + 1 : 0;
    return n ? `${m[3]}-${String(n).padStart(2, '0')}-${m[1].padStart(2, '0')}` : null;
}
const jsonLd = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

function listPages(slug, heading, eyebrow, description, list, category) {
    const total = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    const name = k => `${slug}${k > 1 ? '-' + k : ''}.html`;
    for (let n = 1; n <= total; n++) {
        const items = list.slice((n - 1) * PAGE_SIZE, n * PAGE_SIZE);
        const live = n === 1 ? ` data-live data-category="${category}" data-max="${list[0] ? list[0].id : 0}" data-level="h2"` : '';
        const pager = total > 1 ? `<nav class="pager" aria-label="Pages">${n > 1 ? `<a class="load-more-btn" href="/${name(n - 1)}">Articles plus récents</a>` : ''}<span>Page ${n} sur ${total}</span>${n < total ? `<a class="load-more-btn" href="/${name(n + 1)}">Voir plus d'articles</a>` : ''}</nav>` : '';
        const suffix = n > 1 ? ` (page ${n})` : '';
        write(name(n), layout({
            file: name(n), active: slug, title: `${heading}${suffix} — Deuce Actu`, description: description + suffix,
            main: `${hero(heading, eyebrow)}<div class="max-w-6xl mx-auto px-4 py-12">${grid(items, 'h2', live)}${list.length ? '' : '<p class="empty">Aucun article publié pour le moment.</p>'}${pager}</div>`
        }));
    }
}

async function main() {
    const articles = await fetchArticles();
    if (!articles.length) throw new Error("Aucun article reçu : l'ancienne version du site est conservée.");
    const used = new Set();
    for (const a of articles) {
        let s = slugify(a.title) || `article-${a.id}`;
        if (used.has(s)) s += `-${a.id}`;
        used.add(s); a.slug = s;
    }
    fs.rmSync(DIST, { recursive: true, force: true });
    fs.mkdirSync(DIST, { recursive: true });
    fs.cpSync(here('static'), DIST, { recursive: true });
    fs.cpSync(here('assets'), p.join(DIST, 'assets'), { recursive: true });
    fs.copyFileSync(here('lib.js'), p.join(DIST, 'assets/lib.js'));
    await optimizeImages(articles);

    const [first, ...rest] = articles;
    const featured = `<a href="${DA.path(first)}" class="feature-card">${first.image ? DA.image(first, '(min-width:1152px) 1120px, 92vw', true) : ''}
<div class="feature-overlay"><span class="score-chip ${DA.chip(first.category)}"><span class="dot"></span>À LA UNE • ${esc(first.category)}</span><h2 class="feature-title mt-4">${esc(first.title)}</h2><p class="feature-text">${esc(DA.excerpt(first.content, 180))}</p></div></a>`;
    const previews = CIRCUITS.map(([slug, cat, label]) => {
        const list = articles.filter(a => String(a.category).toUpperCase() === cat).slice(0, 3);
        return list.length ? `<section><div class="section-head"><h2>${label}</h2><a href="/${slug}.html">Tout voir : ${label} →</a></div>${grid(list)}</section>` : '';
    }).join('');
    write('index.html', layout({
        file: 'index.html', active: 'home', title: 'Deuce Actu — Actualités des circuits ATP, WTA et ITF',
        description: "Suivez l'actualité du tennis mondial : analyses, résultats et portraits sur les circuits ATP, WTA et ITF.",
        head: jsonLd({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Deuce Actu', url: SITE.url + '/' }),
        main: `<section class="hero-band court-pattern py-16 px-4"><div class="max-w-6xl mx-auto text-center"><p class="hero-eyebrow">${icon('tennisBall')}Le tennis, sans temps mort</p><h1 class="font-display text-3xl md:text-5xl font-bold mt-4 mb-4 leading-tight">L'actualité du tennis mondial, circuit par circuit.</h1></div></section>
<div class="max-w-6xl mx-auto px-4 py-12"><div class="mb-8">${featured}</div>
<div class="section-head"><h2>Derniers articles</h2></div>${grid(rest.slice(0, PAGE_SIZE), 'h3', ` data-live data-category="" data-max="${first.id}" data-level="h3"`)}
<p class="text-center"><a class="load-more-btn" href="/tous-les-articles.html">Voir plus d'articles</a></p><div class="previews">${previews}</div></div>`
    }));

    listPages('tous-les-articles', 'Tous les articles', '', "Tous les articles de Deuce Actu sur l'actualité du tennis.", articles, '');
    for (const [slug, cat, label, desc] of CIRCUITS) listPages(slug, label, 'Circuit', desc, articles.filter(a => String(a.category).toUpperCase() === cat), cat);

    for (const a of articles) {
        const file = `articles/${a.slug}.html`, url = `${SITE.url}/${file}`, iso = isoDate(a.date);
        const related = articles.filter(x => x.category === a.category && x.id !== a.id).slice(0, 3);
        write(file, layout({
            file, type: 'article', title: `${a.title} — Deuce Actu`, description: DA.excerpt(a.content, 155), image: a.image,
            head: jsonLd({ '@context': 'https://schema.org', '@type': 'NewsArticle', headline: a.title, image: a.image ? [a.image] : undefined, datePublished: iso || undefined, author: { '@type': 'Organization', name: 'Deuce Actu', url: `${SITE.url}/a-propos.html` }, publisher: { '@type': 'Organization', name: 'Deuce Actu' }, mainEntityOfPage: url, articleSection: a.category }),
            main: `<div class="max-w-3xl mx-auto px-4 py-8">
<article id="article-wrap" data-id="${Number(a.id)}">
<p><a href="/" class="back-link">← Retour</a></p>
<p><span id="article-chip" class="score-chip ${DA.chip(a.category)}"><span class="dot"></span>${esc(a.category)}</span></p>
<h1 id="article-title" class="article-title">${esc(a.title)}</h1>
<div class="article-meta"><time id="article-date"${iso ? ` datetime="${iso}"` : ''}>${esc(a.date || '')}</time><button type="button" class="copy-btn" data-copy="${esc(url)}">${icon('link')}<span aria-live="polite">Copier le lien</span></button></div>
<div id="article-media" class="article-hero mb-8">${a.image ? DA.image(a, '(min-width:768px) 736px, 92vw', true) : ''}</div>
<div id="article-content" class="article-body">${DA.body(a.content)}</div></article>
${related.length ? `<aside class="mt-12"><h2 class="text-xl font-bold text-emerald-950 mb-4">À lire aussi</h2><div class="grid grid-cols-1 md:grid-cols-3 gap-6">${related.map(x => DA.card(x)).join('')}</div></aside>` : ''}
</div>`
        }));
    }

    const pages = require('./content/pages.js')({ hero, icon, esc });
    for (const page of pages) write(page.file, layout(page));

    write('admin.html', layout({
        file: 'admin.html', noindex: true, title: 'Espace rédaction — Deuce Actu', description: 'Espace réservé à la rédaction.',
        main: read('content/admin.html'),
        scripts: `<script src="/assets/vendor/supabase.js" defer></script>\n<script src="${v('/assets/js/admin.js')}" defer></script>`
    }));
    write('article.html', layout({
        file: 'article.html', noindex: true, canonical: false, title: 'Article — Deuce Actu', description: "Article de Deuce Actu sur l'actualité du tennis.",
        main: `<div class="max-w-3xl mx-auto px-4 py-8"><p id="article-status" class="empty" role="status">Chargement de l'article…</p>
<article id="article-wrap" data-dynamic class="hidden"><p><a href="/" class="back-link">← Retour</a></p><p><span id="article-chip"></span></p><h1 id="article-title" class="article-title"></h1><div class="article-meta"><time id="article-date"></time></div><div id="article-media" class="article-hero mb-8"></div><div id="article-content" class="article-body"></div></article></div>`
    }));
    write('404.html', layout({
        file: '404.html', noindex: true, title: 'Page introuvable — Deuce Actu', description: 'Cette page est introuvable.',
        head: `<script>(function(){var m=location.pathname.match(/^\\/articles\\/([\\w-]+)\\.html$/);if(m)location.replace('/article.html?a='+m[1]+'&apercu=1')})();</script>`,
        main: `<div class="empty"><h1 class="font-display text-3xl font-bold">Faute !</h1><p class="mt-4">Cette page n'existe pas ou plus — la balle est sortie du court.</p><p class="mt-6"><a class="load-more-btn" href="/">Retour à l'accueil</a></p></div>`
    }));

    const fixed = ['', 'tous-les-articles.html', ...CIRCUITS.map(c => c[0] + '.html'), ...pages.map(x => x.file)];
    const urls = [...fixed.map(f => ({ loc: `${SITE.url}/${f}` })), ...articles.map(a => ({ loc: `${SITE.url}/articles/${a.slug}.html`, lastmod: isoDate(a.date) }))];
    write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);
    console.log(`Site construit : ${articles.length} articles.`);
}
main().catch(e => { console.error(e.message); process.exit(1); });
