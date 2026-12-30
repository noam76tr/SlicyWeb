# Lot 190 : questions du sujet « Remplissage adapté à la pièce »

Phase 20, sujet 5 (décision 200 de Noam, 2026-12-28). Il vient après le sujet 4 (réglages multi-matériau) et avant la sortie 1.3.0 (sujet 6). Ses questions partent avec le lot 190 (décision 185) ; le sujet 2 n'attend pas les réponses.

But (Noam) : à partir de l'analyse, choisir le bon remplissage pour chaque objet et chaque pièce, l'exporter vers les 4 slicers, et ne rien avoir à régler dans le slicer. Jamais de conception d'objet, jamais de G-code.

J'ai lu le code source des slicers aux versions de Noam : OrcaSlicer 2.5.2, Bambu Studio `master` 9d78c04, PrusaSlicer 2.9.2 et Cura 5.13.0. Aucune valeur ni aucun profil de slicer n'est recopié (décision 47) : je n'ai lu que les noms des réglages, l'endroit où chaque slicer les accepte (objet, pièce, zone) et la façon dont il lit un 3MF. Les pourcentages proposés sont des règles de SlicyWeb, comme ceux des préréglages d'aujourd'hui. Les sources sont en bas (section 4).

Réponds par le numéro et la lettre, par exemple « tout A » ou « tout A sauf Q6 B ». L'option A est celle que je recommande.

---

## 1. Ce que fait SlicyWeb aujourd'hui

- Le remplissage vient du préréglage choisi pour l'objet : 0 % (Vase), 5 % (Brouillon), 10 % (Prototype rapide, Ultra qualité), 15 % (Équilibré, Haute qualité, Miniature, Flexible), 25 % (Fonctionnel), 35 % (Ingénierie), 50 % (Structurel). Le préréglage automatique suit le type d'objet trouvé par l'analyse.
- Motif : gyroïde, éclair (lightning) ou cubique, selon le préréglage.
- L'utilisateur peut taper sa propre valeur (0 à 100 %) dans les réglages de l'objet.
- L'optimisation « temps et matière » baisse le remplissage par pas de 5 %, jamais sous 5 %.
- Depuis le sujet 2 (ce lot), un 3MF garde ses pièces. Chaque pièce a son filament, mais toutes les pièces d'un objet ont encore le même remplissage.
- La phase 19 sait trouver les trous ronds (axe, rayon) pour l'orientation. Rien ne s'en sert pour le remplissage.

## 2. Ce que chaque slicer accepte

| Réglage | OrcaSlicer et Bambu Studio | PrusaSlicer | Cura |
|---|---|---|---|
| % et motif par objet | Oui (`sparse_infill_density`, `sparse_infill_pattern`) [O1] | Oui (`fill_density`, `fill_pattern`) [P1] | Oui (`infill_sparse_density`, `infill_pattern`) [C1] |
| % et motif par pièce | Oui, réglages de la pièce dans `model_settings.config` [O1][O2] | Oui, réglages du volume dans `Slic3r_PE_model.config` [P1][P2] | Oui, chaque pièce est un maillage du groupe avec ses réglages [C1][C3] |
| % par tranche de hauteur | Oui (`layer_config_ranges.xml`, déjà utilisé au lot 183) [O1] | Oui (`Prusa_Slicer_layer_config_ranges.xml`) [P1] | Non |
| Plus dense sous les surfaces du dessus | Non (motifs « adaptive cubic » et « support cubic » seulement) [O3] | Non (motifs « adaptivecubic » et « supportcubic ») [P3] | Oui : `gradual_infill_steps`, par maillage [C1] |
| Plein sous une petite surface | Oui : `minimum_sparse_infill_area` (mm²), par pièce [O1] | Oui : `solid_infill_below_area` (mm²), par volume [P1] | Oui : `min_infill_area` (mm²), par maillage [C1] |
| Renfort autour d'un trou | Seulement avec un volume modificateur (cylindre autour du trou) [O2] | Seulement avec un volume modificateur (`ParameterModifier`) [P2] | Seulement avec un maillage `infill_mesh` [C2] |

