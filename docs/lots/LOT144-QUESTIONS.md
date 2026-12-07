# Lot 144 : phase 16 (Production Release), inventaire et questions

Date : 2026-12-07. Analyse faite sur `main` au commit c1b0ae8 (lot 142), avec le lot 143. Aucun code de la phase 16 n'est écrit avant tes réponses.

Ce document pose **toutes les questions de la phase 16 en une fois** (Q1 à Q34). Pour chacune, je donne une option « Recommandé » (toujours A). Pour répondre, écris par exemple « tout A » ou « tout A sauf Q10 : B ». Tes réponses seront la décision 152.

**En une phrase :** la phase 16 transforme SlicyWeb en une version 1.0 qu'un autre que toi peut installer, mettre à jour et utiliser sans aide.

C'est la dernière phase du plan technique.

---

## 1. Ce que disent les documents

| Document | Ce qu'il dit |
|---|---|
| ROADMAP, phase 14 fonctionnelle (= phase 16 technique) | Livrables : performance, mémoire, documentation complète, tests complets, **manuel d'utilisation**, **paquets d'installation**, **système de mise à jour**. Critères : aucun bug critique, documentation complète, versions stables. Résultat : « Version 1.0 Production Ready ». Étapes : Alpha, Beta, Release Candidate, Stable. |
| PHASES_IMPLEMENTATION_PLAN.md | La section « PHASE 16 » n'a qu'un titre : aucun lot, aucun livrable écrit. |
| FILE_STRUCTURE.md | `electron-builder.json` et 4 workflows GitHub (lint, test, build, release) sont prévus mais n'existent pas. « Aucun réglage d'empaquetage n'est documenté. » |
| GUI_SPEC.md, menu Aide | Documentation, Notes de version, À propos. Les trois sont grisés dans l'application (aucune action). |
| CHANGELOG, Known Issues « avant la phase 16 » | KI-023 (avis juridique), KI-025 (signature d'`index.json`), KI-026 (zod 4), KI-027 et KI-028 (npm audit, outils de développement), KI-032 (précision de la durée). |
| DECISIONS.md, ADR-043 | La lecture des profils des slicers est « reportée à la phase 16, après l'avis juridique (KI-023) ». |
| PASSATION, décision 151 | Ta question : publier les fichiers de correspondance des slicers dans `slicyweb-profiles` (Q11 ci-dessous). |
| PERFORMANCE_SPEC.md | Objectifs : démarrage < 3 s, analyse d'un million de triangles < 5 s, mémoire < 2 Go pour un usage normal. |

Trou : rien ne dit **comment** l'application est installée, mise à jour, signée, publiée, ni ce que contient l'aide.

---

## 2. Inventaire (main c1b0ae8 + lot 143)

- **Version :** `package.json` dit 0.1.16 ; le CHANGELOG est à 0.1.143. Les deux ne se suivent pas.
- **Licence :** `package.json` « UNLICENSED », `LICENSE.md` « tous droits réservés ». Le dépôt `noam76tr/SlicyWeb` est **public** : tout le monde peut lire le code.
- **Installation :** aucune. Pas d'`electron-builder`, pas d'icône (`assets/icons/` ne contient qu'un fichier vide), pas de workflow GitHub.
- **Mise à jour :** aucune pour l'application. Les profils, eux, se mettent à jour depuis `slicyweb-profiles` (Refresh Profiles et au démarrage, une fois par 24 h).
- **Fichiers de correspondance des slicers :** `data/templates/bambu_family`, `cura_family`, `prusa_family`, chacun un `mapping.json` (34,6 ko, 6,6 ko, 1 ko). Ils donnent les noms des réglages de chaque slicer, les versions couvertes, et les noms des profils de chaque imprimante dans chaque slicer. Ils sont lus seulement dans le dossier de l'application.
- **Dépendances (npm audit du 2026-12-07) :** 15 alertes.
  - Dans l'application livrée : **zod** (haute, KI-026) et **fast-xml-parser** 5.11.2 (moyenne, nouvelle : lenteur possible sur un 3MF piégé ; corrigée en 5.12.1, sans changement majeur).
  - Seulement pour le développement : **cross-spawn** (critique, nouvelle, via eslint et shadcn ; corrigée sans changement majeur), minimatch (KI-028), typescript-eslint, shadcn.
- **Electron :** 44.9.3 installé ; la dernière est 45.6.1. Electron suit les 3 dernières versions majeures : la 44 est encore suivie.
- **Signature :** Ed25519 marche dans Node.js et dans la fenêtre d'Electron (Web Crypto), donc sans dépendance à Electron (règle KI-024 B). Vérifié dans Node.js 22.

---

## 3. Les questions

### Partie A : périmètre et envoi

**Q1. Que met-on dans la phase 16 ?**
- **A (Recommandé) :** une version 1.0 pour Windows, en 6 sujets : 1) dépendances et sécurité ; 2) données téléchargées (signature, fichiers de correspondance) ; 3) précision de la durée (KI-032) ; 4) installation et mises à jour ; 5) menu Aide ; 6) nettoyage, performance et sortie de la 1.0.
  - Hors phase : version web (KI-024), lecture des profils des slicers (Q12), type d'extrudeur des 24 imprimantes (Q34).
