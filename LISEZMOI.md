# Deuce Actu, version 3 : mise en ligne

Garde les anciens fichiers jusqu'à l'étape D : ils permettent de revenir en arrière.

## A. Supabase
1. Authentication > Sign In / Providers : désactive "Allow new users to sign up".
2. SQL Editor : colle `supabase/1-verifier.sql`, clique sur Run, et garde une capture du résultat
   (l'étape 4 remplace les règles des tables articles et contacts).
3. Authentication > Users : vérifie les comptes et copie le "User UID" de chaque rédacteur de confiance.
4. SQL Editor : colle `supabase/2-securite.sql`, remplace les zéros par ces UID, puis Run.
   En cas d'erreur, rien n'est modifié.

## B. GitHub : envoyer les fichiers
5. Dézippe, puis "Add file > Upload files" : glisse tous les fichiers et dossiers, puis "Commit changes".
6. Vérifie que `.github/workflows/deploy.yml` existe. Sinon "Add file > Create new file", tape ce chemin
   et colle le contenu du fichier. (Mac : Cmd + Maj + . pour voir les dossiers cachés.)
7. Supprime `.github/workflows/sitemap.yml` (ancien robot).
8. Pour afficher ton e-mail de contact : Settings > Secrets and variables > Actions > onglet Variables >
   New repository variable, nom `CONTACT_EMAIL`, valeur : l'adresse publique du site.
   Sans cette variable, les pages renvoient vers le formulaire de contact. L'adresse sera visible de tous.

## C. Basculer
9. Settings > Pages > Source : choisis "GitHub Actions". Vérifie que le domaine personnalisé est toujours deucee.shop.
10. Actions > "Construire et publier le site" > Run workflow. Attends la coche verte.
    (Un échec survenu avant l'étape 9 est normal.)
11. Vérifie : accueil, un article, formulaire de contact, connexion sur /admin.html, publication d'un article test
    puis suppression, et /sitemap.xml.
    Retour en arrière : Settings > Pages > "Deploy from a branch" > main.

## D. Nettoyer (seulement quand tout fonctionne ; plus de retour en arrière simple ensuite)
12. Supprime les anciens fichiers à la racine : tous les .html, les .js SAUF build.js et lib.js,
    styles.css, sitemap.xml, rect1.svg, ads.txt, robots.txt, ainsi que le dossier articles/ et
    scripts/generate-site.js. Ne supprime pas les dossiers assets, content, static, supabase et .github.
    Le fichier CNAME à la racine peut rester.

## À savoir
- Le robot reconstruit le site environ toutes les 30 minutes (GitHub peut avoir du retard). "Run workflow" force la mise à jour.
- Dans un dépôt public sans activité pendant 60 jours, GitHub désactive la tâche programmée : réactive-la dans Actions.
- Publicité : désactivée. Après validation AdSense ET activation du message de consentement certifié de Google,
  passe `adsEnabled` à true dans lib.js. Vérifie alors que ton bandeau et celui de Google ne font pas doublon.
- Mentions légales : complète les textes entre crochets dans content/legal.html.
