# Lot 134 : phase 15, sujet 4 (plusieurs plateaux, KI-019), inventaire et questions

Date : 2026-12-03. Analyse faite sur `main` au commit 124c0e7 (lot 133). Aucun code de ce sujet n'est écrit avant tes réponses.

Ce document pose **toutes les questions du sujet en une fois** (Q1 à Q24). Pour chacune, je donne une option « Recommandé » (toujours A). La partie E (Q20 à Q24) ne compte que si tu choisis B à Q1. Pour répondre, écris par exemple « tout A » ou « tout A sauf Q6 : B ». Tes réponses seront la décision 145.

**En une phrase :** un projet Bambu Studio ou OrcaSlicer peut avoir plusieurs plateaux. Aujourd'hui, SlicyWeb pose tous leurs objets côte à côte, comme dans le fichier : ils sont loin les uns des autres et dépassent souvent du plateau. Ce sujet règle ce problème.

---

## 1. Ce que disent les documents

| Document | Ce qu'il dit |
|---|---|
| CHANGELOG, KI-019 | Un projet Bambu Studio ou OrcaSlicer à plusieurs plateaux range les objets de chaque plateau à côté du précédent, dans une seule liste. L'import garde cette disposition (ADR-030). Solution prévue : lire le plateau de chaque objet (`Metadata/model_settings.config`), puis importer un plateau choisi, ou poser chaque plateau sur le plateau de SlicyWeb. |
| DECISIONS.md, ADR-030 | « Plusieurs plateaux de Bambu Studio sont importés comme une seule disposition (KI-019). » |
| IMPORT_EXPORT_SPEC.md, 3MF Reading | « Non lus : … les plateaux de Bambu Studio (KI-019). » |
| LOT115-QUESTIONS.md, Q33 A (décision 126) | KI-019 est un sujet d'import, reporté en phase 15. **L'export écrit toujours un seul plateau.** |
| SLICER_EXPORT_SPEC.md | Un fichier 3MF par export, avec les objets visibles du plateau. Un objet hors du plateau bloque l'export (EXP_013). |
| GUI_SPEC, DATA_SCHEMA | Un seul plateau partout : la vue, Ranger, la vérification du plateau, l'estimation du plateau, le projet. Aucun champ « plateau » dans un objet ni dans le projet. |

Trou : rien ne dit **ce que SlicyWeb doit faire** d'un fichier à plusieurs plateaux, ni s'il doit avoir lui-même plusieurs plateaux.

---

## 2. Inventaire du code (main 124c0e7)

- **Lecture du 3MF** (`ThreeMFParser.ts`, dans un Worker) : un objet par élément de la liste « build », avec sa place. Les fichiers de `Metadata/` (réglages des slicers, plateaux) ne sont pas lus.
- **Pose sur le plateau** (`SceneIntegration.ts`) : les objets d'un 3MF restent groupés comme dans le fichier. Le groupe va à la place libre la plus proche du centre (lot 106) ; sans place libre, à droite du plateau, avec l'avertissement de la vérification du plateau.
- **Un seul plateau** dans tout le reste : la vue 3D, Ranger (`PlateLayout.ts`), la vérification du plateau, l'estimation du plateau dans la barre d'état, le projet `.wyproj`, l'export.
- **Format de Bambu Studio et OrcaSlicer :** `Metadata/model_settings.config` contient un bloc `<plate>` par plateau (numéro, nom), avec la liste des objets posés dessus (`object_id`, qui est l'identifiant de l'objet dans le modèle 3D). Les places des objets sont dans le repère de tous les plateaux : le plateau 2 est décalé à côté du plateau 1, et ainsi de suite.
- **PrusaSlicer 2.9** a aussi plusieurs plateaux. Je n'ai pas encore lu comment il les écrit dans le 3MF.
- **Cura :** un seul plateau.

**Idée principale (si Q1 A) :** lire le plateau de chaque objet et te demander quels plateaux importer. Chaque plateau choisi garde sa disposition et se pose sur le plateau de SlicyWeb, comme un 3MF aujourd'hui. SlicyWeb garde un seul plateau.

---

## 3. Les questions

### Partie A : périmètre et envoi

**Q1. Que met-on dans ce sujet ?**
- **A (Recommandé) :** l'import seulement. Un 3MF à plusieurs plateaux : tu choisis les plateaux à importer, et chacun se pose sur le plateau de SlicyWeb. SlicyWeb garde un seul plateau, et l'export ne change pas (Q33 A du lot 115). C'est ce que demande KI-019.
- B : SlicyWeb a lui-même plusieurs plateaux, comme Bambu Studio : chaque objet appartient à un plateau, le projet les garde, et l'export se fait par plateau. C'est un gros sujet : il touche la vue, Ranger, la vérification, l'estimation, le projet et l'export (partie E).

