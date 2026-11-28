# Lot 115 : phase 14 (export vers le slicer), inventaire et questions

Date : 2026-11-28. Analyse faite sur `main` au commit f6dde0e (lot 114 v2, vérifié identique : les 50 fichiers du zip, aucune différence ; `CostSection.tsx`, `SessionRestorer.ts` et `ProjectStorage.ts` bien absents). Aucun code de la phase 14 n'est écrit avant tes réponses.

Ce document pose **toutes les questions de la phase 14 en une fois** (Q1 à Q36), comme tu l'as demandé. Pour chacune, je donne une option « Recommandé ». Elles touchent toutes le format des fichiers exportés, la sécurité, un choix visible ou une suppression : je n'en applique aucune sans ton accord. Pour répondre, écris par exemple « tout A » ou « tout A sauf Q11 : B ». Q3 demande une information (les versions de tes slicers).

**En une phrase :** aujourd'hui, SlicyWeb calcule les réglages de chaque objet mais ne sait pas les envoyer à un slicer. Aucun menu, aucun bouton, aucun fichier de code n'existe pour l'export. La spécification (SLICER_EXPORT_SPEC 1.2.0) est un brouillon : **tous** ses noms de réglages sont marqués « non vérifiés », et sa règle V1 interdit de coder un réglage avant de l'avoir vérifié. J'ai donc lu le code source des quatre slicers pour vérifier ce qui pouvait l'être (partie 3). Deux trous principaux restent : **comment faire arriver les températures et l'imprimante dans le slicer** sans recopier ses profils (Q4 à Q7), et **que faire quand deux objets du plateau ont des réglages différents** (Q11).

---

## 1. Ce que demande la documentation

