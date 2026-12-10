# Lot 150 : phase 16, sujet 3 (précision de la durée, KI-032), questions

Date : 2026-12-10. Analyse faite sur `main` d80f3eb, avec le lot 149. Aucun code du sujet 3 n'est écrit avant tes réponses.

Ce document pose **toutes les questions du sujet 3 en une fois** (Q1 à Q7). Pour chacune, je donne une option « Recommandé » (toujours A). Pour répondre, écris par exemple « tout A » ou « tout A sauf Q2 : B ». Tes réponses seront la décision 158.

**Pour aller vite :** si tu réponds A à Q1, Q2 et Q3, les 3 fichiers pour Cura sont déjà prêts (`fichiers-cura-ki032.zip`). Tu peux les découper tout de suite et m'envoyer les 6 nombres avec tes réponses (mode d'emploi à la fin). Le lot suivant sera alors la seule livraison du sujet : réglage du calcul et clôture.

---

## 1. Ce qui est déjà décidé (décision 152, Q14 et Q15)

- Je te donne 3 fichiers déjà exportés pour Cura (petit, moyen, grand).
- Tu les découpes dans Cura et tu me donnes la durée et le poids de chacun (6 nombres).
- Un lot règle le calcul avec ces nombres. Objectif : un écart moyen de ± 20 % au plus avec Cura, sur la durée et sur le poids.
- L'affichage « ≈ » reste.

## 2. Ce qu'on sait déjà

- Un seul essai jusqu'ici (lot 109) : cube de 20 mm, BIQU B1, Cura. Durée de SlicyWeb −42 %, poids +12,5 %. L'écart venait surtout du temps minimal par couche (10 s dans Cura, 5 s dans SlicyWeb).
- Depuis la phase 14, l'export écrit le temps minimal par couche dans le profil de Cura (5 s). Cura et SlicyWeb partent donc maintenant des mêmes réglages.
- Le calcul de SlicyWeb (ADR-037) : largeur de ligne = buse × 1,1 ; durée des lignes × 1,5 (le « facteur de vitesse » : accélérations, virages, déplacements) ; au moins le temps minimal par couche. Jupe, bordure, supports et radeau ne sont pas comptés.

---

## 3. Questions

**Q1. Imprimante et filament de la mesure ?**
- **A (Recommandé) :** BIQU B1 et PLA (Bambu PLA Basic dans SlicyWeb, densité 1,24 ; « PLA générique » dans Cura, densité 1,24 aussi). C'est l'imprimante du premier essai et des contrôles de la phase 14 ; elle existe dans Cura. **Les fichiers sont déjà faits avec elle.**
- B : une autre de tes imprimantes (donne son nom ; je refais les fichiers).

**Q2. Les 3 modèles ?**
- **A (Recommandé) :** 3 formes simples faites par moi, chacune avec une part différente de parois et de remplissage. **Déjà faits.**
  - Petit : cube de 20 mm (le même que le premier essai, pour comparer).
  - Moyen : cylindre plein, 40 mm de diamètre, 40 mm de haut (surtout du remplissage).
  - Grand : tube de 80 mm de diamètre, parois de 5 mm, 100 mm de haut (surtout des parois, 500 couches).
- B : 3 de tes modèles (envoie-les-moi en STL ; je fais les fichiers).

**Q3. Les réglages ?**
- **A (Recommandé) :** la recommandation de SlicyWeb telle quelle. Pour les 3 modèles, c'est « Équilibré » : couches de 0,2 mm, 3 parois, 5 couches dessus, 4 dessous, remplissage 15 % gyroïde, jupe, pas de supports. Les 3 ont les mêmes réglages : **un seul profil de Cura à importer**.
- B : un autre preset (dis lequel ; je refais les fichiers).

**Q4. Ce que le réglage du calcul peut changer ?**
- **A (Recommandé) :** d'abord seulement les nombres qui existent : le facteur de vitesse (1,5) pour la durée, la largeur de ligne (× 1,1) pour le poids. Si ces nombres seuls ne suffisent pas à atteindre ± 20 %, j'ajoute un seul terme nouveau (par exemple un temps fixe par couche, pour le changement de couche et les déplacements) et je le dis dans le lot.
- B : seulement les nombres qui existent, jamais de terme nouveau.

**Q5. Si l'objectif de ± 20 % n'est pas atteint après le réglage ?**
- **A (Recommandé) :** je garde le meilleur réglage trouvé, j'écris les écarts mesurés dans les documents, et KI-032 reste ouvert « après la 1.0 ». L'affichage « ≈ » le dit déjà ; la 1.0 n'attend pas.
- B : la 1.0 attend que l'objectif soit atteint (d'autres mesures avec d'autres modèles).

**Q6. Garder la mesure dans les tests ?**
- **A (Recommandé) :** oui. Les 3 modèles et tes 6 nombres vont dans les tests. Un test vérifie que l'écart moyen avec Cura reste dans ± 20 %, pour qu'un changement futur ne casse pas la précision sans qu'on le voie.
- B : non, la mesure reste seulement écrite dans les documents.

**Q7. La clôture du sujet ?**
- **A (Recommandé) :** sans contrôle manuel. Tes 6 nombres sont la mesure, et le test de Q6 la garde. Le sujet se ferme avec le lot du réglage, après tes vérifications habituelles.
- B : un contrôle après le réglage, avec un de tes modèles (Cura contre SlicyWeb).

---

## 4. Mode d'emploi des 3 fichiers (si Q1 à Q3 : A)

Dans `fichiers-cura-ki032.zip` : `petit-cube-20.3mf`, `moyen-cylindre-40.3mf`, `grand-tube-80.3mf` et `mesure - SlicyWeb.curaprofile`.

**Une fois :**
1. Dans Cura, choisis l'imprimante « Biqu B1 » et le matériau « PLA générique ».
2. Préférences > Configurer Cura… > Profils > Importer : choisis `mesure - SlicyWeb.curaprofile`. Choisis ensuite le profil « mesure - SlicyWeb » dans les réglages d'impression. Ne change aucun autre réglage.

**Pour chaque fichier (3 fois) :**
1. Vide le plateau (Ctrl+D), puis Fichier > Ouvrir le(s) fichier(s)… et choisis le fichier.
2. Clique sur « Découper » et note la durée et le poids que Cura affiche.

**Réponse :** par exemple « tout A ; petit 0 h 20, 4 g ; moyen 1 h 05, 19 g ; grand 6 h 10, 92 g ».

Tu n'as pas besoin de noter les chiffres de SlicyWeb : je les ai déjà (même version, mêmes fichiers).
