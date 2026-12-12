# Lot 156 : phase 16, sujet 5 (menu Aide), questions

Date : 2026-12-12. Analyse faite sur `main` 626b66c, avec le lot 155. Aucun code du sujet 5 n'est écrit avant tes réponses.

L'essentiel du sujet est déjà décidé (décision 152, Q26 à Q29). Il reste **14 questions** (Q1 à Q14), toutes avec une option « Recommandé » (A). Pour répondre, écris par exemple « tout A » ou « tout A sauf Q4 : B ». Tes réponses seront la décision 165. Ensuite viendra une seule livraison pour tout le sujet.

---

## 1. Ce qui est déjà décidé (décision 152)

- **Aide > Documentation :** un manuel court dans l'application, lisible sans Internet, en anglais, français et hébreu, sans images pour la 1.0. Il couvre : installer, choisir l'imprimante et le filament, importer, lire l'analyse et les recommandations, exporter vers chaque slicer, enregistrer un projet, et les questions fréquentes (dont le message « Windows a protégé votre ordinateur »).
- **Aide > Notes de version :** les nouveautés de la version installée, en phrases simples, dans les 3 langues. Ce n'est pas le CHANGELOG technique.
- **Aide > À propos :** nom, version, droits d'auteur, licence, lien vers le site de téléchargement, la phrase « SlicyWeb n'est lié à aucun fabricant d'imprimante ni éditeur de slicer », et la liste des logiciels libres utilisés avec leur licence.
- **Licence :** « tous droits réservés » reste (gratuit à télécharger et à utiliser ; copier ou modifier est interdit). L'installeur montre la licence à accepter.

## 2. Ce que j'ai trouvé en préparant

- Le menu Aide a déjà ses 4 entrées. Documentation, Notes de version et À propos sont grisées ; Rechercher les mises à jour marche (sujet 4).
- **Le texte de `LICENSE.md` ne permet pas d'utiliser SlicyWeb.** Il dit : « No part of this project may be copied, modified, distributed, published, sublicensed, sold, reverse engineered, **or used in any form** without prior written permission ». Montré tel quel dans l'installeur, il interdirait à l'utilisateur ce qu'il est en train de faire. Il faut un texte qui suive la décision 152 : gratuit à utiliser, interdit à copier ou modifier (Q1).
- Il ne donne aucun contact (« contact the project owner ») (Q3).
- L'installeur peut montrer une licence différente selon sa langue (un fichier par langue). C'est permis par electron-builder, que j'ai lu (version 26.18.1).
- Les logiciels libres livrés dans SlicyWeb sont :
  - React, three.js, three-mesh-bvh, zod, zustand, fast-xml-parser, fflate, Base UI, lucide, react-resizable-panels et quelques petits paquets ;
  - les polices Inter et Noto Sans Hebrew (licence SIL OFL) ;
  - Electron, avec Chromium et Node.js.

  Leurs licences (MIT, ISC, Apache, OFL…) demandent presque toutes de livrer leur texte avec le programme. Electron met déjà les licences de Chromium dans le dossier d'installation (`LICENSES.chromium.html`).
- Un manuel en Markdown, affiché par un petit lecteur fait par moi, ne demande aucun nouveau paquet (Q6).
- Aucun de ces 3 écrans ne demande Internet, sauf le lien de téléchargement, qui s'ouvre dans le navigateur avec les mêmes règles que le bouton Télécharger du sujet 4.

---

## 3. Questions

### A. La licence

**Q1. Quel texte de licence ?**
- **A (Recommandé) :** deux textes.
  - `LICENSE.md` reste pour le **code source** du dépôt GitHub, sans changement.
  - Un nouveau texte, la **licence d'utilisation de SlicyWeb**, est montré dans l'installeur et dans À propos. Il permet de télécharger et d'utiliser SlicyWeb gratuitement, pour un usage personnel ou professionnel. Il interdit de le copier pour le redistribuer, de le modifier, de le décompiler et de le vendre. Il précise que SlicyWeb est fourni « tel quel », sans garantie, avec une limite de responsabilité, que les profils d'imprimantes et de filaments sont donnés à titre indicatif, et que SlicyWeb n'est lié à aucun fabricant.

  J'écris ce texte dans la livraison et tu le relis avant de l'envoyer sur GitHub. Ce n'est pas un avis d'avocat : je te conseille de le faire lire par un avocat avant la sortie publique, avec le résumé de KI-023 déjà prévu.
- B : un seul texte qui remplace `LICENSE.md`, pour le code et pour le programme.
- C : tu m'envoies toi-même le texte.