- B : comme A, avec aussi la lecture des profils des slicers.

**Q2. Dans quel ordre ?**
- **A (Recommandé) :** l'ordre de Q1. D'abord les dépendances, car zod 4 touche tout le code ; l'installation vient quand le code ne bouge plus beaucoup.
- B : l'installation d'abord, pour que tu essaies plus tôt l'application installée.

**Q3. Comment livrer ?**
- **A (Recommandé) :** tes réponses à ce lot valent pour toute la phase. Chaque sujet = un envoi (deux si c'est trop gros), sans contrôle manuel. À la fin de chaque sujet : au plus 2 contrôles de 2 étapes courtes, seulement si les e2e ne peuvent pas vérifier. Une question nouvelle qui apparaît en route : posée seule, avant son lot.
- B : une seule livraison de toute la phase, et les contrôles à la fin.

### Partie B : dépendances et sécurité (sujet 1)

**Q4. zod 4 (KI-026) ?**
- **A (Recommandé) :** passer tous les schémas à zod 4 dans un lot à part. Le comportement ne change pas. Tous les tests sont relancés. ADR-025 est complété.
- B : garder zod 3 pour la 1.0 et noter le risque (les données sont déjà limitées en taille avant la validation).

**Q5. fast-xml-parser (lecture des 3MF) ?**
- **A (Recommandé) :** passer à la dernière version 5.x. Pas de changement majeur, le code ne change pas.
- B : ne rien faire pour la 1.0.

**Q6. Les alertes des outils de développement (cross-spawn, minimatch, deepmerge) ?**
- **A (Recommandé) :** `npm audit fix` **sans** `--force`, dans le sujet 1. Ce qui reste est noté (KI-027, KI-028) et ne bloque pas la 1.0 : ces outils ne sont pas dans l'application installée.
- B : la 1.0 attend 0 alerte.

**Q7. Version d'Electron ?**
- **A (Recommandé) :** passer à la dernière version d'Electron dans le sujet 1, puis vérifier de nouveau juste avant la 1.0.
- B : rester en 44 tant qu'elle est suivie.

### Partie C : données téléchargées (sujet 2)

**Q8. Signer les profils (KI-025) ?**
- **A (Recommandé) :** signature Ed25519. Un fichier `index.json.sig` à côté de chaque `index.json` de `slicyweb-profiles`. Tu signes sur ton PC avec une commande `npm run profiles:sign`. Ta clé privée reste dans un fichier hors du projet, jamais sur GitHub. La clé publique est dans SlicyWeb. Un index sans signature valide est refusé (SYNC_004) : SlicyWeb garde ses profils actuels.
- B : la signature dans `index.json` lui-même (un champ de plus).
- C : pas de signature. On garde le risque (ton compte GitHub a la double authentification).

**Q9. Si tu perds ta clé privée ?**
- **A (Recommandé) :** il faut une nouvelle version de SlicyWeb avec une nouvelle clé publique. Le manuel du développeur (`docs/`) te conseille une copie de la clé sur une clé USB.
- B : SlicyWeb contient deux clés publiques (une de secours, gardée à part).

**Q10. Quand la signature devient-elle obligatoire ?**
- **A (Recommandé) :** dès le lot du sujet 2. Tu publies alors une nouvelle version de `slicyweb-profiles` avec les signatures (je te donne les fichiers et la commande).
- B : seulement à la 1.0.

**Q11. Ta question (décision 151) : publier les fichiers de correspondance des slicers dans `slicyweb-profiles`, mis à jour par Refresh Profiles sans nouvelle version de SlicyWeb ?**
Ce que ça change : quand un slicer renomme un profil ou un réglage, ou qu'une imprimante est ajoutée aux profils, tu corriges le fichier dans `slicyweb-profiles`, sans attendre une version de SlicyWeb. Limite : un changement du **format** du fichier 3MF (comme au lot 142) demande toujours une nouvelle version de SlicyWeb.
- **A (Recommandé) :** oui. Un dossier `templates/` dans `slicyweb-profiles`, avec son `index.json` (même tag, SHA-256, signature, tout ou rien, cache). Chaque fichier porte un numéro de format : SlicyWeb ne prend que le format qu'il connaît ; sinon il garde celui livré avec lui. Le fichier téléchargé sert au prochain export.
- B : oui, mais seulement les noms des profils de chaque imprimante. Les noms des réglages restent dans SlicyWeb.
- C : non. Les fichiers restent dans SlicyWeb (une nouvelle version à chaque changement).

**Q12. Lire les profils des slicers (reporté en phase 16 par ADR-043) ?**
- **A (Recommandé) :** pas dans la 1.0. Il faut d'abord l'avis juridique (Q13). Noté pour après la 1.0.
- B : dans la phase 16 (importer un profil d'imprimante de Cura ou d'OrcaSlicer).

**Q13. L'avis juridique (KI-023) ?**
Je ne peux pas donner d'avis juridique. Ce point porte sur les profils écrits depuis les fiches des fabricants, les noms des profils des slicers et la marque « Application » des 3MF.
- **A (Recommandé) :** dans le dernier sujet, j'écris une page de résumé pour un juriste : ce qui est publié, d'où ça vient, sous quelle licence. Tu décides ensuite. La 1.0 publique attend ta décision.
- B : tu acceptes le risque toi-même maintenant. KI-023 est fermé par ta décision.
- C : la 1.0 reste privée (pour toi seulement). KI-023 reste ouvert.

### Partie D : précision de la durée (sujet 3, KI-032)

**Q14. Comment mesurer ?**
- **A (Recommandé) :** je te donne 3 fichiers déjà exportés pour Cura (petit, moyen, grand). Contrôle : tu les découpes dans Cura et tu me donnes la durée et le poids de chacun (6 nombres). Avec eux, j'ajuste le calcul dans un lot.
- B : ne rien mesurer. La durée reste « ≈ » avec le facteur 1,5. KI-032 est fermé.

**Q15. Que vise-t-on ?**
- **A (Recommandé) :** un écart moyen de ± 20 % avec Cura sur la durée et le poids. L'affichage « ≈ » reste.
- B : seulement corriger le facteur, sans objectif chiffré.

### Partie E : installation et mises à jour (sujet 4)

**Q16. Pour quels systèmes ?**
- **A (Recommandé) :** Windows 10 et 11, 64 bits seulement. C'est ce que tu peux tester.
- B : aussi macOS et Linux (non testés par toi).

**Q17. Quel installeur ?**
- **A (Recommandé) :** `electron-builder` (déjà prévu par FILE_STRUCTURE), installeur Windows classique : assistant en français, anglais ou hébreu, choix du dossier, sans droits d'administrateur, raccourcis menu Démarrer et Bureau, désinstallation dans les Paramètres de Windows.
- B : comme A, en un clic (sans assistant).
- C : comme A, plus une version portable (un dossier à décompresser).

**Q18. Double-clic sur un fichier `.wyproj` ?**
- **A (Recommandé) :** oui, il ouvre SlicyWeb avec ce projet. Les `.stl` et `.3mf` ne sont pas associés (ils restent à ton slicer).
- B : aucune association.

**Q19. Signature de l'installeur (Windows) ?**
Sans signature, Windows affiche « Windows a protégé votre ordinateur » au premier lancement ; il faut cliquer « Informations complémentaires » puis « Exécuter quand même ». Une signature coûte de l'argent (service de Microsoft par abonnement, ou certificat annuel) et n'est pas ouverte dans tous les pays.
- **A (Recommandé) :** pas de signature pour la 1.0. Le manuel explique le message. Nouveau Known Issue.
- B : tu prends une signature ; je prépare la configuration.

**Q20. Où l'installeur est-il fabriqué ?**
- **A (Recommandé) :** sur ton PC, avec une commande `npm run dist` dans PowerShell. L'installeur sort dans un dossier ignoré par GitHub (jamais envoyé avec le code).
- B : sur GitHub, par un workflow qui fabrique l'installeur quand tu crées une version.

**Q21. Où les utilisateurs téléchargent-ils ?**
- **A (Recommandé) :** dans les « Releases » d'un nouveau dépôt public `noam76tr/slicyweb-releases`, qui ne contient que les installeurs et les notes. Ton dépôt de code peut alors redevenir privé quand tu veux, sans casser les mises à jour.
- B : dans les « Releases » de `noam76tr/SlicyWeb` (le dépôt de code doit rester public).

**Q22. Mises à jour de l'application ?**
- **A (Recommandé) :** au démarrage (au plus une fois par 24 h, comme les profils), SlicyWeb regarde s'il existe une version plus récente. Si oui, un message « SlicyWeb 1.1.0 est disponible » avec un bouton « Télécharger », qui ouvre la page de la version dans ton navigateur. Rien n'est installé tout seul. Aussi : Aide > Rechercher des mises à jour.
- B : téléchargement en arrière-plan et installation à la fermeture (`electron-updater`).
- C : aucune vérification.

**Q23. À la désinstallation ?**
- **A (Recommandé) :** tes réglages, tes imprimantes, tes filaments, tes presets et le cache restent. Une réinstallation les retrouve.
- B : l'assistant demande s'il faut les effacer.

**Q24. L'icône de l'application ?**
- **A (Recommandé) :** je dessine une icône simple (des couches d'impression et un « S »), montrée sur une capture dans le lot. Tu peux la remplacer à tout moment par ta propre image.
- B : tu fournis une image carrée (1024 × 1024 px).

**Q25. Numéros de version ?**
- **A (Recommandé) :** les lots continuent en 0.1.x dans le CHANGELOG. `package.json` passe à **1.0.0-rc.1** au lot de l'installeur (version d'essai, pour toi), puis **1.0.0** à la sortie. Ensuite : 1.0.1 pour une correction, 1.1.0 pour une nouveauté.
- B : `package.json` suit le CHANGELOG (0.1.x) jusqu'à la 1.0.0.

### Partie F : menu Aide (sujet 5)

**Q26. Aide > Documentation (manuel) ?**
- **A (Recommandé) :** un manuel court dans l'application, lisible sans Internet, en anglais, français et hébreu. Il s'ouvre dans une fenêtre de SlicyWeb. Contenu : installer, choisir l'imprimante et le filament, importer, lire l'analyse et les recommandations, exporter vers chaque slicer, enregistrer un projet, questions fréquentes (dont le message de Windows). Sans images pour la 1.0.
- B : un manuel en ligne (pages sur GitHub) ; le menu ouvre le navigateur.
- C : pas de manuel dans la 1.0 ; le menu reste grisé.

**Q27. Aide > Notes de version ?**
- **A (Recommandé) :** une fenêtre avec les nouveautés de la version installée, en phrases simples, dans les 3 langues. Ce n'est pas le CHANGELOG technique.
- B : ouvrir le CHANGELOG.

**Q28. Aide > À propos ?**
- **A (Recommandé) :** une fenêtre : nom, version, droits d'auteur, licence, lien vers le site de téléchargement, phrase « SlicyWeb n'est lié à aucun fabricant d'imprimante ni éditeur de slicer », et la liste des logiciels libres utilisés avec leur licence.
- B : seulement le nom et la version.

**Q29. Licence de SlicyWeb pour la 1.0 ?**
- **A (Recommandé) :** garder « tous droits réservés » (gratuit à télécharger et utiliser, interdit de copier ou modifier). L'installeur montre la licence à accepter.
- B : une licence libre (tu choisis laquelle).
- C : garder la licence, sans la montrer dans l'installeur.

### Partie G : nettoyage, performance, sortie (sujet 6)

**Q30. Performance et mémoire ?**
- **A (Recommandé) :** les e2e mesurent les objectifs de PERFORMANCE_SPEC sur ton PC (démarrage, analyse d'un million de triangles, mémoire). Je n'optimise que ce qui rate un objectif.
- B : un lot d'optimisation quoi qu'il arrive.

**Q31. Envoi de données hors de ton PC ?**
- **A (Recommandé) :** aucun. Pas de statistiques, pas de rapport de plantage. SlicyWeb ne contacte que GitHub, pour les profils et les mises à jour.
- B : un rapport de plantage, envoyé seulement si l'utilisateur accepte.

**Q32. Nettoyage avant la 1.0 (suppressions : je te les demande ici) ?**
- **A (Recommandé) :**
  - README.md réécrit pour un utilisateur (ce que fait SlicyWeb, installation, liens) ; il dit encore « Phase 0 ».
  - Les 23 fichiers d'emplacement vides (`README.me`, `readme.me`, `readme`, dans `assets/`, `data/`, `cache/`, `logs/`, `plugins/`, `releases/`, `scripts/`, `tests/integration/`, `.github/workflows/`) sont supprimés. Un dossier qui ne contient rien d'autre disparaît de GitHub (par exemple `releases/alpha/`). La liste exacte sera dans le lot.
  - `src/` : `Renderer.ts`, inutilisé (KI-015), est supprimé.
  - Les KI sur l'API HTTP (KI-007, 030, 031, 033, 034) restent ouverts : il n'y a pas d'API HTTP et ils ne bloquent pas la 1.0.
- B : seulement le README ; le reste ne bouge pas.

**Q33. Quand la 1.0.0 est-elle « sortie » ?**
- **A (Recommandé) :** quand les 6 sujets sont clos, sans bug critique connu. Contrôles de clôture : 1) installer la 1.0.0-rc sur ton PC, l'ouvrir ; 2) la désinstaller. Ensuite, tu publies la 1.0.0 sur GitHub (je te donne les fichiers et le texte).
- B : en plus, une version d'essai donnée à quelqu'un d'autre avant la 1.0.0.

**Q34. Le type d'extrudeur des 24 imprimantes (« unknown ») ?**
- **A (Recommandé) :** pas dans la phase 16 (pas urgent, ta remarque du 2026-11-06). À faire après la 1.0, par une nouvelle version de `slicyweb-profiles`.
- B : dans le sujet 2, avec la signature.

---

## 4. Après tes réponses

Avec tout A : le lot 145 écrit la documentation de la phase (ADR-046, plan technique, ROADMAP), puis le sujet 1 commence.