| Document | Ce qu'il dit de la phase 14 |
|---|---|
| PHASES_IMPLEMENTATION_PLAN.md, phase 14 « Target Slicer Export » | Phase 12 fonctionnelle de ROADMAP. Dépend de l'analyse, de la classification, de la recommandation et des projets : tout est fait (phases 9 à 13). |
| ROADMAP.md, « Target Slicer Export » | Choix du slicer, correspondance des réglages (OrcaSlicer, Bambu Studio, PrusaSlicer, Cura), « Export For Slicer » (projet 3MF, profil INI, profil Cura). Validation : les fichiers s'ouvrent sans erreur dans chaque slicer ; chaque réglage exporté a la valeur attendue. |
| PROJECT_SPEC.md 4.7 (priorité 0) | Le choix du slicer fait partie du projet. OrcaSlicer et Bambu Studio : « 3MF project with embedded print, filament and printer settings ». PrusaSlicer : 3MF ou INI. Cura : profil Cura et fichier du modèle. Jamais de valeur devinée ; l'installation et les profils du slicer ne sont jamais modifiés. |
| DECISIONS.md, ADR-024 | Mode 1 « Export For Slicer » accepté ; mode 2 « Export And Generate G-Code » (ligne de commande du slicer) seulement proposé. |
| SLICER_EXPORT_SPEC.md 1.2.0 (brouillon) | Formats par famille ; tables de correspondance **toutes « Unverified »** ; conversions (pourcentages, listes de valeurs) ; réglage sans équivalent = non exporté avec avertissement ; SlicyWeb ne crée jamais une imprimante dans le slicer, il se réfère à l'imprimante « système » du slicer par sa marque et son modèle (sinon export bloqué, EXP_002) ; 10 contrôles avant l'export (recommandation à jour, limites, volume d'impression, collisions…) ; objets masqués non exportés ; rapport d'export ; codes EXP_001 à EXP_012 ; règles de sécurité ; modules prévus `src/slicer_export/` et canaux `export:slicer`, `export:slicerGcode` ; le projet garde le slicer choisi, le mode et le dernier rapport. |
| IMPORT_EXPORT_SPEC.md 3.3.0 | Même tableau des formats ; seuls des réglages validés sont exportés. |
| DATA_SCHEMA.md 3.17.0 (priorité 0) | Règle 10 : export bloqué pour un objet dont la recommandation manque ou est obsolète (EXP_003) ; objet masqué non exporté. Position : le repère du plateau a son origine au centre ; l'origine de l'imprimante n'est appliquée qu'à l'export. **Aucun champ** pour le slicer choisi, le mode vase, le Z-hop, le lissage, le type de plaque. |
| DECISIONS.md, décision 24 (PASSATION) | Export 3MF : maillage dans le repère de l'objet, matrice (R · S) transposée, translation = position + décalage de l'origine. Déjà codé : `toThreeMfTransform` dans `src/scene/ObjectTransform.ts`, avec son test. |
| GUI_SPEC.md | **Rien** sur l'export : pas d'élément de menu, pas de bouton, pas de fenêtre. |
| ERROR_CODES_SPEC.md 2.8.0 | **Aucun code EXP_** (la famille est seulement proposée dans SLICER_EXPORT_SPEC ; EXP_013 et EXP_014 proposés depuis le lot 3, en attente). |
| API_SPEC.md 2.2.0 | Aucun canal `export:*` (35 canaux aujourd'hui). |
| Licences (décisions 46, 47, 71) | Les chiffres viennent des fabricants, **jamais** des fichiers de profils des slicers. |

**Trous et contradictions :**

1. **Imprimante « embarquée » ou « référencée » ?** PROJECT_SPEC (priorité 0) dit « 3MF avec les réglages d'impression, de filament **et d'imprimante** ». SLICER_EXPORT_SPEC dit que SlicyWeb ne crée jamais d'imprimante dans le slicer. Or SlicyWeb ne connaît pas les réglages complets d'une imprimante (forme du plateau, G-code de début, accélérations…) et ne doit pas les recopier des slicers. Voir Q4 et Q5.
2. **Plusieurs objets, plusieurs recommandations.** SlicyWeb fait une recommandation par objet (ADR-026). Un slicer accepte des réglages par objet, mais certains réglages n'existent que pour tout le plateau (dans Cura : hauteur de couche, adhérence, type de supports). La documentation ne dit rien. Voir Q11.
3. **Valeurs absentes du profil recommandé :** mode vase (KI-029), Z-hop, lissage, nombre de tours de la jupe, largeur de la bordure, vitesse minimale du ventilateur, type de plaque. Voir Q9, Q13 à Q18.
4. **Tables fausses** (partie 3) : par exemple `support_type` d'OrcaSlicer ne prend pas « normal » ni « tree », mais « normal(auto) » et « tree(auto) ».
5. **Codes d'erreur** EXP_ absents d'ERROR_CODES_SPEC. Voir Q31.
6. **Interface** entièrement à décrire. Voir Q23 à Q26.

---

## 2. Inventaire du code (main f6dde0e)

- **Rien n'existe pour l'export** : pas de `src/slicer_export/`, pas de `SlicerExportService`, pas de type `SlicerExport`, pas de canal `export:*`, pas d'élément de menu, pas de bouton, pas de clé de traduction.
- `data/templates/` ne contient qu'un fichier vide `readme` (fichier d'emplacement, déjà signalé dans PASSATION §5). Voir Q32.
- **Déjà prêt et réutilisable :**
  - `toThreeMfTransform` (`src/scene/ObjectTransform.ts`) : matrice d'un objet dans un 3MF, testée (décision 24).
  - `fflate` (déjà une dépendance) sait écrire un zip : aucun nouveau paquet npm n'est nécessaire pour un 3MF ou un `.curaprofile`.
  - Les triangles de chaque objet sont déjà envoyés au processus principal pour l'enregistrement du projet (phase 13, `meshData`) : même chemin pour l'export.
  - Les contrôles « hors plateau » (`ObjectBounds.ts`, `PlateCheckService.ts`) et la recherche de place (`PlateLayout.ts`) existent depuis le lot 101.
  - Fenêtres Enregistrer de Windows et chemins gardés par le processus principal : même méthode que `ProjectIPC` (lot 111).
- **Aucune suppression nécessaire** dans le code, sauf peut-être `data/templates/readme` (Q32).
- Rappels vérifiés : `presetStore.selectedPreset` est toujours là (gardé pour la phase 15) ; les 24 imprimantes à extrudeur « unknown » (dont les 6 Bambu Lab) sont toujours ainsi (voir Q16, rétraction).

---

## 3. Ce que j'ai vérifié dans le code source des slicers

J'ai lu, le 2026-11-28, les fichiers publics de chaque slicer (lecture seule, rien recopié dans SlicyWeb) :
- OrcaSlicer, branche `main` : `src/libslic3r/PrintConfig.cpp`, `src/libslic3r/Format/bbs_3mf.cpp` ;
- Bambu Studio, branche `master` : les mêmes fichiers ;
- PrusaSlicer, version 2.9.2 : `src/libslic3r/PrintConfig.cpp`, `src/libslic3r/Format/3mf.cpp` ;
- Cura, branche `main` : `resources/definitions/fdmprinter.def.json` (version 2, réglages 27), `plugins/CuraProfileWriter`, `plugins/CuraProfileReader`, `plugins/3MFReader/ThreeMFReader.py`.

**Noms des réglages : tous existent.** Tous les noms des tables de SLICER_EXPORT_SPEC existent dans le slicer indiqué, avec le même sens et la même unité (mm, mm/s, °C, %, s). Ils pourront passer de « Unverified » à « Verified (source) » ; la vérification dans un fichier ouvert dans le slicer reste à faire (règle V1, Q35).

**Corrections nécessaires de la spécification :**

| Sujet | Ce que dit la spec | Ce que dit le code du slicer |
|---|---|---|
| Supports, OrcaSlicer et Bambu Studio | `support_type` = `normal` ou `tree` | `support_type` = `normal(auto)`, `tree(auto)`, `normal(manual)`, `tree(manual)` ; le style est un autre réglage (`support_style`) |
| Supports, PrusaSlicer | `tree` → `organic` | juste : `support_material_style` montre `grid`, `snug`, `organic` |
| Supports, Cura | `tree` → `tree` | juste : `support_structure` = `normal` ou `tree` |
| Bordure, OrcaSlicer et Bambu Studio | `brim_type` | valeurs `no_brim`, `outer_only`, `inner_only`, `outer_and_inner`, `auto_brim`… ; la largeur est `brim_width` |
| Température du plateau, OrcaSlicer et Bambu Studio | « dépend du type de plaque » | un réglage par plaque : `cool_plate_temp`, `eng_plate_temp`, `hot_plate_temp`, `textured_plate_temp` (et `supertack_plate_temp`, `textured_cool_plate_temp` dans OrcaSlicer), plus les mêmes pour la première couche ; la plaque choisie est `curr_bed_type` |
| Remplissage | `gyroid`, `lightning`, `cubic` (les 3 motifs des presets) | les trois existent sous le même nom dans les quatre slicers |
| Pourcentages | « 15% » en texte pour Orca, Bambu, Prusa ; 15 pour Cura | juste (type pourcentage dans les trois premiers, nombre en % dans Cura) |
| Mode vase | absent | `spiral_mode` (Orca, Bambu), `spiral_vase` (Prusa), `magic_spiralize` (Cura) |

**Réglages par objet ou pour tout le plateau** (ce que le slicer accepte pour un seul objet) :

| Réglage SlicyWeb | OrcaSlicer / Bambu Studio | PrusaSlicer | Cura |
|---|---|---|---|
| Hauteur de couche | par objet | par objet | **plateau seulement** |
| Parois, couches dessus et dessous, remplissage | par objet | par objet | par objet |
| Vitesses d'impression (parois, remplissage) | par objet | par objet | par objet |
| Supports activés | par objet | par objet | par objet |
| Type de supports | par objet | par objet | **plateau seulement** |
| Adhérence (jupe, bordure, radeau) | bordure et radeau par objet, jupe pour le plateau | bordure et radeau par objet, jupe pour le plateau | **plateau seulement** |
| Déplacement, ventilateur, temps minimal par couche, rétraction, températures | réglages du filament ou de l'imprimante (plateau) | idem | idem |

Ce tableau vient de la lecture du code ; il sera confirmé par les fichiers d'essai (Q35).

Bonne nouvelle : les réglages « du plateau » qui viennent de l'imprimante, du matériau et du filament (températures, ventilateur, rétraction, déplacement, temps minimal par couche) sont **les mêmes pour tous les objets** dans SlicyWeb, puisqu'il n'y a qu'une imprimante, un matériau et un filament. Seuls la hauteur de couche, l'adhérence et le type de supports peuvent différer (Q11).

**Ce que je n'ai pas pu prouver en lisant le code** (à vérifier sur des fichiers d'essai ouverts dans les slicers, Q35) :

