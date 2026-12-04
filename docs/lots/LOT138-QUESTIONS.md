# Lot 138 : phase 15, sujet 5 (objet enfoncé, KI-021), inventaire et questions

Date : 2026-12-04. Analyse faite sur `main` au commit be06ca4 (lot 136), avec le lot 137. Aucun code de ce sujet n'est écrit avant tes réponses.

Ce document pose **toutes les questions du sujet en une fois** (Q1 à Q20). Pour chacune, je donne une option « Recommandé » (toujours A). Pour répondre, écris par exemple « tout A » ou « tout A sauf Q3 : B ». Tes réponses seront la décision 148.

**En une phrase :** aujourd'hui, un objet est toujours posé sur le plateau. Dans Bambu Studio, OrcaSlicer et PrusaSlicer, on peut descendre un objet sous le plateau : la partie dessous n'est pas imprimée. On s'en sert pour couper le bas d'un modèle (un socle en trop, un fond pas plat). Ce sujet ajoute cela à SlicyWeb.

C'est le dernier sujet de la phase 15.

---

## 1. Ce que disent les documents

| Document | Ce qu'il dit |
|---|---|
| CHANGELOG, KI-021 | Un objet est toujours posé sur le plateau (point le plus bas à Z = 0). Ta décision : « pas permis pour l'instant ». Solution prévue : décider comment on enfonce un objet (Position Z modifiable, ou un outil à part), comment on l'enregistre (Transform Rules) et comment on l'exporte (**coupé à Z = 0**). |
| DATA_SCHEMA.md, Transform Rules | Après chaque rotation ou échelle, l'objet est reposé sur le plateau. « Un objet n'est jamais placé sous le plateau (KI-021). » `position.z` est la hauteur du centre de l'objet. |
| GUI_SPEC.md, section Transformer | Position Z est affichée mais pas modifiable : « Calculée : l'objet reste toujours posé sur le plateau ». |
| PASSATION, décision 35 | « Pas d'objet sous le plateau pour l'instant. » |
| SLICER_EXPORT_SPEC.md | Le 3MF exporté contient le maillage entier de chaque objet, avec sa place. Rien ne parle d'une partie sous le plateau. |

Trou : rien ne dit **ce que deviennent l'analyse, l'estimation, la vérification du plateau et l'export** pour un objet dont une partie est sous le plateau.

---

## 2. Inventaire du code (main be06ca4)

