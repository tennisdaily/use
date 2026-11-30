/* Fonctions communes au générateur (Node) et au navigateur. */
(function (root) {
    const SITE = {
        url: 'https://deuceactu.fr',
        supabaseUrl: 'https://wywfqdlrlncvqvxznshm.supabase.co',
        supabaseKey: 'sb_publishable_PZ56ks1RrEOtoOw14hb2jg_-3zaZA3b', // clé publique
        analyticsId: 'G-Z08NHR82GZ',
        adsClient: 'ca-pub-7920113065336169',
        // Passer à true seulement après validation AdSense ET activation du message de consentement certifié.
        adsEnabled: false
    };
    const slugify = t => (t || '').toString().toLowerCase().normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '').replace(/\-\-+/g, '-').replace(/^-+/, '').replace(/-+$/, '');
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const plain = c => (c || '').replace(/^##\s*/gm, '').replace(/\*\*(.*?)\*\*/g, '$1')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\s+/g, ' ').trim();
    const excerpt = (c, n) => { const t = plain(c); return t.length > n ? t.slice(0, n).trim() + '…' : t; };
    const path = a => { const s = a.slug || slugify(a.title); return s ? `/articles/${s}.html` : `/article.html?a=${Number(a.id)}`; };
    const chip = c => ({ ATP: 'chip-atp', WTA: 'chip-wta', ITF: 'chip-itf' }[c] || 'chip-divers');

    function link(text, url) {
        const old = url.match(/^(?:https?:\/\/(?:www\.)?(?:deucee\.shop|deuceactu\.fr)\/|\/)?article\.html\?a=([\w-]*[a-z_-][\w-]*)$/i);
        if (old) url = `/articles/${old[1]}.html`;
        if (!/^(https?:\/\/|mailto:|\/(?!\/))/i.test(url)) return text; // bloque javascript: etc.
        const external = /^https?:/i.test(url) ? ' target="_blank" rel="noopener"' : '';
        return `<a href="${url}" class="article-link"${external}>${text}</a>`;
    }
    function body(content) {
        return esc(content).split('\n').map(raw => {
            let l = raw.trim();
            if (!l) return '';
            const title = l.startsWith('##');
            if (title) l = l.replace(/^##\s*/, '');
            l = l.replace(/\*\*(.*?)\*\*/g, '<em>$1</em>').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => link(t, u));
            return title ? `<h2>${l}</h2>` : `<p class="mb-4">${l}</p>`;
        }).join('');
    }
    // a.img = { src, srcset } quand le générateur a créé des versions allégées
    function image(a, sizes, eager) {
        const src = a.img ? a.img.src : a.image;
        const set = a.img ? ` srcset="${a.img.srcset}" sizes="${sizes}"` : '';
        return `<img src="${esc(src)}"${set} alt="${esc(a.title)}" width="960" height="600" style="object-position:${esc(a.image_position || 'center center')}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
    }
    function card(a, level) {
        const h = level || 'h3';
        return `<a href="${path(a)}" class="article-card">
<div class="card-media">${a.image ? image(a, '(min-width:1024px) 360px, (min-width:768px) 50vw, 92vw') : ''}</div>
<div class="card-body"><span class="score-chip ${chip(a.category)}"><span class="dot"></span>${esc(a.category)}</span>
<${h} class="card-title">${esc(a.title)}</${h}>
<p class="card-excerpt">${esc(excerpt(a.content, 130))}</p>
<p class="card-meta mt-4">${esc(a.date || '')}</p></div></a>`;
    }
    const api = { SITE, slugify, esc, plain, excerpt, path, chip, body, image, card };
    if (typeof module !== 'undefined') module.exports = api; else root.DA = api;
})(this);
