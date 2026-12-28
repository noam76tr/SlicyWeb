# Lot 188 : phase 20, analyse et questions

Phase 20 : « Multi-matériau et multi-couleur ».
But (Noam, 2026-12-27) : à partir d'un STL ou d'un 3MF importé (jamais de conception d'objet, jamais de G-code), donner au slicer tout ce qu'il faut pour une impression à plusieurs filaments, sans rien régler dans le slicer.

Analyse faite sans code, le 2026-12-27. J'ai lu le code source des slicers aux versions de Noam : OrcaSlicer 2.5.2, Cura 5.13.0, PrusaSlicer 2.9.2, et Bambu Studio sur `master` (commit 9d78c04 du 2026-12-21). Aucun profil ni aucune valeur de slicer n'est recopié (décision 47) : je n'ai lu que les noms des réglages et la façon dont chaque slicer lit un fichier. Chaque fait a sa source en bas de page (section 9). Ce que je n'ai pas pu essayer dans un slicer est marqué « à confirmer par un essai ».

**KI-038 revérifié le 2026-12-27 :** `npm view electron-builder dist-tags` donne `latest` 26.18.0, `v26` 26.18.1 et `next` 27.0.0-alpha.18. electron-builder 27 n'est pas stable : rien à faire.

Réponds par le numéro de la question et la lettre, par exemple « tout A » ou « tout A sauf Q12 B ». Pour la liste des imprimantes (Q12), dis lesquelles tu gardes. Une fois les réponses reçues (décision 199), je livre les sujets un par un, dans l'ordre que tu choisis (Q1).

---

## 1. Ce que fait SlicyWeb aujourd'hui

- **Un seul filament pour tout le projet :** le projet garde un matériau et un filament (Project Schema, `material` et `filament`). Toutes les pièces sont imprimées avec.
- **3MF :** les composants (les « pièces ») d'un objet sont fusionnés en un seul maillage à l'import. Les couleurs du fichier sont ignorées.
- **Imprimantes :** `extruder.count` donne le nombre de têtes ou de buses (2 pour une UltiMaker S5, 4 pour une Snapmaker U1). Il n'existe aucun champ pour le nombre de filaments qu'un système comme l'AMS, le CFS ou l'ACE Pro peut charger.
- **Export :** OrcaSlicer et Bambu Studio : un 3MF et un profil de filament ; PrusaSlicer : un 3MF ; Cura : un 3MF et un profil stable. Aucun fichier de réglages du projet entier (il serait complété par les valeurs d'usine du slicer, lot 117 et décision 187 Q21).

---

## 2. Ce que chaque slicer sait lire

| Ce qu'il faut transmettre | OrcaSlicer 2.5.2 et Bambu Studio | PrusaSlicer 2.9.2 | Cura 5.13.0 |
|---|---|---|---|
| Filament d'un objet | Oui : `extruder` de l'objet dans `Metadata/model_settings.config` [O1] | Oui : `extruder` de l'objet dans `Metadata/Slic3r_PE_model.config` [P1] | Oui : réglage `extruder_nr` de l'objet [C1], seulement sur une imprimante à 2 têtes ou plus |
| Filament d'une pièce de l'objet | Oui : `extruder` de chaque `part` [O1] | Oui : `extruder` de chaque `volume` [P1] | Non : chaque pièce serait un objet à part (groupe) |
| Couleurs peintes sur les triangles | Oui : attribut `paint_color` de chaque triangle [O2] ; jusqu'à 64 filaments [O6] | Oui : attribut `slic3rpe:mmu_segmentation` [P1] (même codage) | Peinture « extrudeur » depuis 5.11, rangée dans une **image** collée sur la pièce, avec une table dans la description de l'image [C2] ; format non documenté, **à confirmer par un essai** |
| Nombre de filaments du projet | Le slicer ajoute seul les filaments qui manquent quand le 3MF n'a pas de réglages de projet (couleurs par défaut, copie du filament choisi) [O3] | Fixé par le profil d'imprimante choisi (MMU3 : 5, XL à 5 têtes : 5) | Fixé par l'imprimante (UltiMaker : 2) [C4] |
| Couleur de chaque filament | Prise du profil de filament choisi pour l'emplacement (`default_filament_colour`) [O5] | Prise du profil de filament | Prise du matériau choisi pour la tête |
| Filament des supports et de l'interface | Oui, par objet : `support_filament`, `support_interface_filament` [O4] | Oui, par objet : `support_material_extruder`, `support_material_interface_extruder` [P2] | Réglage du plateau seulement (`support_extruder_nr`, `support_interface_extruder_nr`) [C3] : dans le profil stable |
| Tour de purge | Réglage du plateau (`enable_prime_tower`) : dans le processus choisi [O4] | Réglage du plateau (`wipe_tower`) : dans le profil d'impression [P2] | Réglage du plateau (`prime_tower_enable`) [C3] : dans le profil stable |
| Volume de purge | Calculé par le slicer à partir des couleurs quand elles changent [O7] | Calculé par le slicer à partir des profils de filament | Volume minimal par tête (`prime_tower_min_volume`) [C3] |
| Purger dans le remplissage | Oui, par objet : `flush_into_infill`, `flush_into_objects`, `flush_into_support` [O4] | Oui, par objet : `wipe_into_infill`, `wipe_into_objects` [P2] | Non |
| Ordre des filaments | Oui, par plateau : `first_layer_print_sequence`, `other_layers_print_sequence` [O1] ; sinon le slicer choisit | Non : le slicer choisit | Non |
| Double buse (Bambu H2C) | Par plateau : `filament_maps` (quelle buse pour quel filament) [O1] ; sinon automatique | — | — |

**À retenir :**
1. Le filament de chaque objet et de chaque pièce, les couleurs peintes et le filament des supports passent **par objet** dans les 3 slicers de la famille Bambu et Prusa, comme les réglages de la phase 19.
2. La **tour de purge** et le **volume de purge** sont des réglages du plateau : OrcaSlicer, Bambu Studio et PrusaSlicer les prennent dans leur propre processus (SlicyWeb n'en écrit plus depuis le lot 181). Cura les prend dans le profil stable de SlicyWeb.
3. Le seul réglage à faire dans le slicer : **choisir le filament de chaque emplacement** (ou, sur une Bambu Lab, « Synchroniser l'AMS »). Sans fichier de réglages du projet, le slicer ne peut pas connaître la matière et la couleur de chaque emplacement. SlicyWeb peut écrire un profil de filament par emplacement, avec sa couleur : il suffit alors de le choisir (Q27).
4. **Cura :** seules les UltiMaker S5, S6, S7, S8 et Factor 4 Plus ont 2 têtes dans Cura. Les autres imprimantes exportées vers Cura n'ont qu'une tête : pas de multi-matériau dans Cura pour elles.

---

## 3. Imprimantes multi-filament de `data/printers`

Ce que disent les pages des fabricants (lues le 2026-12-27). Le nombre dépend presque toujours d'un accessoire (AMS, CFS, ACE, QIDI Box, CANVAS, MMU3) et du nombre d'accessoires branchés. « À lire » : page pas encore trouvée ou qui ne donne pas le nombre ; je la cherche au sujet 1, et le champ reste vide si rien n'est publié.

| Imprimante | Système | Ce que dit le fabricant | Page |
|---|---|---|---|
| Bambu Lab X1 Carbon, P1S, P1P | AMS | « Up to 4 AMS 2 Pro or 4 AMS HT », « Multi-Color Printing: Up to 16 colors » (série X1/P1) | https://wiki.bambulab.com/ams/manual/multi-model-AMS-compatibility-guide |
| Bambu Lab A1, A1 mini | AMS lite | « Each A1 Series printer can only connect to 1 AMS lite » ; nombre d'emplacements à lire (page de l'AMS lite) ; A1 mini pas citée | même page |
| Bambu Lab H2C | Vortek + AMS | « up to seven colors or materials in a single job » sans AMS ; « 24 filaments simultaneously » avec l'AMS | https://blog.bambulab.com/bambu-lab-h2c-where-multi-material-vortek-system-meets-engineering-precision |
| Flashforge AD5X | IFS (fourni) | « Print in 4 colors » | https://www.flashforge.com/collections/multicolor-3d-printers/products/flashforge-ad5x-3d-printer |
| Elegoo Centauri Carbon | CANVAS (accessoire) | « fully automated 4-color printing » ; plusieurs CANVAS : non dit | https://www.elegoo.com/collections/all/products/canvas-for-centauri-carbon |
| Creality K2, K2 Pro, K2 Plus | CFS | « 4 CFS units for up to 16 colors » | https://www.creality.com/products/k2-series |
| Creality Hi | CFS | « Max Number of Filaments 1 (without CFS); 16 (with four CFS) » | https://www.creality.com/products/creality-hi-combo |
| Creality SPARKX i7 | CFS Lite | « Up to 4 Colors » | https://www.creality.com/products/sparkx-i7 |
| Creality K1, K1C, K1 Max, K1 SE | CFS ? | K1 : « Auto Filament Relay (With CFS) », aucun nombre de couleurs ; les autres : à lire | https://www.creality.com/support/creality-k1-3d-printer |
| Anycubic Kobra 3 | ACE Pro | 4 couleurs avec un ACE Pro ; 8 avec deux et un hub « expected to be released » | https://us.anycubic.com/products/ace-pro |
| Anycubic Kobra 3 Max, Kobra S1 | ACE Pro + kit | « can be made compatible … by purchasing a compatibility kit » ; nombre : à lire | même page |
| Anycubic Kobra S1 Max | ACE 2 Pro | « Maximum 16-Color Printing » | https://store.anycubic.com/products/kobra-s1-max-combo |
| Anycubic Kobra X | ACE 2 Pro | « Native 4-color \| Expandable to 19 » (la page dit 4 ou 3 ACE 2 Pro selon l'endroit) | https://store.anycubic.com/products/kobra-x |
| Anycubic Kobra 3 V2 | ACE | à lire | — |
| QIDI Plus4, Max4, Q2, Q2C, Plus5 | QIDI Box | « up to 16 colors », « Chain 4 QIDI Boxes » ; Q1 Pro absente de la liste | https://us.qidi3d.com/products/qidi-box |
| Prusa MK4S, CORE One+ | MMU3 | « printing with up to five filaments at the same time » ; MK4S et CORE One/+ « Compatible » | https://www.prusa3d.com/en/product/original-prusa-mmu3 et https://help.prusa3d.com/article/mmu3-compatibility_470808 |
| Prusa CORE One L+ | MMU3 | « Compatible as a Community mod » | même page de compatibilité |
| Prusa XL+ | têtes multiples | « up to 5 independent toolheads (the Single-Tool has one) » (déjà dans `SOURCES.md`) | page de la XL+ |
| Snapmaker U1, Flashforge Creator 5 et 5 Pro | 4 têtes | déjà `extruder.count` 4 | `SOURCES.md` |
| Flashforge Guider 3 Ultra, Snapmaker J1, Raise3D Pro3 et Pro3 Plus, UltiMaker S5 à S8, Factor 4 Plus | 2 têtes | déjà `extruder.count` 2 | `SOURCES.md` |

Remarque : Noam a écrit « Elegoo Centauri Carbon avec CFS ». Le CFS est le système de Creality ; celui d'Elegoo s'appelle CANVAS.

---

## 4. Le problème des anciennes versions

Les profils d'imprimantes sont lus avec un schéma strict : un champ inconnu fait refuser le fichier (SYNC_004), et la synchronisation est tout ou rien. Si un profil de `slicyweb-profiles` reçoit un nouveau champ (le nombre de filaments), SlicyWeb 1.0 à 1.2 refusera toute la mise à jour : il garde ses anciens profils et affiche un message d'échec à chaque recherche, jusqu'à la 1.3.0. Q4 propose de l'éviter.

---

## 5. Questions : la phase

**Q1. Sujets et ordre**
- **A (recommandé) :** 5 sujets dans cet ordre. 1) Données : nombre de filaments des imprimantes et profils v1.5.0 (nouvelles imprimantes). 2) Un filament par objet et par pièce, avec l'export vers les 4 slicers. 3) Couleurs peintes d'un 3MF (lecture, affichage, export). 4) Réglages multi-matériau (supports dans une autre matière, compatibilités, purge). 5) Sortie de SlicyWeb 1.3.0 (Windows et site). 2 contrôles au plus à la clôture de chaque sujet, avec OrcaSlicer et Cura.
- B : sujets 2 et 3 ensemble (un seul gros envoi).
- C : un autre ordre (dis lequel).

