/* Espace rédaction. La vraie protection est dans Supabase (supabase/2-securite.sql). */
(function () {
    const { SITE, slugify, esc, path } = window.DA;
    const db = window.supabase.createClient(SITE.supabaseUrl, SITE.supabaseKey);
    const $ = id => document.getElementById(id);
    const toggle = (id, show) => $(id).classList.toggle('hidden', !show);
    let user = null, editing = null, file = null, position = 'center center';
    const message = text => { $('admin-message').textContent = text || ''; toggle('admin-message', !!text); };

    async function refresh() {
        const { data: { session } } = await db.auth.getSession();
        user = null;
        if (session) {
            const { data: ok, error } = await db.rpc('is_admin');
            if (error) message("La sécurité n'est pas encore installée : lance supabase/2-securite.sql dans Supabase (voir LISEZMOI).");
            else if (ok !== true) { await db.auth.signOut(); message("Ce compte n'est pas autorisé à rédiger."); }
            else { user = session.user; message(''); }
        }
        toggle('login-form', !user);
        toggle('admin-shell', !!user);
    }
    $('login-form').addEventListener('submit', async e => {
        e.preventDefault(); message('');
        const { error } = await db.auth.signInWithPassword({ email: $('login-id').value, password: $('login-password').value });
        if (error) return message('Connexion impossible : vérifie ton identifiant et ton mot de passe.');
        $('login-password').value = ''; await refresh();
    });
    $('logout').addEventListener('click', async () => { await db.auth.signOut(); location.reload(); });

    function framing(src) {
        $('preview').src = src; $('preview').style.objectPosition = position; toggle('framing-wrap', true);
        const grid = $('framing-grid'); grid.innerHTML = '';
        for (const y of ['top', 'center', 'bottom']) for (const x of ['left', 'center', 'right']) {
            const cell = document.createElement('button'), value = `${x} ${y}`;
            cell.type = 'button'; cell.className = 'framing-cell' + (value === position ? ' selected' : '');
            cell.setAttribute('aria-label', 'Cadrage ' + value); cell.innerHTML = '<span class="framing-dot"></span>';
            cell.onclick = () => { position = value; $('preview').style.objectPosition = value; grid.querySelectorAll('button').forEach(c => c.classList.toggle('selected', c === cell)); };
            grid.appendChild(cell);
        }
    }
    $('f-image').addEventListener('change', e => { file = e.target.files[0] || null; if (file) { position = 'center center'; framing(URL.createObjectURL(file)); } });

    // Réduit la photo (1600 px maximum) avant l'envoi
    async function compress(f) {
        const bmp = await createImageBitmap(f);
        const ratio = Math.min(1, 1600 / bmp.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(bmp.width * ratio); canvas.height = Math.round(bmp.height * ratio);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
        const to = type => new Promise(r => canvas.toBlob(r, type, 0.82));
        let blob = await to('image/webp');
        if (!blob || blob.type !== 'image/webp') blob = await to('image/jpeg'); // certains Safari
        return blob;
    }
    function reset() {
        editing = null; file = null; position = 'center center';
        $('article-form').reset(); toggle('framing-wrap', false); toggle('f-cancel', false);
        $('f-submit').textContent = "Publier l'article";
    }
    $('f-cancel').addEventListener('click', reset);

    $('article-form').addEventListener('submit', async e => {
        e.preventDefault(); message(''); $('f-submit').disabled = true;
        try {
            const title = $('f-title').value.trim();
            let url = editing && editing.image;
            if (file) {
                const blob = await compress(file);
                const name = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${blob.type === 'image/webp' ? 'webp' : 'jpg'}`;
                const { error } = await db.storage.from('article-images').upload(name, blob, { contentType: blob.type, cacheControl: '31536000' });
                if (error) throw error;
                url = db.storage.from('article-images').getPublicUrl(name).data.publicUrl;
            }
            if (!url) throw new Error('Choisis une photo de couverture.');
            const row = { title, category: $('f-category').value, content: $('f-content').value, image: url, image_position: position };
            const insert = () => ({ ...row, date: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }), author_id: user.id, author_name: 'Rédaction' });
            const { data, error } = await (editing
                ? db.from('articles').update(row).eq('id', editing.id).select('id')
                : db.from('articles').insert([insert()]).select('id'));
            if (error) throw error;
            if (!data.length) throw new Error("Rien n'a été enregistré (droits insuffisants).");
            location.href = `/article.html?a=${encodeURIComponent(slugify(title) || data[0].id)}&apercu=1`;
        } catch (err) { message('Erreur : ' + err.message); window.scrollTo(0, 0); }
        $('f-submit').disabled = false;
    });

    function tab(name) {
        $('tab-write').classList.toggle('active', name === 'write'); $('tab-mine').classList.toggle('active', name === 'mine');
        toggle('article-form', name === 'write'); toggle('mine', name === 'mine');
    }
    async function mine() {
        tab('mine'); $('mine').textContent = 'Chargement…';
        const { data, error } = await db.from('articles').select('*').eq('author_id', user.id).order('id', { ascending: false });
        if (error) return message('Erreur : ' + error.message);
        $('mine').innerHTML = data.length ? '' : '<p>Aucun article publié.</p>';
        for (const a of data) {
            const row = document.createElement('div'); row.className = 'mine-row';
            row.innerHTML = `<div><strong>${esc(a.title)}</strong><br><span class="text-xs">${esc(a.category)} · ${esc(a.date)}</span></div><div class="flex gap-2"><a class="copy-btn" href="${path(a)}">Voir</a><button type="button" class="copy-btn">Modifier</button><button type="button" class="copy-btn danger">Supprimer</button></div>`;
            const [edit, remove] = row.querySelectorAll('button');
            edit.onclick = () => {
                reset(); editing = a; position = a.image_position || 'center center';
                $('f-title').value = a.title; $('f-category').value = a.category; $('f-content').value = a.content;
                if (a.image) framing(a.image);
                $('f-submit').textContent = 'Enregistrer les modifications'; toggle('f-cancel', true); tab('write');
            };
            remove.onclick = async () => {
                if (!confirm('Supprimer définitivement cet article ?')) return;
                const { data: gone, error } = await db.from('articles').delete().eq('id', a.id).select('id');
                if (error || !gone.length) return message('Suppression impossible.');
                mine();
            };
            $('mine').appendChild(row);
        }
    }
    $('tab-write').addEventListener('click', () => tab('write'));
    $('tab-mine').addEventListener('click', mine);
    refresh();
})();
