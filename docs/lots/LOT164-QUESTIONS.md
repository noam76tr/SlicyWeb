# Lot 164 : questions de la phase 17 (après la 1.0)

Parti de `main` af53382 (lot 163). Tu as donné 3 sujets, dans cet ordre :

1. le type d'extrudeur des 24 imprimantes marquées « unknown » ;
2. KI-038, les alertes de `npm audit` d'electron-builder ;
3. KI-037, l'installeur non signé.

KI-023 et la version en ligne sont hors de cette phase.

Chaque question a une option « Recommandé ». Réponds par exemple « tout A » ou « tout A sauf Q9 : B ». Ensuite viendra une livraison par sujet.

---

## Questions générales

**Q1. Nom et documents de la phase ?**
- **A (Recommandé) :** phase 17 du plan technique, « Après la 1.0 », avec un ADR-047 qui reprend tes réponses. Ces documents vont dans le lot du sujet 1, sans lot de documentation à part.
- **B :** un lot de documentation seul d'abord, comme le lot 145 pour la phase 16.

**Q2. Faut-il une nouvelle version de SlicyWeb (1.0.1) ?**
- **A (Recommandé) :** seulement si un sujet change le programme installé.
  - Le sujet 1 change seulement les profils : ils arrivent par « Actualiser les profils », sans nouvelle version.
  - Le sujet 2 ne change pas le programme : le contenu installé reste le même (voir Q9).
  - Le sujet 3 décide : si tu achètes une signature, il y aura une 1.0.1 signée.
- **B :** une 1.0.1 à la fin de la phase dans tous les cas.

---

## Sujet 1 : type d'extrudeur des 24 imprimantes

Aujourd'hui, `extruder.type` vaut « unknown » pour ces 24 imprimantes, parce que la page lue à l'époque ne le disait pas (décision 87). Pour elles, la recommandation affiche l'info « type d'extrudeur inconnu », et l'export n'écrit pas la rétraction : celle du slicer est gardée.

| Marque | Imprimantes |
|---|---|
| Bambu Lab (6) | A1, A1 mini, H2C, P1P, P1S, X1 Carbon |
| BIQU (2) | B1, Hurakan |
| Creality (2) | K2, K2 Pro |
| Elegoo (3) | Centauri Carbon, Neptune 4, Neptune 4 Max |
| Flashforge (4) | AD5X, Creator 5, Creator 5 Pro, Guider 3 Ultra |
| Raise3D (2) | Pro3, Pro3 Plus |
| Snapmaker (2) | J1, U1 |
| Sovol (3) | SV06 ACE, SV08 MAX, Zero |

Le nombre de têtes (`extruder.count`) est déjà renseigné : 1, 2 ou 4 selon le modèle.

**Q3. Quelles sources comptent comme « fiche du fabricant » ?**
- **A (Recommandé) :** toute page ou tout PDF publié sur un site du fabricant :
  - page des caractéristiques ;
  - wiki officiel (par exemple wiki.bambulab.com) ;
  - manuel d'utilisation ;
  - boutique officielle du fabricant (par exemple store.bambulab.com).

  Jamais un revendeur, un test, un forum, une vidéo ni un profil de slicer (décision 47). Chaque source est notée dans `SOURCES.md`, avec son adresse et la date de lecture.
- **B :** seulement la page des caractéristiques du modèle.

**Q4. Quand la source est-elle « claire » ?**
- **A (Recommandé) :** seulement si elle nomme le type pour ce modèle précis : « direct drive », « direct extruder », « Bowden », ou le même mot dans une autre langue. La phrase exacte est recopiée dans `SOURCES.md`. Une photo ou un schéma ne compte pas. Une phrase comme « extrudeur intégré à la tête » ne compte pas non plus.
- **B :** comme A, mais une phrase qui dit sans doute possible que l'extrudeur est sur la tête d'impression compte aussi pour « direct drive ».

**Q5. Que vérifie-t-on d'autre sur ces 24 imprimantes ?**
- **A (Recommandé) :** seulement `extruder.type`. Le nombre de têtes est corrigé uniquement si la même source dit autre chose. Les autres valeurs ne changent pas.
- **B :** relire aussi toutes les valeurs encore vides (null) de ces 24 imprimantes, avec les mêmes règles.

**Q6. Si aucune source claire n'est trouvée ?**
- **A (Recommandé) :** l'imprimante reste « unknown ». `SOURCES.md` dit « vérifié le <date> : non indiqué », avec les pages lues. Le sujet est clos quand même.
- **B :** elle reste « unknown » et elle est listée dans un nouveau problème connu.

**Q7. Comment publier les profils corrigés ?**
- **A (Recommandé) :**
  1. Le lot change `data/printers/` (les fichiers des imprimantes, `index.json` avec le tag `v1.0.2`, et `SOURCES.md`).
  2. Tu lances `npm run profiles:sign`, comme pour la v1.2.0.
  3. Tu publies le dossier préparé dans `slicyweb-profiles`, avec la release `v1.0.2`.

  Aucune nouvelle version de SlicyWeb.
