# Lot 114 : fenêtre Préférences, inventaire et questions

Date : 2026-11-26. Analyse faite sur `main` au commit 5d47a26 (lot 112). Le lot 113 (délai des tests à 30 s) n'est pas encore sur `main` : le lot 114 le contiendra s'il n'y est toujours pas. Aucun code n'est écrit avant tes réponses.

Ce document pose **toutes les questions du sujet en une fois** (Q1 à Q12), comme tu l'as demandé. Pour chacune, je donne une option « Recommandé ». Pour répondre, écris par exemple « tout A » ou « tout A sauf Q7 : B ».

**En une phrase :** le menu Édition > Préférences existe mais ne fait rien. L'écart entre les objets est fixé à 10 mm dans le code. Les coûts sont dans la section Coûts de l'onglet Imprimante, et la documentation dit déjà qu'ils iront dans la fenêtre Préférences « quand elle existera ». Quatre autres réglages sont enregistrés sans pouvoir être changés dans l'application.

---

## 1. Ce qui existe aujourd'hui

| Élément | État |
|---|---|
| Édition > Préférences | Affiché, sans action, sans raccourci. Aucune fenêtre décrite dans GUI_SPEC. |
| Écart entre les objets | 10 mm fixes dans le code, pour Ranger, Dupliquer, le déplacement après Optimiser et l'import (décisions 113 et 114). Aucun réglage. Aucun écart avec le bord du plateau. |
| Section Coûts (onglet Imprimante) | Devise, prix de l'électricité, puissance de l'imprimante choisie, prix au kg du filament choisi. GUI_SPEC et USER_SETTINGS_SPEC : « ira dans la fenêtre Préférences ». |
| « Vérifier automatiquement les mises à jour des profils » | Case sous la ligne des profils (onglet Imprimante). GUI_SPEC : « ira dans la fenêtre Préférences ». |
| Sauvegarde automatique (`project.autoSave`, `autoSaveInterval`) | Enregistrées (oui, 300 s), **non affichées** : « attendent la fenêtre Préférences » (USER_SETTINGS_SPEC). |
| Reprendre la dernière imprimante, le dernier matériau et filament au démarrage (`autoloadLastPrinter`, `autoloadLastMaterial`) | Enregistrés (oui), **non affichés**. |
| Langue | Barre d'état et menu Langue. |
| Thème | Seul le thème sombre existe. |
| Unités | Seulement les millimètres. |

82 imprimantes et 14 filaments livrés sont chargés aujourd'hui.

---

## 2. Croquis de la fenêtre (options A)

```text
┌ Préférences ───────────────────────────────────────────── ✕ ┐
│ Général    │ Écart entre les objets      [ 10 ] mm          │
│ Plateau  ◀ │ Utilisé par Ranger, Dupliquer, Optimiser et    │
│ Coûts      │ l'import. Les objets déjà posés ne bougent pas.│
│ Projet     │                                                │
│            │                                     [ Fermer ] │
└────────────┴────────────────────────────────────────────────┘
```

- **Général :** Langue ; Reprendre la dernière imprimante au démarrage ; Reprendre le dernier matériau et filament au démarrage ; Vérifier automatiquement les mises à jour des profils.
- **Plateau :** Écart entre les objets.
- **Coûts :** la section Coûts d'aujourd'hui, telle quelle.
- **Projet :** Sauvegarde automatique (case) et son intervalle.

En hébreu, la colonne des rubriques est à droite, et chaque nombre est avant son unité (« 10 mm », « 5 min »).

---

## 3. Questions

### Q1. Forme de la fenêtre *(choix visible)*

| Option | Contenu |
|---|---|
| **A (Recommandé)** | Une fenêtre dans l'application (comme Gérer les filaments), avec une colonne de rubriques (Général, Plateau, Coûts, Projet) et la page de la rubrique choisie. Elle s'ouvre sur la dernière rubrique vue pendant la session (Général au démarrage). |
| B | Une fenêtre avec des onglets en haut (mêmes rubriques). |
| C | Une seule page qui défile, sans rubriques. |

