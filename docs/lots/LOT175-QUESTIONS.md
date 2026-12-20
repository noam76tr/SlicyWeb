# Lot 175 : questions du sujet 4 de la phase 18 (publication du site)

Date : 2026-12-20. Aucun code. Questions Q34 à Q41, toutes celles du sujet 4 en une fois. Pour chacune, l'option A est celle que je recommande. Une réponse « tout A » suffit.

## Ce qui a changé depuis le lot 170

- Le site construit (`npm run build:web`) fait maintenant **35 fichiers, 3,1 Mo** (au lot 170, j'en estimais 150) : les profils livrés sont réunis dans un seul fichier, `app-data.json`.
- À chaque version, une partie des noms de fichiers change (ils contiennent une empreinte). Chez un hébergeur où l'on remplace tout le dossier d'un coup, ce n'est pas un problème. Dans un dépôt GitHub où l'on envoie les fichiers à la main, il faudrait supprimer les anciens un par un.
- **Cloudflare** (vérifié aujourd'hui) : Pages et son envoi par glisser-déposer (1 000 fichiers au plus) sont toujours maintenus. Mais Cloudflare conseille désormais Workers pour les nouveaux sites, et Workers n'a pas de glisser-déposer dans son tableau de bord (seulement une ligne de commande). Si un jour Cloudflare arrêtait l'envoi à la main sur Pages, il faudrait changer de méthode. Avec un nom de domaine à vous (Q35 A), l'adresse ne changerait pas pour autant.
- Le dépôt du code est encore public. Avec Q34 A, le passage en privé ne change rien au site.

---

## Q34. Où héberger le site ?

| | Prix | À chaque version | Points à savoir |
|---|---|---|---|
| **A. Cloudflare Pages, envoi à la main** | gratuit | `npm run build:web`, puis dans Cloudflare : le projet > « Create new deployment » > glisser le dossier `dist/web` > « Save and Deploy ». | Compte Cloudflare gratuit. Indépendant du dépôt du code (public ou privé). Accepte un fichier `_headers` : les vrais en-têtes de sécurité (Q36). Maintenu, mais ce n'est plus la voie que Cloudflare conseille pour un nouveau site (voir plus haut). |
| **B. GitHub Pages depuis le dépôt du code** | gratuit tant que le dépôt est public, sinon GitHub Pro (4 $ par mois) | Clic sur « Run workflow » dans l'onglet Actions du dépôt : GitHub construit et publie. | Le plus simple à l'usage. Mais un dépôt privé demande GitHub Pro. Pas d'en-têtes de sécurité propres (pas de protection contre l'affichage dans le cadre d'un autre site). |
| **C. Nouveau dépôt public `noam76tr.github.io` + GitHub Pages** | gratuit | `npm run build:web` donne un seul `site.zip`, que vous envoyez dans ce dépôt ; un workflow le décompresse et publie. | Tout reste sur GitHub, indépendant du dépôt du code. Pas d'en-têtes de sécurité propres. |

- **A (Recommandé) :** Cloudflare Pages, envoi à la main. Gratuit, quelques clics par version, et les en-têtes de sécurité.
- **B :** GitHub Pages depuis le dépôt du code.
- **C :** dépôt public `noam76tr.github.io`.

## Q35. Quelle adresse ?

Les données gardées dans le navigateur (préférences, profils de l'utilisateur, copie de secours, licence acceptée) sont liées à l'adresse. Changer d'adresse les fait perdre aux utilisateurs.

| | Prix | Adresse |
|---|---|---|
| Nom de domaine à vous, chez Cloudflare | `.app` : 8,20 $ la 1re année, puis 14,20 $ par an ; `.com` : 11,17 $ par an (prix au 2026-12-01) | Par exemple `https://slicyweb.app`. Ne change jamais, même si vous changez d'hébergeur. |
| Adresse gratuite de l'hébergeur | gratuit | A : `https://slicyweb.pages.dev` (si le nom est libre) ; B : `https://noam76tr.github.io/slicyweb/` ; C : `https://noam76tr.github.io/`. Change si vous changez d'hébergeur. |

- **A (Recommandé) :** un nom de domaine à vous chez Cloudflare (le même compte qu'en Q34 A), renouvellement automatique laissé activé. Vous vérifiez vous-même que le nom est libre. Je propose `slicyweb.app` (le `.app` oblige le HTTPS).
- **B :** l'adresse gratuite de l'hébergeur.

## Q36. En-têtes de sécurité (seulement avec Q34 A)

- **A (Recommandé) :** un fichier `_headers` construit avec le site. Il contient la politique de sécurité du contenu, avec en plus l'interdiction d'afficher SlicyWeb dans le cadre d'un autre site (article 3 de la licence). Il ajoute aussi `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer` et l'interdiction de la caméra, du micro et de la position. Un test vérifie le fichier.
- **B :** pas d'en-têtes, seulement la politique de sécurité déjà dans la page.

## Q37. Nommer l'hébergeur

- **A (Recommandé) :** le nom de l'hébergeur et le lien vers sa politique de confidentialité vont dans la section Confidentialité du manuel (3 langues). La licence reste en version 2 : elle dit déjà « l'hébergeur de son site », donc personne n'a à l'accepter une deuxième fois.
- **B :** le nom va aussi dans la licence (article 7). Elle passe en version 3 et le texte est relu par vous.

## Q38. Essais Firefox et WebKit (Safari) (Q26 A)

- **A (Recommandé) :** vous installez une fois les navigateurs de test, avec `npx playwright install firefox webkit` (environ 300 Mo, sans rien changer à votre Firefox ou votre Edge). Une nouvelle commande `npm run test:e2e:web:smoke` lance 3 essais dans les deux : ouvrir le site avec la licence, importer un STL, enregistrer (téléchargement) puis rouvrir. Cela remplace le contrôle Firefox que vous n'avez pas pu faire.
- **B :** pas d'essai Firefox ni WebKit ; Chromium seulement.

## Q39. Liens vers le site

- **A (Recommandé) :** l'adresse du site apparaît dans À propos de la version Windows (« SlicyWeb en ligne : adresse »), dans le manuel (section SlicyWeb en ligne), dans le `README.md` de `slicyweb-releases` et dans les notes de version 1.1.0. Elle est écrite à un seul endroit du code.
- **B :** seulement dans le `README.md` de `slicyweb-releases` et les notes de version.

## Q40. Sortie de SlicyWeb 1.1.0 (Q25 A)

- **A (Recommandé) :** un seul lot de sortie, comme pour la 1.0.0, avec les fichiers de `slicyweb-releases`, les notes 1.1.0 en 3 langues et `latest.json`. Dans cet ordre : 1) la release v1.1.0 avec l'installeur ; 2) le site envoyé chez l'hébergeur ; 3) `latest.json` en dernier, pour que la barre « nouvelle version » de la 1.0.1 n'apparaisse qu'une fois tout en ligne.
- **B :** le site d'abord, seul, puis SlicyWeb 1.1.0 pour Windows plus tard.

## Q41. Contrôles de clôture du sujet 4 (Q32 A : 2)

- **A (Recommandé) :**
  1. Dans Edge, à l'adresse publiée : licence, « J'accepte », importer un STL, l'objet est sur le plateau.
  2. Dans SlicyWeb 1.0.1 pour Windows : la barre annonce 1.1.0 ; après l'installation, À propos montre 1.1.0 et le lien vers le site.
- **B :** seulement le contrôle 1.

---

## Sources (lues le 2026-12-20)

- Cloudflare Docs, Pages, envoi direct (glisser-déposer, 1 000 fichiers, Workers conseillé pour les nouveaux sites) : https://developers.cloudflare.com/pages/get-started/direct-upload/
- Cloudflare Docs, Workers, envoi direct (API et Wrangler seulement) : https://developers.cloudflare.com/workers/static-assets/direct-upload/
- Cloudflare Docs, en-têtes `_headers` : https://developers.cloudflare.com/pages/configuration/headers/
- Cloudflare Changelog, Cloudflare Drop (2026-07-08) : https://developers.cloudflare.com/changelog/post/2026-07-08-cloudflare-drag-and-drop/
- Prix des domaines chez Cloudflare (relevé du 2026-12-01) : https://costgoat.com/pricing/cloudflare-domains
- GitHub Docs, limites de GitHub Pages : https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- Lot 170 (`docs/lots/LOT170-QUESTIONS.md`), pour GitHub Pro et le Registrar de Cloudflare