**Q2. Comment livrer ?**
- **A (Recommandé) :** lot 135 = tout le sujet en un envoi (documentation, code, tests, trois langues), sans contrôle manuel. Lot 136 = clôture, avec 2 contrôles de 2 étapes courtes au plus. Contrôles proposés : importer un de tes projets Bambu ou Orca à 2 plateaux en choisissant un seul plateau ; puis le même fichier avec les deux plateaux.
- B : deux lots (lecture des plateaux, puis la fenêtre), puis la clôture.

**Q3. Quels fichiers ?**
- **A (Recommandé) :** les 3MF de Bambu Studio et d'OrcaSlicer (`Metadata/model_settings.config`). Pour PrusaSlicer, rien ne change : le fichier est lu comme aujourd'hui. Il pourra être ajouté plus tard, après lecture de son format sur un fichier à toi.
- B : aussi PrusaSlicer 2.9 dans ce sujet (il me faudra un fichier à toi avant le code).

### Partie B : lecture du fichier

**Q4. Comment savoir sur quel plateau est un objet ?**
- **A (Recommandé) :** par la liste des objets de chaque plateau, dans `model_settings.config`. Un objet que le fichier ne place sur aucun plateau va avec le plateau 1.
- B : par la place de l'objet seulement (le plateau sous son centre), sans lire `model_settings.config`.

**Q5. Un 3MF à un seul plateau (ou sans plateaux) ?**
- **A (Recommandé) :** rien ne change : pas de fenêtre, import comme aujourd'hui. Les plateaux vides du fichier ne comptent pas : un fichier dont un seul plateau a des objets est traité comme un fichier à un plateau.
- B : la fenêtre s'ouvre dès que le fichier déclare plus d'un plateau, même vide.

**Q6. `model_settings.config` illisible ou incohérent (objet inconnu, plateau en double) ?**
- **A (Recommandé) :** les plateaux sont ignorés et le fichier est importé comme aujourd'hui (une seule disposition), avec un message : « Les plateaux de ce fichier n'ont pas pu être lus : tous les objets sont importés ensemble. » Nouveau code d'avertissement MF_005.
- B : tout le fichier est refusé.

**Q7. Les autres données d'un plateau (type de plaque, ordre d'impression, réglages par plateau) ?**
- **A (Recommandé) :** non lues. Seuls le numéro, le nom et la liste des objets de chaque plateau servent. Les réglages des slicers ne sont jamais lus (KI-023).
- B : lire aussi le type de plaque et l'afficher dans la fenêtre.

### Partie C : la fenêtre et la pose

