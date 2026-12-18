# Lot 169 : analyse de la version en ligne (phase 18)

Parti de `main` f088c21 (lot 168). Analyse seule : aucun code n'a changé.

**En bref :** l'essentiel de SlicyWeb tourne déjà dans la fenêtre, donc dans un navigateur : la vue 3D, l'import des STL et 3MF, l'analyse, l'optimisation, les recommandations, les estimations, l'interface et les trois langues. Ce qui dépend d'Electron, c'est tout ce qui touche **le disque** et **Windows** : ouvrir et enregistrer des fichiers, la sauvegarde automatique, les dossiers des profils et des réglages, l'écriture des fichiers d'export, la recherche de mises à jour et l'ouverture de pages ou de dossiers.

La décision KI-024 B (2026-10-27) avait préparé ce jour : le téléchargement et la vérification des profils n'utilisent ni Electron ni Node.js, et la fenêtre ne parle au reste que par une liste fermée de 48 « canaux » (`window.slicyWeb.invoke`). Une version en ligne peut donc **garder toute l'interface** et remplacer seulement ce qu'il y a derrière ces canaux.

---

## 1. Comment SlicyWeb est construit aujourd'hui

- **La fenêtre** (React, Three.js) : tout ce que l'utilisateur voit et la plupart des calculs. Les fichiers STL et 3MF y sont lus directement, dans des « workers » (calcul en arrière-plan). Rien de tout cela n'utilise Electron.
- **Le processus principal** (Electron et Node.js) : il lit et écrit sur le disque, ouvre les fenêtres « Ouvrir » et « Enregistrer » de Windows, télécharge les profils et `latest.json`, et reçoit les `.wyproj` ouverts par double-clic.
- **Le pont entre les deux** (`preload.ts`) : la fenêtre appelle un canal par son nom (`project:save`, `printer:getAll`…) ; tout autre nom est refusé.

Dans un navigateur, il n'y a pas de processus principal. Le pont serait remplacé par un **pont web** qui répond aux mêmes canaux, dans la page elle-même, avec les outils du navigateur.

---

## 2. Ce qui dépend d'Electron, point par point