- **Pose sur le plateau** (`ObjectTransform.ts`, `placeOnPlate`) : après chaque rotation ou échelle, `TransformService` remet Z pour que le point le plus bas soit à 0. Position Z n'est jamais choisie par toi.
- **Section Transformer :** Position Z en lecture seule. Le mode Déplacer n'a que deux flèches (X et Y) et le déplacement libre sur le plateau.
- **Projet `.wyproj` :** `position.z` est déjà enregistré pour chaque objet. Aucun changement de format n'est nécessaire.
- **Analyse** (Worker) : elle calcule l'objet tourné et mis à l'échelle. Le « plateau » de l'analyse est le point le plus bas de l'objet : surface de contact, stabilité, surplombs et ponts en dépendent.
- **Classification, recommandation, optimisation, estimation (coût, durée, matière)** : elles utilisent l'analyse et le volume de l'objet entier.
- **Vérification du plateau, Ranger, place libre :** la boîte de l'objet entier ; la hauteur = hauteur de l'objet entier.
- **Optimisation de l'orientation :** elle pose l'objet sur une face.
- **Export** (Bambu Studio, OrcaSlicer, Cura, PrusaSlicer) : maillage entier et sa place. Ce que fait chaque slicer d'un objet placé sous le plateau, je ne l'ai pas vérifié dans leur code (voir partie 4). Cura repose les objets sur le plateau quand il ouvre un fichier (réglage « Déposer automatiquement les modèles sur le plateau », coché d'origine).

**Idée principale (si tout A) :** tu tapes une Position Z plus basse. SlicyWeb **coupe** l'objet au niveau du plateau pour tout ce qui compte : analyse, estimation, vérification et export. Le slicer reçoit seulement la partie imprimée, déjà fermée. Ça marche donc dans les 4 slicers, sans réglage à faire chez eux. Ton modèle d'origine reste entier dans le projet : tu peux le remonter à tout moment.

---

## 3. Les questions

### Partie A : périmètre et envoi

**Q1. Que met-on dans ce sujet ?**
- **A (Recommandé) :** enfoncer un objet sous le plateau. La partie dessous n'est pas imprimée. Un objet ne peut jamais flotter au-dessus du plateau.
- B : enfoncer, et aussi lever un objet au-dessus du plateau (objet « flottant », qui n'a de sens qu'avec des supports).
- C : ne rien faire. KI-021 est fermé comme « non prévu ».

**Q2. Comment livrer ?**
- **A (Recommandé) :** lot 139 = tout le sujet en un envoi (documentation, code, tests, trois langues), sans contrôle manuel. Lot 140 = clôture, avec 2 contrôles de 2 étapes courtes au plus. Contrôles proposés : enfoncer un objet, puis l'exporter vers OrcaSlicer ou Bambu Studio (seule la partie au-dessus arrive) ; puis la même chose vers Cura.
- B : deux lots (enfoncer et voir, puis l'analyse et l'export), puis la clôture.

### Partie B : enfoncer un objet

**Q3. Comment enfoncer ?**
- **A (Recommandé) :** le champ Position Z de la section Transformer devient modifiable. Il ne peut que descendre sous sa valeur « posé ». Exemple : un cube de 20 mm a Position Z = 10 ; si tu tapes 4, il est enfoncé de 6 mm.
- B : comme A, et une flèche Z (bleue) en plus dans le mode Déplacer.
- C : un champ à part, « Enfoncement (mm) », sous Position (0 = posé).

**Q4. Quelles limites ?**
- **A (Recommandé) :** une valeur au-dessus de « posé » remet l'objet posé. Au moins 0,1 mm de l'objet reste au-dessus du plateau : une valeur plus basse est ramenée à cette limite. Il n'y a pas de message, comme pour les autres champs.
- B : comme A, mais avec un message sous le champ quand la valeur est corrigée.

**Q5. Plusieurs objets sélectionnés ?**
- **A (Recommandé) :** un seul objet à la fois. Position Z reste grisée quand plusieurs objets sont sélectionnés.
- B : tous les objets sélectionnés descendent de la même distance.

**Q6. Après une rotation ou une échelle d'un objet enfoncé ?**
- **A (Recommandé) :** il revient posé sur le plateau (comme aujourd'hui). Tu l'enfonces de nouveau si tu veux. C'est la règle la plus simple à prévoir.
- B : il garde la même profondeur sous le plateau.

**Q7. Les autres actions ?**
- **A (Recommandé) :**
  - Ranger et la place libre déplacent seulement X et Y : l'objet reste enfoncé.
  - Dupliquer : la copie est enfoncée comme l'original.
  - Optimiser l'orientation pose l'objet sur une face : il n'est plus enfoncé (annulable).
  - Un objet verrouillé ne peut pas être enfoncé.
- B : comme A, mais l'optimisation garde la profondeur.

**Q8. Annuler et Rétablir ?**
- **A (Recommandé) :** enfoncer est une transformation comme les autres : une action dans l'historique, annulable par Ctrl+Z.
- B : hors de l'historique.

### Partie C : voir un objet enfoncé

**Q9. Dans la vue 3D ?**
- **A (Recommandé) :** la partie sous le plateau est cachée à l'écran : tu vois l'objet comme il sera imprimé. Un trait de couleur marque la coupe au niveau du plateau.
- B : tout l'objet reste visible, et la partie dessous se voit à travers le plateau, rendu un peu transparent.

**Q10. Dans le panneau ?**
- **A (Recommandé) :** sous la ligne Position, une petite ligne « Enfoncé de 6 mm » (rien quand l'objet est posé). Rien de plus dans le panneau Objets.
- B : comme A, et une petite icône sur la ligne de l'objet dans le panneau Objets.

### Partie D : ce que calcule SlicyWeb

**Q11. Analyse (contact, stabilité, surplombs, ponts, parois fines) ?**
- **A (Recommandé) :** sur la partie au-dessus du plateau seulement. La surface de contact devient la coupe au niveau du plateau. C'est ce que le slicer imprimera.
- B : sur l'objet entier, comme aujourd'hui, avec la mention « analyse de l'objet entier ».

**Q12. Classification et recommandation ?**
- **A (Recommandé) :** elles suivent l'analyse (Q11) : la partie imprimée.
- B : sur l'objet entier.

**Q13. Estimation (matière, durée, coût) ?**
- **A (Recommandé) :** le volume de la partie imprimée seulement.
- B : le volume de l'objet entier (plus prudent, mais faux).

**Q14. Vérification du plateau et Ranger ?**
- **A (Recommandé) :** la hauteur compte seulement la partie au-dessus du plateau. L'empreinte vue de dessus reste celle de l'objet entier : c'est plus simple et prudent.
- B : seule la partie imprimée compte, aussi pour l'empreinte.

### Partie E : projet et export

**Q15. Le projet ?**
- **A (Recommandé) :** `position.z` est déjà enregistré : le format WYPROJ 3.0.0 ne change pas. À l'ouverture, un objet trop bas (moins de 0,1 mm au-dessus) ou trop haut est ramené dans les limites de Q4.
- B : un champ à part `sinkDepth` dans l'objet (DATA_SCHEMA, nouveau champ).

**Q16. L'export vers les slicers ?**
- **A (Recommandé) :** SlicyWeb coupe le maillage au niveau du plateau et ferme la coupe. Le slicer reçoit seulement la partie imprimée, posée à Z = 0. Ça marche pareil dans les 4 slicers, sans réglage chez eux (c'est la solution prévue par KI-021).
- B : SlicyWeb écrit l'objet entier, placé sous le plateau, et laisse le slicer le couper. Il faudrait vérifier chaque slicer ; Cura devrait avoir son réglage « Déposer automatiquement » décoché.

**Q17. Le rapport d'export ?**
- **A (Recommandé) :** une ligne d'information par objet enfoncé : « Cube : coupé à 6 mm de son bas ». Ce n'est pas un nouveau code d'erreur.
- B : rien dans le rapport.

**Q18. Un objet dont la coupe ne peut pas être fermée (maillage ouvert ou abîmé) ?**
- **A (Recommandé) :** l'export est bloqué pour cet objet, avec un message clair : « Cube : la coupe sous le plateau n'a pas pu être fermée. Remontez-le ou réparez le modèle. » Un nouveau code EXP_018 (bloquant). L'analyse de cet objet reste celle de l'objet entier, avec ANA_002.
- B : exporter l'objet entier, posé sur le plateau, avec un avertissement.

### Partie F : tests, documents et fin de la phase 15

**Q19. Tests et langues ?**
- **A (Recommandé) :**
  - trois langues ;
  - un test e2e en hébreu (la ligne « Enfoncé de … mm », nombre à gauche de l'unité) ;
  - des tests unitaires de la coupe : volume, surface de contact, maillage fermé, maillage abîmé ;
  - des e2e : Z tapé, limites, Annuler, projet rouvert, 3MF exporté relu (seule la partie au-dessus).
- B : moins de tests (seulement les tests unitaires de la coupe).

**Q20. Documents, et fin de la phase 15 ?**
- **A (Recommandé) :**
  - documents : ADR-045 et ADM-041 ; DATA_SCHEMA (Transform Rules : Z peut descendre ; format inchangé) ; GUI_SPEC (Position Z, ligne « Enfoncé ») ; SLICER_EXPORT_SPEC (coupe à l'export, EXP_018) ; ERROR_CODES_SPEC ; KI-021 fermé.
  - Après la clôture (lot 140), la phase 15 passe « Completed ». KI-032 (précision de la durée), encore marqué « phase 15 », passe en phase 16.
- B : la phase 15 reste ouverte jusqu'à la mesure de KI-032.

---

## 4. Ce que je n'ai pas vérifié

- Ce que font OrcaSlicer, Bambu Studio et PrusaSlicer d'un objet placé sous le plateau dans un 3MF. Avec Q16 A, ce n'est pas nécessaire : ils reçoivent la partie déjà coupée.
- La limite exacte de 0,1 mm (Q4) : c'est un choix de ma part, plus petit qu'une couche.