1. **OrcaSlicer et Bambu Studio ne lisent les réglages par objet d'un 3MF** (`Metadata/model_settings.config`) **que si le fichier se présente comme fait par eux** : la métadonnée `Application` doit commencer par « OrcaSlicer- » ou « BambuStudio- » (ou porter la balise de version d'OrcaSlicer). Sinon, le slicer ne garde que la géométrie. Voir Q8.
2. **Un fichier de réglages partiel** (`Metadata/project_settings.config` avec seulement nos réglages) : d'après le code, les réglages absents prendraient les valeurs d'usine du programme, pas celles de l'imprimante choisie (par exemple un plateau de 200 × 200 mm et un G-code de début vide). C'est pourquoi je propose de ne **jamais** écrire un tel fichier partiel et de passer par des réglages d'objet et des profils « hérités » (Q4).
3. **Cura refuse un profil fait pour une autre imprimante** : un `.curaprofile` nomme la définition de la machine de Cura ; il ne s'importe que si l'imprimante active de Cura est la même. En revanche, Cura lit les réglages par objet d'un 3MF ordinaire sans condition.
4. **PrusaSlicer** lit les réglages d'objet de `Metadata/Slic3r_PE_model.config` grâce à la métadonnée `slic3rpe:Version3mf` (une marque de format, pas un nom de programme).

