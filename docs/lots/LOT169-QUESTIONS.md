# Lot 169 : questions de la phase 18 (version en ligne)

Parti de `main` f088c21 (lot 168). L'analyse est dans `LOT169-ANALYSE.md` ; lis-la d'abord, les questions y renvoient.

Chaque question a une option « Recommandé ». Réponds par exemple « tout A » ou « tout A sauf Q18 : B ». Ta réponse sera la décision 175. Ensuite viendra une livraison par sujet (Q31).

---

## Questions générales

**Q1. Nom et documents de la phase ?**
- **A (Recommandé) :** phase 18 du plan technique, « Version en ligne », avec un ADR-048 qui reprend tes réponses. Ces documents vont dans le lot du sujet 1. Ta règle du 2026-12-17 (« KI-038 : revérifier electron-builder 27 au début de chaque phase ») est écrite dans PASSATION §1 dans ce même lot.
- **B :** un lot de documentation seul d'abord.

**Q2. Sur quels appareils ?**
- **A (Recommandé) :** ordinateurs seulement (Windows, Mac, Linux), avec souris et clavier, comme la version Windows. Sur un téléphone ou une tablette, une page dit que SlicyWeb demande un ordinateur.
- **B :** aussi les tablettes (gestes tactiles à ajouter pour la vue 3D et les poignées : beaucoup de travail en plus).

---

## Hébergement et adresse

**Q3. Où héberger le site ?**
- **A (Recommandé) :** GitHub Pages, depuis le dépôt du code `noam76tr/slicyweb` (public, donc gratuit). Un workflow GitHub Actions construit et publie le site quand tu cliques sur « Run workflow » dans l'onglet Actions. Rien à construire chez toi.
- **B :** GitHub Pages depuis un nouveau dépôt public `slicyweb-web`, où tu envoies le site construit (dossier `dist/web`) par le site de GitHub. Utile seulement si le dépôt du code devient privé un jour.
- **C :** Cloudflare Pages (gratuit, marche aussi avec un dépôt privé) : un compte de plus à créer.

**Q4. Quelle adresse ?** (À choisir maintenant : la changer plus tard fait perdre aux utilisateurs leurs profils et leurs préférences gardés dans le navigateur.)
- **A (Recommandé) :** `https://noam76tr.github.io/slicyweb/`, gratuite.
- **B :** un nom de domaine à toi (par exemple `slicyweb.app`), environ 10 à 20 $ par an, que tu achètes et relies à GitHub Pages ; le lot dirait comment.

**Q5. Que voit-on en ouvrant l'adresse ?**
- **A (Recommandé) :** SlicyWeb directement, comme à l'ouverture de la version Windows. Aide > À propos donne le lien vers la version Windows.
- **B :** une petite page d'accueil avec deux boutons, « Ouvrir SlicyWeb en ligne » et « Télécharger pour Windows ».

**Q6. Versions du site et de Windows ?**
- **A (Recommandé) :** même numéro de version pour les deux. Le site est publié en même temps que chaque version Windows (après la release dans `slicyweb-releases`, tu cliques « Run workflow »).
- **B :** le site est publié à chaque lot, sans attendre une version.

---

## Confidentialité

**Q7. Tout se fait dans le navigateur ?**
- **A (Recommandé) :** oui. Aucun fichier (modèles, projets, profils) n'est envoyé à un serveur : SlicyWeb n'a pas de serveur. Les seules adresses lues sont le site lui-même (GitHub Pages) et `raw.githubusercontent.com/noam76tr/slicyweb-profiles/` pour actualiser les profils, comme sous Windows. Ni statistiques de visite, ni cookies, ni publicité. La politique de sécurité de la page (CSP) n'autorise que ces deux adresses.
- **B :** comme A, avec en plus un compteur de visites anonyme (par exemple GoatCounter), annoncé dans la page Confidentialité.

**Q8. Dire ce que voit GitHub ?**
- **A (Recommandé) :** oui. Une section « Confidentialité » dans l'aide (manuel, 3 langues) : ce qui reste dans le navigateur, et le fait que GitHub enregistre l'adresse IP des visiteurs pour la sécurité, avec le lien vers la déclaration de confidentialité de GitHub.
- **B :** rien de plus que la licence.

---

## Navigateurs

**Q9. Quels navigateurs pris en charge ?**
- **A (Recommandé) :**
  - **Chrome et Edge 137 ou plus :** pris en charge, avec tout (vrai « Enregistrer », projets récents).
  - **Firefox 129 ou plus :** pris en charge, avec les limites de l'analyse (enregistrer = télécharger, pas de projets récents).
  - **Safari 17 ou plus :** « devrait marcher », testé seulement avec WebKit dans les tests automatiques, jamais dans un vrai Safari (pas de Mac). Dit comme tel dans l'aide.
