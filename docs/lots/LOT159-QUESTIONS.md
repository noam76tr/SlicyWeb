# Lot 159 : phase 16, sujet 6 (nettoyage, performance, sortie de la 1.0), questions

Date : 2026-12-12. Analyse faite sur `main` cd1b8d9, avec le lot 158. Aucun code du sujet 6 n'est écrit avant tes réponses.

L'essentiel du sujet est déjà décidé (décision 152, Q30 à Q33). Il reste **13 questions** (Q1 à Q13), toutes avec une option « Recommandé » (A). Pour répondre, écris par exemple « tout A » ou « tout A sauf Q6 : B ». Tes réponses seront la décision 167.

---

## 1. Ce qui est déjà décidé (décision 152, et tes deux points de la décision 166)

- **Performance et mémoire :** les tests e2e mesurent les objectifs de la spécification de performance sur ton PC. On optimise seulement un objectif manqué.
- **Aucune donnée ne sort du PC :** ni statistiques, ni rapport de plantage. SlicyWeb contacte seulement GitHub, pour les profils et les mises à jour.
- **Nettoyage :**
  - `README.md` est réécrit pour un utilisateur : ce que fait SlicyWeb, l'installation, les liens.
  - Les fichiers vides `README.me`, `readme.me` et `readme` sont supprimés. La liste exacte est plus bas.
  - `src/renderer/Renderer.ts` est supprimé (KI-015).
  - Les problèmes connus de l'API HTTP (KI-007, KI-030, KI-031, KI-033, KI-034) restent ouverts. Ils ne bloquent pas la 1.0, puisqu'il n'y a pas d'API HTTP.
- **Juridique (KI-023) :** j'écris un résumé d'une page pour un avocat : ce qui est publié, d'où ça vient, sous quelle licence. Je ne donne aucun conseil juridique. Tu décides, et la 1.0 publique attend ta décision.
- **Sortie :** la 1.0.0 sort quand les 6 sujets sont clos et qu'aucun bug critique n'est connu. Les 2 contrôles de clôture : 1) installer la version d'essai (rc) sur ton PC et l'ouvrir ; 2) la désinstaller. Ensuite, tu publies la 1.0.0 sur GitHub avec les fichiers et le texte que je te donne.
- **Electron :** la dernière version est vérifiée juste avant la 1.0. Aujourd'hui, c'est la 45.7.0 (tu as la 45.6.2). Tu l'installeras toi-même, avec la commande donnée dans le lot.
- **Tes deux points (décision 166) :**
  - Ta relecture détaillée de la licence reste ouverte. Une correction ira dans un petit lot à part, avant la sortie.
  - Dans les étapes de création de `slicyweb-releases`, je te rappelle de laisser l'onglet Issues activé.

## 2. Ce que j'ai trouvé en préparant

- **Aucun test de performance n'existe encore.** Les objectifs de la spécification sont :
  - démarrage à froid en moins de 3 s ; démarrage « à chaud » en moins de 1 s ;
  - 60 images par seconde dans la vue 3D (30 au minimum) ;
  - un STL de 50 Mo (environ 1 million de triangles) importé en moins de 2 s ; un STL de 500 Mo (environ 10 millions) en moins de 10 s ;
  - 1 million de triangles analysés en moins de 5 s, et optimisés en moins de 5 s ;
  - mémoire : moins de 2 Go pour une session normale, moins de 8 Go pour une session lourde ;
  - sauvegarde automatique en moins de 1 s ; reprise après un plantage en moins de 3 s.