---

## 4. Questions

### A. Étendue de la phase

**Q1. Quels slicers dans la phase 14 ?**
- **A (Recommandé)** : les quatre, par famille : d'abord OrcaSlicer et Bambu Studio (même format), puis PrusaSlicer, puis Cura.
- B : seulement OrcaSlicer et Bambu Studio ; PrusaSlicer et Cura plus tard (phase 15).
- C : OrcaSlicer seul d'abord (ton slicer de la phase 12).

Pourquoi A : c'est ce que demandent PROJECT_SPEC et ROADMAP. L'ordre commence par le slicer que tu utilises.

**Q2. Mode 2 : produire le G-code en appelant le slicer en ligne de commande ?**
- **A (Recommandé)** : non dans la phase 14. Il reste « proposé » (ADR-024), pour plus tard.
- B : oui, pour OrcaSlicer et PrusaSlicer (chemin du programme dans les Préférences, confirmation à chaque fois).

Pourquoi A : lancer un programme depuis SlicyWeb est un sujet de sécurité à part. Le mode 1 suffit pour imprimer.

**Q3. Quelles versions de slicers as-tu sur ton PC ?** (information)
- **A (Recommandé)** : tu me donnes la version de chacun (menu Aide > À propos dans chaque slicer). Les fichiers de correspondance déclarent ces versions (règle V2 ; EXP_010 au-delà).
- B : je prends la dernière version publiée de chacun le jour du lot 116.

### B. Ce que reçoit le slicer

**Q4. Que doit contenir l'export ?**
- **A (Recommandé)** : tout ce que SlicyWeb a calculé arrive dans le slicer, sans rien taper :
  - les objets visibles, à leur place, avec leur nom ;
  - les réglages de chaque objet (couche, parois, remplissage, vitesses, supports, adhérence) comme réglages d'objet ;
  - les réglages communs (températures, ventilateur, rétraction, déplacement, temps minimal par couche) dans un profil qui **hérite** de l'imprimante et du filament « système » du slicer, désignés par leur nom (Q5). Le slicer garde ainsi tout le reste de son imprimante (G-code, plateau, accélérations) ; SlicyWeb ne change que ses propres valeurs.
  - PROJECT_SPEC 4.7 serait précisé : « réglages d'imprimante » = l'imprimante du slicer désignée par son nom, jamais recopiée.
