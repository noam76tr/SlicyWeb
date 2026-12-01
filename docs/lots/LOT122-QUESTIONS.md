# Lot 122 : phase 15 (optimisation du temps et de la matière), inventaire et questions

Date : 2026-12-01. Analyse faite sur `main` au commit a10e14c (lot 120). Aucun code de la phase 15 n'est écrit avant tes réponses.

Ce document pose **toutes les questions du sujet en une fois** (Q1 à Q28), comme tu l'as demandé. Pour chacune, je donne une option « Recommandé » (toujours A). Elles touchent toutes un choix visible, le format des données ou une suppression : je n'en applique aucune sans ton accord. Pour répondre, écris par exemple « tout A » ou « tout A sauf Q18 : B ». Tes réponses seront la décision 135.

**En une phrase :** aujourd'hui, SlicyWeb choisit tout seul le preset et les réglages de chaque objet, et tu ne peux rien changer (les valeurs sont en lecture seule). L'optimisation du temps et de la matière a été repoussée à la phase 15 parce qu'elle a besoin de l'estimation (phase 12). Pour qu'elle serve à quelque chose, il faut d'abord que **tu puisses choisir un autre preset et changer une valeur** : le résultat de l'optimisation est justement un autre preset ou une valeur changée. Je te propose donc un seul sujet en trois parties : (1) choisir le preset d'un objet, (2) changer ses valeurs (le preset « Personnalisé »), (3) l'optimisation, qui te propose des réglages plus rapides ou plus économes, avec leurs chiffres, et que tu appliques d'un clic.

---

## 1. Ce que demande la documentation