- **B :** seulement Chrome et Edge ; Firefox et Safari voient le message de Q10.
- **C :** les trois au même niveau (Safari ne peut pas être vérifié).

**Q10. Navigateur trop ancien ou non pris en charge ?**
- **A (Recommandé) :** au démarrage, SlicyWeb vérifie ce dont il a besoin (WebGL 2, Ed25519, IndexedDB…). S'il manque quelque chose, une page dans la langue du navigateur dit quels navigateurs utiliser, avec le lien vers la version Windows. SlicyWeb ne démarre pas à moitié.
- **B :** pas de vérification ; ce qui ne marche pas échoue avec son message d'erreur habituel.

**Q11. Prévenir des limites de Firefox et Safari ?**
- **A (Recommandé) :** oui, une fois. Au premier « Enregistrer » dans Firefox ou Safari, un message dit : « Dans ce navigateur, Enregistrer télécharge le projet dans votre dossier Téléchargements. » avec une case « Ne plus afficher ».
- **B :** seulement dans l'aide.

---

## Fichiers

**Q12. Enregistrer un `.wyproj` ?**
- **A (Recommandé) :**
  - Chrome et Edge : comme sous Windows. « Enregistrer » écrit dans le même fichier, « Enregistrer sous » ouvre la fenêtre du navigateur (le navigateur demande une autorisation la première fois).
  - Firefox et Safari : « Enregistrer » et « Enregistrer sous » téléchargent le projet, avec le même nom de fichier que sous Windows.
  - Le format `.wyproj` ne change pas : un projet du site s'ouvre dans la version Windows, et l'inverse.
- **B :** téléchargement dans tous les navigateurs (même comportement partout, moins pratique dans Chrome et Edge).

**Q13. Projets récents ?**
- **A (Recommandé) :** Chrome et Edge : la liste existe (10 au plus, comme sous Windows), le navigateur redemande l'autorisation en rouvrant. Firefox et Safari : l'entrée « Projets récents » du menu Fichier est cachée.
- **B :** cachée dans tous les navigateurs.