**Q8. Que voit-on à l'import d'un fichier à plusieurs plateaux ?**
- **A (Recommandé) :** une fenêtre « Ce fichier a N plateaux » liste les plateaux qui ont des objets : « Plateau 1 » (et son nom s'il en a un), le nombre d'objets, et leurs noms en petit. Une case par plateau, **toutes cochées**. Boutons « Tout cocher », « Tout décocher », « Importer » et « Annuler ».
- B : un choix d'un seul plateau (boutons radio), plateau 1 proposé.

**Q9. Où se posent les plateaux choisis ?**
- **A (Recommandé) :** chaque plateau garde sa disposition (ses objets restent groupés comme dans le slicer). Les plateaux sont posés l'un après l'autre, chacun à la place libre la plus proche du centre, comme un 3MF aujourd'hui (règle du lot 106, écart entre les objets des Préférences). Un plateau qui ne tient pas va à droite du plateau, avec l'avertissement de la vérification du plateau.
- B : tous les objets sont rangés un par un (comme Ranger), sans garder la disposition des plateaux.

**Q10. Le nom des objets ?**
- **A (Recommandé) :** inchangé (le nom de l'objet dans le fichier, comme aujourd'hui). Le nom du plateau n'apparaît que dans la fenêtre.
- B : le nom du plateau ajouté devant (« Plateau 2 - Engrenage »).

**Q11. Annuler dans la fenêtre ? Plusieurs fichiers importés ensemble ?**
- **A (Recommandé) :** « Annuler » n'importe rien de ce fichier ; les autres fichiers du même import continuent. Avec plusieurs fichiers à plusieurs plateaux, une fenêtre par fichier, l'une après l'autre. Pendant la fenêtre, la barre de progression de l'import attend.
- B : « Annuler » arrête tout l'import (tous les fichiers).

**Q12. Les mêmes règles partout ?**
- **A (Recommandé) :** la fenêtre s'ouvre de la même façon par Fichier > Importer, par le bouton Importer et par un fichier déposé sur la vue. Un projet `.wyproj` n'est pas concerné (il n'a qu'un plateau).
- B : seulement par Fichier > Importer.

**Q13. Annuler / Rétablir (Ctrl+Z) ?**
- **A (Recommandé) :** comme aujourd'hui : l'import n'est pas une étape d'Annuler (UNDO_REDO_SPEC, lot 100). Le projet devient « modifié ».
- B : faire de l'import une étape d'Annuler dans ce sujet.

**Q14. Que garde le projet ?**
- **A (Recommandé) :** rien de nouveau : les objets importés sont des objets comme les autres, sans numéro de plateau. Le format WYPROJ ne change pas.
- B : garder le numéro de plateau d'origine dans chaque objet (champ facultatif).

**Q15. L'export vers le slicer ?**
- **A (Recommandé) :** inchangé : un seul plateau, celui de SlicyWeb (Q33 A du lot 115).
- B : voir la partie E.

### Partie D : langues, tests, documents

**Q16. Codes d'erreur ?**
- **A (Recommandé) :** un seul nouveau code, MF_005 « 3MF Plates Not Read » (avertissement, Q6). Aucun nouveau canal (la lecture reste dans le Worker de l'import).
- B : aucun code : un message sans code.

**Q17. Fichiers d'essai ?**
- **A (Recommandé) :** je fabrique dans les tests un 3MF à 2 plateaux, d'après le format lu dans le code source d'OrcaSlicer et de Bambu Studio. Tu ouvres un vrai fichier à toi seulement à la clôture (lot 136).
- B : tu m'envoies d'abord un de tes projets à 2 plateaux, avant le code.

**Q18. Hébreu et tests ?**
- **A (Recommandé) :** trois langues ; un test e2e en hébreu sur la fenêtre des plateaux (fenêtre en miroir, chaque nombre à gauche de son mot) ; e2e : un plateau choisi, les deux plateaux, Annuler ; tests unitaires de la lecture des plateaux et du cas illisible (MF_005).
- B : seulement l'anglais et le français en e2e.

**Q19. Documents ?**
- **A (Recommandé) :** ADR-044 et ADM-040 ; IMPORT_EXPORT_SPEC (3MF Reading : Plates Of Bambu Studio And OrcaSlicer) ; GUI_SPEC (fenêtre des plateaux) ; ERROR_CODES_SPEC (MF_005) ; ADR-030 : note ; KI-019 fermé. DATA_SCHEMA et API_SPEC ne changent pas (si Q1 A).
- B : la même chose sans nouvel ADR.

### Partie E : seulement si Q1 = B (SlicyWeb à plusieurs plateaux)

Si tu choisis B à Q1, je recommande A partout ci-dessous.

**Q20. Comment voir les plateaux ?**
- A : côte à côte dans la vue 3D, comme Bambu Studio. Un clic sur un plateau le rend « actif ».
- B : un seul plateau visible à la fois, avec une liste « Plateau 1, 2… » au-dessus de la vue.

**Q21. Le projet ?**
- A : un champ `plate` dans chaque objet et une liste des plateaux dans le projet (DATA_SCHEMA, champs facultatifs, WYPROJ 3.0.0 lu comme avant).
- B : une nouvelle version du format WYPROJ (4.0.0).

**Q22. Ranger, vérification du plateau, estimation ?**
- A : par plateau (Ranger range le plateau actif ; la barre d'état montre le plateau actif).
- B : sur tous les plateaux à la fois.

**Q23. L'export ?**
- A : le plateau actif seulement, un 3MF à la fois (comme aujourd'hui).
- B : tous les plateaux dans un seul 3MF (Bambu Studio et OrcaSlicer), un fichier par plateau pour Cura et PrusaSlicer.

**Q24. Combien de plateaux au plus ?**
- A : 36 (comme Bambu Studio, à vérifier).
- B : 100.

---

## 4. Ce que je n'ai pas vérifié

- Le format exact des plateaux de **PrusaSlicer 2.9** (Q3).
- Le nombre maximum de plateaux de Bambu Studio (Q24, seulement si Q1 B).
- Un vrai projet à plusieurs plateaux venant de ton PC : je ne l'ai pas eu (Q17).
