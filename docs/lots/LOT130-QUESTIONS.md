# Lot 130 : phase 15, sujet 3 (import et export de profils), inventaire et questions

Date : 2026-12-03. Analyse faite sur `main` au commit 5ad058c (lot 128), avec le lot 129 (clôture, documents seulement). Aucun code de ce sujet n'est écrit avant tes réponses.

Ce document pose **toutes les questions du sujet en une fois** (Q1 à Q22). Pour chacune, je donne une option « Recommandé » (toujours A). Pour répondre, écris par exemple « tout A » ou « tout A sauf Q8 : B ». Tes réponses seront la décision 142.

**En une phrase :** tes imprimantes, tes filaments et tes presets restent aujourd'hui sur ton PC. Ce sujet te permet de les **mettre dans un fichier** (pour les garder, les copier sur un autre PC ou les donner à quelqu'un) et de **reprendre un tel fichier** dans SlicyWeb.

---

## 1. Ce que demande la documentation

| Document | Ce qu'il dit |
|---|---|
| GUI_SPEC.md 2.6.0, menus | Menu Imprimante : « Import Profile », « Export Profile ». Menu Matériau : « Import Material », « Export Material ». Menu Filament : « Import Filament », « Export Filament ». Tous grisés, « jusqu'à la phase qui fournit leur action ». Aucun écran décrit. |
| PHASES_IMPLEMENTATION_PLAN.md | « Import Profile et Export Profile (menu Imprimante) viennent avec la phase 15. » Rien de plus. |
| DECISIONS.md, ADR-032 (imprimantes) | Lire les profils **d'un slicer installé** (Cura, OrcaSlicer…) : « reporté, possible plus tard comme Import Profile (phase 15), après l'avis juridique » (KI-023 : licences AGPL et LGPL des profils des slicers). |
| DECISIONS.md, ADR-042 (presets) | « Les fichiers de presets à importer ou exporter vont avec le sujet suivant. » |
| SECURITY_SPEC.md | Profile Security : schéma, types, bornes, version vérifiés ; un contenu « Community » est non fiable. Rien sur un fichier choisi par l'utilisateur. |
| API_SPEC.md 2.5.0 | « Import Preset » de l'API HTTP sans contenu (KI-034 : il n'y a pas d'API HTTP). |
| DATA_SCHEMA.md 3.23.0 | Enveloppe Repository Data Schema (id, type, version, source, data, validated) pour chaque fichier de profil. **Aucun format pour un fichier de profils à partager.** |
| IMPORT_EXPORT_SPEC.md, ROADMAP.md | Rien sur les profils (seulement les modèles, le projet et l'export vers le slicer). « Community Profiles », « Profile Marketplace » : futur, sans contenu. |

Trous : pas de format de fichier, pas d'écran, pas de règle pour un profil déjà présent, pas de code d'erreur.

---

## 2. Inventaire du code (main 5ad058c)

- **Tes profils :** un fichier par élément dans ton dossier de données, écrit par le processus principal : `printers/` (imprimantes, Gérer les imprimantes), `filaments/` (filaments, Gérer les filaments), `presets/` (presets, Gérer les presets). Chacun est une enveloppe Repository Data Schema, source « Local Custom », id « user_… ».
- **Matériaux :** seulement ceux livrés avec SlicyWeb (5). Tu ne peux pas en créer : « Gérer les matériaux » est grisé.
- **Menus :** les 6 commandes d'import et d'export sont grisées (aucune action).
- **Code ancien jamais utilisé :** `PrinterImporter.ts` (lit un JSON sans schéma Zod, depuis la fenêtre) et `MaterialImporter.ts` (seulement utilisé par un test). Ils ne suivent pas les règles actuelles (lecture des fichiers par le processus principal, enveloppe, schémas stricts).
- **Projet :** garde déjà une copie de l'imprimante, du filament et des presets à toi qu'il utilise (groupe « Ce projet » sur un autre PC).
- **Fenêtres de Windows :** Ouvrir et Enregistrer sous existent pour le projet et l'export ; la fenêtre ne connaît jamais un chemin.

**Idée principale :** un fichier de profils = **une liste des mêmes enveloppes** que celles de ton dossier, avec un petit en-tête. Aucune conversion : ce sont des profils de SlicyWeb, lus avec les mêmes schémas.

---

## 3. Les questions

### Partie A : périmètre et envoi

**Q1. Que met-on dans ce sujet ?**
- **A (Recommandé) :** exporter tes imprimantes, tes filaments et tes presets dans un fichier SlicyWeb, et importer un tel fichier. Pas de lecture des profils de Cura, OrcaSlicer, Bambu Studio ou PrusaSlicer (licences, KI-023 : reste pour la phase 16, après l'avis juridique). Pas de partage en ligne.
- B : la même chose, plus l'import des imprimantes depuis les profils d'un slicer (avant l'avis juridique).
- C : seulement les presets.

**Q2. Comment livrer ?**
- **A (Recommandé) :** lot 131 = tout le sujet en un envoi (documentation, code, tests, trois langues), aucun contrôle manuel. Lot 132 = clôture, 2 contrôles de 2 étapes courtes au plus (proposés : exporter tous tes profils puis les importer dans un SlicyWeb vide ; importer un fichier où un profil existe déjà).
- B : deux lots (export, puis import), puis la clôture.

### Partie B : le fichier

**Q3. Quel format ?**
- **A (Recommandé) :** un seul fichier JSON, extension `.wyprofiles` (comme `.wyproj` pour le projet). Un en-tête (format, version du format 1.0.0, version de SlicyWeb, date), puis la liste des profils, chacun avec la même enveloppe que dans ton dossier. Lisible dans un éditeur de texte.
- B : un fichier `.json` par profil (exactement le fichier de ton dossier).
- C : un zip avec un fichier par profil.

**Q4. Que peut contenir un fichier ?**
- **A (Recommandé) :** un ou plusieurs profils, de types mélangés (imprimantes, filaments, presets), 300 au plus (100 de chaque au plus), 5 Mo au plus.
- B : un seul type par fichier.

**Q5. Les profils livrés avec SlicyWeb (imprimantes, matériaux, filaments, presets « Official ») ?**
- **A (Recommandé) :** jamais exportés ni importés : ils sont déjà dans chaque SlicyWeb et se mettent à jour par le dépôt des profils. Seuls tes profils (« Local Custom ») vont dans un fichier.
- B : on peut aussi exporter un profil livré (pour le modifier ailleurs).

**Q6. Les données personnelles d'un filament (prix au kg, couleur) ?**
- **A (Recommandé) :** exportées comme le reste : c'est ton fichier. La fenêtre d'export le dit en une ligne.
- B : retirées à l'export (prix vide).

### Partie C : exporter

**Q7. Comment choisir quoi exporter ?**
- **A (Recommandé) :** Fichier > « Exporter des profils… » ouvre une fenêtre : la liste de tes profils en trois groupes (Imprimantes, Filaments, Presets), une case par profil, tout coché au départ, « Tout cocher » et « Tout décocher ». « Exporter… » ouvre la fenêtre Enregistrer sous de Windows. Nom proposé : « Profils SlicyWeb ».
- B : un bouton « Exporter… » dans chaque fenêtre Gérer (un profil à la fois), sans fenêtre commune.
- C : A et B.

**Q8. Un preset à toi qui part d'un autre preset ? un filament et son imprimante ?**
- **A (Recommandé) :** chaque profil se suffit à lui-même (un preset garde sa catégorie de départ et sa famille de matériau, un filament sa famille). Rien n'est ajouté tout seul à l'export.
- B : cocher un preset coche aussi les filaments de sa famille.

### Partie D : importer

**Q9. Où importer ?**
- **A (Recommandé) :** Fichier > « Importer des profils… » (fenêtre Ouvrir de Windows), et un fichier `.wyprofiles` déposé sur la vue. Les commandes du menu Imprimante (« Importer un profil », « Exporter un profil ») et du menu Filament ouvrent les mêmes fenêtres.
- B : seulement par le menu Fichier.

**Q10. Avant d'importer, que voit-on ?**
- **A (Recommandé) :** une fenêtre liste les profils du fichier en trois groupes, avec pour chacun : « Nouveau », « Déjà présent (identique) » ou « Déjà présent (différent) ». Tout ce qui est nouveau ou différent est coché. « Importer » ajoute les profils cochés, puis un message dit combien ont été ajoutés, remplacés ou ignorés.
- B : import direct sans fenêtre, puis un message.

**Q11. Un profil déjà présent mais différent (même identifiant) ?**
- **A (Recommandé) :** pour chacun, un choix dans la liste : « Remplacer » ou « Garder les deux » (proposé : « Garder les deux », la copie reçoit un nouvel identifiant et « (2) » après son nom). Les objets qui utilisent le profil remplacé suivent le nouveau contenu, comme une mise à jour.
- B : toujours « Garder les deux ».
- C : toujours « Remplacer ».

**Q12. Un nom déjà pris (même nom, autre identifiant) ?**
- **A (Recommandé) :** le profil importé reçoit « (2) » après son nom (« (3) » si besoin), comme les objets. Pour un preset, le nom reste unique (règle du lot 126).
- B : le profil est refusé avec un message.

**Q13. Un profil du fichier n'est pas valide (schéma, valeur hors bornes, famille inconnue) ?**
- **A (Recommandé) :** ce profil est montré « Refusé » avec la raison en une ligne, les autres s'importent. Un fichier illisible, trop gros ou d'une version de format plus récente est refusé en entier avec un message.
- B : un seul profil refusé = tout le fichier refusé.

**Q14. Les limites (100 presets, et les imprimantes et filaments à toi) ?**
- **A (Recommandé) :** si l'import dépasse une limite, les profils en trop sont montrés « Refusé (limite) » et décochés ; le reste s'importe.
- B : l'import entier est refusé.

**Q15. Annuler un import ?**
- **A (Recommandé) :** non (comme Enregistrer comme preset ou un filament ajouté : ce sont des fichiers de ton dossier, hors de l'historique). Les objets changés par un « Remplacer » ne font pas une étape d'Annuler, mais le projet devient « modifié ».
- B : un import est une étape d'Annuler.

### Partie E : données, sécurité, canaux

**Q16. Qui lit et écrit le fichier ?**
- **A (Recommandé) :** le processus principal seulement (comme le projet et l'export) : fenêtres de Windows, lecture, vérification complète par les schémas stricts, écriture des profils dans ton dossier. La fenêtre ne connaît jamais un chemin (un jeton pour le fichier lu). Trois canaux de plus : `profile:export` (écrire le fichier), `profile:read` (lire et vérifier, avant la fenêtre) et `profile:import` (appliquer tes choix) : 40 → 43 canaux.
- B : la fenêtre lit le fichier (comme l'ancien `PrinterImporter.ts`).

**Q17. Source d'un profil importé ?**
- **A (Recommandé) :** « Local Custom » : il devient un de tes profils, comme si tu l'avais créé. Le fichier n'est jamais « Official ».
- B : une nouvelle source « Imported », montrée dans les listes.

**Q18. Codes d'erreur ?**
- **A (Recommandé) :** une nouvelle famille PRF (Profile File) : PRF_001 fichier illisible, PRF_002 format inconnu ou version plus récente, PRF_003 fichier trop gros ou trop de profils, PRF_004 profil refusé (schéma), PRF_005 écriture impossible. Les codes PRN, FIL et PRE existants servent pour l'écriture de chaque profil.
- B : réutiliser IMP_001 et IMP_002 (import des modèles).

### Partie F : le reste

**Q19. Les menus Matériau « Importer un matériau » et « Exporter un matériau » ?**
- **A (Recommandé) :** les retirer du menu (2 entrées et leurs 2 clés de traduction dans les 3 langues) : tu ne peux pas créer de matériau, il n'y a rien à exporter. GUI_SPEC est mis à jour.
- B : les garder grisés.

**Q20. Le code ancien `PrinterImporter.ts` et `MaterialImporter.ts` ?**
- **A (Recommandé) :** les supprimer (jamais utilisés, lecture dans la fenêtre sans schéma strict) avec le test de `MaterialImporter` dans `MaterialLoading.test.ts` ; le nouveau code d'import les remplace. FILE_STRUCTURE et DIRECTORY_PURPOSES suivent.
- B : les garder.

**Q21. Hébreu et tests ?**
- **A (Recommandé) :** trois langues ; un test e2e en hébreu sur les fenêtres d'export et d'import (chaque nombre à gauche de son unité, fenêtre en miroir) ; e2e : exporter, vider le dossier, importer, retrouver les profils ; un profil identique, un différent, un refusé.
- B : seulement l'anglais et le français en e2e.

**Q22. Documents ?**
- **A (Recommandé) :** ADR-043 et ADM-039 ; DATA_SCHEMA (Profile File Schema) ; IMPORT_EXPORT_SPEC (Profile Files) ; SECURITY_SPEC (Profile Files Chosen By The User) ; API_SPEC (ProfileFileIPC, 43 canaux) ; ERROR_CODES_SPEC (PRF) ; GUI_SPEC (fenêtres et menus) ; ADR-032 : la lecture des profils d'un slicer reste reportée (KI-023). KI-034 reste ouvert.
- B : la même chose sans nouvel ADR (seulement les spécifications).

---

## 4. Ce que je n'ai pas vérifié

- Le nombre maximum d'imprimantes et de filaments à toi : aucune limite n'existe aujourd'hui dans le code (seulement 100 presets). Q14 A s'applique donc aux presets ; si tu veux une limite pour les imprimantes et les filaments, dis-le dans ta réponse.
- L'extension `.wyprofiles` n'est pas encore associée à SlicyWeb dans Windows (comme `.wyproj` aujourd'hui) : un double-clic sur le fichier n'ouvre pas SlicyWeb.