- **Les fichiers vides à supprimer : 24.** 19 d'entre eux sont seuls dans leur dossier. Une fois supprimés, ces 19 dossiers disparaissent de GitHub, parce que GitHub ne garde pas un dossier vide (Q5).

  | Fichier | Seul dans son dossier ? |
  |---|---|
  | `.github/workflows/readme.me` | oui |
  | `assets/icons/README.me` | non (icône) |
  | `assets/images/README.me`, `assets/logos/README.me`, `assets/themes/README.me` | oui |
  | `cache/README.me`, `data/cache/readme` | oui |
  | `data/filaments/README.me`, `data/materials/README.me`, `data/presets/README.me`, `data/printers/README.me` | non (profils) |
  | `logs/README.me`, `plugins/README.me` | oui |
  | `releases/alpha/README.me`, `releases/beta/README.me`, `releases/rc/README.me`, `releases/stable/README.me` | oui |
  | `scripts/migration/README.me`, `scripts/setup/README.me` | oui |
  | `scripts/release/alpha/README.me`, `scripts/release/beta/README.me`, `scripts/release/rc/README.me`, `scripts/release/stable/README.me` | oui |
  | `tests/integration/README.me` | oui |

  Aucun programme ne lit ces dossiers. Le cache des profils est dans le dossier des données de l'utilisateur, pas dans `cache/` ni `data/cache/`. Le dossier `releases/` (avec un s) n'a rien à voir avec `release/`, où `npm run dist` écrit l'installeur.
- **31 autres fichiers de code ne sont jamais utilisés**, en plus de `Renderer.ts` (2 071 lignes en tout ; compte corrigé au lot 161, le texte disait 30 alors que le tableau en donne 31 ; le lot 160 en a supprimé 30 et oublié `SelectionRenderer.ts`, supprimé au lot 161). Aucun écran, aucun service et aucun test ne les importe. Ils ne sont donc **pas** dans SlicyWeb installé, parce que la construction n'emporte que le code utilisé (Q6). Ce sont des modèles du début du projet :

  | Dossier | Fichiers |
  |---|---|
  | `src/app/` | `Main.ts`, `Startup.ts` |
  | `src/config/` | `ApplicationConfig.ts`, `EnvironmentConfig.ts`, `FeatureFlags.ts` |
  | `src/constants/` | `MaterialConstants.ts`, `PrinterConstants.ts` |
  | `src/events/` | `EventBus.ts`, `EventTypes.ts` |
  | `src/notifications/` | `NotificationFactory.ts`, `NotificationManager.ts`, `NotificationService.ts`, `NotificationValidator.ts` |
  | `src/object_manager/` | `ObjectManager.ts`, `ObjectRepository.ts`, `ObjectValidator.ts` |
  | `src/renderer/` | `SelectionRenderer.ts` |
  | `src/repositories/` | `GitHubRepository.ts`, `PresetRepositorySync.ts` |
  | `src/scene/` | `SceneFactory.ts`, `SceneManager.ts`, `SceneSerializer.ts`, `SceneValidator.ts` |
  | `src/state/` | `sceneStore.ts` |
  | `src/types/` | `Notification.ts`, `Optimization.ts`, `Scene.ts` |
  | `src/utils/` | `FileUtils.ts`, `JsonUtils.ts`, `MathUtils.ts`, `ValidationUtils.ts` |

  J'ai cherché les fichiers importés depuis les trois points d'entrée (la fenêtre, le processus principal, le preload) et depuis les tests. `FilamentImporter.ts` est utilisé seulement par un test : il reste. Les domaines « Notification » et « Scene Management » restent décrits dans la documentation d'architecture, mais sans code pour la 1.0.
- **`README.md` a 650 lignes** et s'adresse aux développeurs (« Phase 0 - Foundation », « Under Development »). Les informations pour les développeurs sont déjà dans `docs/` (PASSATION, manuel du développeur).
- **Les adresses contactées par SlicyWeb :** seulement `raw.githubusercontent.com` (profils, `latest.json`) et `github.com` (pages ouvertes dans le navigateur). Les autres adresses du code sont des noms de schémas XML dans les fichiers 3MF : elles ne sont jamais contactées. Aucun test ne vérifie cela aujourd'hui (Q4).
- **electron-builder :** aucune version plus récente que la 26.18.x. Les 12 alertes de `npm audit` dans ses outils de construction restent (KI-038). Elles ne sont pas dans SlicyWeb installé et ne bloquent pas la 1.0 (décision 152, Q6).
- Ton installation actuelle est la 1.0.0-rc.1. Une rc.2 installée par-dessus afficherait la barre « SlicyWeb 1.0.0-rc.2 est installé » (sujet 5) : c'est utile pour le contrôle 1 (Q9).