- B : seulement les objets et leurs réglages d'objet. Les réglages communs sont listés dans le rapport, à taper dans le slicer.
- C : seulement un profil de réglages ; les objets sont importés à part dans le slicer.

Pourquoi A : c'est le but de SlicyWeb (« sans configuration manuelle dans le slicer », PROJECT_SPEC). Le moyen exact (fichier ou profil à importer à côté du 3MF) sera prouvé sur des fichiers d'essai au lot 116 ; si un slicer ne le permet pas, je reviens vers toi avec une question.

**Q5. Noms des imprimantes et des filaments du slicer : où les prendre ?**
Pour désigner l'imprimante du slicer (par exemple « Bambu Lab X1 Carbon 0.4 nozzle » dans OrcaSlicer, la définition `biqu_b1` dans Cura), il faut une table : imprimante SlicyWeb → nom dans chaque slicer. Ces noms se trouvent dans les fichiers de profils des slicers.
- **A (Recommandé)** : SlicyWeb garde **seulement les noms**, comme références, dans ses propres fichiers de correspondance (`data/templates/…/mapping.json`), avec la source et la date dans un `SOURCES.md` ; **jamais une valeur** d'un profil de slicer (décision 47 inchangée). KI-023 (avis juridique) couvre aussi ces noms.
- B : aucun nom de profil de slicer dans SlicyWeb ; l'utilisateur choisit lui-même l'imprimante dans le slicer (revient à Q4 B).

**Q6. Imprimante SlicyWeb sans équivalent dans le slicer choisi ?**
- **A (Recommandé)** : l'export se fait quand même, avec les objets et leurs réglages d'objet ; les réglages communs ne sont pas exportés ; avertissement « Choisissez votre imprimante dans le slicer » (nouveau code d'avertissement, Q31). Tes imprimantes à toi (Local Custom) sont dans ce cas.
- B : export bloqué (EXP_002, comme le dit la spécification).

Pourquoi A : bloquer empêcherait d'exporter pour toutes les imprimantes saisies par l'utilisateur.

**Q7. Matériau choisi mais pas de filament ?**
- **A (Recommandé)** : le profil hérite du filament générique du slicer pour la famille (« Generic PLA », etc.), avec les températures de SlicyWeb.
- B : export bloqué tant qu'aucun filament n'est choisi.

**Q8. Marque « Application » des 3MF pour OrcaSlicer et Bambu Studio** (partie 3, point 1)
Sans elle, ces deux slicers ne lisent que la géométrie et ignorent les réglages d'objet.
- **A (Recommandé)** : écrire la marque attendue par le slicer choisi (« OrcaSlicer-version » ou « BambuStudio-version », avec la version de Q3), comme marque de format ; SlicyWeb est nommé dans une autre métadonnée du fichier (« Generator: SlicyWeb ») et dans le rapport.
- B : ne pas l'écrire ; seuls les objets arrivent (les réglages d'objet sont perdus).

**Q9. Température du plateau pour OrcaSlicer et Bambu Studio (une par type de plaque)**
- **A (Recommandé)** : la même température recommandée pour tous les types de plaque (et pour la première couche) : quelle que soit la plaque choisie dans le slicer, c'est la valeur de SlicyWeb.
- B : un nouveau réglage « type de plaque » dans SlicyWeb, et seulement cette plaque reçoit la température.

**Q10. Place des objets dans le slicer**
- **A (Recommandé)** : chaque objet garde sa place : le centre du plateau de SlicyWeb devient le centre du plateau du slicer (décalage de la moitié du plateau de SlicyWeb, origine du slicer au coin avant gauche). Le slicer ne range rien.
- B : le slicer range lui-même les objets à l'ouverture (les places de SlicyWeb sont perdues).