**À retenir :**
1. Le % et le motif passent par objet et par pièce dans les 4 slicers, comme les réglages de la phase 19. Rien à régler dans le slicer.
2. Un renfort local (autour d'un trou de vis, sous une grande surface) demande un **volume modificateur** : une forme invisible ajoutée au 3MF, que le slicer n'imprime pas mais qui change les réglages à l'intérieur. Ce n'est pas une modification de l'objet : sa forme imprimée reste la même. Mais c'est une forme de plus dans le fichier, que l'utilisateur voit dans le slicer (liste des objets).
3. Seul Cura sait rendre le remplissage plus dense sous les surfaces du dessus (remplissage progressif).

---

## 3. Questions

### Q1. Comment livrer le sujet ?

- **A (recommandé) :** en 2 lots. Lot 1 : % et motif par objet et par pièce, effet sur le poids, le coût et le temps. Lot 2 : renforts (pièces fines, surfaces du dessus, trous : Q5 à Q8).
- B : en un seul lot, tout ensemble.

Pourquoi A : le lot 1 écrit des réglages qui existent déjà par objet et par pièce ; le lot 2 ajoute des règles d'analyse nouvelles, avec leurs propres essais.

### Q2. Remplissage d'une pièce d'un 3MF

- **A (recommandé) :** chaque pièce a son remplissage, choisi comme celui d'un objet : préréglage de l'objet par défaut, valeur propre possible dans l'onglet Objet (liste des pièces).
- B : toutes les pièces gardent le remplissage de l'objet (comme aujourd'hui).

### Q3. Remplissage selon l'usage de l'objet

L'analyse classe déjà l'objet (décoratif, figurine, pièce mécanique, engrenage, support, structure…), et le préréglage automatique en découle.

- **A (recommandé) :** garder le préréglage comme base, puis un ajustement de SlicyWeb par usage, par pas de 5 % : objets décoratifs et figurines −5 % (jamais sous 5 %), pièces mécaniques, engrenages et supports +10 %, pièces de structure inchangées (déjà 50 %). Une valeur tapée par l'utilisateur n'est jamais changée.
- B : aucun ajustement, le préréglage seul (comme aujourd'hui).
- C : une table complète de SlicyWeb par usage, sans préréglage.

### Q4. Motif selon l'usage

- **A (recommandé) :** garder les motifs d'aujourd'hui (gyroïde, éclair, cubique). Pour une pièce mécanique sous effort : cubique (résistance dans les 3 directions). Pour un objet décoratif : éclair seulement dans les slicers qui l'ont (les 4 l'ont) [O3][P3][C1].
- B : gyroïde pour tout, sauf vase.

### Q5. Pièces fines

Une pièce fine n'a presque pas de place pour du remplissage : le slicer laisse des trous ou des bouts de remplissage inutiles.

- **A (recommandé) :** pour une pièce ou un objet dont la plus petite épaisseur trouvée par l'analyse est sous 3 fois la largeur de ligne, écrire le seuil « plein sous une petite surface » de chaque slicer [O1][P1][C1] avec une valeur de SlicyWeb (la surface d'un carré de 5 fois la largeur de ligne). Rien d'autre ne change.
- B : ne rien faire pour les pièces fines.

### Q6. Sous les grandes surfaces du dessus

Une grande surface plate du dessus sur un remplissage faible peut s'affaisser (« pillowing »).

- **A (recommandé) :** Cura : `gradual_infill_steps` (2 étapes) sur les objets avec une grande surface plate du dessus, sans changer le % [C1]. OrcaSlicer, Bambu Studio, PrusaSlicer : une couche du dessus de plus sur ces objets (pas de modificateur).
- B : remonter le % de tout l'objet de 5 %.
- C : rien.

### Q7. Ce qu'on appelle une « grande surface du dessus »

- **A (recommandé) :** une face plate vers le haut, pas sur le plateau, d'au moins 400 mm² (20 × 20 mm), trouvée par l'analyse (comme les faces plates de la phase 19).
- B : au moins 25 % de la surface vue de dessus.

### Q8. Renfort autour des trous de vis (volumes modificateurs)

Pour renforcer autour d'un trou vertical (phase 19), il faut un cylindre modificateur autour du trou : plus de parois ou 100 % de remplissage seulement là.

- Avantages : vis qui tiennent, sans alourdir toute la pièce.
- Inconvénients : une forme de plus par trou dans le 3MF, visible dans la liste du slicer ; un trou mal trouvé renforce au mauvais endroit ; Cura demande un maillage `infill_mesh` par trou ; plus de fichiers à vérifier aux contrôles.