---

## 3. Questions

### A. Performance

**Q1. Quels objectifs les tests mesurent-ils ?**
- **A (Recommandé) :** tous, sauf deux, qui sont écrits « non mesurés automatiquement » dans la spécification :
  - **Les images par seconde :** les tests e2e dessinent sans carte graphique (rendu logiciel), donc le chiffre ne dirait rien de ton PC.
  - **Le démarrage à chaud en moins de 1 s :** chaque démarrage d'Electron relance tout le programme. L'objectif réel devient « chaque démarrage en moins de 3 s ».

  Le démarrage se mesure du lancement jusqu'à l'onglet Imprimante prêt. La mémoire est celle de tous les processus de SlicyWeb, mesurée après l'import et l'analyse d'un objet de 1 million de triangles.
- **B :** tous, y compris les images par seconde et le démarrage à chaud ; un chiffre peu fiable peut échouer.

**Q2. Le STL de 500 Mo (10 millions de triangles) ?**
- **A (Recommandé) :** mesuré, mais seulement noté : le test donne la durée et la mémoire, sans échouer. Le fichier est fabriqué pendant le test puis effacé, rien n'est stocké. Ce sont les limites d'une « session lourde » (moins de 8 Go) ; si le chiffre est loin de l'objectif, je te le dis et tu décides.
- **B :** objectif strict (moins de 10 s), le test échoue au-delà.
- **C :** pas mesuré pour la 1.0.

**Q3. Comment se lancent les tests de performance ?**
- **A (Recommandé) :** une commande à part, `npm run test:perf`, lancée une fois à la clôture. Elle affiche un tableau (objectif, mesure, réussi ou non) et échoue si un objectif est manqué. Les tests e2e habituels ne changent pas et ne ralentissent pas. Ton PC est lent : un objectif manqué n'est pas corrigé à l'aveugle. Je te propose soit une optimisation, soit un nouvel objectif, et tu choisis.
- **B :** dans `npm run test:e2e`, à chaque fois.

### B. Aucune donnée ne sort du PC

**Q4. Un test pour le prouver ?**
- **A (Recommandé) :** oui. Un test e2e note toutes les demandes réseau de SlicyWeb (fenêtre et processus principal) pendant un démarrage, une actualisation des profils et une recherche de mise à jour. Il échoue si une autre adresse que `raw.githubusercontent.com` est demandée. Pendant le test, ces demandes reçoivent de fausses réponses : rien ne part vraiment sur Internet.
- **B :** non, seulement une phrase dans la spécification de sécurité.

### C. Nettoyage

**Q5. Les 19 dossiers qui deviennent vides ?**
- **A (Recommandé) :** ils disparaissent avec leur fichier. Ils sont retirés de la description des dossiers de la documentation (`FILE_STRUCTURE`, `DIRECTORY_PURPOSES`). Chez toi, tu supprimes les dossiers vides (la liste exacte sera dans le lot).
- **B :** les garder avec un court `README.md` qui dit à quoi ils serviront.

**Q6. Les 31 autres fichiers jamais utilisés ?**
- **A (Recommandé) :** supprimés dans le même lot (liste ci-dessus). SlicyWeb installé ne change pas. typecheck, lint et tous les tests le confirment.
- **B :** seulement `Renderer.ts`, comme décidé. Les 31 restent, et un nouveau problème connu les liste pour après la 1.0.
- **C :** seulement les petits fichiers d'outils sans domaine (`app`, `config`, `constants`, `types`, `utils`, `GitHubRepository`, `PresetRepositorySync` : 17 fichiers). Les dossiers des domaines (`notifications`, `object_manager`, `scene`, `events`, `sceneStore`, `SelectionRenderer`) restent.