| Point | Aujourd'hui sous Windows | Dans un navigateur |
|---|---|---|
| **Ouvrir un `.wyproj`** | Fenêtre « Ouvrir » de Windows, lecture du disque. | Fenêtre « Ouvrir » du navigateur : marche partout (Chrome, Edge, Firefox, Safari). |
| **Enregistrer (Ctrl+S)** | Écrit dans le même fichier, d'abord en fichier temporaire puis renommé. | **Chrome et Edge :** vrai « Enregistrer » dans le même fichier (accès aux fichiers du navigateur, après une autorisation). **Firefox et Safari :** impossible. Chaque enregistrement devient un **téléchargement** (dossier Téléchargements ; un second envoi devient « projet (1).wyproj »). |
| **Enregistrer sous** | Fenêtre « Enregistrer » de Windows. | Chrome et Edge : fenêtre « Enregistrer » du navigateur. Firefox et Safari : téléchargement, ou fenêtre « Enregistrer » si l'utilisateur l'a demandé dans les réglages de son navigateur. |
| **Projets récents** | Liste de chemins sur le disque. | Chrome et Edge : le navigateur peut garder un accès aux fichiers ; il redemande l'autorisation à la réouverture. Firefox et Safari : impossible de rouvrir un fichier sans repasser par « Ouvrir ». |
| **Double-clic sur un `.wyproj` dans Windows** | Ouvre SlicyWeb (ou l'envoie à la fenêtre déjà ouverte). | Seulement si le site est **installé comme application** depuis Chrome ou Edge (fonction « file handlers »). Pas dans Firefox ni Safari. |
| **Glisser un `.wyproj` sur la fenêtre** | Le chemin du fichier est lu. | Le fichier lui-même est lu : marche partout. Pas de chemin, donc pas de « Enregistrer » dans ce fichier hors de Chrome et Edge. |
| **Fermer avec des changements non enregistrés** | La fenêtre SlicyWeb « Enregistrer les changements ? » s'affiche. | Le navigateur ne permet que **son propre message** (« Quitter le site ? »), sans bouton « Enregistrer ». |
| **Sauvegarde automatique et récupération** | Une copie dans le dossier `recovery` des données ; supprimée à une fermeture normale, gardée après un plantage, proposée au démarrage suivant. | Copie dans le stockage du site (**IndexedDB**). La fermeture « normale » se voit moins bien (l'onglet peut être tué). Plusieurs onglets peuvent être ouverts en même temps : chacun doit avoir sa copie, ou un seul onglet a le droit de travailler. |
| **Préférences et réglages** | `settings.json` dans le dossier des données. | Stockage du site (IndexedDB). |
| **Profils livrés** (imprimantes, matériaux, filaments, préréglages, fichiers de correspondance des slicers) | Dossier `data/` lu sur le disque. | Les mêmes fichiers, servis par le site à côté de la page. |
| **Profils de l'utilisateur** (ses imprimantes, filaments, préréglages) | Dossiers `printers/`, `filaments/`, `presets/` des données. | Stockage du site (IndexedDB). Ils restent **dans ce navigateur, sur cet ordinateur** : rien n'est partagé avec la version Windows ni avec un autre navigateur. |
| **Actualiser les profils** (téléchargement, signature Ed25519, SHA-256) | Le processus principal télécharge depuis `raw.githubusercontent.com/noam76tr/slicyweb-profiles/`. | **Même code**, appelé depuis la page. Vérifié le 2026-12-17 : `raw.githubusercontent.com` répond avec `Access-Control-Allow-Origin: *`, donc la page a le droit de lire ces fichiers. Le cache passe dans IndexedDB (le contrat `ProfileCacheStore` est déjà prévu pour ça). La politique de sécurité de la page (CSP) devra autoriser cette seule adresse. |
| **Importer / exporter des profils** (fichiers) | Fenêtres « Ouvrir » et « Enregistrer » de Windows. | « Ouvrir » du navigateur ; l'export devient un téléchargement (ou « Enregistrer » dans Chrome et Edge). |
| **Export vers les slicers** | Fenêtre « Enregistrer » ; écrit 1 à 3 fichiers dans le même dossier (PrusaSlicer : le 3MF ; Cura : 3MF + `.curaprofile` ; OrcaSlicer et Bambu Studio : 3MF + 2 `.json`) ; bouton « Afficher dans le dossier ». | Les fichiers sont construits dans la page (la bibliothèque de ZIP utilisée, fflate, marche dans un navigateur), puis **téléchargés**. Pour 2 ou 3 fichiers, le navigateur demande une fois « autoriser plusieurs téléchargements ». « Afficher dans le dossier » n'existe pas dans un navigateur. Chrome et Edge pourraient écrire les fichiers dans un dossier choisi. |
| **Mises à jour** | Lit `latest.json` (1 fois par 24 h), affiche une barre, ouvre la page de la version. | Le site est **toujours à jour** au rechargement de la page. Pas de recherche de version. Si le site marche hors connexion (application installée), il faut une barre « Nouvelle version : recharger ». |
| **Aide > À propos** | Versions de SlicyWeb, Electron, Chromium et Node ; licences des composants, dont Chromium (fichier de l'installation). | Version de SlicyWeb et du navigateur. Les licences des composants JavaScript restent ; Electron et Chromium ne font plus partie de ce qui est distribué. |
| **Ouvrir une page web** (notes, page des versions) | Navigateur par défaut de Windows. | Nouvel onglet. |
| **Licence** | Acceptée dans l'installeur (case à cocher). | Pas d'installeur : il faut un autre moment pour l'accepter (voir les questions). |
| **Sécurité** | Isolation de la fenêtre, liste fermée de canaux, CSP, navigation bloquée, pas de correcteur d'orthographe (il appelait Google). | CSP par une balise dans la page. **GitHub Pages ne permet pas d'en-têtes HTTP propres** : la règle qui empêche d'afficher SlicyWeb dans le cadre d'un autre site (`frame-ancestors`) n'est pas possible. Le correcteur du navigateur est celui de l'utilisateur. |
| **Raccourcis clavier** | Tous captés par SlicyWeb. | **Ctrl+N** (Nouveau projet) ouvre une nouvelle fenêtre de Chrome et ne peut pas être capté dans un onglet ; il l'est dans l'application installée. Ctrl+O, Ctrl+S, Ctrl+D, Ctrl+E, Ctrl+Z, Ctrl+Y, Ctrl+A peuvent être captés. |
| **Une seule instance** | Une seule fenêtre SlicyWeb ; un second lancement passe le fichier à la première. | Plusieurs onglets sont possibles, chacun avec son projet. |

---

## 3. Fichiers du code concernés

- **Électron seulement, à remplacer par le pont web :** `src/electron/main.ts`, `preload.ts`, `LaunchFile.ts` et les 12 fichiers `src/electron/ipc/*.ts` (AppIPC, ExportIPC, FilamentIPC, ImportIPC, MaterialIPC, PresetIPC, PrinterIPC, ProfileFileIPC, ProjectIPC, SettingsIPC, StorageIPC, IpcChannels).
- **Sans Electron mais avec Node.js (disque, chemins, `node:crypto`)**, à séparer en « logique » et « stockage » : `project/ProjectManager.ts`, `recovery/AutoSaveService.ts`, `recovery/RecoveryManager.ts`, `slicer_export/SlicerExportManager.ts`, `storage/PrinterProfileCache.ts`, `storage/PrinterProfileStorage.ts`, `storage/SettingsStorage.ts`, et `randomUUID` de `node:crypto` dans `PrinterManager.ts`, `FilamentManager.ts`, `UserPresetManager.ts` (le navigateur a `crypto.randomUUID`).
- **Déjà prêts pour un navigateur :** `repositories/*` (fetch et Web Crypto), `importer/*`, `scene/*`, `model_analysis/*`, `optimization_engine/*`, `slicer_export/*Exporter.ts` et les « mappers », toute l'interface (`src/gui/`) et les services de la fenêtre (`src/services/`), qui passent tous par `window.slicyWeb.invoke`.
- **Déjà prévu :** `window.slicyWeb.isElectron` existe ; il permettra à l'interface de cacher ce qui n'a pas de sens dans un navigateur (« Afficher dans le dossier », « Rechercher des mises à jour »).

---

## 4. Navigateurs : ce qui manque sur chacun

Versions minimales que SlicyWeb demanderait, à cause de la vérification de la signature des profils (Ed25519 dans Web Crypto) : **Chrome et Edge 137** (mai 2025), **Firefox 129** (août 2024), **Safari 17** (septembre 2023). WebGL 2 (vue 3D), les workers et IndexedDB sont dans ces trois navigateurs.

| Fonction | Chrome / Edge | Firefox | Safari |
|---|---|---|---|
| Vue 3D, import, analyse, export (construction des fichiers) | oui | oui | oui |
| Ouvrir un fichier | oui | oui | oui |
| « Enregistrer » dans le même fichier | **oui** | non (téléchargement) | non (téléchargement) |
| Projets récents rouvrables | oui (autorisation redemandée) | non | non |
| Installer comme application, double-clic sur `.wyproj` | oui | non | non (sauf « Ajouter au Dock » sur Mac, sans double-clic) |
| Garder les données du site | oui ; Chrome décide seul de les rendre « persistantes » | oui ; **Firefox demande** à l'utilisateur la permission de les garder | **Safari efface** les données d'un site non visité depuis 7 jours d'utilisation de Safari (sauf site ajouté au Dock ou à l'écran d'accueil) |
| Ctrl+N pour « Nouveau projet » | non dans un onglet ; oui dans l'application installée | non | non (Cmd+N) |

**Important :** tu travailles sous Windows. Safari n'existe que sur Mac, iPhone et iPad. Les tests automatiques peuvent utiliser **WebKit** (le moteur de Safari) sous Windows avec Playwright, mais ce n'est pas Safari : ni toi ni Claude ne pourrez faire un contrôle dans un vrai Safari.

**Stockage :** les données du site (profils de l'utilisateur, préférences, copie de la sauvegarde automatique) sont liées à **l'adresse du site**. Si l'adresse change un jour (par exemple passage à un nom de domaine), les utilisateurs perdent ces données. L'adresse doit donc être choisie avant la première publication. Elles sont aussi perdues si l'utilisateur efface les données de navigation.

---

## 5. Hébergement

- **GitHub Pages** : gratuit pour un dépôt public. Le dépôt du code `noam76tr/slicyweb` est public aujourd'hui. Adresse par défaut : `https://noam76tr.github.io/slicyweb/`. Limites : site de 1 Go au plus, 100 Go de transfert par mois (limite « souple »). Interdit : un service commercial ou une boutique ; SlicyWeb est gratuit, donc permis. Avec un dépôt privé, GitHub Pages demande l'abonnement GitHub Pro.
- **Publication sans git :** un « workflow » GitHub Actions peut construire le site et le publier sur un clic sur « Run workflow » dans l'onglet Actions du dépôt. Rien à construire sur ton PC.
- **Ce que voit GitHub :** quand quelqu'un visite un site GitHub Pages, GitHub enregistre son adresse IP pour la sécurité (documentation de GitHub). Les fichiers de l'utilisateur, eux, ne quittent pas son navigateur : SlicyWeb n'a pas de serveur.
- **Nom de domaine à toi** (par exemple `slicyweb.app`) : possible avec GitHub Pages, environ 10 à 20 $ par an selon le nom ; à décider avant la première publication (voir le stockage ci-dessus).

---

## 6. KI-038 (electron-builder 27)

Vérifié sur npm le 2026-12-17 : **pas de version 27 stable**. `latest` = 26.18.0 ; la dernière 27 est `27.0.0-alpha.17` (6 décembre 2026). Une 26.18.1 existe sous l'étiquette `v26`, avec les mêmes versions de `tar`, `minimatch` et `@electron/asar` : elle ne corrige pas les alertes. Donc rien à faire ; KI-038 reste ouvert et sera revérifié au début de chaque phase (ta règle du 2026-12-17).

---

## Sources (lues le 2026-12-17)

- caniuse, `showSaveFilePicker` (Chrome et Edge 86+, pas Firefox, pas Safari) : https://caniuse.com/mdn-api_window_showsavefilepicker
- caniuse, Web Crypto `verify` Ed25519 (Chrome et Edge 137, Firefox 129, Safari 17) : https://caniuse.com/mdn-api_subtlecrypto_verify_ed25519
- Chrome for Developers, File Handling (Chrome et Edge 102, ordinateurs seulement) : https://developer.chrome.com/docs/capabilities/web-apis/file-handling
- MDN, quotas et effacement du stockage (Firefox demande pour `persist()`, Safari 7 jours) : https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
- WebKit, règle des 7 jours et applications de l'écran d'accueil : https://webkit.org/?p=10218
- GitHub Docs, limites de GitHub Pages : https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- GitHub Docs, What is GitHub Pages (adresse IP enregistrée, dépôt public ou Pro, adresse par défaut) : https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages
- npm, `electron-builder` (étiquettes `latest`, `v26`, `next`) : `npm view electron-builder dist-tags`
- En-tête CORS de `raw.githubusercontent.com` : lu avec `curl -I` le 2026-12-17.
