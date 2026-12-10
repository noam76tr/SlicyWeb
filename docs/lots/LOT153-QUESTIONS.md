# Lot 153 : phase 16, sujet 4 (installation et mises à jour), questions

Date : 2026-12-10. Analyse faite sur `main` 314157d, avec le lot 152. Aucun code du sujet 4 n'est écrit avant tes réponses.

L'essentiel du sujet est déjà décidé (décision 152, Q16 à Q25). Il reste **8 questions de détail** (Q1 à Q8), toutes avec une option « Recommandé » (A). Pour répondre, écris par exemple « tout A » ou « tout A sauf Q2 : B ». Tes réponses seront la décision 160. Ensuite : une seule livraison pour tout le sujet.

---

## 1. Ce qui est déjà décidé (décision 152)

- Windows 10 et 11, 64 bits seulement.
- Installeur electron-builder classique : assistant en anglais, français ou hébreu ; choix du dossier ; pour l'utilisateur courant, sans droits d'administrateur ; raccourcis dans le menu Démarrer et sur le Bureau ; désinstallation depuis les Paramètres de Windows.
- Double-clic sur un `.wyproj` : SlicyWeb s'ouvre avec ce projet. Les `.stl` et `.3mf` ne sont pas associés.
- Installeur non signé pour la 1.0 ; le manuel explique « Windows a protégé votre ordinateur » ; un nouveau Known Issue.
- Construit sur ton PC par `npm run dist`, dans un dossier ignoré par git.
- Téléchargements : les Releases d'un nouveau dépôt public `noam76tr/slicyweb-releases` (installeurs et notes seulement).
- Mises à jour : au démarrage (au plus une fois par 24 h) et par Aide > Rechercher les mises à jour. S'il y a plus récent : « SlicyWeb 1.1.0 est disponible » et un bouton Télécharger qui ouvre la page de la version dans le navigateur. Rien n'est installé tout seul.
- Désinstallation : tes réglages, imprimantes, filaments, presets et le cache restent.
- Icône dessinée par moi (couches d'impression et un « S »), montrée dans le lot ; tu peux la remplacer.
- `package.json` passe en 1.0.0-rc.1 dans le lot de l'installeur, puis 1.0.0 à la sortie.

## 2. Ce que j'ai trouvé en préparant

- `electron-builder` : dernière version 26.18.0. Tu l'installeras toi-même (`npm install --save-dev electron-builder@^26.18.0`), comme les autres paquets.
- Il écrit par défaut dans `dist/`, le dossier où SlicyWeb est déjà compilé. L'installeur ira donc dans `release/` (ajouté au `.gitignore`).
- Les données livrées (`data/`) sont lues à côté du code compilé : elles iront dans l'archive de l'application, sans changement de code. Je le vérifierai en construisant ici une version Linux de l'application (je n'ai pas Windows).
- Aujourd'hui, une seule fenêtre SlicyWeb n'est pas imposée : deux lancements donnent deux fenêtres (Q1).
- Le menu Aide n'a que 3 entrées grisées ; le sujet 5 s'en occupe. Ce sujet y ajoute seulement « Rechercher les mises à jour ».

---

## 3. Questions

**Q1. Double-clic sur un `.wyproj` quand SlicyWeb est déjà ouvert ?**
- **A (Recommandé) :** un seul SlicyWeb à la fois. Le projet s'ouvre dans la fenêtre déjà ouverte, avec la question habituelle « Enregistrer les modifications ? » si le projet en cours a changé. Lancer SlicyWeb une deuxième fois ramène la fenêtre ouverte au premier plan.
- B : une deuxième fenêtre SlicyWeb s'ouvre avec le projet (les deux fenêtres partagent les mêmes réglages et le même cache).

**Q2. Où apparaît « SlicyWeb 1.1.0 est disponible » ?**
- **A (Recommandé) :** une petite barre en haut de la fenêtre, avec Télécharger et une croix pour la fermer. Elle ne bloque rien.
- B : une fenêtre de dialogue au démarrage.
- C : seulement dans le menu Aide (une entrée « Mise à jour disponible »).

**Q3. Couper la recherche automatique ?**
- **A (Recommandé) :** oui, une case dans Préférences > Général : « Rechercher automatiquement les nouvelles versions de SlicyWeb », cochée par défaut, à côté de celle des profils. Aide > Rechercher les mises à jour marche toujours.
- B : non, toujours active.

**Q4. « Ignorer cette version » ?**
- **A (Recommandé) :** non. La croix cache la barre ; elle revient à la prochaine recherche (au plus une fois par jour) tant que la version n'est pas installée.
- B : un bouton « Ignorer cette version » : cette version n'est plus jamais proposée.

**Q5. Où SlicyWeb regarde ?**
- **A (Recommandé) :** la « dernière release » de `slicyweb-releases`, lue par l'API de GitHub (`api.github.com`, une adresse de plus autorisée dans SlicyWeb, toujours chez GitHub). Pour toi : rien de plus que créer la release.
- B : un petit fichier `latest.json` dans `slicyweb-releases`, à modifier à chaque version (même adresse que les profils, une étape de plus pour toi).

**Q6. Les versions de test (1.0.0-rc.1) ?**
- **A (Recommandé) :** jamais proposées par la recherche (une release marquée « pre-release » sur GitHub est ignorée). Tu installes tes versions de test directement depuis ton PC, sans les publier.
- B : publiées dans `slicyweb-releases` comme « pre-release », et proposées aux versions de test seulement.

**Q7. Langue de l'assistant d'installation ?**
- **A (Recommandé) :** celle de Windows (français, hébreu, sinon anglais), sans question.
- B : une liste des 3 langues au premier écran.

**Q8. Quand créer `slicyweb-releases` ?**
- **A (Recommandé) :** à la sortie de la 1.0 (sujet 6). D'ici là, la recherche dit « Aucune version de SlicyWeb publiée » ; le cas « nouvelle version disponible » est vérifié par les e2e avec un faux GitHub.
- B : maintenant, vide (la recherche dira aussi « Aucune version publiée »).

---

## 4. Contrôles de clôture prévus (2, de 2 étapes courtes)

1. Lance l'installeur de `release/`, puis double-clique sur un de tes `.wyproj`. Tu dois voir SlicyWeb s'ouvrir avec ce projet et l'icône de SlicyWeb dans la barre des tâches.
2. Aide > Rechercher les mises à jour. Tu dois lire « Aucune version de SlicyWeb publiée » (si Q8 : A).

Ce que les e2e ne voient pas : le vrai installeur Windows, l'association des fichiers, l'icône, et le vrai GitHub.