**Q14. Export vers les slicers ?**
- **A (Recommandé) :** les 1 à 3 fichiers sont téléchargés dans tous les navigateurs, avec les mêmes noms que sous Windows. Le navigateur peut demander une fois d'« autoriser plusieurs téléchargements ». Le bouton « Afficher dans le dossier » est caché. Le contenu des fichiers est identique à celui de la version Windows (même code), donc les contrôles Cura et OrcaSlicer déjà faits restent valables.
- **B :** Chrome et Edge : choix d'un dossier, les fichiers y sont écrits ensemble ; Firefox et Safari : téléchargement.
- **C :** un seul ZIP avec les fichiers (à décompresser avant d'ouvrir dans le slicer).

**Q15. Importer et exporter des profils (fichiers) ?**
- **A (Recommandé) :** comme les projets (Q12) : « Ouvrir » du navigateur pour importer ; pour exporter, fenêtre « Enregistrer » dans Chrome et Edge, téléchargement dans Firefox et Safari. Même format de fichier que sous Windows : c'est le moyen de passer ses profils de la version Windows au site et l'inverse.
- **B :** téléchargement partout.

**Q16. Fermer l'onglet avec des changements non enregistrés ?**
- **A (Recommandé) :** le navigateur affiche son propre message « Quitter le site ? » (c'est le seul permis ; il n'a pas de bouton « Enregistrer »). La sauvegarde automatique garde le travail (Q17).
- **B :** aucun message.

**Q17. Sauvegarde automatique et récupération ?**
- **A (Recommandé) :** la copie est gardée dans le navigateur, avec le même intervalle et le même réglage dans Préférences. Comme un navigateur ne distingue pas bien une fermeture normale d'un plantage, la copie est gardée **tant que le projet a des changements non enregistrés**, et supprimée quand il est enregistré, fermé par « Nouveau projet » ou quand l'utilisateur refuse la récupération. À l'ouverture suivante, la même fenêtre de récupération que sous Windows est proposée s'il reste une copie.
- **B :** comme sous Windows : copie supprimée dès que l'onglet se ferme normalement (un onglet tué par le navigateur peut alors être vu comme une fermeture normale, et le travail perdu).

**Q18. Plusieurs onglets ?**
- **A (Recommandé) :** un seul SlicyWeb à la fois, comme sous Windows. Un second onglet affiche « SlicyWeb est déjà ouvert dans un autre onglet » avec un bouton « Utiliser ici » (l'autre onglet s'arrête alors proprement, après sa sauvegarde automatique). Pas de conflit entre deux onglets qui changent les mêmes profils ou préférences.
- **B :** plusieurs onglets, chacun avec son projet et sa copie de sauvegarde automatique ; les profils et préférences changés dans un onglet arrivent dans les autres.

**Q19. Garder les données du site (profils de l'utilisateur, préférences, copie de sauvegarde) ?**
- **A (Recommandé) :** au premier démarrage, SlicyWeb demande au navigateur de garder ses données (Chrome et Edge décident seuls ; Firefox affiche une question à l'utilisateur). L'aide dit que ces données restent dans ce navigateur sur cet ordinateur, qu'elles sont effacées si on efface les données de navigation (et par Safari après 7 jours sans visite), et qu'on les sauvegarde avec l'export des profils et l'enregistrement des projets.
- **B :** ne rien demander au navigateur ; seulement l'aide.

---

## Mises à jour, profils, raccourcis

**Q20. Mises à jour du site ?**
- **A (Recommandé) :** le site est toujours à jour en rechargeant la page. Pas de recherche de version sur le site : « Aide > Rechercher des mises à jour » et la case de recherche automatique des Préférences sont cachées sur le site. « Aide > Notes de version » reste. Si un onglet resté ouvert pendant une publication ne trouve plus une partie du programme, un message dit : « Une nouvelle version de SlicyWeb est en ligne. Rechargez la page. » (la sauvegarde automatique garde le travail).
- **B :** une barre « Nouvelle version » comme sous Windows, en lisant `latest.json`.

**Q21. Actualiser les profils sur le site ?**
- **A (Recommandé) :** comme sous Windows : recherche automatique au démarrage au plus une fois par 24 heures (même réglage dans Préférences), et Imprimante > Actualiser les profils. Même signature, même vérification, même message en cas de refus. Les profils téléchargés sont gardés dans le navigateur.
- **B :** recherche à chaque ouverture du site.

**Q22. Installer le site comme application (Chrome et Edge), hors connexion, double-clic sur `.wyproj` ?**
- **A (Recommandé) :** pas dans cette phase. La version Windows reste celle qui marche hors connexion et qui ouvre les `.wyproj` par double-clic. Noté comme idée de phase future.
- **B :** dans cette phase, comme dernier sujet : site installable, utilisable hors connexion, `.wyproj` ouverts par double-clic dans Chrome et Edge, Ctrl+N capté. Demande en plus une barre « Nouvelle version : recharger » (Q20 B).

**Q23. Ctrl+N (Nouveau projet) ?** Dans un onglet, Chrome, Edge et Firefox gardent Ctrl+N pour ouvrir une fenêtre ; SlicyWeb ne peut pas le capter.
- **A (Recommandé) :** sur le site, « Nouveau projet » n'a pas de raccourci (menu Fichier seulement). Le manuel le dit. Les autres raccourcis restent (Ctrl+O, Ctrl+S, Ctrl+Maj+S, Ctrl+Z, Ctrl+Y, Ctrl+A, Ctrl+D, Ctrl+E).
- **B :** sur le site, Alt+N à la place (affiché dans le menu). Risque : touche déjà prise dans certains navigateurs ou dispositions de clavier.

---

## Un seul code pour Windows et le site

**Q24. Comment partager le code ?**
- **A (Recommandé) :** un seul code (`src/`). La construction donne deux résultats : la version Windows comme aujourd'hui (`npm run build`, `npm run dist`), et le site (`npm run build:web`, dans `dist/web`). Un **pont web** répond aux mêmes canaux que le pont d'Electron, dans la page. Le code qui écrit sur le disque est séparé en deux : la logique (commune) et le stockage (disque pour Windows, IndexedDB pour le site). La version Windows garde exactement son comportement ; ses 116 e2e le vérifient.
- **B :** une copie du code pour le site (deux codes à tenir à jour ; contraire à l'architecture du projet).

**Q25. Une nouvelle version Windows ?** Le partage du code (Q24) touche des fichiers de la version Windows sans changer ce qu'elle fait.
- **A (Recommandé) :** SlicyWeb 1.1.0 à la fin de la phase, publiée le même jour pour Windows et pour le site (Q6 A). Pour un utilisateur Windows, rien ne change ; les notes de version annoncent le site.
- **B :** la version Windows reste en 1.0.1 ; le site a son propre numéro.

**Q26. Tests ?**
- **A (Recommandé) :**
  - tous les tests unitaires actuels, plus ceux du pont web et du stockage du navigateur ;
  - les 116 e2e de la version Windows, inchangés ;
  - de nouveaux e2e du site dans Chromium, ajoutés à chaque sujet ;
  - à la clôture, une petite série (ouvrir, importer, exporter, enregistrer) aussi dans Firefox et WebKit. Tu installes une fois ces deux navigateurs pour Playwright avec `npx playwright install firefox webkit`.
- **B :** e2e du site dans Chromium seulement.

---

## Licence et « À propos »

**Q27. Licence du site ?**
- **A (Recommandé) :** une seule licence pour Windows et le site, complétée. Le texte complet en français sera en tête du lot du sujet 3 pour ta relecture avant envoi (comme au lot 157). Changements prévus :
  - §1 : la licence couvre aussi le site (« SlicyWeb en ligne ») ;
  - §2 : utiliser le site dans son navigateur est permis gratuitement ;
  - §3 : interdit aussi de mettre une copie du site en ligne et de l'afficher dans le cadre d'un autre site ;
  - §4 : sur le site, les composants libres sont les bibliothèques JavaScript (Electron et Chromium ne concernent que Windows) ;
  - §7 : le site est chargé depuis les serveurs de GitHub, qui enregistrent l'adresse IP ; les fichiers ne quittent jamais le navigateur ;
  - §10 : à la fin de la licence, cesser d'utiliser le site et effacer ses données.
- **B :** une licence séparée pour le site.

**Q28. Accepter la licence sur le site ?** (Il n'y a pas d'installeur avec sa case à cocher.)
- **A (Recommandé) :** à la première visite, une fenêtre montre la licence avec « J'accepte » et « Je refuse ». « Je refuse » affiche une page qui dit qu'on ne peut pas utiliser SlicyWeb sans l'accepter. La question revient seulement si la licence change.
- **B :** pas de fenêtre ; la licence est dans Aide > À propos et un lien en bas de la fenêtre.

**Q29. Aide > À propos sur le site ?**
- **A (Recommandé) :** même fenêtre, avec « SlicyWeb 1.1.0 (en ligne) », le nom et la version du navigateur à la place d'Electron, Chromium et Node, la liste des composants sans Electron ni Chromium, et un lien « Télécharger la version Windows » vers la page des versions.
- **B :** même fenêtre qu'aujourd'hui, en cachant seulement les lignes Electron, Chromium et Node.

**Q30. Avis juridique (KI-023) ?**
- **A (Recommandé) :** comme pour la 1.0 (décision 169) : publication du site sans avis d'avocat ; KI-023 reste ouvert, non bloquant.
- **B :** attendre un avis avant de publier le site.

---

## Découpage et contrôles manuels

**Q31. Ordre des sujets ?**
- **A (Recommandé) :** 4 sujets, une livraison chacun :
  1. **Fondations :** pont web, stockage dans le navigateur (préférences, profils de l'utilisateur, caches), profils livrés et Actualiser les profils, construction du site (`npm run build:web`, `npm run dev:web`), CSP, page « navigateur non pris en charge », un seul onglet. Plus l'ADR-048 et le plan (Q1).
  2. **Fichiers :** `.wyproj` (ouvrir, enregistrer, récents, glisser), sauvegarde automatique et récupération, export vers les slicers, import et export de profils, fermeture de l'onglet.
  3. **Propre au site :** licence et acceptation, À propos, Confidentialité, manuel du site dans les 3 langues, raccourcis, menus cachés, message « nouvelle version en ligne ».
  4. **Publication :** workflow GitHub Pages, e2e Firefox et WebKit, SlicyWeb 1.1.0 (Windows et site), clôture de la phase.
- **B :** 2 sujets seulement (tout le site, puis publication) : moins de livraisons, mais une très grosse première livraison.

**Q32. Contrôles manuels ?** (Ta règle : à la clôture d'un sujet, 2 au plus, de 2 étapes courtes.)
- **A (Recommandé) :**
  - **Sujet 1 :** aucun (les e2e du site couvrent les profils et le stockage).
  - **Sujet 2 :** 2 contrôles. Exporter vers Cura depuis le site dans Edge et ouvrir les fichiers téléchargés dans Cura ; enregistrer un projet dans Firefox et l'ouvrir dans la version Windows.
  - **Sujet 3 :** 1 contrôle. Première visite dans Edge : la fenêtre de licence s'affiche dans la langue du navigateur.
  - **Sujet 4 :** 2 contrôles. Ouvrir le site publié dans Edge et dans Firefox, importer un modèle et voir la recommandation ; installer SlicyWeb 1.1.0 pour Windows par-dessus la 1.0.1.
- **B :** seulement à la clôture de la phase (2 contrôles).

**Livraison :** comme d'habitude, une livraison par sujet (zip, patch, LOT.md, une seule liste de fichiers à supprimer). Si un sujet fait apparaître une question nouvelle, je la pose avant de livrer ce sujet.

---

## KI-038

Pas de question : electron-builder 27 n'est pas sorti en version stable (vérifié le 2026-12-17, voir l'analyse §6). Rien à faire ; je revérifie au début de chaque phase.