- **B :** pas de publication dans `slicyweb-profiles` : les profils corrigés arriveront avec la prochaine version de SlicyWeb.

**Q8. Contrôle de clôture du sujet 1 ?**
- **A (Recommandé) :** un seul contrôle de 2 étapes :
  1. Imprimante > Actualiser les profils : « Profils mis à jour (v1.0.2). »
  2. Choisis une imprimante corrigée (par exemple une Bambu Lab, si sa source est claire) et importe un modèle : l'info « type d'extrudeur inconnu » n'apparaît plus.
- **B :** aucun contrôle manuel ; les tests suffisent.

---

## Sujet 2 : KI-038, alertes de `npm audit`

**Où on en est (vérifié ici le 2026-12-15) :**
- `npm audit` donne toujours 12 alertes (11 modérées, 1 haute) ; `npm audit --omit=dev` donne 0.
- La dernière version d'electron-builder est la 26.18 : `latest` 26.18.0, `v26` 26.18.1.
- La version 27 utilise des dépendances corrigées (`tar` 8, `@electron/asar` 4, `minimatch` 11), mais elle est encore en alpha (`27.0.0-alpha.17`).
- Les alertes viennent de 4 outils, utilisés seulement par `npm run dist` sur ton PC :
  - `tar` 7 : l'alerte haute, sur l'extraction d'archives ;
  - `@electron/asar` 3 ;
  - `glob` 7 ;
  - `minimatch` 9 et 10.

**Essai fait ici :** j'ai forcé des versions corrigées par des `overrides` dans `package.json` : `tar` ^8.1.9, `@electron/asar` ^4.3.4, `glob` ^14.0.9, et `minimatch` ^11.0.13 à la place des versions 7 à 11.0.7.
- `npm audit` : **0 vulnérabilité**.
- J'ai construit l'application pour Linux avec et sans ces `overrides`. Les deux `app.asar` ont les mêmes 163 fichiers, identiques octet par octet ; seul `package.json` diffère, puisqu'il porte les `overrides`.
- L'installeur Windows n'a pas encore été essayé : c'est le travail de la livraison.

**Q9. Que faire pour KI-038 ?**
- **A (Recommandé) :** les `overrides` dans `package.json`, avec electron-builder 26.18.
  - Je vérifie ici l'installeur Windows et je le compare à celui de la 1.0.0.
  - Tu lances `npm install`, `npm audit` (0 attendu) et `npm run dist` (« Installer check passed »).
  - KI-038 est résolu. Les `overrides` seront retirés quand electron-builder 27 sortira en version stable.
- **B :** attendre electron-builder 27 stable. KI-038 reste ouvert, et je revérifie à chaque lot qui touche les dépendances.
- **C :** garder les alertes pour de bon : KI-038 est fermé comme « accepté », sans rien changer.

**Q10. Contrôle de clôture du sujet 2 ?**
- **A (Recommandé) :** un seul contrôle :
  1. Lance `npm run dist`, puis installe l'installeur construit par-dessus ta 1.0.0.
  2. SlicyWeb s'ouvre, et Aide > À propos affiche 1.0.0.

  Cet installeur n'est pas publié (Q2 A).
- **B :** aucun contrôle manuel ; `npm run dist` et la comparaison faite ici suffisent.

---

## Sujet 3 : KI-037, installeur non signé (recherche du 2026-12-15)

### Ce que dit Microsoft aujourd'hui

- **Azure Artifact Signing** (environ 9,99 $ par mois) : les particuliers sont acceptés seulement aux **États-Unis et au Canada** ; les organisations aux États-Unis, au Canada, dans l'UE et au Royaume-Uni. Ce n'est donc **pas possible pour toi en Israël**.
- **Certificat OV** (« Organization/Individual Validated ») : partout dans le monde, de **150 à 300 $ par an** selon Microsoft. Depuis juin 2023, la clé doit être sur du **matériel sécurisé** : une clé USB ou une carte, ou un service « cloud » du vendeur.
- **Certificat EV** : 400 $ ou plus par an. **Depuis 2024, il ne donne plus de passe-droit immédiat** : Microsoft le traite comme un OV pour SmartScreen.
- **Microsoft Store** : l'inscription est **gratuite pour les particuliers**, partout dans le monde (depuis mi-2025). Une application publiée au format MSIX y est **signée gratuitement par Microsoft**, et elle s'installe **sans avertissement SmartScreen**.

### Effet réel sur SmartScreen