**Q11. Objets du plateau avec des réglages différents**
- **A (Recommandé)** : un seul fichier pour le plateau ; chaque objet reçoit ses propres réglages quand le slicer le permet. Quand un réglage n'existe que pour tout le plateau dans ce slicer (Cura : hauteur de couche, adhérence, type de supports ; jupe partout), SlicyWeb prend :
  - la **plus petite** hauteur de couche ;
  - l'adhérence **la plus forte** (radeau, puis bordure, puis jupe, puis aucune) ;
  - le type de supports **arbre** si un objet avec supports l'utilise, sinon standard ;
  - et un avertissement dit quels objets ne reçoivent pas leur valeur (nouveau code, Q31).
- B : export bloqué quand ces valeurs diffèrent ; il faut exporter les objets séparément.
- C : la valeur de l'objet sélectionné pour tout le plateau.

**Q12. Réglages que SlicyWeb ne calcule pas** (première couche, ponts, accélérations, couture, etc.)
- **A (Recommandé)** : ils restent ceux du profil du slicer ; le rapport le dit en une ligne (« Les autres réglages restent ceux de votre slicer »).
- B : le rapport les liste un par un.

**Q13. Jupe** (SlicyWeb dit « jupe », sans nombre de tours ; les profils Bambu en ont 0 par défaut, donc pas de jupe)
- **A (Recommandé)** : 1 tour, écrit comme une règle dans RECOMMENDATION_RULES.
- B : le nombre de tours du slicer (peut donner aucune jupe).

**Q14. Bordure** (SlicyWeb dit « bordure », sans largeur)
- **A (Recommandé)** : la bordure est activée, avec la largeur du slicer (par exemple 5 mm dans OrcaSlicer).
- B : une largeur fixée par SlicyWeb, écrite comme une règle.

**Q15. Ventilateur** (SlicyWeb donne une seule vitesse ; les slicers ont un minimum et un maximum)
- **A (Recommandé)** : minimum = maximum = la vitesse de SlicyWeb (vitesse fixe, le sens exact de SlicyWeb).
- B : seulement le maximum ; le minimum reste celui du slicer.

**Q16. Rétraction quand le type d'extrudeur est inconnu** (24 imprimantes, dont toutes les Bambu Lab : SlicyWeb met 0,8 mm et 35 mm/s avec EXTRUDER_UNKNOWN)
- **A (Recommandé)** : la rétraction n'est pas exportée pour ces imprimantes ; le slicer garde la sienne (faite pour la machine) ; une ligne du rapport le dit.
- B : exporter 0,8 mm et 35 mm/s quand même.

Pourquoi A : la règle d'or de la spécification : un réglage dont le sens n'est pas sûr n'est pas exporté.

**Q17. Supports**
- **A (Recommandé)** : supports « automatiques » du slicer : le slicer place les supports avec son propre angle. Arbre → `tree(auto)` (Orca, Bambu), `organic` (Prusa), `tree` (Cura) ; standard → `normal(auto)`, `grid`, `normal`. KI-012 réglé.
- B : SlicyWeb écrit aussi son angle de 60°.

**Q18. Mode vase, Z-hop et lissage**
- **A (Recommandé)** :
  - mode vase : un champ `vaseMode` (vrai ou faux) dans le profil recommandé, vrai pour le preset Vase (DATA_SCHEMA 3.18.0) ; exporté vers `spiral_mode`, `spiral_vase`, `magic_spiralize` ; KI-029 réglé ;
  - Z-hop et lissage : pas dans la phase 14 (aucune règle de recommandation ne les calcule) ; ils restent ceux du slicer et quittent la liste des extensions de la spécification.
- B : mode vase non exporté (EXP_009) ; Z-hop et lissage ajoutés avec des règles.

### C. Contrôles avant l'export

**Q19. Analyse ou recommandation pas à jour au moment d'exporter**
- **A (Recommandé)** : la fenêtre d'export attend (« En attente de 2 objets… », bouton Annuler), puis continue toute seule.
- B : export bloqué (EXP_003) avec un message ; il faut réessayer.

**Q20. Objet hors du volume d'impression**
- **A (Recommandé)** : export bloqué, avec le nom de l'objet et le conseil « Utilisez Ranger » (nouveau code EXP_013).
- B : avertissement seulement.

