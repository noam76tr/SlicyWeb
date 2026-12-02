# Lot 125 : phase 15, sujet 2 (bibliothèque de presets), inventaire et questions

Date : 2026-12-02. Analyse faite sur `main` au commit c732d23 (lot 124). Aucun code de ce sujet n'est écrit avant tes réponses.

Ce document pose **toutes les questions du sujet en une fois** (Q1 à Q24), comme tu l'as demandé. Pour chacune, je donne une option « Recommandé » (toujours A). Pour répondre, écris par exemple « tout A » ou « tout A sauf Q10 : B ». Tes réponses seront la décision 138 (la 137 est ton ordre des sujets : bibliothèque de presets, import et export de profils, plusieurs plateaux, objet enfoncé).

**En une phrase :** depuis le lot 123, tu peux choisir un preset et changer les valeurs d'un objet (« Personnalisé »), mais ces réglages restent sur cet objet. La bibliothèque te permet de les **enregistrer sous un nom** (« Mon PLA rapide »), de les **retrouver dans la liste des presets** pour d'autres objets et d'autres projets, et de les **renommer ou supprimer**.

---

## 1. Ce que demande la documentation

| Document | Ce qu'il dit |
|---|---|
| PRINT_PRESETS_SPEC.md 1.4.0, Custom | « L'utilisateur contrôle toutes les valeurs. » Depuis le lot 123 : aucun preset de l'utilisateur n'est enregistré dans un fichier, « bibliothèque de presets : un sujet suivant de la phase 15 ». |
| GUI_SPEC.md 2.5.0, Future | « Preset Library » dans la liste des écrans futurs, sans contenu. |
| ROADMAP.md, Advanced Features | « Preset Marketplace » (partage en ligne) : rien de plus. |
| DIRECTORY_PURPOSES.md, data/presets/ | Les 11 presets livrés ; « Custom Presets » listé comme contenu possible, sans règle. |
| API_SPEC.md 2.4.1 | Canal `preset:getAll` seulement (lecture). Une « Print Preset API » HTTP (Select Preset, Import Preset) sans contenu : il n'y a aucune API HTTP dans SlicyWeb (comme KI-030, KI-031, KI-033). |
| DATA_SCHEMA.md 3.22.0 | Print Preset Schema : 10 réglages seulement (couche, parois, dessus, dessous, remplissage, motif, supports, type de support, adhérence, vitesse). `printSettings` de l'objet : un preset de départ + jusqu'à 19 valeurs (températures, ventilateur, vitesses, rétraction en plus). **Aucun schéma pour un preset de l'utilisateur.** |
| ERROR_CODES_SPEC.md 2.12.0 | Aucun code pour les presets. |

Trous : pas de format pour un preset de l'utilisateur, pas d'endroit où le ranger, pas d'écran. Toutes les questions ci-dessous viennent de là.

---

## 2. Inventaire du code (main c732d23)

- **Presets livrés :** `PresetLoader` (processus principal) lit `data/presets/` (11 fichiers, source Official), `preset:getAll` les envoie à la fenêtre, `presetStore` garde la liste. Aucune écriture de preset.
- **Réglages d'un objet (lot 123) :** `printSettings = { preset, values }` : `preset` = une des 11 catégories ou `null` (Automatique) ; `values` = les valeurs changées. Enregistré dans le projet, copié par Dupliquer, action PRINT_SETTINGS d'Annuler.
- **Recommandation :** avec des valeurs, le preset devient « Custom » (réglages du preset de départ) et le profil reçoit les valeurs, ramenées aux limites de l'imprimante et du matériau.
- **Modèle déjà en place pour les données de l'utilisateur :** les imprimantes et les filaments à toi (Local Custom) sont un fichier par élément dans le dossier de l'utilisateur (`printers/`, `filaments/`), écrits par le processus principal (canaux `printer:add/update/remove`, `filament:add/update/remove`), avec une fenêtre « Gérer les filaments ». La bibliothèque peut suivre exactement le même modèle.
- **Projet :** garde une copie de l'imprimante, du matériau et du filament choisis (groupe « Ce projet » à l'ouverture sur un autre PC).