**Q2. Décision d'architecture**
- **A (recommandé) :** ADR-050 pour toute la phase, écrit dans le lot du sujet 1, comme ADR-049 pour la phase 19.
- B : un ADR par sujet.

---

## 6. Questions : sujet 1, données des imprimantes

**Q3. Le nouveau champ**
- **A (recommandé) :** `filamentSystem` dans le profil : `name` (le nom du fabricant : « AMS », « CFS », « QIDI Box »…, ou null), `maxFilaments` (le plus grand nombre de filaments d'une impression avec les accessoires du fabricant au maximum, ou null quand ce n'est pas publié) et `requiresAccessory` (vrai quand il faut acheter l'accessoire). Exemple : X1 Carbon = AMS, 16, vrai ; AD5X = IFS, 4, faux.
- B : deux nombres, celui de la version « Combo » vendue et le maximum.
- C : seulement le nombre de la version « Combo ».

**Q4. Ne pas casser SlicyWeb 1.0 à 1.2 (section 4)**
- **A (recommandé) :** les profils gardent leur format. Le nombre de filaments va dans un fichier à part de `slicyweb-profiles` (`printers/filament-systems.json`, signé, avec sa propre ligne dans l'index), lu seulement par SlicyWeb 1.3.0 et plus. Les anciennes versions l'ignorent et continuent de se mettre à jour.
- B : nouveau champ dans chaque profil ; les versions 1.0 à 1.2 refusent les profils suivants (message d'échec) jusqu'à leur mise à jour en 1.3.0.
- C : deux index, l'ancien gelé pour les versions 1.0 à 1.2, le nouveau pour la 1.3.0 (chaque imprimante publiée deux fois).

**Q5. Source du nombre**
- **A (recommandé) :** la page du fabricant de l'imprimante, ou la page de son accessoire chez le même fabricant (AMS chez Bambu Lab, CANVAS chez Elegoo, MMU3 chez Prusa), avec le lien dans `SOURCES.md`. Jamais une boutique tierce, un forum ou une vidéo. Vide (null) si rien n'est publié.
- B : seulement la page de l'imprimante elle-même.

**Q6. Nombre qui dépend de l'accessoire**
- **A (recommandé) :** SlicyWeb prend `maxFilaments` comme limite et l'onglet Imprimante dit « jusqu'à 16 filaments avec 4 AMS » ; si l'utilisateur en a moins, c'est à lui de ne pas en ajouter plus (le slicer le lui dira aussi).
- B : un réglage « Filaments de mon imprimante » dans l'onglet Imprimante (gardé dans `settings.json`, une valeur par imprimante), de 1 au maximum.

**Q7. Imprimante sans système multi-filament (ou nombre non publié)**
- **A (recommandé) :** un seul filament par projet : le bouton « Ajouter un filament » est grisé, avec la raison (« Cette imprimante n'imprime qu'un filament à la fois »). Un 3MF à plusieurs couleurs est importé avec un seul filament, et un message le dit.
- B : plusieurs filaments permis, avec un avertissement (l'utilisateur changerait le filament à la main).

**Q8. Prusa CORE One L+ (MMU3 « Community mod »)**
- **A (recommandé) :** pas de nombre (null) : ce n'est pas une option du fabricant.
- B : 5 comme les autres MMU3.

**Q9. Prusa XL+ (une à cinq têtes)**
- **A (recommandé) :** deux profils : « XL+ » (une tête, celui d'aujourd'hui) et « XL+ 5 têtes » (`extruder.count` 5, 5 filaments). PrusaSlicer a un profil d'imprimante différent pour chaque version : l'export doit nommer le bon.
- B : un seul profil, 5 filaments notés, une tête.
- C : trois profils (1, 2 et 5 têtes).

**Q10. Imprimantes à plusieurs têtes (U1, Creator 5, J1, Pro3, UltiMaker, Guider 3 Ultra)**
- **A (recommandé) :** `maxFilaments` = `extruder.count` quand la page ne dit rien d'autre, et `name` = null (aucun accessoire).
- B : laisser vide (null) tant que la page ne parle pas de filaments.

**Q11. Bambu Lab H2C : 7 ou 24**
- **A (recommandé) :** 24 (avec l'AMS, ce que dit le blog de Bambu Lab), `requiresAccessory` vrai ; la note de l'onglet Imprimante dit aussi « 7 sans AMS ».
- B : 7 (sans accessoire).

**Q12. Nouvelles imprimantes pour les profils v1.5.0**

Liste proposée (pages des fabricants trouvées le 2026-12-27). Les valeurs seront relues page par page au sujet 1, null quand ce n'est pas publié, règle des vitesses (décision 196). Coche celles que tu veux.

| # | Imprimante | Page du fabricant | Mon avis |
|---|---|---|---|
| 1 | Bambu Lab H2D | https://bambulab.com/en-eu/h2d | Oui (2 buses) |
| 2 | Bambu Lab H2S | https://bambulab.com/en-gb/h2s | Oui |
| 3 | Bambu Lab P2S | https://eu.store.bambulab.com/en/products/p2s | Oui |
| 4 | Creality K3 | https://www.creality.com/products/k3 | Oui si la page donne les valeurs (encore en précommande) |
| 5 | Creality Ender-3 V4 | https://www.creality.com/products/ender-3-v4-3d-printer | Oui |
| 6 | Creality Ender-3 V3 Mega | https://www.creality.com/products/ender-3-v3-mega | Oui |
| 7 | Anycubic Kobra 4 | https://store.anycubic.com/products/kobra-4-3d-printer | Oui |
| 8 | Elegoo Centauri Carbon 2 | https://us.elegoo.com/products/centauri-carbon-2 | Oui |
| 9 | Elegoo OrangeStorm Giga | https://us.elegoo.com/products/orangestorm-giga | Oui |
| 10 | Kingroon KP3S Pro S1 | https://kingroon.com/en-poland/products/official-kingroon-kp3s-pro-s1-3d-printer | Non : la page ne donne que le volume (200 × 200 × 200 mm) et l'extrudeur (direct) |
| 11 | FLSUN S1 Pro | https://us.store.flsun3d.com/products/flsun-s1-pro | Voir Q14 (plateau rond) |
| 12 | FLSUN T1 Max | https://us.store.flsun3d.com/products/flsun-t1-max-3d-printer | Voir Q14 |
| 13 | FLSUN V400 Max | https://us.store.flsun3d.com/products/flsun-v400-max-3d-printer-custom-built-edition | Voir Q14 |

Pas trouvé : une page officielle de la Kingroon KLP1 sur kingroon.com (seulement des boutiques et des tests) ; Creality SPARKX i8 (seulement une campagne Indiegogo) ; un nouveau modèle Prusa (MK4S, CORE One+, CORE One L+, XL+ et MINI+ sont déjà là).

- **A (recommandé) :** les lignes 1 à 9 (« Oui »).
- B : ta propre liste (donne les numéros).

**Q13. Voron (2.4, Trident)**
- **A (recommandé) :** pas ajoutées : Voron est un plan à construire soi-même, sans fabricant. Les vitesses et les températures dépendent de chaque montage ; seul le volume est publié par Voron Design.
- B : ajoutées avec le volume seulement, tout le reste à null.

**Q14. FLSUN (imprimantes delta, plateau rond)**
- **A (recommandé) :** pas dans la v1.5.0. Le schéma n'a qu'un plateau rectangulaire (x, y, z) ; un plateau rond demande un nouveau champ, un nouveau dessin du plateau et un nouveau contrôle « hors plateau ». Je le note comme Known Issue pour une phase future.
- B : ajoutées avec x = y = diamètre (le plateau dessiné est carré : une pièce dans un coin serait acceptée par SlicyWeb mais hors du plateau réel).

**Q15. Quand publier la v1.5.0**
- **A (recommandé) :** dans le même envoi que le lot du sujet 1 (règle de la décision 185). Les nouvelles imprimantes gardent le format actuel : SlicyWeb 1.0 à 1.2 les reçoivent aussi, sans nouvelle version de SlicyWeb.
- B : seule, tout de suite, avant le sujet 1.

---

## 7. Questions : sujets 2 et 3, filaments des objets et couleurs

**Q16. Où ranger les filaments**
- **A (recommandé) :** le projet garde une liste de **filaments du projet** (emplacements 1, 2, 3…), chacun avec son filament et sa couleur. Chaque objet, et chaque pièce d'un objet, désigne un emplacement (1 par défaut). Le format WYPROJ passe en 3.2.0 ; SlicyWeb 1.2.0 ne l'ouvre pas (comme pour la 3.1.0). Un projet 3.1.0 s'ouvre avec un seul emplacement (son filament).
- B : chaque objet garde sa propre copie de filament, sans liste du projet.

**Q17. Où choisir**
- **A (recommandé) :** onglet Imprimante : la section Filament devient « Filaments du projet », une ligne par emplacement (numéro, pastille de couleur, matériau, filament, bouton Retirer) et « Ajouter un filament » jusqu'au nombre de l'imprimante. Onglet Objet : une liste « Filament » (les emplacements) pour l'objet ou les objets choisis, et pour chaque pièce. Menu du clic droit : « Filament > 1, 2, 3… ».
- B : une fenêtre à part « Filaments » (comme Préférences).

**Q18. Couleur d'un emplacement**
- **A (recommandé) :** choisie par l'utilisateur (palette du système, et un nom libre), gardée dans le projet. Un filament de l'utilisateur garde sa couleur (Gérer les filaments). Par défaut : 8 couleurs de SlicyWeb, dans l'ordre.
- B : couleur seulement pour les filaments de l'utilisateur ; un filament livré reste gris.

**Q19. Vue 3D**
- **A (recommandé) :** chaque objet est dessiné de la couleur de son emplacement, chaque pièce de la sienne, et les triangles peints de leur couleur. La liste des objets montre une pastille de couleur. Le rouge des surplombs garde la priorité quand le bouton Surplombs est allumé.
- B : couleurs seulement dans un mode « Affichage > Couleurs des filaments ».

**Q20. Pièces d'un 3MF**
- **A (recommandé) :** un objet 3MF à plusieurs pièces reste **un seul objet** avec ses pièces (elles bougent ensemble ; l'analyse, l'orientation et la recommandation portent sur l'objet entier), et chaque pièce garde son filament. La liste des objets les montre sous l'objet. Les pièces « modificateur », « bloqueur de support » ou « renfort » d'OrcaSlicer et de Bambu Studio ne sont pas des pièces à imprimer : elles sont laissées de côté, avec un message.
- B : chaque pièce devient un objet à part.
- C : fusion comme aujourd'hui (un filament par objet seulement).

**Q21. STL**
- **A (recommandé) :** un STL reste un seul objet d'un seul filament. SlicyWeb ne découpe jamais un maillage en pièces (ce serait de la conception).
- B : séparer les parties qui ne se touchent pas en pièces.

**Q22. Couleurs peintes d'un 3MF : quels formats lire**
- **A (recommandé) :** les trois formats écrits par les slicers et le format standard : `paint_color` (OrcaSlicer, Bambu Studio), `slic3rpe:mmu_segmentation` (PrusaSlicer), et les couleurs standard du 3MF (`basematerials` et `colorgroup` par triangle ou par objet). Pas l'image de Cura (format non documenté).
- B : seulement `paint_color` et `slic3rpe:mmu_segmentation`.

**Q23. Emplacements créés à l'import d'un 3MF peint**
- **A (recommandé) :** chaque numéro de filament (ou couleur) du fichier devient un emplacement, avec la couleur et le type de matière écrits dans le fichier quand il les a (les filaments d'un 3MF d'OrcaSlicer ou de Bambu Studio), sinon une couleur de SlicyWeb ; le filament de chaque emplacement est le filament choisi du projet, à changer par l'utilisateur. Plus d'emplacements que l'imprimante n'en accepte : les numéros en trop prennent le dernier emplacement, avec un message.
- B : tout le fichier importé avec un seul filament ; l'utilisateur crée les emplacements lui-même.

**Q24. Peinture et triangles redécoupés**

Les slicers redécoupent un triangle peint à cheval sur deux couleurs (c'est pour ça que la peinture est un petit texte par triangle).
- **A (recommandé) :** SlicyWeb garde ce texte tel quel pour l'export (la peinture arrive exacte dans le slicer). La vue 3D dessine chaque triangle de sa couleur principale (une approximation, dite dans le manuel). Un objet enfoncé sous le plateau (phase 15) garde la peinture des triangles qui ne sont pas coupés ; un triangle coupé prend sa couleur principale.
- B : SlicyWeb redécoupe aussi les triangles pour la vue 3D (dessin exact, plus de calcul à chaque import).

**Q25. Peindre dans SlicyWeb**
- **A (recommandé) :** pas de pinceau dans cette phase : on lit la peinture du fichier et on choisit le filament des objets et des pièces.
- B : un pinceau simple (clic sur une face, comme la correction des supports de la phase 19).

---

## 8. Questions : sujet 4, réglages, et export

**Q26. Matières qui vont ensemble**
- **A (recommandé) :** une petite table de SlicyWeb (`data/materials/compatibility.json`, synchronisée comme les matériaux) : pour chaque paire de familles, « collent », « ne collent pas (bon pour une interface de support) » ou « non publié », chaque ligne avec sa source chez un fabricant de filament ou d'imprimante (par exemple Bambu Lab : « PLA and PETG filaments don't adhere very well with each other, making them a good option to use for support interface » [M1]). Deux pièces d'un même objet dans une paire « ne collent pas » ou « non publié » : avertissement dans la section Recommandation.
- B : pas de table ; les avertissements du slicer suffisent.

**Q27. Profils de filament exportés vers OrcaSlicer et Bambu Studio**
- **A (recommandé) :** un profil de filament par emplacement, nommé « SlicyWeb 1 PLA Rouge… », avec la couleur de l'emplacement (`default_filament_colour`, une valeur de SlicyWeb). La fenêtre d'export dit, dans l'encadré : « Emplacement 1 : choisis SlicyWeb 1 PLA Rouge », etc., ou « Synchroniser l'AMS » sur une Bambu Lab. Le 3MF donne le bon numéro à chaque objet et chaque pièce.
- B : un seul profil comme aujourd'hui ; l'utilisateur choisit lui-même les autres filaments.

**Q28. Filament des supports**
- **A (recommandé) :** par objet. Sans autre filament adapté, les supports sont du filament de l'objet. Avec un filament soluble (PVA, BVOH) dans le projet : supports et interface en soluble pour les objets qui ont des supports. Avec une paire « ne collent pas » (Q26, par exemple PLA et PETG) : interface seulement dans l'autre matière, base dans la matière de l'objet (moins de changements de filament). Cura : réglage du plateau dans le profil stable, seulement si tous les objets avec supports veulent le même.
- B : jamais automatique : l'utilisateur choisit le filament des supports dans l'onglet Objet.

**Q29. Tour de purge**
- **A (recommandé) :** OrcaSlicer, Bambu Studio et PrusaSlicer : celle du processus du slicer (réglage du plateau ; SlicyWeb n'écrit plus de processus, Q21 du lot 180) ; la fenêtre d'export le dit. Cura : SlicyWeb l'allume dans son profil stable quand le plateau utilise les 2 têtes.
- B : reprendre un profil de processus pour les projets à plusieurs filaments (contraire au lot 181).

**Q30. Volume de purge**
- **A (recommandé) :** calculé par le slicer à partir des couleurs (OrcaSlicer et Bambu Studio le refont quand une couleur change, PrusaSlicer d'après ses profils de filament, Cura avec son minimum par tête). SlicyWeb n'écrit rien et ne le compte pas dans l'estimation (le poids estimé dit « purge non comptée »).
- B : SlicyWeb estime aussi le poids de la purge (environ, sans pouvoir l'écrire dans le slicer).

**Q31. Purger dans le remplissage**
- **A (recommandé) :** pas écrit (le slicer garde « non »). Une purge dans le remplissage d'un objet clair peut se voir à travers les parois.
- B : « purger dans le remplissage » oui pour les objets au remplissage de 15 % et plus.

**Q32. Ordre des filaments**
- **A (recommandé) :** laissé au slicer (il réduit lui-même les changements).
- B : SlicyWeb écrit un ordre du plus clair au plus foncé (OrcaSlicer et Bambu Studio seulement).

**Q33. Températures de plusieurs matières**
- **A (recommandé) :** chaque emplacement a ses températures de buse (celles de son filament). Le plateau est unique : SlicyWeb prend la température commune aux plages des filaments utilisés ; s'il n'y en a pas, avertissement critique (« PLA et ABS : aucune température de plateau commune »).
- B : la température du plateau du filament le plus utilisé, sans avertissement.

**Q34. Réglages de l'objet qui a plusieurs filaments**
- **A (recommandé) :** hauteur de couche, parois, remplissage et supports d'un objet restent un seul choix pour l'objet (calculé avec le filament de l'objet ; les pièces prennent ces réglages). Les vitesses sont limitées par la matière la plus lente de l'objet.
- B : des réglages différents par pièce (le slicer le permet, mais c'est beaucoup plus de règles).

**Q35. Export PrusaSlicer**
- **A (recommandé) :** même 3MF, avec le filament de chaque objet et pièce, la peinture et les supports ; la fenêtre dit de choisir dans PrusaSlicer le profil d'imprimante avec MMU3 (ou la XL à 5 têtes) et un filament par emplacement.
- B : PrusaSlicer pas pris en charge pour le multi-matériau dans cette phase.

**Q36. Export Cura**
- **A (recommandé) :** seulement pour les imprimantes à 2 têtes de Cura (UltiMaker S5 à S8, Factor 4 Plus) et 2 emplacements au plus ; `extruder_nr` par objet ; chaque pièce d'un objet devient un objet du groupe ; les couleurs peintes ne passent pas (message dans la fenêtre d'export). Pour les autres imprimantes : un seul filament dans Cura, avec un message.
- B : essayer d'écrire la peinture dans l'image de Cura (format à confirmer par un essai, peut-être un sujet de plus).

**Q37. Le site**
- **A (recommandé) :** tout le multi-matériau aussi sur le site (même code), testé par les e2e du site.
- B : Windows seulement.

**Q38. Sortie**
- **A (recommandé) :** SlicyWeb 1.3.0 au sujet 5, pour Windows et le site, avec les notes en 3 langues (WYPROJ 3.2.0 n'est pas lu par la 1.2.0).
- B : une version à chaque sujet (1.3.0, 1.4.0…).

---

## 9. Sources

Code lu le 2026-12-27.

- [O1] OrcaSlicer 2.5.2, `src/libslic3r/Format/bbs_3mf.cpp` : `extruder` de l'objet et des pièces, filaments hors liste remis à 1 seulement quand le fichier a une liste de filaments (l. 2377 à 2402) ; métadonnées du plateau `first_layer_print_sequence`, `other_layers_print_sequence`, `filament_maps` (l. 376 à 391). Bambu Studio : même fichier (l. 2690).
- [O2] OrcaSlicer 2.5.2, `bbs_3mf.cpp` l. 358 : `MMU_SEGMENTATION_ATTR = "paint_color"` ; lecture l. 4043 et 5388 à 5407. Bambu Studio : l. 336.
- [O3] OrcaSlicer 2.5.2, `src/slic3r/GUI/Plater.cpp` l. 9371 à 9392 : « add extruder for BBS or Other model if only import geometry » (ajoute les filaments jusqu'au plus grand numéro utilisé, `MAXIMUM_EXTRUDER_NUMBER` au plus). Bambu Studio `Plater.cpp` l. 12567 à 12574 : même règle, et une fenêtre de couleurs pour un 3MF d'un autre logiciel.
- [O4] OrcaSlicer 2.5.2, `src/libslic3r/PrintConfig.hpp` : réglages de l'objet `support_filament` (l. 1327), `support_interface_filament` (l. 1331), `flush_into_objects`, `flush_into_infill`, `flush_into_support` (l. 1371 à 1374) ; réglages de l'impression entière `enable_prime_tower` (l. 2099), `prime_tower_width` (l. 2104), `flush_volumes_matrix` (l. 2115), `prime_volume` (l. 2132).
- [O5] OrcaSlicer 2.5.2, `src/slic3r/GUI/PresetComboBoxes.cpp` l. 299 : la couleur de l'emplacement vient de `default_filament_colour` du profil de filament choisi. Bambu Studio : l. 453.
- [O6] OrcaSlicer 2.5.2, `src/libslic3r/TriangleSelector.hpp` l. 24 à 49 (états de peinture Extruder1 à ExtruderMax, codage) et `src/libslic3r/libslic3r.h` l. 70 (`MAXIMUM_EXTRUDER_NUMBER = 64`).
- [O7] OrcaSlicer 2.5.2, `Plater.cpp` l. 6459 à 6465 : `auto_calc_flushing_volumes` quand une couleur change (préférence `auto_calculate_flush`).
- [P1] PrusaSlicer 2.9.2, `src/libslic3r/Format/3mf.cpp` l. 137 : `MM_SEGMENTATION_ATTR = "slic3rpe:mmu_segmentation"` ; lecture l. 2125, écriture l. 3321.
- [P2] PrusaSlicer 2.9.2, `src/libslic3r/PrintConfig.hpp` : réglages de l'objet `support_material_extruder` (l. 649), `support_material_interface_extruder` (l. 652), `wipe_into_objects` (l. 683) ; de la région `wipe_into_infill` (l. 757) ; de l'impression entière `wipe_tower` (l. 990), `wipe_tower_width` (l. 992), `wiping_volumes_matrix` (l. 1000).
- [C1] Cura 5.13.0, `plugins/3MFReader/ThreeMFReader.py` l. 191 à 197 (`extruder_nr` : tête de l'objet) ; `plugins/3MFWriter/ThreeMFWriter.py` l. 186 à 188 (écrit seulement avec 2 têtes ou plus).
- [C2] Cura 5.13.0, `ThreeMFReader.py` l. 235 à 256 (image PNG de la peinture et sa table dans la description) ; `plugins/PaintTool/PaintTool.py` l. 368 (peinture de type « extruder ») ; `MultiMaterialExtruderConverter.py` (16 têtes au plus).
- [C3] Cura 5.13.0, `resources/definitions/fdmprinter.def.json` : `support_extruder_nr`, `support_interface_extruder_nr`, `prime_tower_enable`, `prime_tower_size` non réglables par objet ; `prime_tower_min_volume` par tête.
- [C4] Cura 5.13.0, `resources/definitions/ultimaker_s5.def.json`, `ultimaker_factor4.def.json` : `machine_extruder_count` 2 (S6, S7, S8 et Factor 4 Plus en héritent) ; les imprimantes du fichier `data/templates/cura_family/mapping.json` qui ne sont pas des UltiMaker n'ont qu'une tête.
- [M1] Bambu Lab Wiki, « PLA Basic and PETG HF » : https://wiki.bambulab.com/en/filament-acc/filament/pla-basic-and-petg-hf
- Pages des imprimantes : section 3 et Q12.