### Q2. Ouvrir la fenêtre *(choix visible)*

| Option | Contenu |
|---|---|
| **A (Recommandé)** | Édition > Préférences et **Ctrl+,** (Ctrl + virgule, comme beaucoup d'applications). Ctrl+P reste libre pour l'export ou l'impression plus tard. |
| B | Ctrl+P, comme OrcaSlicer et Bambu Studio. |
| C | Le menu seulement, sans raccourci. |

### Q3. Quand une valeur est gardée *(choix visible)*

| Option | Contenu |
|---|---|
| **A (Recommandé)** | Comme la section Coûts aujourd'hui : une valeur est gardée dès qu'on quitte le champ (Tab, clic ailleurs) ou avec Entrée, une case dès qu'on clique ; Échap dans un champ remet la valeur enregistrée ; une valeur refusée montre son erreur en rouge sous le champ. Un seul bouton : **Fermer** (et la croix). Effet immédiat (par exemple l'estimation se recalcule). |
| B | Boutons **OK** et **Annuler** : rien n'est gardé avant OK ; Annuler oublie tout ce qui a été changé. |

### Q4. Où l'écart entre les objets est enregistré *(format des données)*

| Option | Contenu |
|---|---|
| **A (Recommandé)** | Dans tes préférences (`settings.json`), pour tous les projets : nouveau bloc `layout` avec `objectGap` (mm) dans le User Preferences Schema (DATA_SCHEMA 3.17.0, USER_SETTINGS_SPEC 2.5.0). Un `settings.json` sans ce bloc se lit sans erreur, avec 10 mm. Le fichier projet ne change pas (WYPROJ 3.0.0). |
| B | Dans chaque projet : chaque projet garde son écart. Le format du projet change (nouveau champ). |

### Q5. Valeurs permises pour l'écart *(choix visible)*

| Option | Contenu |
|---|---|
| **A (Recommandé)** | De 0 à 50 mm, 10 mm par défaut, décimales permises (virgule acceptée), affiché au format de la langue. Hors limites ou des lettres : « Un nombre de 0 à 50. » sous le champ, valeur non gardée. Le champ ne peut pas être vide. |
| B | De 1 à 50 mm, nombres entiers seulement. |
| C | De 0 à 100 mm, décimales permises. |

### Q6. Effet d'un changement d'écart *(choix visible)*

| Option | Contenu |
|---|---|
| **A (Recommandé)** | Le nouvel écart sert aux actions suivantes : Ranger, Dupliquer, le déplacement à une place libre après Optimiser, l'import de plusieurs objets. Les objets déjà posés ne bougent pas. Toujours aucun écart avec le bord du plateau. |
| B | Comme A, et changer l'écart range aussitôt le plateau (comme un clic sur Ranger, une étape d'Annuler). |

### Q7. Les coûts dans la fenêtre *(choix visible)*

