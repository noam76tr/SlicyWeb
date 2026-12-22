# Lot 180 : phase 19, analyse et questions

Phase 19 : « Supports ciblés, réglages experts, zéro réglage dans le slicer ».
But (Noam, 2026-12-21) : à partir d'un STL ou d'un 3MF importé, donner au slicer tout ce qu'il faut pour que chaque pièce sorte la plus précise et la plus lisse possible. SlicyWeb ne fait pas de G-code. Dans le slicer, il ne reste qu'à découper.

Analyse faite sans code, le 2026-12-21. J'ai lu le code source des slicers aux versions de Noam : OrcaSlicer 2.5.2, Cura 5.13.0, PrusaSlicer 2.9.2, et Bambu Studio sur `master`. Chaque fait a sa source en bas de page (section 8). Ce que je n'ai pas pu essayer dans un slicer est marqué « à confirmer par un essai ».

Réponds par le numéro de la question et la lettre, par exemple « tout A » ou « tout A sauf Q12 B ». Une fois les réponses reçues, je livre les sujets un par un, dans l'ordre que tu choisis (Q2).

---

## 1. Supports seulement là où il faut

### Ce que fait SlicyWeb aujourd'hui

- L'analyse trouve chaque triangle qui penche à plus de 45° (dessiné en rouge par le bouton Surplombs).
- La recommandation active les supports de **toute la pièce** quand un surplomb dépasse 60°. Le slicer place alors ses supports partout où il le veut, avec son propre angle.
- Le type est « arbre » ou « normal », pour toute la pièce.

### Ce que chaque slicer sait lire dans le fichier