**Q7. Le nouveau `README.md` ?**
- **A (Recommandé) :** court (environ 60 lignes), en anglais, pour un utilisateur :
  - ce que fait SlicyWeb ;
  - Windows 10 et 11, 64 bits ;
  - le lien de téléchargement (`slicyweb-releases`) ;
  - le message « Windows a protégé votre ordinateur » ;
  - la licence en une phrase ;
  - « not affiliated » ;
  - une ligne « For developers » qui renvoie vers `docs/`.

  Le manuel complet reste dans l'application.
- **B :** le même texte en anglais, français et hébreu dans le même fichier.

### D. Résumé pour un avocat (KI-023)

**Q8. En quelle langue, et où ?**
- **A (Recommandé) :** en anglais (la langue qui prévaut dans la licence), avec une copie en français pour toi. Il est livré dans le dossier du lot, **pas** dans le dépôt GitHub : tu choisis à qui le donner. Il couvre :
  - les profils d'imprimantes, de matériaux et de filaments, et leurs sources ;
  - les noms des profils des slicers gardés comme références ;
  - la marque « Application » écrite dans les fichiers 3MF ;
  - la licence d'utilisation ;
  - les composants libres.
- **B :** en français seulement, livré dans le lot.
- **C :** en anglais, dans le dépôt (`docs/legal/`).

### E. Sortie de la 1.0

**Q9. Dans quel ordre ?**
- **A (Recommandé) :** trois étapes.
  1. **Lot 160, tout le travail du sujet 6 :** Electron 45.7.0 (installé par toi), nettoyage, `README.md`, tests de performance et de réseau, résumé juridique, version `1.0.0-rc.2`. Tu envoies tes résultats et `npm run test:perf`, puis tu fais les 2 contrôles de clôture : installer la rc.2 par-dessus et l'ouvrir (la barre « est installé »), puis la désinstaller.
  2. **Un petit lot de licence,** seulement si ta relecture demande des changements.
  3. **Le lot de sortie,** quand tu as décidé pour l'avis juridique : version `1.0.0`, date des notes de version, `latest.json`, texte anglais des notes pour GitHub, et les étapes de publication.
- **B :** pas de rc.2 : le lot 160 passe directement en `1.0.0`, et les contrôles se font sur l'installeur final.

**Q10. Que contient le dépôt `slicyweb-releases` ?**
- **A (Recommandé) :**
  - un court `README.md` en anglais (ce qu'est SlicyWeb, le lien vers la dernière version, « Issues » pour signaler un problème) ;
  - les 3 textes de la licence d'utilisation, dans un dossier `licence/` ;
  - `latest.json`, écrit en dernier à chaque version.

  Les installeurs sont seulement dans les Releases, jamais dans les fichiers du dépôt. Onglet Issues activé (ton point) ; Wiki, Projects et Discussions désactivés.
- **B :** seulement `latest.json` et un `README.md` d'une ligne.

**Q11. Un modèle pour les Issues ?**
- **A (Recommandé) :** oui, un seul modèle « Bug report », en anglais. Il demande : ce qui s'est passé, ce qui était attendu, et les informations collées depuis Aide > À propos > « Copier les informations » (versions de SlicyWeb, d'Electron, de Chromium et de Node.js, et le système), plus la version de Windows écrite à la main.
- **B :** pas de modèle.

**Q12. Que met-on dans la Release `v1.0.0` ?**
- **A (Recommandé) :**
  - l'installeur `SlicyWeb-Setup-1.0.0.exe` ;
  - les notes en anglais (Q12 du sujet 5) ;
  - une ligne avec l'empreinte SHA-256 de l'installeur, que te donne une commande PowerShell du lot. Elle permet de vérifier que le fichier téléchargé n'a pas été changé.

  Titre « SlicyWeb 1.0.0 », marquée « Latest », pas « Pre-release ».
- **B :** l'installeur et les notes, sans empreinte.

**Q13. Le dépôt du code (`noam76tr/slicyweb`) après la 1.0 ?**
- **A (Recommandé) :** il reste public comme aujourd'hui. Les mises à jour ne dépendent pas de lui, et ton relecteur lit les lots sur GitHub. Tu peux le passer en privé plus tard sans rien casser (décision 152).
- **B :** passé en privé à la sortie de la 1.0. Rien ne change pour les utilisateurs.