**Q2. Dans quelle langue est la licence ?**
- **A (Recommandé) :** en anglais, en français et en hébreu. L'installeur montre celle de sa langue (sinon l'anglais). Chaque texte dit qu'en cas de différence, le texte anglais fait foi. Je traduis.
- B : en anglais seulement, partout (l'installeur français ou hébreu montre le texte anglais).

**Q3. Quel contact donner dans la licence et dans À propos ?**
- **A (Recommandé) :** la page du dépôt `slicyweb-releases` sur GitHub. Ta propre adresse e-mail n'est publiée nulle part.
- B : une adresse e-mail que tu crées pour SlicyWeb (tu me la donnes).
- C : aucun contact.

### B. Aide > Documentation

**Q4. Où s'ouvre le manuel ?**
- **A (Recommandé) :** dans une fenêtre à l'intérieur de SlicyWeb, comme Préférences. Elle se ferme par Échap ou ×, et SlicyWeb attend derrière.
- B : dans une vraie fenêtre à part, qui peut rester ouverte à côté de SlicyWeb pendant le travail. Cela fait plus de code, avec une deuxième fenêtre Electron et ses tests.

**Q5. Comment se lit le manuel ?**
- **A (Recommandé) :** le sommaire à gauche et le texte de la partie choisie à droite (en hébreu, le sommaire passe à droite). Il n'y a pas de recherche dans la 1.0.
- B : une seule longue page, avec le sommaire en haut.

**Q6. Sous quelle forme est écrit le manuel ?**
- **A (Recommandé) :** un fichier Markdown par langue, dans `public/help/` (`en`, `fr`, `he`), affiché par un petit lecteur que j'écris. Il gère les titres, les paragraphes, les listes, le gras et les liens entre parties. Il n'accepte ni HTML ni image, et n'ajoute aucun nouveau paquet. Tu peux corriger un texte sans toucher au code.
- B : le paquet `react-markdown` (une nouvelle dépendance, qui compterait dans `npm audit`).

**Q7. Quelles parties ?**
- **A (Recommandé) :** les 7 parties décidées, plus 2 :
  1. Installer SlicyWeb, avec « Windows a protégé votre ordinateur »
  2. Choisir l'imprimante et le filament
  3. Importer des modèles (STL, 3MF, plusieurs plateaux)
  4. Lire l'analyse et les recommandations
  5. Exporter vers Cura, OrcaSlicer, PrusaSlicer et Bambu Studio
  6. Enregistrer et rouvrir un projet, et la récupération après un plantage
  7. Profils et préférences (nouvelle) : actualiser les profils, importer et exporter les tiens, la bibliothèque de presets
  8. Raccourcis clavier (nouvelle)
  9. Questions fréquentes
- B : seulement les 7 parties décidées.

**Q8. Une touche pour ouvrir le manuel ?**
- **A (Recommandé) :** F1, comme dans la plupart des programmes Windows. Elle est indiquée dans le menu.
- B : aucune.

**Q9. Qui écrit le manuel ?**
- **A (Recommandé) :** je l'écris dans les 3 langues, dans la livraison. Tu lis le français (et l'hébreu si tu veux). Une correction de texte se fait dans un petit lot à part : elle ne retarde pas la clôture.
- B : tu m'envoies le texte français et je le traduis.

### C. Aide > Notes de version

**Q10. Que montrent les notes ?**
- **A (Recommandé) :** les notes de chaque version, la plus récente en haut. Pour la 1.0, il n'y en a qu'une : « Ce que fait SlicyWeb 1.0 », en 8 à 12 phrases simples, plus les limites connues (installeur non signé…). Les versions suivantes ajouteront leur partie au-dessus.
- B : seulement la version installée.

**Q11. Les notes s'ouvrent-elles toutes seules ?**
- **A (Recommandé) :** non. Au premier démarrage d'une nouvelle version, la barre du haut dit « SlicyWeb 1.0.1 est installé. » avec un bouton « Nouveautés » et ×. Rien ne bloque.
- B : non, jamais. Seulement par le menu.
- C : oui, la fenêtre des notes s'ouvre au premier démarrage d'une nouvelle version.

**Q12. Le texte de la page de chaque version sur GitHub ?**
- **A (Recommandé) :** le même texte que les notes de l'application, en anglais. Tu le copies dans la release de `slicyweb-releases`, comme indiqué dans DEVELOPER_MANUAL.md.
- B : les 3 langues l'une sous l'autre.

### D. Aide > À propos

**Q13. La liste des logiciels libres ?**
- **A (Recommandé) :** faite automatiquement à chaque `npm run build`, à partir des paquets vraiment livrés (dépendances de production, polices). Elle donne pour chacun le nom, la version, la licence et le **texte complet** de la licence. À propos montre la liste, et un clic sur une ligne montre le texte. Pour Electron et Chromium : une ligne qui ouvre `LICENSES.chromium.html` du dossier d'installation. La livraison ajoute un test qui échoue si un paquet livré n'a pas de licence connue.
- B : une liste écrite à la main.

**Q14. Que montre encore À propos ?**
- **A (Recommandé) :**
  - ce qui est décidé ;
  - le lien vers `https://github.com/noam76tr/slicyweb-releases/releases`, toujours visible (jusqu'à la 1.0, la page n'existe pas encore) ;
  - les versions d'Electron, de Chromium et de Node.js, avec un bouton « Copier les informations » pour signaler un problème ;
  - un bouton « Licence » qui montre le texte complet de la Q1.
- B : seulement ce qui est décidé, et le lien caché tant qu'aucune version n'est publiée.

---

## 4. Contrôles de clôture prévus (2, de 2 étapes courtes)

1. Lance l'installeur de `release/`. Tu dois voir la page de la licence en français, et « Suivant » bloqué tant que « J'accepte » n'est pas coché.
2. Dans SlicyWeb : Aide > À propos, puis clic sur le lien de téléchargement. Ton navigateur doit s'ouvrir sur la page de `slicyweb-releases` (elle peut encore dire « 404 »).

Ce que les e2e ne voient pas : le vrai installeur et le vrai navigateur. Le manuel, les notes, la liste des licences et l'hébreu sont vérifiés par les e2e.