| Option | Contenu |
|---|---|
| **A (Recommandé)** | Toute la section Coûts va dans la rubrique Coûts, telle quelle : devise, prix de l'électricité, puissance de l'**imprimante choisie**, prix au kg du **filament choisi** (mêmes textes quand rien n'est choisi). La section Coûts **quitte** l'onglet Imprimante. |
| B | Devise et électricité vont dans la fenêtre ; puissance et prix du filament **restent** dans l'onglet Imprimante (section Coûts réduite à ces deux champs), près de l'imprimante et du filament choisis. |
| C | Comme A, mais la rubrique montre deux listes : la puissance de **chaque** imprimante (82) et le prix de **chaque** filament (14 livrés et les tiens), modifiables. |

### Q8. Les autres réglages *(choix visible)*

| Option | Contenu |
|---|---|
| **A (Recommandé)** | La fenêtre montre aussi les réglages déjà enregistrés sans place dans l'application : Langue (qui reste aussi dans la barre d'état et le menu Langue), Reprendre la dernière imprimante, Reprendre le dernier matériau et filament, Vérifier automatiquement les mises à jour des profils (la case **quitte** l'onglet Imprimante), Sauvegarde automatique et son intervalle. Pas de thème (un seul thème existe) ni d'unités (millimètres seulement). |
| B | Seulement l'écart et les coûts ; le reste plus tard. |

### Q9. Intervalle de la sauvegarde automatique *(choix visible)*

| Option | Contenu |
|---|---|
| **A (Recommandé)** | En **minutes**, de 1 à 60, nombres entiers, 5 min par défaut (enregistré en secondes comme aujourd'hui : 300). Champ grisé quand la sauvegarde automatique est décochée. Une valeur déjà écrite qui n'est pas un nombre entier de minutes (par exemple 90 s) s'affiche « 1,5 min » et reste valable. |
| B | En **secondes**, de 5 à 3 600, comme dans le fichier. |

### Q10. Reprendre au démarrage : une case ou deux *(choix visible)*

| Option | Contenu |
|---|---|
| **A (Recommandé)** | Deux cases : « Reprendre la dernière imprimante au démarrage » et « Reprendre le dernier matériau et filament au démarrage », cochées par défaut (comme aujourd'hui). Décochées : rien n'est choisi au démarrage suivant ; le dernier choix reste enregistré. |
| B | Une seule case pour les trois. |

### Q11. Bouton « Valeurs par défaut » *(choix visible)*

| Option | Contenu |
|---|---|
| **A (Recommandé)** | Aucun bouton. Un prix ou une puissance vidé redevient « Non précisé » ; l'écart se retape. |
| B | Un bouton « Valeurs par défaut » dans chaque rubrique, avec une confirmation. Les prix et puissances déjà saisis ne sont pas effacés (seulement devise, écart, cases et intervalle). |

### Q12. Code retiré et documents *(suppression de code)*

| Option | Contenu |
|---|---|
| **A (Recommandé)** | **Déplacé :** `CostSection.tsx` quitte `src/gui/sidebar/` pour la fenêtre (même contenu, sans le titre de section) ; donc **suppression** de `src/gui/sidebar/CostSection.tsx` chez toi, et retrait de son appel dans `RightSidebar.tsx`. **Retiré :** la case des profils de `PrinterSection.tsx` (elle va dans la fenêtre) ; la constante `DUPLICATE_GAP_MM` de `ObjectEditService.ts` (copie de l'écart, remplacée par le réglage). `OBJECT_GAP_MM` reste comme valeur par défaut. **Gardé :** canal `settings:update` (aucun nouveau canal, 35 canaux), qui accepte le bloc `layout`. **Documents :** ADR-039 et ADM-035 ; DATA_SCHEMA 3.17.0 ; USER_SETTINGS_SPEC 2.5.0 ; GUI_SPEC (nouvelle partie « Preferences Window », Cost Section et Printer Section adaptées, Arrange, Duplicate) ; API_SPEC (`settings:update`) ; TEST_PLAN ; FILE_STRUCTURE ; DIRECTORY_PURPOSES ; CHANGELOG 0.1.114. Les préférences ne sont pas dans Annuler / Rétablir (UNDO_REDO_SPEC inchangé). |
| B | Comme A, mais rien n'est supprimé : la section Coûts et la case restent aussi dans l'onglet Imprimante (deux endroits pour les mêmes réglages). |

---

## 4. Envoi proposé

| Lot | Contenu |
|---|---|
| **114** | Tout le sujet en un envoi : documents, code, traductions (anglais, français, hébreu), tests unitaires et e2e (ouvrir la fenêtre par le menu et Ctrl+, ; écart changé puis Ranger et Dupliquer à la nouvelle distance ; valeurs refusées ; réglages relus au redémarrage ; hébreu : nombre à gauche de l'unité), et **une seule série de 5 contrôles manuels au plus** (aspect de la fenêtre en français et en hébreu, sauvegarde automatique à l'intervalle choisi sous Windows). |
