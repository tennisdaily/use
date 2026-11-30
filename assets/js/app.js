/* Pages publiques : menus, cookies, contact et fraîcheur des articles. Aucune bibliothèque. */
(function () {
    const { SITE, slugify, esc, excerpt, chip, body, image, card, path } = window.DA;
    const $ = s => document.querySelector(s);
    const headers = { apikey: SITE.supabaseKey };
    const api = query => fetch(`${SITE.supabaseUrl}/rest/v1/${query}`, { headers }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });

    if (location.pathname === '/') { // anciens liens ?page= / ?article=
        const q = new URLSearchParams(location.search), old = q.get('article'), page = q.get('page');
        const map = { atp: 'atp', wta: 'wta', itf: 'itf', about: 'a-propos', privacy: 'confidentialite', legal: 'mentions-legales' };
        if (old) location.replace('/article.html?a=' + encodeURIComponent(old));
        else if (map[page]) location.replace(`/${map[page]}.html`);
    }

    const menus = [...document.querySelectorAll('[data-menu]')];
    const setMenu = (btn, open) => { btn.setAttribute('aria-expanded', open); document.getElementById(btn.dataset.menu).classList.toggle('hidden', !open); };
    document.addEventListener('click', e => menus.forEach(b => setMenu(b, b.contains(e.target) && b.getAttribute('aria-expanded') !== 'true')));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') menus.forEach(b => setMenu(b, false)); });

    /* Cookies : Google Analytics et AdSense ne sont chargés qu'après accord */
    const KEY = 'deuce_consent_v2', SIX_MONTHS = 182 * 864e5;
    const readChoice = () => { try { const c = JSON.parse(localStorage.getItem(KEY)); return c && Date.now() - c.at < SIX_MONTHS ? c.value : null; } catch { return null; } };
    const load = src => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); };
    let started = false;
    function startTrackers() {
        if (started || location.pathname === '/admin.html') return;
        started = true;
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
        window.gtag('config', SITE.analyticsId);
        load(`https://www.googletagmanager.com/gtag/js?id=${SITE.analyticsId}`);
        if (SITE.adsEnabled) load(`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE.adsClient}`);
    }
    const banner = $('#cookie-banner');
    document.querySelectorAll('[data-consent]').forEach(btn => btn.addEventListener('click', () => {
        const value = btn.dataset.consent;
        if (value === 'open') { banner.classList.remove('hidden'); banner.querySelector('button').focus(); return; }
        try { localStorage.setItem(KEY, JSON.stringify({ value, at: Date.now() })); } catch { /* navigation privée */ }
        banner.classList.add('hidden');
        if (value === 'accepted') startTrackers();
        else {
            const parts = location.hostname.split('.');
            const domains = ['', ...parts.map((_, i) => `;domain=.${parts.slice(i).join('.')}`)];
            document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(n => /^_g/.test(n)).forEach(n =>
                domains.forEach(d => { document.cookie = `${n}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/${d}`; }));
            if (started) location.reload();
        }
    }));
    const choice = readChoice();
    if (choice === 'accepted') startTrackers(); else if (!choice) banner.classList.remove('hidden');

    document.querySelectorAll('[data-copy]').forEach(btn => btn.addEventListener('click', () =>
        navigator.clipboard.writeText(btn.dataset.copy).then(() => { const s = btn.querySelector('span:last-child'); s.textContent = 'Copié !'; setTimeout(() => { s.textContent = 'Copier le lien'; }, 1800); })));

    const form = $('#contact-form');
    if (form) form.addEventListener('submit', async e => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(form)), status = $('#contact-status'), btn = form.querySelector('[type=submit]');
        if (data.website) return; // robot
        delete data.website; btn.disabled = true; status.textContent = 'Envoi…';
        try {
            const r = await fetch(`${SITE.supabaseUrl}/rest/v1/contacts`, { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(data) });
            if (!r.ok) throw new Error(r.status);
            form.reset(); status.textContent = 'Message envoyé, merci ! Nous vous répondrons rapidement.';
        } catch { status.textContent = 'Une erreur est survenue, merci de réessayer plus tard.'; }
        btn.disabled = false;
    });

    /* Accueil : « À la une » suit le dernier article sans attendre la reconstruction */
    function updateHome(list, hero, items) {
        const builtId = Number(list.dataset.max), top = items[0];
        if (!top || Number(top.id) === builtId) return;
        const old = items.find(a => Number(a.id) === builtId); // absent s'il a été supprimé
        const fresh = items.filter(a => Number(a.id) > builtId);
        if (!fresh.length && old) return;
        const oldHref = hero.getAttribute('href'), oldImg = hero.querySelector('img');
        // Si le nouveau « À la une » avait déjà sa carte, on reprend son lien et sa photo allégée
        const existing = fresh.length ? null : [...list.children].find(c => c.getAttribute('href') === path(top));
        const light = existing && existing.querySelector('img[srcset]');
        const lead = light ? { ...top, img: { src: light.getAttribute('src'), srcset: light.getAttribute('srcset') } } : top;
        hero.setAttribute('href', path(top));
        hero.innerHTML = `${top.image ? image(lead, '(min-width:1152px) 1120px, 92vw', true) : ''}
<div class="feature-overlay"><span class="score-chip ${chip(top.category)}"><span class="dot"></span>À LA UNE • ${esc(top.category)}</span><h2 class="feature-title mt-4">${esc(top.title)}</h2><p class="feature-text">${esc(excerpt(top.content, 180))}</p></div>`;
        if (existing) existing.remove();
        const added = fresh.slice(1);
        if (old && fresh.length) added.push(old);
        list.insertAdjacentHTML('afterbegin', added.map(a => card(a, list.dataset.level)).join(''));
        if (old && fresh.length) { // l'ancien « À la une » redevient une carte, avec son lien et sa photo
            const moved = list.children[added.length - 1];
            moved.setAttribute('href', oldHref);
            if (oldImg) {
                oldImg.removeAttribute('fetchpriority');
                oldImg.loading = 'lazy';
                if (oldImg.hasAttribute('sizes')) oldImg.sizes = '(min-width:1024px) 360px, (min-width:768px) 50vw, 92vw';
                moved.querySelector('.card-media').replaceChildren(oldImg);
            }
        }
        while (list.children.length > 9) list.lastElementChild.remove();
    }

    /* Articles publiés depuis la dernière construction : ajoutés en tête de liste */
    const list = $('[data-live]');
    if (list) {
        const { category, max, level } = list.dataset;
        const hero = $('.feature-card');
        if (hero) api('articles?select=*&order=id.desc&limit=10').then(items => updateHome(list, hero, items)).catch(() => {});
        else api(`articles?select=*&id=gt.${Number(max)}${category ? `&category=eq.${category}` : ''}&order=id.desc&limit=9`)
            .then(items => { if (items.length) list.insertAdjacentHTML('afterbegin', items.map(a => card(a, level)).join('')); })
            .catch(() => {});
    }

    const wrap = $('#article-wrap');
    if (!wrap) return;
    function show(a, withImage) {
        $('#article-title').textContent = a.title;
        $('#article-chip').className = 'score-chip ' + chip(a.category);
        $('#article-chip').innerHTML = '<span class="dot"></span>' + esc(a.category);
        $('#article-date').textContent = a.date || '';
        $('#article-content').innerHTML = body(a.content);
        if (withImage) $('#article-media').innerHTML = a.image ? image(a, '92vw', true) : '';
    }
    function missing(message) {
        wrap.classList.add('hidden');
        let s = $('#article-status');
        if (!s) { s = document.createElement('p'); s.id = 'article-status'; s.className = 'empty'; wrap.before(s); }
        s.classList.remove('hidden'); s.textContent = message;
    }
    if (!wrap.hasAttribute('data-dynamic')) { // page générée : on reflète les modifications récentes
        const before = $('#article-content').innerHTML;
        api(`articles?select=*&id=eq.${Number(wrap.dataset.id)}`).then(([a]) => {
            if (!a) return missing("Cet article n'est plus disponible.");
            const tmp = document.createElement('div'); tmp.innerHTML = body(a.content);
            if (tmp.innerHTML !== before || a.title !== $('#article-title').textContent) show(a, false);
        }).catch(() => {});
        return;
    }
    (async () => { // secours : article.html?a=...
        const q = new URLSearchParams(location.search), wanted = q.get('a') || q.get('article') || '';
        let a;
        if (/^\d+$/.test(wanted)) [a] = await api(`articles?select=*&id=eq.${wanted}`);
        else if (wanted) {
            for (let offset = 0; !a; ) {
                const batch = await api(`articles?select=id,title&order=id.desc&limit=500&offset=${offset}`);
                if (!batch.length) break;
                const hit = batch.find(x => slugify(x.title) === wanted);
                if (hit) [a] = await api(`articles?select=*&id=eq.${hit.id}`);
                offset += batch.length;
            }
        }
        if (!a) return missing('Article introuvable.');
        const target = path(a);
        if (!q.has('apercu') && target.startsWith('/articles/')) {
            const r = await fetch(target, { method: 'HEAD' }).catch(() => null);
            if (r && r.ok) return location.replace(target);
        }
        show(a, true);
        document.title = `${a.title} — Deuce Actu`;
        const l = document.createElement('link'); l.rel = 'canonical'; l.href = SITE.url + target; document.head.appendChild(l);
        $('#article-status').classList.add('hidden'); wrap.classList.remove('hidden');
    })().catch(() => missing("Impossible de charger l'article. Réessayez plus tard."));
})();