Microsoft l'écrit clairement : **aucun certificat (OV ou EV) ne fait disparaître le message tout de suite.** La réputation se construit avec le temps, à mesure que des gens téléchargent et lancent le programme sans problème. Un même nom de signataire garde sa réputation d'une version à l'autre ; sans signature, chaque nouveau fichier repart de zéro. Microsoft ne donne aucun nombre de téléchargements ni aucun délai.

Pour un programme téléchargé peu souvent, le message « Windows protected your PC » peut donc rester un bon moment, même signé. Ce qui change tout de suite avec une signature : l'éditeur affiché est ton nom au lieu de « Unknown publisher », et le fichier ne peut plus être modifié sans que Windows le voie.

**Point à savoir :** un certificat de particulier affiche **ton nom légal** comme éditeur, visible par chaque utilisateur (fenêtre de Windows, propriétés du fichier).

### Options possibles pour toi (particulier, Israël)

| Option | Prix | Matériel | Remarque |
|---|---|---|---|
| Certum Standard Code Signing (particuliers acceptés) | à partir de 139 € (code seul, si tu as déjà la carte), 169 € (carte et lecteur), 209 € (dans le « cloud » SimplySign) | carte et lecteur USB, ou application SimplySign sur téléphone | Vérification d'identité en ligne. Le vendeur indiquait certaines variantes en rupture de stock. |
| SSL.com IV Code Signing | 129 $ par an, plus la signature dans le « cloud » eSigner : 15 $ par mois (240 signatures) | aucun avec eSigner (sinon une clé USB à acheter) | En tout, environ 300 $ la première année avec eSigner au mois (plus de 25 % d'économie sur eSigner en le payant à l'année, selon SSL.com). |
| Sectigo ou DigiCert OV, par un revendeur | environ 200 à 300 $ par an | clé USB ou « cloud » du vendeur | Même effet sur SmartScreen. |
| Microsoft Store (MSIX) | gratuit | aucun | Plus d'avertissement. Mais c'est un autre mode de distribution : paquet MSIX, mises à jour par le Store, association `.wyproj` et dossier des données à revoir. C'est un sujet à part entière. |
| Certum Open Source (49 €) ou SignPath Foundation (gratuit) | — | — | **Pas possible :** seulement pour les logiciels open source, et SlicyWeb ne l'est pas. |

**Q11. Que décides-tu pour KI-037 ?**
- **A (Recommandé) : pas maintenant.**
  - KI-037 reste ouvert, et le manuel garde l'explication « More info > Run anyway ».
  - Je refais cette recherche dans 6 mois (juin 2027), ou plus tôt si tu le demandes, par exemple quand Azure ouvrira peut-être aux particuliers hors des États-Unis et du Canada.

  Pourquoi : un certificat coûte de 130 à 300 $ par an, affiche ton nom, et ne fait pas disparaître le message tout de suite pour un programme encore peu téléchargé.
- **B : un certificat OV de particulier** (Certum ou SSL.com, à ton choix). Un lot ajoute la signature à `npm run dist`, puis une version 1.0.1 signée est publiée. Le mot de passe et la clé ne sont jamais donnés à Claude ni mis dans le projet.
- **C : Microsoft Store.** Il devient le sujet principal d'une prochaine phase, avec ses propres questions. L'installeur de GitHub reste non signé en attendant.

**Q12. Si tu choisis B, où garder la clé ?**
- **A (Recommandé) :** dans le « cloud » du vendeur (SimplySign ou eSigner). Rien à brancher, et la signature se fait depuis ton PC, avec ton mot de passe et ton téléphone.
- **B :** sur une carte ou une clé USB. Pas d'abonnement, mais la clé doit être branchée à chaque `npm run dist`.

(Sans objet si Q11 = A ou C.)

---

## Sources (lues le 2026-12-15)

- Microsoft, Code signing options for Windows app developers (mis à jour le 2026-11-10) : https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options
- Microsoft, Current status of Windows app distribution features (août 2026), « EV certificates no longer grant instant bypass » : https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/distribution-feature-status
- DigiCert, Why is my EV-signed application showing SmartScreen warnings? : https://knowledge.digicert.com/alerts/ev-signed-application-showing-microsoft-defender-smartscreen-warnings
- ToDesktop, EV certs do not grant immediate reputation anymore (mai 2026) : https://www.todesktop.com/blog/posts/windows-apps-psa-ev-certs-do-not-grant-immediate-reputation-anymore
- Microsoft Windows Developer Blog, inscription gratuite des particuliers au Store (19 mai 2025) : https://blogs.windows.com/windowsdeveloper/2025/05/19/microsoft-store-expands-opportunities-for-windows-app-developers/
- Boutique Certum, Code Signing : https://shop.certum.eu/code-signing.html
- Certum Standard pour les particuliers : https://codesigningsolution.com/certum/standard-code-signing/
- SSL.com, eSigner et certificat IV : https://www.ssl.com/products/software-integrity/signing-service/
- npm : `npm view electron-builder dist-tags`, `npm audit` (2026-12-15)
