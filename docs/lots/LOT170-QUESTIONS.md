# Lot 170 : hébergement du site avec un dépôt du code privé (phase 18)

Parti de `main` 25663c8 (lot 169, comparé fichier par fichier : identique).

Décision 175 : tout A sauf Q3 et Q4, reposées ici parce que le dépôt du code `noam76tr/slicyweb` deviendra privé (`slicyweb-profiles` et `slicyweb-releases` restent publics). Q33 est nouvelle. Ta réponse complètera la décision 175.

---

## Ce que je sais du site construit

Estimation faite sur `main` aujourd'hui (la construction du site n'existe pas encore ; le nombre exact sera dans le lot du sujet 1) :

- la fenêtre construite : 28 fichiers, 2,5 Mo ;
- les profils livrés (`data/`) : 117 fichiers, 0,7 Mo, dans 5 dossiers ;
- donc **environ 150 fichiers, 3,2 Mo**, sur 4 niveaux de dossiers.

C'est plus que les **100 fichiers à la fois** permis par l'envoi sur le site de GitHub (documentation GitHub). Et à chaque version, les noms des fichiers de la fenêtre changent (ils contiennent une empreinte), donc les anciens devraient aussi être supprimés à la main.

---

## Q3 (reposée). Où héberger le site ?

| | Prix | Ce que tu fais à chaque version (Q6 A) | Points à savoir |
|---|---|---|---|
| **A. Cloudflare Pages, « envoi direct »** | gratuit | `npm run build:web`, puis dans Cloudflare : le projet > « Create new deployment » > glisser le dossier `dist/web` > « Save and Deploy ». | Compte Cloudflare gratuit à créer. Jusqu'à 1 000 fichiers par envoi. Pas besoin d'accès au dépôt privé. Permet de vrais en-têtes de sécurité (fichier `_headers`), dont celui qui empêche d'afficher SlicyWeb dans le cadre d'un autre site, impossible avec GitHub Pages. Un projet en « envoi direct » ne peut pas être relié à un dépôt plus tard (sans importance ici). |
| **B. Nouveau dépôt public `noam76tr.github.io` + GitHub Pages** | gratuit | `npm run build:web` donne un seul fichier `site.zip` ; tu l'envoies dans ce dépôt (il remplace l'ancien) ; un workflow le décompresse et publie le site. | Tout reste sur GitHub. Adresse `https://noam76tr.github.io/`. Un seul fichier à envoyer, donc pas de limite de 100 fichiers ni d'anciens fichiers à supprimer. Pas d'en-têtes de sécurité propres. Le site construit est visible dans un dépôt public (il l'est de toute façon pour tout visiteur du site). |
| **C. Cloudflare Pages relié au dépôt privé** | gratuit | Rien à construire : Cloudflare construit à chaque envoi sur `main`. | Cloudflare demande l'accès au dépôt privé (tu choisis le seul dépôt `slicyweb`). Mais il publie **à chaque envoi** sur `main`, donc à chaque lot, pas à chaque version. Arrêter la publication automatique se fait dans les réglages, mais alors publier demande une ligne de commande (Wrangler) : contraire à Q6 A. |
| **D. GitHub Pro + GitHub Pages depuis le dépôt privé** | 4 $ par mois (48 $ par an) | Clic sur « Run workflow » dans l'onglet Actions du dépôt du code. | Le plus simple à l'usage, mais payant tous les mois. Prix de GitHub Pro annoncé par GitHub en 2020 ; la page des prix actuelle ne l'affiche plus : le montant exact s'affiche dans Settings > Billing avant de payer. Pas d'en-têtes de sécurité propres. |

- **A (Recommandé) :** Cloudflare Pages en envoi direct. Gratuit, ne touche pas au dépôt privé, publication manuelle à chaque version, et les en-têtes de sécurité. Va bien avec Q4 A (nom de domaine chez Cloudflare, même compte).
- **B :** dépôt public `noam76tr.github.io` + GitHub Pages.
- **C :** Cloudflare Pages relié au dépôt privé.
- **D :** GitHub Pro.

Pour A, le lot du sujet 4 (publication) donnera les étapes de création du compte et du projet ; aucune statistique de visite ne sera activée (Q7 A). La section Confidentialité (Q8 A) nommera l'hébergeur choisi.

---

## Q4 (reposée). Quelle adresse ?

Rappel : les données gardées dans le navigateur (profils de l'utilisateur, préférences, copie de sauvegarde) sont liées à l'adresse. Changer d'adresse les fait perdre.

| | Prix | Adresse |
|---|---|---|
| Adresse gratuite de l'hébergeur | gratuit | A : `https://slicyweb.pages.dev` (si le nom est libre) ; B : `https://noam76tr.github.io/` ; D : `https://noam76tr.github.io/slicyweb/`. **Elle change si tu changes d'hébergeur.** |
| Nom de domaine à toi | `.app` : 8,20 $ la première année, puis 14,20 $ par an chez Cloudflare (comparateur de Porkbun) ; `.com` : environ 10 à 11 $ par an (prix du registre, non vérifié sur une page) | Par exemple `https://slicyweb.app`. **Elle ne change jamais**, même si tu changes d'hébergeur : on change seulement où elle pointe. |

- **A (Recommandé) :** un nom de domaine à toi, acheté chez Cloudflare Registrar (Cloudflare vend au prix du registre, sans marge ; le domaine utilise alors le DNS de Cloudflare, et peut être transféré ailleurs plus tard). Renouvellement automatique chaque année à laisser activé : un domaine expiré peut être acheté par quelqu'un d'autre. Tu vérifies toi-même que le nom est libre dans la recherche de domaines de Cloudflare (je ne peux pas le vérifier d'ici). Je propose `slicyweb.app` (le `.app` impose le HTTPS) ou `slicyweb.com`.
- **B :** l'adresse gratuite de l'hébergeur choisi à Q3.

---

## Q33 (nouvelle). Dépôt du code privé : lecture et moment du passage

**Ce que j'ai vérifié :** rien de ce qui est distribué ne dépend du dépôt du code.

- L'application, l'installeur, la recherche de mises à jour et les liens de l'aide pointent vers `slicyweb-releases`.
- Les profils viennent de `slicyweb-profiles`.
- Le dépôt du code n'a ni GitHub Pages ni workflow.
- Les `README.md` de `slicyweb-releases` et `slicyweb-profiles` ne le citent pas.
- Selon GitHub, passer un dépôt en privé efface ses étoiles et ses abonnés, et les copies publiques (forks) déjà faites restent publiques.

**Moi (Claude) :** je lis le dépôt par l'application GitHub « Claude ». Pour un dépôt privé, elle doit être installée sur ce dépôt. Avant le passage, vérifie dans GitHub : ta photo > Settings > Applications > Installed GitHub Apps > Claude > Configure > « Repository access » : soit « All repositories », soit `slicyweb` dans la liste. Au début du lot suivant, je vérifie que je lis encore `main`.

**Ton relecteur :** cela dépend de qui il est.

- Un assistant IA relié à GitHub (par un connecteur) : donne à son application GitHub l'accès au dépôt `slicyweb`, dans la même page « Installed GitHub Apps ».
- Une personne : Settings du dépôt > Collaborators > « Add people ». Sur un compte personnel, GitHub ne permet pas la lecture seule : un collaborateur peut aussi écrire. La lecture seule demande de transférer le dépôt dans une organisation (l'adresse du dépôt change) : je ne le recommande pas.

**Quand passer en privé ?**
- **A (Recommandé) :** juste après ta réponse à ce lot, avant d'envoyer le lot du sujet 1. Rien ne casse, et la question est réglée avant les gros envois.
- **B :** à la fin de la phase 18.

Dis-moi aussi qui est ton relecteur (assistant IA ou personne), pour que le lot du sujet 1 donne la bonne étape.

---

## Sources (lues le 2026-12-17 et le 2026-12-18)

- GitHub Docs, envoi de fichiers par le navigateur (100 fichiers à la fois, 25 Mo par fichier) : https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository
- GitHub Docs, What is GitHub Pages (dépôt public sur Free, privé avec Pro) : https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages
- GitHub Changelog, GitHub Pro à 4 $ par mois (avril 2020) : https://github.blog/changelog/2020-04-14-private-repositories-with-unlimited-collaborators-available-to-all-github-accounts-and-changes-to-github-paid-plans/
- GitHub Docs, visibilité d'un dépôt (passage en privé) : https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility
- GitHub Docs, droits d'un collaborateur sur un dépôt personnel (pas de lecture seule) : https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-personal-account-on-github/managing-personal-account-settings/permission-levels-for-a-personal-account-repository
- Cloudflare Docs, Pages en envoi direct (dossier ou zip, 1 000 fichiers, pas de passage à Git ensuite) : https://developers.cloudflare.com/pages/get-started/direct-upload/
- Cloudflare Docs, limites de Pages (gratuit : 20 000 fichiers, 500 constructions par mois) : https://developers.cloudflare.com/pages/platform/limits
- Cloudflare Docs, intégration GitHub (accès limité à certains dépôts, branche de production) : https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/
- Cloudflare Docs, arrêt des publications automatiques (puis publication par Wrangler) : https://developers.cloudflare.com/pages/configuration/git-integration/
- Cloudflare Docs, en-têtes `_headers` : https://developers.cloudflare.com/pages/configuration/headers/
- Cloudflare, Registrar au prix coûtant : https://cloudflare.com/domains
- Cloudflare Docs, FAQ du Registrar (DNS de Cloudflare obligatoire, transfert possible) : https://developers.cloudflare.com/registrar/faq/
- Porkbun, coût d'un `.app` sur 5 ans selon le registraire : https://porkbun.com/about/domain-cost-calculator/app
- Claude Code Docs, accès aux dépôts privés par l'application GitHub Claude : https://code.claude.com/docs/en/claude-code-on-the-web