**Q21. Objets qui se touchent**
- **A (Recommandé)** : export bloqué quand les boîtes de deux objets vues de dessus se chevauchent (même calcul que Ranger), code EXP_014, avec les deux noms.
- B : bloqué seulement si les formes se touchent vraiment (calcul plus long, permet d'emboîter des objets).
- C : avertissement seulement.

**Q22. Avertissement critique d'une recommandation** (par exemple TEMPERATURE_UNSUPPORTED)
- **A (Recommandé)** : il n'empêche pas l'export ; il est montré en rouge dans la fenêtre d'export avant la confirmation.
- B : export bloqué.

### D. Interface

**Q23. Où lancer l'export ?**
- **A (Recommandé)** : Fichier > « Exporter vers le slicer… » (Ctrl+E), et un bouton « Exporter » dans la barre d'outils, après Générer. Grisé tant qu'il n'y a aucun objet visible, ou pas d'imprimante ou pas de matériau.
- B : seulement le menu Fichier.

**Q24. La fenêtre d'export**
- **A (Recommandé)** : une seule fenêtre :
  - en haut, le slicer (liste des quatre) ;
  - ensuite, les objets exportés avec leurs principaux réglages, le reste sous « Détails » (comme la section Recommandation) ;
  - les avertissements et ce qui bloque ;
  - un bouton « Exporter… », qui ouvre la fenêtre Enregistrer de Windows.
- B : deux étapes (choix du slicer, puis revue des réglages).

**Q25. Le rapport d'export**
- **A (Recommandé)** : dans la même fenêtre, après l'écriture : le fichier écrit (nom et dossier, bouton « Ouvrir le dossier »), ce qui est exporté, ce qui ne l'est pas (avec la raison), les avertissements ; ce qu'il faut faire dans le slicer. **Rien n'est enregistré** dans le projet.
- B : le dernier rapport est aussi gardé dans le projet (comme le dit la spécification).

**Q26. Nom et dossier du fichier**
- **A (Recommandé)** : nom du projet, sinon nom du premier objet, sinon « Sans titre » ; dossier : le dernier dossier d'export, sinon celui du projet, sinon Documents ; Windows demande avant de remplacer un fichier. Cura : deux fichiers du même nom (Q29).
- B : nom suivi du slicer (« cube-orca.3mf »).

**Q27. Où garder le slicer choisi ?**
- **A (Recommandé)** : dans le projet (champ `targetSlicer`, `null` = pas encore choisi ; DATA_SCHEMA 3.18.0 ; format WYPROJ 3.0.0 gardé, un ancien projet se lit avec `null`), comme le demande PROJECT_SPEC ; un nouveau projet propose le dernier slicer choisi (gardé dans `settings.json`). Changer de slicer marque le projet modifié. Le mode n'est pas gardé (un seul mode, Q2).
- B : seulement dans `settings.json` (pas dans le projet).

**Q28. PrusaSlicer : 3MF ou profil INI ?**
- **A (Recommandé)** : 3MF seulement dans la phase 14.
- B : aussi un profil INI (réglages sans les objets), au choix dans la fenêtre.

**Q29. Cura**
- **A (Recommandé)** : deux fichiers : un `.3mf` (objets et réglages d'objet) et un `.curaprofile` (réglages communs) ; le rapport explique : importer le profil dans Cura, puis ouvrir le 3MF.
- B : seulement le `.3mf` avec les réglages d'objet ; les réglages communs à taper.

### E. Sécurité, architecture, codes

**Q30. Écriture du fichier et canaux IPC**
- **A (Recommandé)** : comme les projets (lot 111) : la logique de l'export dans `src/slicer_export/`, **sans dépendance à Electron** (KI-024 B), lancée dans le processus principal ; les fichiers de correspondance lus et validés (Zod) par le processus principal ; la fenêtre envoie les objets et les réglages, le processus principal ouvre la fenêtre Enregistrer et écrit ; la fenêtre ne reçoit que le nom à afficher. Deux canaux : `export:slicer` et `export:showInFolder` (37 canaux). `export:slicerGcode` n'est pas créé (Q2).
- B : la fenêtre construit le fichier et l'envoie tout fait au processus principal.

**Q31. Codes d'erreur et d'avertissement**
- **A (Recommandé)** : ajouter à ERROR_CODES_SPEC les codes EXP_001 à EXP_010 de la spécification (EXP_011 et EXP_012 restent réservés au mode 2), plus : EXP_013 objet hors du volume, EXP_014 objets qui se touchent, EXP_015 réglage commun différent entre les objets (Q11), EXP_016 imprimante sans équivalent dans le slicer (Q6, avertissement). Messages traduits dans les trois langues.
- B : seulement les codes de la spécification.

**Q32. Suppression de `data/templates/readme`** (fichier vide, mal nommé, remplacé par les dossiers `bambu_family/`, `prusa_family/`, `cura_family/`)
- **A (Recommandé)** : le supprimer.
- B : le garder.

### F. Known Issues et organisation

**Q33. KI-019 (import d'un 3MF Bambu à plusieurs plaques : objets éloignés)**
- **A (Recommandé)** : pas dans la phase 14 : c'est l'import, un autre sujet. Il passe à la phase 15. L'export écrit toujours une seule plaque.
- B : le régler dans la phase 14 (une fenêtre demande quelle plaque importer).

**Q34. KI-032 (durée estimée non mesurée)**
- **A (Recommandé)** : pendant les contrôles de la phase 14, tu exportes 3 modèles vers OrcaSlicer, tu y lis la durée et le poids ; je compare avec l'estimation. Si le facteur 1,5 doit changer, c'est une question à part.
- B : laisser KI-032 à la phase 16.

**Q35. Vérification des fichiers (règle V1)**
- **A (Recommandé)** : au lot 116, je fais des fichiers d'essai pour chaque slicer et je les vérifie moi-même quand le slicer existe sous Linux (OrcaSlicer, PrusaSlicer en ligne de commande, si leur téléchargement est permis ici) ; tu les ouvres sous Windows dans chacun de tes slicers (5 ou 6 contrôles au plus). Une correspondance passe à « Verified » seulement après ce contrôle.
- B : vérification seulement sur le code source (déjà fait, partie 3).

**Q36. Découpage de l'envoi**
- **A (Recommandé)** :
  - lot 116 : documentation (ADR-040, SLICER_EXPORT_SPEC 2.0.0, DATA_SCHEMA 3.18.0, ERROR_CODES_SPEC, API_SPEC, GUI_SPEC, PROJECT_SPEC 4.7 précisé) et fichiers d'essai à ouvrir dans tes slicers ;
  - lot 117 : OrcaSlicer et Bambu Studio, en entier (menu, bouton, fenêtre, rapport, projet) ;
  - lot 118 : PrusaSlicer ;
  - lot 119 : Cura ;
  - lot 120 : clôture (mesure de KI-032).
  - Chaque lot est un sujet, avec une seule série de contrôles manuels à la fin.
- B : après le lot 116, tout le reste en un seul envoi.

Pourquoi A : 4 slicers, c'est beaucoup de contrôles manuels pour un seul envoi ; ta règle limite à 5 ou 6 contrôles par envoi.

---

## 5. Known Issues touchés

| KI | Sujet | Proposition |
|---|---|---|
| KI-012 | Types de supports par slicer non vérifiés | Vérifiés dans le code source (partie 3) ; réglé au lot 116 si Q17 A, après l'essai |
| KI-019 | 3MF Bambu à plusieurs plaques | Phase 15 si Q33 A |
| KI-029 | Mode vase absent du profil recommandé | Réglé par `vaseMode` si Q18 A |
| KI-032 | Précision de la durée | Mesurée pendant la phase 14 si Q34 A |
| KI-023 | Avis juridique | Couvre aussi les noms de profils des slicers si Q5 A (phase 16) |
| KI-024 | Logique sans dépendance à Electron | Respecté (Q30) |

Points en attente de PASSATION §5 réglés par ces réponses : codes EXP_013 et EXP_014 (Q31), `data/templates/readme` (Q32). Hors phase 14 : export simple en STL ou 3MF sans réglages (« Planned Export Formats » d'IMPORT_EXPORT_SPEC), type d'extrudeur des 24 imprimantes (travail de Noam, pas urgent).