| Document | Ce qu'il dit de la phase 15 |
|---|---|
| PHASES_IMPLEMENTATION_PLAN.md, phase 15 « Advanced Features » | Une seule phrase : optimisation du temps, de la matière et du preset (venues de la phase 11, ADR-036 D1), avec le choix manuel d'un preset et le preset Personnalisé (ADR-035 D1). Ensuite une liste « Future » (G-code, multi-matière, cloud, plugins…), sans contenu. |
| ROADMAP.md, phase 13 fonctionnelle « Advanced Features » | Priorité « Future ». Une liste de fonctions possibles, dont « Time, Material and Preset Optimization ». Critères de validation : « définis pendant la réalisation ». |
| ROADMAP.md, phase 9 « Optimization Engine » | Objectifs Time Optimization, Material Optimization, Preset Optimization ; critère « Optimization measurable » et « Recommendations improved ». |
| DECISIONS.md, ADR-035 D1 | Hors phase 10, pour la phase 15 : choix manuel du preset, preset Personnalisé, modification des valeurs recommandées, bibliothèque de presets. |
| DECISIONS.md, ADR-036 D1 | Temps, matière et preset optimisés en phase 15, « mesurables seulement avec l'estimation de la phase 12 ». |
| AI_ENGINE_SPEC.md, Optimization Goals | Réduire les supports, **réduire le temps**, **réduire la matière**, augmenter la fiabilité et la qualité. Aucune règle, aucun chiffre pour le temps et la matière. |
| PRINT_PRESETS_SPEC.md 1.3.1 | « Les utilisateurs peuvent aussi choisir un preset » (phase 15). Preset Custom : « l'utilisateur contrôle toutes les valeurs » ; l'IA peut suggérer, vérifier les limites, donner des avertissements. « Les limites de l'imprimante passent toujours en premier : valeur ramenée à une valeur permise. » Objectifs futurs : qualité maximale, équilibré, le plus rapide, le plus solide, le moins cher. |
| RECOMMENDATION_RULES.md, Optimization Rules | « Reliability Not Reduced » : une optimisation ne doit jamais rendre l'impression moins fiable. |
| GUI_SPEC.md | Section Préréglage : affichage seulement, « le choix d'un preset et le preset Personnalisé viennent en phase 15 ». Section Recommandations : « valeurs en lecture seule : les changer, c'est le preset Personnalisé (phase 15) ». |
| DATA_SCHEMA.md 3.21.0 (priorité 0) | Catégorie de preset `custom` déjà listée. `preset` du projet toujours `null` (« le preset est choisi pour chaque objet, dans sa recommandation »). **Aucun champ** pour un preset choisi par toi ni pour une valeur changée. Optimization Result : `timeReduction` et `materialReduction` valent 0 « jusqu'à la phase 15 ». |
| TEST_PLAN.md | « Print Time Optimization Test » : temps réduit, aucune atteinte à la sécurité. « Material Usage Test » : phase 15. |
| CHANGELOG, Known Issues | KI-032 (précision du temps estimé non mesurée) reste ouvert. KI-030 (API HTTP d'optimisation /time et /material) reste ouvert : aucune API HTTP n'existe. |

**Autres points prévus « en phase 15 » par les documents** (ce ne sont pas des réglages d'impression, voir Q1) : KI-019 (3MF de Bambu Studio à plusieurs plateaux), KI-021 (objet enfoncé sous le plateau), Importer et Exporter un profil d'imprimante, Importer un matériau, Importer et Exporter un filament, bibliothèque de presets.

**Trous et contradictions :**

1. **Aucune règle pour l'optimisation du temps et de la matière.** Les documents donnent un but (« réduire »), jamais une méthode, un seuil ou une limite. Tout est à écrire (Q16 à Q25).
2. **Aucun champ pour garder ton choix.** La recommandation est refaite à chaque changement (imprimante, rotation…) : un choix rangé dans la recommandation serait perdu. Il faut un champ à toi, enregistré dans le projet (Q12).
3. **Le preset Personnalisé n'a pas de règle** : quelles valeurs, quelles limites, que devient la confiance, que se passe-t-il quand tu changes de matériau (Q6 à Q11).
4. **L'estimation ne voit pas tout** (phase 12) : elle ne compte ni les supports, ni la bordure, ni le motif du remplissage (gyroïde ou éclair donnent le même poids). Une optimisation ne peut donc rien promettre sur ces points : ils ne sont pas proposés (Q17).
5. **Aucune donnée de débit** (mm³/s) pour les filaments et les imprimantes. Sans elle, monter une vitesse est un pari : une buse peut ne pas suivre. Les vitesses ne sont pas proposées (Q17).
6. **KI-032 :** le temps estimé n'est pas mesuré (contrôle 3 du lot 120 pas fait). Une optimisation compare deux estimations du même objet : l'écart en % est moins faux que le temps lui-même (le facteur 1,5 s'annule), mais pas exact (Q3).
7. **Réglages de tout le plateau** dans Cura et PrusaSlicer (hauteur de couche, adhérence) : un objet optimisé seul n'y garde pas forcément sa hauteur de couche (Q23).
8. **Deux boutons « Optimiser » possibles :** le bouton Optimiser de la barre d'outils tourne les objets (phase 11). Une deuxième optimisation peut prêter à confusion (Q20).

---

## 2. Inventaire du code (main a10e14c)

- **Choix du preset :** `DecisionEngine.selectPreset` prend toujours le preset donné par le type de l'objet (tableau Classification To Preset Mapping). Rien ne permet de le changer.
- **`presetStore` :** garde la liste des 11 presets (utilisée). `selectedPreset`, `setSelectedPreset`, `clearSelectedPreset` et `addPreset` ne sont appelés nulle part (mémoire : « selectedPreset à garder pour la phase 15 »). Voir Q27.
- **Section Préréglage** (onglet Réglages) : affiche le preset de l'objet sélectionné, ou « — ». Lecture seule.
- **Section Recommandations :** la liste « Type d'objet » existe déjà (Automatique ou une des 15 catégories, choix gardé dans l'analyse, hors Annuler / Rétablir). Les valeurs sous « Détails » sont en lecture seule.
- **Estimation (phase 12) :** `MaterialEstimator`, `TimeEstimator` et `CostCalculator` sont des fonctions pures, sans état, sans Electron. Estimer une autre série de réglages pour le même objet ne coûte que quelques multiplications : **pas besoin de Worker** pour comparer 15 variantes.
- **Optimisation (phase 11) :** seulement l'orientation (`OptimizationEngine`, `OrientationOptimizer`). `timeReduction` et `materialReduction` toujours 0.
- **Export (phase 14) :** écrit les valeurs de `recommendedProfile`. Si tes choix sont appliqués dans ce profil, **l'export n'a rien à changer** : il écrira tes valeurs.
- **Enregistrement (phase 13) :** le projet garde chaque objet, son analyse et sa recommandation. Un champ ajouté à l'objet peut y entrer sans changer la version du format (WYPROJ 3.0.0), comme `name` (lot 106) et `targetSlicer` (lot 116).

### Ce que donne l'estimation aujourd'hui (exemple calculé à la main avec les formules du lot 108)

Cube de 20 mm, buse 0,4 mm, PLA (1,24 g/cm³). Le cube est classé « inconnu », donc preset Équilibré.

| Réglages | Couche | Parois | Dessus / dessous | Remplissage | Temps ≈ | Poids ≈ |
|---|---|---|---|---|---|---|
| Équilibré (recommandé) | 0,20 mm | 3 | 5 / 4 | 15 % | 13,5 min | 4,5 g |
| Brouillon | 0,28 mm | 2 | 4 / 3 | 5 % | 7 min (−47 %) | 3,1 g (−31 %) |
| Équilibré, couche + 0,04 mm | 0,24 mm | 3 | 5 / 4 | 15 % | 11,5 min (−15 %) | 4,6 g (+3 %) |
| Équilibré, une paroi de moins | 0,20 mm | 2 | 5 / 4 | 15 % | 11 min (−17 %) | 3,7 g (−17 %) |
| Équilibré, remplissage − 5 points | 0,20 mm | 3 | 5 / 4 | 10 % | 13 min (−4 %) | 4,1 g (−7 %) |

Remarques : une couche plus épaisse fait gagner du temps mais **un peu plus de matière** (le nombre de couches du dessus et du dessous ne change pas, elles sont plus épaisses). Les vitesses ne changent rien entre Équilibré et Brouillon sur ce cube : les vitesses des parois et du remplissage restent 40, 80 et 120 mm/s dans les deux. Cura a donné 24 min pour Équilibré (KI-032) : le temps exact peut être loin, l'écart en % est plus sûr.

---

## 3. Les questions

### Partie A : périmètre et envoi

**Q1. Que met-on dans ce sujet de la phase 15 ?**
- **A (Recommandé) :** ce sujet = choisir le preset d'un objet + changer ses valeurs (Personnalisé) + optimisation du temps et de la matière (et donc du preset). Les autres points « phase 15 » (KI-019 plusieurs plateaux, KI-021 objet enfoncé, importer et exporter des profils, bibliothèque de presets) viennent après, chacun comme un sujet à part avec ses propres questions, dans l'ordre que tu choisiras à la clôture de ce sujet.
- B : seulement l'optimisation, sans choix du preset ni valeurs modifiables (l'optimisation n'aurait alors rien à appliquer : elle afficherait seulement des chiffres).
- C : tout ce qui est prévu en phase 15 dans un seul sujet (beaucoup plus de questions, un envoi très gros).

**Q2. Comment livrer ce sujet ?**
- **A (Recommandé) :** lot 123 = tout le sujet en un envoi (documentation, code, tests, trois langues), aucun contrôle manuel. Lot 124 = clôture du sujet, avec au plus 5 contrôles manuels (proposés : un preset choisi puis exporté vers Cura ; une valeur changée puis exportée vers Cura ; le temps et le poids de Cura comparés à l'estimation avant et après une optimisation, pour KI-032 ; un projet enregistré et rouvert garde tes choix ; l'optimisation sur un de tes modèles).
- B : trois lots (123 choix du preset et valeurs, 124 optimisation, 125 clôture).

**Q3. KI-032 (le temps estimé n'est pas mesuré). Faut-il le mesurer avant ?**
- **A (Recommandé) :** non. L'optimisation affiche des écarts en % (et le temps avec « ≈ »), qui dépendent moins de l'erreur de l'estimation. KI-032 reste ouvert ; le contrôle 3 de la clôture (Cura) le mesure.
- B : d'abord mesurer avec Cura sur 3 modèles et corriger le facteur 1,5 (un lot à part), puis l'optimisation.

### Partie B : choisir le preset d'un objet

**Q4. Où choisir le preset ?**
- **A (Recommandé) :** la section Préréglage (onglet Réglages) devient une liste, comme « Type d'objet » : « Automatique (Équilibré) » d'abord (le preset du type de l'objet, comme aujourd'hui), puis les 11 presets. Ton choix appartient à l'objet ; la recommandation est refaite tout de suite avec ce preset.
- B : la liste dans la section Recommandations, sous « Type d'objet ».

**Q5. Tous les presets sont-ils permis pour tous les objets ?**
- **A (Recommandé) :** oui, les 11. Les avertissements de la recommandation font le reste (par exemple les supports ignorés en Vase). Un seul ajout : choisir Vase pour un objet dont le type n'est pas « vase » donne un nouvel avertissement moyen « Mode vase sur un objet qui n'est pas un vase : une seule paroi, sans dessus ni remplissage » (code VASE_MODE_MANUAL).
- B : Vase seulement pour un objet de type vase, Flexible seulement avec un matériau TPU (les autres grisés).
- C : tous, sans nouvel avertissement.

**Q6. Plusieurs objets sélectionnés ?**
- **A (Recommandé) :** comme aujourd'hui, les sections Préréglage et Recommandations disent « Sélectionnez un seul objet ». Le menu du clic droit gagne « Preset » avec la liste (Automatique + 11) : il agit sur tous les objets sélectionnés en une seule action.
- B : un seul objet à la fois partout (pas de choix par le clic droit).

### Partie C : changer les valeurs (preset Personnalisé)

**Q7. Quelles valeurs peut-on changer ?**
- **A (Recommandé) :** toutes celles de « Détails » que l'export sait écrire : hauteur de couche, parois, couches du dessus et du dessous, remplissage (%), motif (gyroïde, éclair, cubique), supports (oui ou non, standard ou arbre), adhérence (aucune, jupe, bordure ; pas de radeau, l'export ne l'écrit pas), températures de la buse et du plateau, ventilateur, temps minimal par couche, vitesses (paroi extérieure, parois intérieures, remplissage, déplacement), rétraction (longueur et vitesse).
- B : seulement les valeurs qui changent le temps et la matière (couche, parois, dessus et dessous, remplissage) ; les autres restent en lecture seule.

**Q8. Comment changer une valeur ?**
- **A (Recommandé) :** sous « Détails », chaque valeur devient un champ (nombre) ou une liste. Une valeur changée par toi est marquée d'un point et d'un petit bouton ↺ qui remet la valeur recommandée. Le preset affiché devient « Personnalisé (d'après Équilibré) ». Un bouton « Revenir à la recommandation » sous « Détails » efface toutes tes valeurs de l'objet. Entrée ou clic ailleurs valide, Échap annule la frappe (comme Transformation et Préférences).
- B : une fenêtre « Réglages de l'objet » séparée, ouverte par un bouton.

**Q9. Une valeur hors des limites ?**
- **A (Recommandé) :** elle est ramenée à la limite (PRINT_PRESETS_SPEC : « les limites de l'imprimante passent en premier »), avec une ligne sous le champ : « Ramené à 0,28 mm (limite) ». Limites : celles des règles actuelles (couche 0,08 à 0,28 mm et au plus 75 % de la buse ; vitesses au plus celles de l'imprimante, 30 mm/s pour le TPU ; températures au plus celles de l'imprimante) et des bornes simples pour le reste (parois 1 à 10, dessus et dessous 0 à 20, remplissage 0 à 100 %, ventilateur 0 à 100 %, temps par couche 0 à 60 s, rétraction 0 à 10 mm et 10 à 100 mm/s, températures au moins 150 °C pour la buse et 0 °C pour le plateau). Je les écrirai dans RECOMMENDATION_RULES.
- B : la valeur est gardée telle quelle, avec un avertissement critique.

**Q10. Confiance et avertissements avec tes valeurs ?**
- **A (Recommandé) :** les avertissements sont recalculés avec tes valeurs (par exemple les supports enlevés sur une pièce qui en a besoin gardent l'avertissement surplomb). La confiance ne change pas (elle dit si SlicyWeb connaît bien l'objet et les profils, pas si tes valeurs sont bonnes). Une ligne « Réglages modifiés par vous » s'affiche sous le preset.
- B : la confiance baisse de 10 dès qu'une valeur est changée.

**Q11. Que deviennent tes choix quand quelque chose change ?**
- **A (Recommandé) :**
  - Rotation, échelle, nouvelle imprimante : le preset choisi et toutes tes valeurs restent ; elles sont seulement ramenées aux limites de la nouvelle imprimante si besoin (avec la ligne de Q9).
  - Nouveau matériau ou nouveau filament : le preset choisi, la couche, les parois, le dessus et le dessous, le remplissage, les supports et l'adhérence restent ; **tes températures, ventilateur et rétraction sont effacés** (ils dépendaient de l'ancien matériau), avec un message au-dessus de la vue « Températures, ventilateur et rétraction remis pour le nouveau matériau ».
  - Choisir un autre preset : tes valeurs de l'objet sont effacées (Ctrl+Z les rend, Q14).
  - Changer le type de l'objet : seul le preset « Automatique » suit le nouveau type ; un preset choisi par toi reste.
- B : tout est gardé, toujours (même les températures après un changement de matériau, ramenées aux limites).
- C : tout est effacé à chaque changement d'imprimante, de matériau ou de filament.

### Partie D : données

**Q12. Où garder tes choix ?**
- **A (Recommandé) :** un nouveau champ de l'objet, `printSettings`, enregistré dans le projet : `{ "preset": null, "values": {} }`. `preset` = la catégorie choisie, ou `null` pour Automatique. `values` = seulement les valeurs que tu as changées (mêmes noms que le profil recommandé). Un projet écrit avant (sans ce champ) se lit avec `null` et `{}`. Le format reste WYPROJ 3.0.0 (un champ ajouté, comme `name`). La recommandation garde le preset utilisé (« custom » quand une valeur est changée) et les valeurs finales, que l'export écrit.
- B : dans la recommandation (perdu à chaque nouvelle recommandation, donc recopié à chaque fois).

**Q13. Dupliquer un objet garde-t-il tes choix ?**
- **A (Recommandé) :** oui, la copie garde le preset choisi et tes valeurs (règle 7 précisée : l'analyse et la recommandation ne sont pas copiées, tes réglages oui). Le type d'objet choisi, lui, reste perdu comme aujourd'hui (il est dans l'analyse).
- B : non, la copie repart en Automatique.

**Q14. Annuler / Rétablir ?**
- **A (Recommandé) :** oui. Choisir un preset, changer une valeur, ↺, « Revenir à la recommandation » et appliquer une optimisation sont chacun une étape (nouvelle action PRINT_SETTINGS dans UNDO_REDO_SPEC). Le choix du type d'objet reste hors Annuler / Rétablir, comme aujourd'hui.
- B : pas dans Annuler / Rétablir (comme le type d'objet).

**Q15. Le projet est-il « modifié » ?**
- **A (Recommandé) :** oui, chaque choix rend le projet modifié (« • » dans le titre, « Enregistrer les modifications ? » avant de fermer).
- B : non.

### Partie E : l'optimisation du temps et de la matière

**Q16. Quelle forme ?**
- **A (Recommandé) :** sur demande, pour l'objet sélectionné, une fenêtre « Optimiser le temps et la matière » liste des propositions avec leurs chiffres : nom (par exemple « Brouillon » ou « Une paroi de moins »), temps ≈, poids ≈, coût ≈ et le gain en % de chacun, avec deux indications « Surface : pareille / moins fine » (selon la couche) et « Solidité : pareille / moindre » (selon les parois et le remplissage). Tu choisis une ligne et cliques Appliquer, ou Fermer. Jamais lancée toute seule. Comme le gain se paie souvent en qualité ou en solidité, c'est toi qui choisis (pour l'orientation, il n'y avait pas ce compromis).
- B : un choix d'objectif pour l'objet (« Le plus rapide », « Le moins de matière », « Le moins cher ») : SlicyWeb applique tout seul la meilleure proposition pour cet objectif (Ctrl+Z la rend).
- C : comme l'orientation : un clic applique tout de suite la proposition qui gagne le plus de temps sans perdre en surface ni en solidité (souvent rien à gagner).

**Q17. Quelles propositions sont essayées ?**
- **A (Recommandé) :** (1) chaque autre preset livré ; (2) trois « allègements » des réglages actuels : couche + 0,04 mm, une paroi de moins (au moins 2), remplissage − 5 points (au moins 5 %). Chaque proposition passe par toutes les règles de la recommandation (limites, températures, supports…), puis par l'estimation. Les vitesses, le motif du remplissage, les supports et l'adhérence ne sont **pas** proposés : l'estimation ne les mesure pas, ou aucune donnée ne dit qu'une vitesse plus haute passe (débit).
- B : seulement les autres presets.
- C : seulement les trois allègements.

**Q18. Quelles règles de fiabilité ?** (RECOMMENDATION_RULES : « Reliability Not Reduced »)
- **A (Recommandé) :** une proposition n'est jamais montrée si :
  - elle ajoute un avertissement élevé ou critique que les réglages actuels n'ont pas ;
  - l'objet a un preset de solidité (Fonctionnel, Structurel, Ingénierie, choisi par toi ou automatique) et elle baisse les parois ou le remplissage ;
  - c'est Vase pour un objet qui n'est pas de type vase, ou Flexible sans matériau TPU.
- B : aucune règle : toutes les propositions sont montrées, les avertissements les accompagnent.

**Q19. Quelles propositions garder dans la liste ?**
- **A (Recommandé) :** les réglages actuels en premier (pour comparer), puis les propositions qui gagnent **au moins 5 %** de temps ou de poids, triées par gain de temps, 8 au plus. Égalité : la surface la plus fine d'abord. Rien à gagner : « Aucune proposition ne gagne au moins 5 % ».
- B : toutes les propositions, même sans gain, triées par temps.

**Q20. Où lancer l'optimisation ?**
- **A (Recommandé) :** Outils > « Optimiser le temps et la matière… », un bouton « Optimiser… » dans la section Estimation, et le menu du clic droit sur un objet. Pas de nouveau bouton dans la barre d'outils. Le bouton Optimiser de la barre (orientation) garde son nom, son infobulle devient « Optimiser l'orientation ».
- B : en plus, un bouton dans la barre d'outils ; l'actuel Optimiser devient « Orienter ».

**Q21. Un ou plusieurs objets ?**
- **A (Recommandé) :** un seul objet à la fois (l'objet sélectionné). Plusieurs objets sélectionnés ou aucun : commande grisée, avec « Sélectionnez un seul objet ». La recommandation et l'analyse de l'objet doivent être à jour (sinon « — » et commande grisée).
- B : plusieurs objets : la même proposition (un preset) appliquée à tous, avec la somme des gains.

**Q22. Appliquer une proposition ?**
- **A (Recommandé) :** Appliquer écrit la proposition dans les choix de l'objet (Q12) : un preset → ce preset choisi, tes valeurs effacées ; un allègement → la valeur changée (preset Personnalisé). Une seule étape d'Annuler / Rétablir. La fenêtre se ferme, la recommandation et l'estimation sont refaites tout de suite.
- B : la fenêtre reste ouverte et se met à jour (pour enchaîner plusieurs allègements).

**Q23. Cura et PrusaSlicer n'ont qu'une hauteur de couche pour tout le plateau. Faut-il le dire ?**
- **A (Recommandé) :** oui. Quand le slicer du projet est Cura ou PrusaSlicer et que d'autres objets visibles ont une autre couche, une ligne sous la proposition dit : « Dans Cura, la hauteur de couche est la même pour tout le plateau. » Rien de bloqué.
- B : rien ; le rapport d'export le dit déjà (EXP_007 et les messages du plateau).

**Q24. Le coût dans les propositions ?**
- **A (Recommandé) :** coût total (filament + électricité) de chaque proposition et son gain, avec les mêmes règles que la section Estimation (« — » quand un prix manque). Le tri reste le temps (Q19).
- B : pas de coût, seulement le temps et le poids.

**Q25. Que garder du résultat ?**
- **A (Recommandé) :** rien de plus. Le résultat est le choix de l'objet (Q12). `timeReduction` et `materialReduction` de l'Optimization Result reçoivent le gain de la proposition appliquée (en %, arrondi), en mémoire seulement, pour le message « Brouillon appliqué : −47 % de temps, −31 % de matière » au-dessus de la vue. Aucune nouvelle API HTTP (KI-030 reste ouvert).
- B : garder le dernier résultat dans le projet.

### Partie F : textes, ménage et suite

**Q26. Hébreu ?**
- **A (Recommandé) :** comme partout : tout le texte en trois langues ; en hébreu, nombre à gauche de son unité (« 47 % », « 7 min »), fenêtre en miroir ; un test e2e en hébreu sur la fenêtre de l'optimisation.
- B : rien de plus que d'habitude (pas de test e2e en hébreu pour cette fenêtre).

**Q27. Suppression : `selectedPreset`, `setSelectedPreset`, `clearSelectedPreset` et `addPreset` de `presetStore` (jamais appelés) ?**
- **A (Recommandé) :** les supprimer au lot 123. Le choix est par objet (Q12) : un preset choisi pour toute l'application ne sert pas. La liste `presets` reste.
- B : les garder sans s'en servir.

**Q28. Documents à mettre à jour au lot 123 (pour info, à valider) :**
- **A (Recommandé) :** nouvel ADR-041 (et ADM-037) ; DATA_SCHEMA 3.22.0 (`printSettings`, règle 7, règles de l'Optimization Result) ; PRINT_PRESETS_SPEC 1.4.0 (choix manuel, Personnalisé) ; RECOMMENDATION_RULES 1.3.0 (valeurs de l'utilisateur, bornes, VASE_MODE_MANUAL) ; AI_ENGINE_SPEC 1.2.0 (règles de l'optimisation du temps et de la matière) ; GUI_SPEC 2.5.0 ; UNDO_REDO_SPEC 2.8.0 (PRINT_SETTINGS) ; IMPORT_EXPORT_SPEC 3.7.0 ; TEST_PLAN, PHASES_IMPLEMENTATION_PLAN, ROADMAP, DIRECTORY_PURPOSES, FILE_STRUCTURE ; CHANGELOG 0.1.123 ; PASSATION.
- B : seulement les documents du code touché, l'ADR plus tard.

---

## 4. Ce que je n'ai pas vérifié

- Je n'ai ouvert aucun slicer : rien de ce sujet ne change la façon d'écrire les fichiers exportés, seulement les valeurs.
- Les chiffres du cube (partie 2) sont calculés à la main avec les formules du lot 108, pas mesurés dans l'application ni dans un slicer.
- Je n'ai pas lancé les tests : aucun fichier de l'application ne change dans ce lot.