| Slicer | Zones à supporter (peinture) | Zones interdites | « Seulement les zones peintes » | Dans le 3MF exporté ? |
|---|---|---|---|---|
| OrcaSlicer 2.5.2 | Oui : attribut `paint_supports` de chaque triangle [O1] | Oui : même attribut (valeur « bloqueur ») [O2] | Oui : type de support `tree(manual)` ou `normal(manual)` : « seuls les renforts sont générés » [O3] | **Oui**, par objet |
| Bambu Studio | Oui : même attribut `paint_supports` [B1] | Oui | Oui : `tree(manual)`, `normal(manual)` [B2] | **Oui** (même format qu'OrcaSlicer) |
| PrusaSlicer 2.9.2 | Oui : attribut `slic3rpe:custom_supports` [P1] | Oui | Oui : `support_material` = 1 et `support_material_auto` = 0 : « supports seulement dans les renforts » [P2] | **Oui**, par objet ; gardé à l'import (Ctrl+I) [P3] |
| Cura 5.13.0 | Peinture « préférée » depuis Cura 5.11, rangée dans une **image** (texture) collée sur la pièce [C1, C2] | Oui : « bloqueur de support » = une pièce en plus, réglage `anti_overhang_mesh` [C3] | Non : pas de mode « seulement les zones peintes » | Bloqueurs : **oui** (Cura écrit et relit ce réglage dans ses 3MF). Peinture : format de l'image non documenté, **à confirmer par un essai** |

Format de la peinture d'OrcaSlicer, de Bambu Studio et de PrusaSlicer : un petit texte par triangle. Un triangle entier à supporter s'écrit « 4 », un triangle entier interdit « 8 » [O2]. SlicyWeb connaît déjà chaque triangle en surplomb : il peut écrire ces valeurs sans découper les triangles.

### Ce que je propose

1. SlicyWeb décide, pièce par pièce, **quelles zones** ont besoin d'un support : les triangles tournés vers le bas au-delà d'un angle, qui ne touchent pas le plateau, regroupés en zones ; on oublie les très petites zones et les ponts courts.
2. OrcaSlicer, Bambu Studio, PrusaSlicer : ces zones sont peintes « à supporter » et le slicer est mis en mode « seulement les zones peintes ». Le reste de la pièce n'a jamais de support.
3. Cura : supports automatiques de Cura, plus des **bloqueurs** (petites boîtes) sur les surplombs qui n'en ont pas besoin. C'est moins précis, mais c'est le format que Cura écrit lui-même.
4. Un type de support par pièce : arbre pour une figurine, une miniature ou une surface courbe ; normal pour une pièce mécanique aux surplombs plats.

---

## 2. Orientation et surfaces visibles

### Ce que fait l'optimiseur aujourd'hui

La note d'une orientation est 100 − S − T − H (phase 11) :
- S : supports nécessaires (30 points) et part de la surface en surplomb ;
- T : risque de basculer ;
- H : hauteur de la pièce.

**Il ne regarde pas la qualité des surfaces.** Deux orientations avec autant de surplomb ont la même note, même si l'une met les traces de support sur une grande face bien visible.

### Ce qu'on peut ajouter, calculé sur le maillage

- **Traces de support :** la surface réelle (en mm²) qui touchera un support, plutôt qu'un pourcentage.
- **Effet d'escalier :** les faces presque horizontales mais pas tout à fait (entre environ 5° et 25°) montrent les couches en marches. Moins il y en a, plus la pièce est lisse.
- **Dessus plat :** une grande face plate en haut se lisse bien (lissage, Q16).
- **Face du dessous :** une grande face plate posée sur le plateau sort lisse et droite.
- **Trous ronds :** un trou vertical sort rond ; un trou horizontal sort ovale ou a besoin de support (pièces mécaniques).

SlicyWeb ne sait pas quelle face sera vue une fois la pièce posée chez l'utilisateur. Deux façons de faire : supposer que toutes les faces comptent (aucun réglage en plus), ou laisser l'utilisateur cliquer la face « visible » (Q12).

---

## 3. Réglages experts

Règle gardée (décision 47) : SlicyWeb n'écrit **jamais une valeur copiée d'un profil de slicer**. Il écrit ses propres choix (oui ou non, un type, un nombre qu'il calcule). Les réglages fins (débit du lissage, longueur du joint en biseau…) restent ceux du slicer.

| Réglage | Calculable à partir de l'analyse ? | OrcaSlicer / Bambu Studio | PrusaSlicer | Cura |
|---|---|---|---|---|
| Couture (seam) | Oui : coins, côté arrière de la pièce | `seam_position` par objet [O4] ; peinture `paint_seam` [O1] | `seam_position` par objet ; peinture `slic3rpe:custom_seam` [P1] | `z_seam_type`, `z_seam_corner` par objet [C4] ; peinture en image (5.11+) |
| Joint en biseau (scarf) | Oui pour les surfaces lisses (figurines, vases) | `seam_slope_type` [O4] | `scarf_seam_placement` [P4] | `scarf_joint_seam_length` par objet [C4] |
| Lissage du dessus (ironing) | Oui : grande face plate tout en haut | `ironing_type` par objet | `ironing`, `ironing_type` par objet | `ironing_enabled`, `ironing_only_highest_layer` par objet [C4] |
| Hauteur de couche variable | Oui : couches fines sur les pentes douces et les courbes | Fichier `Metadata/layer_heights_profile.txt` du 3MF, lu même sans les réglages du projet [O5] | `Metadata/Slic3r_PE_layer_heights_profile.txt`, lu à l'import [P5] | Seulement « couches adaptatives » pour **tout le plateau** (`adaptive_layer_height_enabled`), pas par pièce [C4] |
| Murs renforcés dans les zones fragiles | Oui : parois fines (< 0,8 mm) et sections étroites, déjà mesurées | Plages de hauteur avec leurs réglages : `Metadata/layer_config_ranges.xml` [O5] ; ou une boîte « modificateur » | `Metadata/Prusa_Slicer_layer_config_ranges.xml` [P5] | Pas de plage de hauteur ; une pièce « modificateur » (`cutting_mesh`) avec ses murs [C4], ou plus de murs sur toute la pièce |
| Petites pièces : vitesse | Oui : petite empreinte ou couche très courte | vitesses des murs par objet, `small_perimeter_speed` [O4] | `small_perimeter_speed`, vitesses par objet | `speed_wall_0`, `small_feature_speed_factor` par objet [C4] |
| Petites pièces : refroidissement | Oui | Temps minimal par couche : réglage du **filament**, pour tout le plateau | idem (`slowdown_below_layer_time`, plateau) | `cool_min_layer_time` : plateau [C4] |
| Mur extérieur précis | Oui (pièce mécanique) | `precise_outer_wall` [O4] | — | — |
| Pied d'éléphant, compensation des trous | Non : dépend de la machine et du filament | — | — | — |

---

## 4. Zéro réglage dans le slicer

### Ce qui reste à faire aujourd'hui

| Slicer | Étapes aujourd'hui (rapport d'export) |
|---|---|
| OrcaSlicer, Bambu Studio | 1. Ajouter l'imprimante. 2. Fichier > Importer > Importer des configs (2 fichiers .json). 3. Choisir l'imprimante, le filament et le processus « … - SlicyWeb ». 4. Ouvrir le projet (.3mf). |
| Cura | 1. Ajouter l'imprimante. 2. Préférences > Profils > Importer le .curaprofile. 3. Choisir ce profil, puis le matériau. 4. Ouvrir le .3mf. |
| PrusaSlicer | 1. Choisir l'imprimante, le filament et les réglages. 2. **Recopier à la main** les valeurs du plateau (températures, ventilateur, rétraction, déplacement, jupe). 3. Importer le .3mf (Ctrl+I). |

### Pourquoi on ne peut pas tout mettre dans le 3MF

- Un slicer distingue les réglages **de la pièce** (couches, murs, remplissage, supports, couture, lissage, vitesses des murs…) et les réglages **du plateau** (températures, ventilateur, rétraction, vitesse de déplacement, jupe). Ceux du plateau ne s'écrivent pas par pièce [O6, P6, C4].
- Un fichier de réglages du plateau dans le 3MF (`project_settings.config`, `Slic3r_PE.config`) doit être **complet** : sinon le slicer remplit ce qui manque avec ses valeurs d'usine (vérifié aux lots 117 et 119, et de nouveau ici pour PrusaSlicer [P7]). Le remplir en entier demanderait de copier les valeurs du slicer : interdit par la décision 47.
- L'ajout de l'imprimante dans le slicer reste toujours à faire, une seule fois.

### Ce qu'on peut supprimer

- **Tous les slicers :** mettre dans le 3MF, par pièce, tout ce qui peut l'être. C'est déjà le cas pour les couches, les murs et le remplissage ; on y ajoute les supports peints, la couture, le lissage, les couches variables, etc.
- **OrcaSlicer et Bambu Studio :** le profil « processus » ne porte plus que la vitesse de déplacement et la jupe. On peut **le supprimer** : ces deux valeurs restent celles du profil de l'imprimante dans le slicer. Il reste 1 fichier à importer (le filament : températures, ventilateur, rétraction), qui hérite du filament du slicer.
- **Cura :** le .curaprofile reste nécessaire pour la hauteur de couche (réglage de plateau dans Cura), l'adhérence, le type de support et les températures. Mais au lieu d'un nouveau profil **à chaque export**, un profil **stable** par imprimante, filament et hauteur de couche (« SlicyWeb BIQU B1 PLA 0,20 ») : on l'importe une fois, puis seul le 3MF change. Un projet Cura complet (dossier `Cura/` du 3MF) éviterait l'import, mais il décrit toute la machine de Cura : trop fragile, je ne le propose pas.
- **PrusaSlicer :** ne plus demander de recopier les valeurs. Les valeurs du plateau restent celles des profils d'imprimante et de filament de PrusaSlicer, faits par Prusa ou le fabricant. Le rapport dit seulement quel filament choisir.

---

## 5. Interface : voir et corriger les zones de support

- Un bouton **Supports** à côté de Surplombs : les zones qui auront un support en **vert** sur la pièce ; les surplombs laissés sans support restent en rouge.
- Dans Réglages > Recommandations, une ligne « Supports : arbre, 3 zones, 420 mm² », et le type modifiable (Automatique, Arbre, Normal, Aucun).
- Correction (Q24) : un clic sur une zone l'ajoute ou la retire, ou bien un pinceau comme dans les slicers.
- Les corrections vont dans le projet (.wyproj) et dans l'historique (Ctrl+Z).

---

## 6. Découpage en sujets

| Sujet | Contenu | Contrôles à la clôture (Cura et OrcaSlicer) |
|---|---|---|
| 1 | Fichier > Importer… et Ctrl+I | Aucun (lot 179, e2e) |
| 2 | Zéro réglage : ce qui va dans le 3MF, profils réduits ou stables | 1. OrcaSlicer : 1 import, ouvrir le projet, découper sans rien changer. 2. Cura : idem. |
| 3 | Supports ciblés : zones, type par pièce, export, aperçu et correction | 1. OrcaSlicer : supports seulement sur les zones vertes. 2. Cura : bloqueurs visibles, pas de support sur les zones laissées. |
| 4 | Réglages experts : couture, lissage, couches variables, murs renforcés, petites pièces | 1. OrcaSlicer : couches variables et couture visibles. 2. Cura : lissage et couture dans les réglages de la pièce. |
| 5 | Orientation : qualité des surfaces | 1 contrôle : une pièce test tournée comme prévu. |

Chaque sujet : une seule livraison avec tout son code, puis 2 contrôles au plus, de 2 étapes chacun. Les lots sans action pour toi sont joints au lot suivant.

---

## 7. Questions

Chaque question a une option recommandée (A). Les questions touchent le format des fichiers, les choix visibles ou les réglages d'impression : je ne peux pas décider seul (règle de décision).

### Général

**Q1. Nom et place de la phase.**
- **A (recommandé)** : phase 19 « Supports ciblés, réglages experts, zéro réglage dans le slicer », ADR-049, ROADMAP et plan mis à jour au lot du sujet 2.
- B : autre nom (dis-le-moi).

**Q2. Ordre des sujets 2 à 5.**
- **A (recommandé)** : 2 zéro réglage, 3 supports, 4 réglages experts, 5 orientation. Le sujet 2 décide où va chaque valeur ; les suivants ajoutent des valeurs sans refaire les exports.
- B : 2 supports, 3 réglages experts, 4 zéro réglage, 5 orientation (ton ordre).

**Q3. Nouvelle version de SlicyWeb.**
- **A (recommandé)** : une seule version (1.2.0, Windows et site) à la fin de la phase.
- B : une version à la fin de chaque sujet.

**Q4. Format du projet (.wyproj).** Les supports corrigés et les choix de la pièce doivent être enregistrés.
- **A (recommandé)** : WYPROJ 3.1.0, champs ajoutés seulement : un projet 3.0.0 s'ouvre toujours ; un projet 3.1.0 est refusé par SlicyWeb 1.1.0 avec son message habituel.
- B : WYPROJ 4.0.0.

**Q5. Bambu Studio.** Tu ne l'utilises pas.
- **A (recommandé)** : même export qu'OrcaSlicer (même format, vérifié dans le code de Bambu Studio), sans contrôle manuel.
- B : Bambu Studio garde l'export d'aujourd'hui.

### Supports

**Q6. Quelles zones reçoivent un support.**
- **A (recommandé)** : triangles tournés vers le bas à plus de 60° (le seuil qui active déjà les supports), qui ne touchent pas le plateau ; zones de moins de 4 mm² ignorées ; ponts de moins de 10 mm ignorés. Le rouge à 45° ne change pas.
- B : tous les triangles rouges (45°).
- C : un seuil choisi dans les Préférences.

**Q7. Mode dans OrcaSlicer, Bambu Studio et PrusaSlicer.**
- **A (recommandé)** : « seulement les zones peintes » ; aucun support ailleurs.
- B : supports automatiques du slicer, plus des zones interdites peintes là où SlicyWeb n'en veut pas.

**Q8. Cura.**
- **A (recommandé)** : supports automatiques de Cura, plus des bloqueurs (boîtes) sur les surplombs sans besoin de support.
- B : peinture « préférée » dans une image, comme Cura 5.11+ (format non documenté, essai nécessaire, Cura 5.11 ou plus récent seulement).
- C : Cura garde les supports automatiques d'aujourd'hui.

**Q9. Type de support de chaque pièce.**
- **A (recommandé)** : arbre pour figurine, miniature, vase et surfaces courbes ; normal pour pièce mécanique et grands surplombs plats ; modifiable par pièce.
- B : arbre partout.

**Q10. Supports posés sur la pièce.**
- **A (recommandé)** : SlicyWeb regarde si une zone se trouve au-dessus de la pièce elle-même. Si aucune zone ne l'est, « supports sur le plateau seulement » (aucune trace sur la pièce par en dessous).
- B : laisser le choix du slicer.

### Orientation

**Q11. Note de l'orientation.**
- **A (recommandé)** : ajouter une note de surface Q : surface touchée par les supports (mm²), faces en escalier, grand dessus plat, grande face plate dessous. Les termes S, T, H restent. Les poids sont réglés sur tes modèles tests.
- B : garder la note d'aujourd'hui.

**Q12. Face visible.**
- **A (recommandé)** : aucune question à l'utilisateur ; toutes les faces comptent pareil.
- B : un outil « face visible » : l'utilisateur clique la face à soigner, l'optimiseur la protège des supports et de l'escalier.

**Q13. Trous ronds.**
- **A (recommandé)** : pour une pièce mécanique, un bonus quand ses trous ronds sont verticaux.
- B : pas dans cette phase.

### Réglages experts

**Q14. Couture.**
- **A (recommandé)** : « alignée » dans un coin pour une pièce mécanique ; « à l'arrière » (côté opposé à la languette du plateau) pour une figurine ou un vase ; joint en biseau pour les vases et figurines (OrcaSlicer, PrusaSlicer, Cura).
- B : SlicyWeb peint lui-même une ligne de couture à l'arrière (OrcaSlicer, PrusaSlicer seulement).
- C : laisser la couture du slicer.

**Q15. Hauteur de couche variable.**
- **A (recommandé)** : SlicyWeb calcule un profil par pièce (couches plus fines sur les pentes douces et les courbes, entre le minimum et le maximum de la buse) et l'écrit dans le 3MF pour OrcaSlicer, Bambu Studio et PrusaSlicer. Cura : couches adaptatives de Cura seulement si toutes les pièces le demandent.
- B : seulement OrcaSlicer, Bambu Studio et PrusaSlicer ; rien pour Cura.
- C : pas dans cette phase.

**Q16. Lissage du dessus.**
- **A (recommandé)** : automatique quand la pièce a un dessus plat qui fait au moins 15 % de son empreinte : « dessus le plus haut seulement ». Jamais pour une figurine.
- B : jamais automatique ; une case par pièce.

**Q17. Murs renforcés dans les zones fragiles.**
- **A (recommandé)** : OrcaSlicer, Bambu Studio, PrusaSlicer : plages de hauteur avec 2 murs de plus là où une paroi fine ou une section étroite est trouvée. Cura : 2 murs de plus sur toute la pièce.
- B : 2 murs de plus sur toute la pièce, dans les 4 slicers.
- C : pas dans cette phase.

**Q18. Petites pièces.**
- **A (recommandé)** : empreinte de moins de 15 × 15 mm, ou couche très courte : vitesse des murs extérieurs divisée par 2 sur cette pièce. Le refroidissement (réglage du plateau) ne change pas.
- B : pas dans cette phase.

**Q19. Autres réglages.**
- **A (recommandé)** : seulement « mur extérieur précis » (OrcaSlicer) pour les pièces mécaniques. Pied d'éléphant et compensation des trous : valeurs du slicer (elles dépendent de la machine).
- B : aucun autre réglage.

**Q20. Valeurs fines.**
- **A (recommandé)** : SlicyWeb écrit des choix (oui/non, un type) et ses propres calculs ; jamais un débit ou une longueur venus d'un profil de slicer (décision 47).
- B : autre règle (dis-moi laquelle).

### Zéro réglage

**Q21. OrcaSlicer et Bambu Studio.**
- **A (recommandé)** : plus de profil « processus » ; tout ce qui va par pièce va dans le 3MF ; vitesse de déplacement et jupe : valeurs du slicer. Il reste : ajouter l'imprimante (une fois), importer 1 fichier (filament), le choisir, ouvrir le projet.
- B : garder les 2 profils d'aujourd'hui.

**Q22. Cura.**
- **A (recommandé)** : un profil stable par imprimante, filament et hauteur de couche, à importer une seule fois ; seul le 3MF change ensuite. Le rapport dit s'il faut le réimporter (valeurs changées).
- B : garder un profil par export.

**Q23. PrusaSlicer.**
- **A (recommandé)** : plus de valeurs à recopier ; les valeurs du plateau sont celles des profils d'imprimante et de filament de PrusaSlicer ; le rapport dit lequel choisir.
- B : garder la liste à recopier.

### Interface

**Q24. Corriger les zones de support.**
- **A (recommandé)** : un clic sur une zone l'ajoute ou la retire (simple, rapide) ; « Réinitialiser » revient au calcul de SlicyWeb.
- B : un pinceau (ajouter, interdire, effacer) avec une taille, comme dans les slicers.
- C : les deux.

**Q25. Après une rotation ou une échelle.**
- **A (recommandé)** : les zones sont recalculées ; les corrections de l'utilisateur sont effacées, avec un message.
- B : les corrections suivent la pièce (gardées sur les mêmes triangles).

**Q26. Couleurs.**
- **A (recommandé)** : vert = sera supporté ; rouge = surplomb sans support ; une légende de deux lignes sous les boutons quand l'aperçu est allumé.
- B : autres couleurs (dis-le-moi).

### Contrôles et nettoyage

**Q27. Contrôles de clôture.**
- **A (recommandé)** : à la clôture de chaque sujet, 2 contrôles au plus (OrcaSlicer et Cura), de 2 étapes chacun, avec la méthode « 3MF + profils à importer ».
- B : seulement à la clôture de la phase.

**Q28. Code devenu inutile au lot 179.** `IMPORT_ACCEPT.stl` et `IMPORT_ACCEPT.threeMf` (les filtres « STL seul » et « 3MF seul ») ne servent plus.
- **A (recommandé)** : les supprimer au lot du sujet 2.
- B : les garder.

---

## 8. Sources (lues le 2026-12-21)

- [O1] OrcaSlicer 2.5.2, `bbs_3mf.cpp` : attributs `paint_supports`, `paint_seam`, `paint_fuzzy_skin` des triangles : https://github.com/SoftFever/OrcaSlicer/blob/v2.5.2/src/libslic3r/Format/bbs_3mf.cpp#L355
- [O2] OrcaSlicer 2.5.2, `TriangleSelector.cpp`, `serialize()` : un triangle entier = 4 bits, état 1 (à supporter) ou 2 (interdit) : https://github.com/SoftFever/OrcaSlicer/blob/v2.5.2/src/libslic3r/TriangleSelector.cpp#L1717
- [O3] OrcaSlicer 2.5.2, `PrintConfig.cpp`, `support_type` : « If Normal (manual) or Tree (manual) is selected, only support enforcers are generated. » : https://github.com/SoftFever/OrcaSlicer/blob/v2.5.2/src/libslic3r/PrintConfig.cpp#L7323
- [O4] OrcaSlicer 2.5.2, `PrintConfig.cpp` : `seam_position` (L6513), `seam_slope_type` (L6548), `ironing_type` (L5166), `small_perimeter_speed` (L2715), `precise_outer_wall` (L1866).
- [O5] OrcaSlicer 2.5.2, `bbs_3mf.cpp` : `layer_heights_profile.txt` et `layer_config_ranges.xml` lus sans condition sur les réglages du projet : https://github.com/SoftFever/OrcaSlicer/blob/v2.5.2/src/libslic3r/Format/bbs_3mf.cpp#L2016
- [O6] OrcaSlicer 2.5.2, `PrintConfig.hpp` : `travel_speed` dans GCodeConfig, `skirt_loops`, `slow_down_layer_time`, `nozzle_temperature` dans PrintConfig (plateau) ; couches, murs, supports, couture, lissage dans PrintObjectConfig et PrintRegionConfig (pièce) : https://github.com/SoftFever/OrcaSlicer/blob/v2.5.2/src/libslic3r/PrintConfig.hpp
- [B1] Bambu Studio master, `bbs_3mf.cpp` : `paint_supports`, `layer_heights_profile.txt`, `layer_config_ranges.xml` : https://github.com/bambulab/BambuStudio/blob/master/src/libslic3r/Format/bbs_3mf.cpp#L182
- [B2] Bambu Studio master, `PrintConfig.cpp` : `normal(manual)`, `tree(manual)` : https://github.com/bambulab/BambuStudio/blob/master/src/libslic3r/PrintConfig.cpp#L6547
- [P1] PrusaSlicer 2.9.2, `3mf.cpp` : `slic3rpe:custom_supports`, `slic3rpe:custom_seam` : https://github.com/prusa3d/PrusaSlicer/blob/version_2.9.2/src/libslic3r/Format/3mf.cpp#L135
- [P2] PrusaSlicer 2.9.2, `PrintConfig.cpp`, `support_material_auto` : « If unchecked, supports will be generated inside the "Support Enforcer" volumes only. » : https://github.com/prusa3d/PrusaSlicer/blob/version_2.9.2/src/libslic3r/PrintConfig.cpp#L3166 ; et `Plater.cpp` L2209 (« Enable supports for enforcers only »).
- [P3] PrusaSlicer 2.9.2, `Plater.cpp`, `load_files` : un 3MF importé (pas un projet) garde ses objets et leur peinture : https://github.com/prusa3d/PrusaSlicer/blob/version_2.9.2/src/slic3r/GUI/Plater.cpp#L1470
- [P4] PrusaSlicer 2.9.2, `PrintConfig.cpp` : `seam_position` (L2794), `ironing_type` (L2058), `scarf_seam_placement` (L2814).
- [P5] PrusaSlicer 2.9.2, `3mf.cpp` : `Slic3r_PE_layer_heights_profile.txt` et `Prusa_Slicer_layer_config_ranges.xml` lus avant et sans `Slic3r_PE.config` : https://github.com/prusa3d/PrusaSlicer/blob/version_2.9.2/src/libslic3r/Format/3mf.cpp#L808
- [P6] PrusaSlicer 2.9.2, `PrintConfig.hpp` : `slowdown_below_layer_time`, `max_layer_height` dans PrintConfig (plateau) ; `support_material_auto`, `seam_position` dans PrintObjectConfig : https://github.com/prusa3d/PrusaSlicer/blob/version_2.9.2/src/libslic3r/PrintConfig.hpp
- [P7] PrusaSlicer 2.9.2, `PresetBundle.cpp`, `load_configbundle` : un profil importé part des valeurs d'usine (`default_preset().config`), même avec `inherits` : https://github.com/prusa3d/PrusaSlicer/blob/version_2.9.2/src/libslic3r/PresetBundle.cpp#L1567
- [C1] UltiMaker, « The Cura 5.11 beta is here » : peinture de la couture et des extrudeurs, enregistrée dans les projets : https://ultimaker.com/learn/the-cura-5-11-beta-is-here-bringing-advanced-painting-tools-new-profiles-and-major-print-quality-improvements/
- [C2] Cura 5.13.0, `PaintView.py` : modes `seam`, `support`, `extruder` ; valeurs `none`, `preferred`, `avoid` : https://github.com/Ultimaker/Cura/blob/5.13.0/plugins/PaintTool/PaintView.py#L136 ; `ThreeMFReader.py` : l'image de peinture et sa correspondance lues dans le 3MF (L235).
- [C3] Cura 5.13.0, `ThreeMFReader.py` : chaque réglage connu d'un objet du 3MF est appliqué à la pièce, dont `anti_overhang_mesh` : https://github.com/Ultimaker/Cura/blob/5.13.0/plugins/3MFReader/ThreeMFReader.py#L186
- [C4] Cura 5.13.0, `fdmprinter.def.json` (`settable_per_mesh`) : par pièce : `support_enable`, `support_angle`, `anti_overhang_mesh`, `support_mesh`, `cutting_mesh`, `z_seam_type`, `z_seam_corner`, `scarf_joint_seam_length`, `ironing_enabled`, `ironing_only_highest_layer`, `wall_line_count`, `speed_wall_0`, `small_feature_speed_factor` ; plateau : `layer_height`, `support_structure`, `support_type`, `adaptive_layer_height_enabled`, `cool_min_layer_time` : https://github.com/Ultimaker/Cura/blob/5.13.0/resources/definitions/fdmprinter.def.json
- Raccourci Ctrl+I des slicers (sujet 1) : wiki d'OrcaSlicer, « Ctrl + I : Import geometry data from STL/STEP/3MF/OBJ/AMF files » : https://www.orcaslicer.com/wiki/general_settings/keyboard_shortcuts