Options :
- **A (recommandé) :** pas de modificateur : sur les pièces mécaniques avec des trous ronds verticaux de rayon 1 à 5 mm, une paroi de plus sur tout l'objet (comme les « parois renforcées » du lot 183). Aucune forme ajoutée au 3MF.
- B : un modificateur par trou (2 parois de plus et 100 % dans un anneau de 3 fois le rayon), avec une case dans l'onglet Objet pour l'enlever.
- C : rien pour les trous.

Pourquoi A : pour des petites pièces, le gain est proche de B, sans forme ajoutée au fichier. B reste possible plus tard.

### Q9. Effet sur le poids, le coût et le temps

- **A (recommandé) :** l'estimation compte le remplissage de chaque pièce selon son volume, et les réglages ajoutés (Q5, Q6, Q8) ; la ligne « Remplissage » de l'estimation dit « selon la pièce » quand les pièces diffèrent.
- B : l'estimation garde le remplissage de l'objet seul.

### Q10. Optimisation « temps et matière »

- **A (recommandé) :** elle baisse le remplissage de chaque pièce par pas de 5 %, jamais sous 5 % et jamais sous le minimum de l'usage (Q3), et ne touche pas aux renforts (Q5, Q6, Q8).
- B : elle baisse seulement le remplissage de l'objet entier.

### Q11. Ce que l'utilisateur voit

- **A (recommandé) :** dans l'onglet Objet, une ligne « Remplissage : 25 % gyroïde (pièce mécanique) » avec la raison, et pour un objet à pièces la valeur de chaque pièce dans la liste des pièces. Aucune nouvelle fenêtre.
- B : seulement dans la fenêtre d'export.

### Q12. Projet WYPROJ

- **A (recommandé) :** le remplissage propre d'une pièce va dans la pièce (`parts[].printSettings` avec les mêmes règles que celui d'un objet). WYPROJ 3.3.0, qui lit 3.0.0 à 3.2.0.
- B : pas de remplissage par pièce dans le projet (recalculé à l'ouverture).

### Q13. Contrôles de clôture du sujet

- **A (recommandé) :** 2 contrôles au plus, Cura et OrcaSlicer : un 3MF à 2 pièces (corps et poignée) ; dans le slicer, chaque pièce montre son propre remplissage.
- B : 1 contrôle OrcaSlicer seulement.

---

## 4. Sources (code lu le 2026-12-28)

- [O1] OrcaSlicer 2.5.2 `src/libslic3r/PrintConfig.hpp` lignes 1452 à 1602 (`PrintRegionConfig` : `sparse_infill_density`, `sparse_infill_pattern`, `wall_loops`, `minimum_sparse_infill_area`, `top_shell_layers`), réglages d'une région : objet, pièce, modificateur, tranche de hauteur. Bambu Studio `master` 9d78c04 : mêmes noms (`PrintConfig.cpp` lignes 3961, 3979, 6372).
- [O2] OrcaSlicer `src/libslic3r/Format/bbs_3mf.cpp` ligne 4529 : `subtype` de la pièce (`normal_part`, `modifier_part`, …) lu par `ModelVolume::type_from_string`.
- [O3] OrcaSlicer `PrintConfig.hpp` ligne 127 : motifs `ipAdaptiveCubic`, `ipSupportCubic`, `ipLightning`, `ipGyroid`, `ipCubic`.
- [P1] PrusaSlicer 2.9.2 `src/libslic3r/PrintConfig.hpp` lignes 693 à 754 (`PrintRegionConfig` : `fill_density`, `fill_pattern`, `perimeters`, `solid_infill_below_area`, `top_solid_layers`).
- [P2] PrusaSlicer `src/libslic3r/Format/3mf.cpp` lignes 146 à 150 et 2657 : `volume_type` du volume (`ModelPart`, `ParameterModifier`…).
- [P3] PrusaSlicer `PrintConfig.cpp` ligne 1555 : `fill_pattern` (dont `adaptivecubic`, `supportcubic`, `lightning`).
- [C1] Cura 5.13.0 `resources/definitions/fdmprinter.def.json` : `infill_sparse_density`, `infill_pattern`, `gradual_infill_steps`, `min_infill_area`, `wall_line_count`, `top_layers`, tous `settable_per_mesh: true`.
- [C2] Même fichier ligne 8405 : `infill_mesh` (« Use this mesh to modify the infill of other meshes with which it overlaps »).
- [C3] Cura `plugins/3MFReader/ThreeMFReader.py` lignes 170 à 230 : réglages lus par maillage ; un objet à composants devient un groupe.
