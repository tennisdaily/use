
// Pages fixes. {{CONTACT}} est remplacé par l'adresse définie dans la variable CONTACT_EMAIL
// (GitHub > Settings > Secrets and variables > Actions > Variables).
const fs = require('fs'), path = require('path');
module.exports = ({ hero, icon, esc }) => {
    const mail = (process.env.CONTACT_EMAIL || 'presse@deucee.shop').trim();
    const contact = mail
        ? `<a class="underline text-emerald-700 font-semibold" href="mailto:${esc(mail)}">${esc(mail)}</a>`
        : '<a class="underline text-emerald-700 font-semibold" href="/contact.html">notre formulaire de contact</a>';
    const text = f => fs.readFileSync(path.join(__dirname, f), 'utf8').split('{{CONTACT}}').join(contact);
    const box = html => `<div class="max-w-2xl mx-auto px-4 py-12"><div class="text-box space-y-4">${html}</div></div>`;
    return [
        { file: 'a-propos.html', active: 'about', title: 'À propos — Deuce Actu', description: "Deuce Actu est un site indépendant dédié à l'actualité du tennis mondial : circuits ATP, WTA et ITF.", main: hero('À propos de Deuce Actu', 'Qui sommes-nous ?') + box(text('about.html')) },
        { file: 'contact.html', active: 'contact', title: 'Contact — Deuce Actu', description: "Contactez l'équipe de Deuce Actu pour toute question, remarque ou suggestion.", main: hero('Nous contacter', 'Une question ?') + `<div class="max-w-xl mx-auto px-4 py-12"><form id="contact-form" class="text-box space-y-4">
<div><label class="field-label" for="contact-name">Nom</label><input type="text" id="contact-name" name="name" class="field-input" autocomplete="name" maxlength="120" required></div>
<div><label class="field-label" for="contact-email">Email</label><input type="email" id="contact-email" name="email" class="field-input" autocomplete="email" maxlength="200" required></div>
<div><label class="field-label" for="contact-message">Message</label><textarea id="contact-message" name="message" rows="5" class="field-input" maxlength="5000" required></textarea></div>
<div class="trap" aria-hidden="true"><label for="website">Ne pas remplir</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
<p class="text-xs">Ces informations servent uniquement à vous répondre. <a class="underline" href="/confidentialite.html">Politique de confidentialité</a>.</p>
<button type="submit" class="load-more-btn w-full justify-center">${icon('envelope')} Envoyer le message</button>
<p id="contact-status" role="status" class="text-sm font-semibold text-center"></p></form></div>` },
        { file: 'confidentialite.html', title: 'Politique de confidentialité — Deuce Actu', description: 'Politique de confidentialité de Deuce Actu : données personnelles, cookies et publicité.', main: hero('Politique de confidentialité') + box(text('privacy.html')) },
        { file: 'mentions-legales.html', title: 'Mentions légales — Deuce Actu', description: 'Mentions légales de Deuce Actu : éditeur, hébergement et propriété intellectuelle.', main: hero('Mentions légales') + box(text('legal.html')) }
    ];
};