**Idée principale :** un preset à toi = **exactement ce qu'un objet garde déjà** (un preset de départ + tes valeurs), avec un nom. L'appliquer à un objet = mettre ces réglages dans l'objet. Pas de nouveau calcul : la recommandation, les limites, les avertissements, l'export et l'optimisation du lot 123 servent tels quels.

---

## 3. Les questions

### Partie A : périmètre et envoi

**Q1. Que met-on dans ce sujet ?**
- **A (Recommandé) :** enregistrer les réglages d'un objet comme preset à toi, le retrouver dans les listes de presets, l'appliquer à d'autres objets, le mettre à jour, le renommer, le supprimer. Les fichiers de presets à importer ou exporter (partager avec quelqu'un) vont avec le sujet suivant (import et export de profils). Pas de partage en ligne (« Preset Marketplace »).
- B : la même chose avec import et export des presets dès ce sujet.

**Q2. Comment livrer ?**
- **A (Recommandé) :** lot 126 = tout le sujet en un envoi (documentation, code, tests, trois langues), aucun contrôle manuel. Lot 127 = clôture, avec au plus 5 contrôles (proposés : enregistrer un preset et le retrouver après un redémarrage ; l'appliquer à un autre objet puis exporter vers Cura ; un projet ouvert sur un PC sans ce preset ; renommer et supprimer ; le preset avec un autre matériau).
- B : deux lots (données et canaux, puis l'interface), puis la clôture.

### Partie B : ce que contient un preset à toi

**Q3. Que garde un preset à toi ?**
- **A (Recommandé) :** un nom, un preset de départ (une des 11 catégories) et les valeurs changées, avec les mêmes 19 champs et les mêmes bornes que « Détails » (DATA_SCHEMA 3.22.0). Pas de description.
- B : tous les réglages en entier (toutes les valeurs, même celles qui n'ont pas été changées).
- C : la même chose que A, avec une description libre.

**Q4. Un objet en « Automatique » quand tu enregistres ?**
- **A (Recommandé) :** le preset de départ enregistré est celui qu'« Automatique » donne pour cet objet à ce moment (par exemple Équilibré). Le preset à toi reste ainsi le même sur n'importe quel objet.
- B : garder « Automatique » : sur un autre objet, le départ suivra le type de cet objet.

**Q5. Températures, ventilateur et rétraction (ils dépendent du matériau) ?**
- **A (Recommandé) :** gardés, avec la famille du matériau de l'objet au moment de l'enregistrement (par exemple PLA). Appliqués seulement si l'objet a la même famille ; sinon le reste est appliqué et un message dit « Températures, ventilateur et rétraction non appliqués : preset fait pour le PLA ». C'est la même règle qu'au lot 123 (Q11) quand tu changes de matériau.
- B : jamais gardés dans un preset à toi.
- C : toujours appliqués, quel que soit le matériau.

**Q6. Le nom ?**
- **A (Recommandé) :** de 1 à 50 caractères, toutes les langues, espaces du début et de la fin retirés. Deux presets à toi ne peuvent pas avoir le même nom (sans compter les majuscules). Un nom égal à un preset livré est permis : les tiens sont dans un groupe à part. Le nom n'est jamais traduit.
- B : la même chose, mais un nom égal à un preset livré (dans n'importe quelle langue) est refusé.

**Q7. Combien de presets à toi ?**
- **A (Recommandé) :** 100 au plus (comme une limite de sécurité, la liste reste lisible).
- B : sans limite.

### Partie C : l'interface

**Q8. Comment enregistrer un preset ?**
- **A (Recommandé) :** un bouton « Enregistrer comme preset… » sous « Détails » (à côté de « Revenir à la recommandation »), pour un objet dont la recommandation est à jour. Une petite fenêtre demande le nom (proposé : « Personnalisé 1 », « Personnalisé 2 »…). Entrée enregistre, Échap annule. L'objet utilise ensuite ce preset.
- B : seulement depuis une fenêtre « Gérer les presets ».

**Q9. Où retrouver tes presets ?**
- **A (Recommandé) :** dans la liste « Préréglage d'impression », un groupe « Mes presets » sous les 11 presets livrés, par ordre alphabétique. Aussi dans le sous-menu Preset du clic droit (pour plusieurs objets), après une ligne de séparation.
- B : dans une liste à part, sous la liste « Préréglage d'impression ».

**Q10. Un preset à toi appliqué à un objet : copie ou lien ?**
- **A (Recommandé) :** **lien**. L'objet garde le preset à toi (son identifiant) et la liste l'affiche par son nom. Si tu mets à jour le preset (Q12), tous les objets qui l'utilisent changent avec lui, comme les profils dans un slicer. Si tu changes ensuite une valeur sur l'objet, il devient « Personnalisé (d'après Mon PLA rapide) », comme avec un preset livré.
- B : **copie**. L'objet reçoit les réglages du preset une fois ; mettre à jour le preset ne change pas les objets déjà réglés.

**Q11. Plusieurs objets, Annuler / Rétablir ?**
- **A (Recommandé) :** appliquer un preset à toi à un ou plusieurs objets = une action PRINT_SETTINGS (comme au lot 123). Créer, mettre à jour, renommer ou supprimer un preset de la bibliothèque n'est **pas** dans Annuler / Rétablir (comme les filaments à toi) : supprimer demande une confirmation.
- B : tout dans Annuler / Rétablir, même les changements de la bibliothèque.

**Q12. Modifier un preset à toi ?**
- **A (Recommandé) :** sur un objet qui utilise le preset et dont tu as changé des valeurs (« Personnalisé (d'après Mon PLA rapide) »), un bouton « Mettre à jour “Mon PLA rapide” » remplace les réglages du preset par ceux de l'objet. Si d'autres objets du plateau l'utilisent, une confirmation dit combien (« 3 objets utilisent ce preset »). Leurs recommandations sont refaites.
- B : pas de mise à jour : on enregistre un nouveau preset et on supprime l'ancien.

**Q13. Renommer et supprimer ?**
- **A (Recommandé) :** une fenêtre « Gérer les presets » (bouton « Gérer… » à côté de la liste « Préréglage d'impression », et Outils > « Gérer les presets… ») : la liste de tes presets, avec pour le preset choisi son départ et ses valeurs (lecture seule), Renommer, Supprimer. Même style que « Gérer les filaments ».
- B : Renommer et Supprimer seulement dans le clic droit sur la liste.

**Q14. Supprimer un preset utilisé par des objets du plateau ?**
- **A (Recommandé) :** permis, avec une confirmation qui dit combien d'objets l'utilisent. Ces objets gardent leurs réglages : ils deviennent « Personnalisé (d'après <preset de départ>) » avec les valeurs du preset supprimé. Rien ne change dans leur recommandation ni dans l'export.
- B : refusé tant qu'un objet du plateau l'utilise.

### Partie D : données et projets

**Q15. Où ranger tes presets ?**
- **A (Recommandé) :** comme tes filaments : un fichier par preset dans le dossier `presets/` du dossier de l'utilisateur (enveloppe habituelle, type preset, source Local Custom), écrit et lu par le processus principal seulement. Trois nouveaux canaux `preset:add`, `preset:update`, `preset:remove` (37 → 40) ; `preset:getAll` renvoie aussi tes presets. Un fichier abîmé est ignoré (et noté dans le journal), les autres restent.
- B : tous dans un seul fichier, ou dans `settings.json`.

**Q16. Nouveaux codes d'erreur ?**
- **A (Recommandé) :** cinq, sur le modèle des filaments : PRE_001 preset introuvable, PRE_002 fichier de preset refusé, PRE_003 preset livré non modifiable, PRE_004 nom déjà pris, PRE_005 preset non enregistré (écriture impossible). Plus un avertissement simple quand la limite de 100 est atteinte.
- B : réutiliser SCH_001 et des messages sans code.

**Q17. Un projet avec un preset à toi, ouvert sur un autre PC (ou après la suppression du preset) ?**
- **A (Recommandé) :** le projet garde **une copie** de chaque preset à toi utilisé par ses objets, comme il garde déjà l'imprimante et le filament. À l'ouverture : même identifiant et mêmes réglages chez toi → ton preset ; réglages différents → la copie du projet, pour ce projet seulement, avec un message ; absent → la copie du projet, dans un groupe « Ce projet » de la liste. Le format reste WYPROJ 3.0.0 (un champ ajouté, facultatif).
- B : le projet ne garde que les réglages des objets ; ouvert ailleurs, les objets deviennent « Personnalisé (d'après …) ».

**Q18. Dupliquer, imprimante différente ?**
- **A (Recommandé) :** Dupliquer garde le preset à toi (le lien). Avec une autre imprimante, les valeurs sont ramenées aux limites comme au lot 123 (« Ramené à … (limite) »). Rien de nouveau.
- B : Dupliquer copie les réglages sans le lien.

### Partie E : avec le reste de SlicyWeb

**Q19. Ce qu'on voit sur la ligne Préréglage et à l'export ?**
- **A (Recommandé) :** la ligne Préréglage des Recommandations et la barre d'état affichent le nom de ton preset. Dans la recommandation, le preset reste de catégorie « custom », avec ton nom. L'export écrit les valeurs comme aujourd'hui ; le rapport d'export cite le nom de ton preset pour chaque objet.
- B : afficher seulement « Personnalisé » partout.

**Q20. L'optimisation du temps et de la matière ?**
- **A (Recommandé) :** elle continue à proposer seulement les 11 presets livrés et les trois allègements. Si l'objet utilise un preset à toi, appliquer une proposition remplace ce preset (une action, comme au lot 123). Tes presets ne sont pas proposés.
- B : proposer aussi tes presets dans la fenêtre.

**Q21. Les presets livrés ?**
- **A (Recommandé) :** ils restent en lecture seule et toujours en premier. On ne peut ni les modifier, ni les supprimer, ni les masquer. Pour partir d'Équilibré avec d'autres valeurs : choisir Équilibré, changer les valeurs, « Enregistrer comme preset… ».
- B : permettre de masquer des presets livrés dans la liste.

**Q22. Hébreu et trois langues ?**
- **A (Recommandé) :** tous les textes en trois langues ; les noms de tes presets jamais traduits, affichés tels que tapés (une partie en hébreu et une en latin s'affichent correctement) ; nombres à gauche de leur unité dans la fenêtre « Gérer les presets ». Un test e2e en hébreu sur cette fenêtre.
- B : sans test e2e en hébreu.

### Partie F : ménage et documents

**Q23. Suppressions ?**
- **A (Recommandé) :** aucune suppression de code. Dans les documents : « Preset Library » retiré de la liste Future de GUI_SPEC (écran fait), et la Print Preset API HTTP d'API_SPEC notée comme les autres API HTTP inexistantes (nouveau KI-034, pas de code).
- B : laisser les documents tels quels.

**Q24. Documents à mettre à jour au lot 126 (pour info, à valider) :**
- **A (Recommandé) :** nouvel ADR-042 (et ADM-038) ; DATA_SCHEMA 3.23.0 (User Preset Schema, `printSettings.userPresetId`, copies dans le projet) ; PRINT_PRESETS_SPEC 1.5.0 (Preset Library) ; API_SPEC 2.5.0 (3 canaux, 40) ; ERROR_CODES_SPEC 2.13.0 (PRE_001 à PRE_005) ; SECURITY_SPEC (fichiers de presets dans le dossier de l'utilisateur) ; GUI_SPEC 2.6.0 ; IMPORT_EXPORT_SPEC 3.8.0 ; DOMAINS_DEPENDENCY_MATRIX si besoin ; TEST_PLAN, PHASES_IMPLEMENTATION_PLAN, DIRECTORY_PURPOSES, FILE_STRUCTURE ; CHANGELOG 0.1.126 ; PASSATION (décisions 137 et 138).
- B : seulement les documents du code touché, l'ADR plus tard.

---

## 4. Ce que je n'ai pas vérifié

- Je n'ai écrit aucun code : les noms de canaux, de codes et de champs ci-dessus sont des propositions, écrites dans les documents seulement après tes réponses.
- Je n'ai pas lancé les tests : aucun fichier de l'application ne change dans ce lot.
- Les contrôles de clôture du sujet 1 (lot 124) ne sont pas encore faits : le sujet 1 reste ouvert jusqu'à tes résultats. Ce sujet 2 ne dépend pas de ces résultats.
