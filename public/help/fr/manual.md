# Manuel de SlicyWeb

## Installer SlicyWeb {#install}

Téléchargez **SlicyWeb-Setup** depuis la page officielle de SlicyWeb (Aide > À propos donne son adresse), puis lancez-le.

Au premier lancement, Windows peut afficher **« Windows a protégé votre ordinateur »**. Le programme d'installation n'est pas encore signé par un certificat payant : ce message ne veut pas dire qu'il est dangereux.

1. Cliquez sur **Informations complémentaires**.
2. Vérifiez que l'application est bien **SlicyWeb-Setup**.
3. Cliquez sur **Exécuter quand même**.

Ensuite :

1. Lisez la licence d'utilisation, cochez **J'accepte les termes de la licence**, puis cliquez sur **Suivant**.
2. Choisissez le dossier d'installation (celui proposé convient), puis **Installer**.
3. SlicyWeb s'installe pour votre compte Windows seulement, sans droits d'administrateur. Un raccourci est créé sur le Bureau et dans le menu Démarrer.

Les fichiers de projet **.wyproj** s'ouvrent dans SlicyWeb par un double-clic. Si SlicyWeb est déjà ouvert, le projet s'ouvre dans la même fenêtre (SlicyWeb demande d'abord s'il faut enregistrer le projet en cours).

### Nouvelles versions

Au démarrage, SlicyWeb regarde au plus une fois par jour s'il existe une nouvelle version. Si oui, une barre en haut de la fenêtre l'annonce : **Télécharger** ouvre sa page dans le navigateur. Rien ne s'installe tout seul : lancez le nouveau programme d'installation, il remplace l'ancienne version et garde vos réglages. Aide > Rechercher les mises à jour fait la recherche tout de suite. Pour ne plus chercher au démarrage, décochez la case dans Édition > Préférences > Général.

### Désinstaller

Paramètres de Windows > Applications > SlicyWeb > Désinstaller. Vos réglages, vos imprimantes, vos filaments et vos presets sont gardés pour une prochaine installation. Vos projets ne sont jamais supprimés.

## Choisir l'imprimante et le filament {#printer}

Tout se règle dans l'onglet **Imprimante** du panneau Propriétés, à droite.

1. **Imprimante** : choisissez votre modèle dans la liste (ou menu Imprimante > Sélectionner une imprimante). Son volume d'impression, sa buse et ses limites s'affichent. Le plateau de la vue 3D prend sa taille.
2. **Matériau** : la famille de matière (PLA, PETG, ABS…).
3. **Filament** : la marque et le produit exact, si vous le connaissez. Les valeurs de son fabricant (températures, rétraction) sont utilisées pour les recommandations.

Votre imprimante n'est pas dans la liste ? Imprimante > Gérer les imprimantes : créez la vôtre, ou copiez une imprimante proche et changez ses valeurs. De même pour vos filaments : Filament > Gérer les filaments (avec leur prix au kg pour l'estimation des coûts).

SlicyWeb peut choisir de nouveau la dernière imprimante et le dernier filament au démarrage (Édition > Préférences > Général).

## Importer des modèles {#import}

Trois façons d'importer un fichier **STL** ou **3MF** :

- le bouton **Importer** de la barre d'outils ;
- Fichier > Importer… (Ctrl+I), qui montre ensemble les fichiers STL et 3MF ;
- un glisser-déposer des fichiers sur la vue 3D.

Plusieurs fichiers peuvent être importés ensemble. Chaque nouvel objet est posé à une place libre du plateau, à distance des autres (Édition > Préférences > Plateau). Les objets déjà placés ne bougent pas.

Un fichier 3MF qui contient **plusieurs plateaux** ouvre une fenêtre : cochez les plateaux à importer. Chaque plateau garde la disposition de ses objets.

### Placer les objets

- Cliquez sur un objet pour le sélectionner ; Ctrl+clic en ajoute ou en retire un ; Ctrl+A sélectionne tout.
- Glissez un objet pour le déplacer. **G**, **R** et **S** choisissent Déplacer, Pivoter ou Échelle ; les poignées agissent sur un seul axe.
- Les valeurs exactes se tapent dans l'onglet **Objet** (section Transformation).
- **A** (Édition > Ranger) range tous les objets sur le plateau.
- Le clic droit sur un objet ouvre son menu : Renommer, Dupliquer, Supprimer, Masquer, Verrouiller, Préréglage…

Quand la vue passe sous le plateau (Affichage > Dessous, ou en tournant la vue), le plateau devient transparent : on voit la face de dessous des pièces.

Un objet qui dépasse du volume d'impression est signalé en bas de la fenêtre. Voir aussi [les raccourcis clavier](#shortcuts).

## Lire l'analyse et les recommandations {#analysis}

Après l'import, SlicyWeb analyse chaque objet. Sélectionnez un objet pour voir les résultats.

### Onglet Objet, section Analyse

- **Dimensions**, volume et surface.
- **Maillage** : un maillage non fermé (des trous) rend le volume et l'épaisseur des parois approximatifs. Réparez le modèle si possible.
- **Surplombs** : les faces trop penchées, qui demandent des supports. Affichage > Afficher les surplombs les colore en rouge dans la vue 3D.
- **Ponts**, **parois fines** et **stabilité** (risque que l'objet bascule pendant l'impression).

### Onglet Réglages

- **Préréglage d'impression** : choisi automatiquement selon le type d'objet (figurine, pièce mécanique, vase…), ou choisi par vous pour chaque objet.
- **Recommandations** : hauteur de couche, parois, remplissage, supports, adhérence, températures, ventilateur, vitesses et rétraction, avec les avertissements utiles. Chaque valeur peut être changée ; la valeur changée est marquée et peut être remise.
- **Estimation** : durée, poids et longueur de filament, coût. Ce sont des estimations indicatives (signe ≈) : le slicer donne les valeurs finales.

### Supports

SlicyWeb choisit où vont les supports : les faces penchées de plus de 60 degrés et, toujours, les points qui commencent en l'air (le bout d'un doigt, une pointe tournée vers le bas). Le bouton **Supports** au-dessus de la vue 3D (ou Affichage > Afficher les supports) les montre : en vert ce qui sera supporté, en rouge un surplomb laissé sans support. Cliquez une zone sur la pièce pour ajouter ou retirer son support ; **Revenir aux zones de SlicyWeb** (onglet Réglages, Recommandations) annule vos corrections. Après une rotation ou une mise à l'échelle, les zones sont recalculées et vos corrections ne s'appliquent plus. L'export donne ces zones au slicer : OrcaSlicer, Bambu Studio et PrusaSlicer mettent des supports seulement là ; Cura utilise ses propres supports, avec des bloqueurs sur les zones laissées sans support.

### Optimiser

- Outils > Optimiser l'orientation : cherche la position qui demande le moins de supports et reste stable. Elle regarde aussi les surfaces : le moins de traces de support et de marches d'escalier sur les pentes douces, une grande face plate posée sur le plateau ou en haut. Pour une **Pièce mécanique** (Type d'objet), elle préfère les trous ronds verticaux : ils sortent ronds. Un objet verrouillé ne bouge pas.
- Outils > Optimiser le temps et la matière : propose des réglages plus rapides ou plus économes, avec leurs chiffres estimés. Choisissez-en un, puis **Appliquer**.

Toutes ces actions s'annulent avec Ctrl+Z.

## Exporter vers le slicer {#export}

SlicyWeb ne tranche pas les modèles : il prépare le travail pour votre slicer. Fichier > Exporter vers le slicer… (Ctrl+E) ouvre la fenêtre d'export.

1. Choisissez le slicer : **Cura**, **OrcaSlicer**, **PrusaSlicer** ou **Bambu Studio**.
2. Vérifiez la liste des objets et leurs réglages. Ce qui empêche l'export est indiqué en haut (par exemple un objet hors du volume : utilisez Édition > Ranger).
3. Cliquez sur **Exporter…** et choisissez le dossier et le nom du fichier.
4. Suivez les étapes affichées pour ce slicer. **Afficher dans le dossier** ouvre le dossier des fichiers écrits.

Ce qui est écrit :

- **Cura** : un fichier 3MF avec les objets et leurs propres réglages, et le profil Cura de cette imprimante, ce filament et cette hauteur de couche (par exemple « SlicyWeb BIQU B1 PLA 0.20 »), avec les réglages de tout le plateau. Importez-le une fois ; le rapport dit quand ses valeurs ont changé et qu'il faut l'importer de nouveau.
- **OrcaSlicer** et **Bambu Studio** : un fichier 3MF avec les objets et leurs propres réglages, et à côté un profil de filament, le seul fichier à importer. Choisissez les réglages nommés dans le rapport (ou d'autres réglages de l'imprimante) : chaque objet apporte sa hauteur de couche, ses parois, son remplissage et ses supports.
- **PrusaSlicer** : un fichier 3MF avec les objets et leurs propres réglages. Les réglages de tout le plateau (températures, ventilateur, rétraction, déplacement, jupe) sont ceux des profils d'imprimante et de filament de PrusaSlicer nommés dans le rapport : rien à recopier à la main.

Les objets masqués ne sont pas exportés. Quand des objets du même plateau ont des réglages différents qui valent pour tout le plateau (température, hauteur de couche dans Cura…), SlicyWeb le dit et indique la valeur choisie.

### Plusieurs filaments

Avec une imprimante qui accepte plusieurs filaments (AMS, CFS, plusieurs têtes…), ajoutez-les dans l'onglet Imprimante, section **Filaments du projet** : **Ajouter un filament**, puis sa couleur et son matériau. Le filament 1 est celui des sections Matériau et Filament. Donnez ensuite un filament à chaque objet : onglet Objet, section **Filament**, ou clic droit > **Filament**. Un fichier 3MF d'OrcaSlicer, de Bambu Studio ou de PrusaSlicer garde ses pièces et leurs filaments ; chaque pièce se choisit dans la liste **Pièces** de l'onglet Objet. Chaque objet et chaque pièce s'affichent de la couleur de leur filament.

À l'export : OrcaSlicer et Bambu Studio reçoivent un profil de filament par filament, avec sa couleur (importez-les tous ensemble) ; PrusaSlicer demande l'imprimante avec MMU3 ou plusieurs têtes ; Cura donne un filament à chaque objet seulement sur une imprimante à deux têtes (UltiMaker S5 à S8, Factor 4 Plus), sinon tout le plateau part avec le filament 1. Le rapport dit quel filament choisir pour chaque emplacement. Dans OrcaSlicer et Bambu Studio, ouvrez d'abord le projet, puis choisissez pour chaque ligne de la liste Filament, la 1 comprise, le profil exact donné par le rapport. Si le slicer dit qu'une plaque « n'est pas recommandée » pour un filament et demande une température de plateau différente de zéro, une ligne a encore un profil d'usine : choisissez son profil SlicyWeb. À l'ouverture, le slicer donne aux lignes ses propres couleurs : les couleurs de l'objet ne sont justes qu'après le choix du profil SlicyWeb de chaque ligne.

### Couleurs peintes d'un 3MF

Un fichier 3MF peint dans OrcaSlicer, Bambu Studio ou PrusaSlicer garde sa peinture : chaque couleur peinte devient un filament du projet, avec la couleur et le matériau que le fichier donne. Les couleurs du standard 3MF (couleur d'un objet ou d'un triangle) sont lues de la même façon quand le fichier n'a pas de peinture de slicer : la couleur la plus utilisée devient le filament de l'objet, les autres sont peintes. Les faces peintes s'affichent de la couleur de leur filament quand l'objet n'est pas sélectionné ; un triangle peint finement s'affiche de sa couleur principale. SlicyWeb ne permet pas de peindre : la peinture se fait dans le slicer.

À l'export, OrcaSlicer, Bambu Studio et PrusaSlicer reçoivent la peinture telle quelle. Cura ne lit pas la peinture : l'objet part avec son filament seulement, et le rapport le dit. Si vous supprimez un filament du projet, ses faces peintes passent au filament 1.

### Réglages experts

Pour chaque objet, SlicyWeb ajoute des réglages calculés sur sa forme, listés dans le rapport sous « Réglages experts » :

- **Couture** : dans un coin pour une pièce mécanique, à l'arrière pour une figurine, un vase ou un objet décoratif, avec un **joint en biseau** (sauf Bambu Studio, qui n'a pas ce réglage).
- **Hauteur de couche variable** : des couches plus fines sur les pentes douces et les arrondis (OrcaSlicer, Bambu Studio, PrusaSlicer ; dans Cura, les couches adaptatives seulement quand tous les objets du plateau en ont, avec un profil à part dont le nom finit par « adaptive »). Avec des supports en arbre, OrcaSlicer et Bambu Studio reçoivent le style d'arbre « Tree Hybrid », car les slicers refusent les couches variables avec les supports organiques ; PrusaSlicer, dont le seul arbre est organique, garde ses supports et n'a pas de couches variables pour cette pièce.
- **Lissage du dessus** : quand le dessus plat couvre au moins 15 % de l'emprise ; jamais pour une figurine.
- **Murs renforcés** : 2 murs de plus là où l'objet est fin ou étroit (dans Cura, sur tout l'objet).
- **Petite pièce** : mur extérieur deux fois plus lent quand la pièce est petite ou ses couches très courtes.
- **Mur extérieur précis** (OrcaSlicer) pour une pièce mécanique.

### Vos réglages ne sont pas modifiés

Avant les étapes, la fenêtre rappelle ce que SlicyWeb ajoute dans le slicer : un profil à son nom (OrcaSlicer, Bambu Studio, Cura), ou aucun profil (PrusaSlicer). Vos profils restent tels quels : OrcaSlicer et Bambu Studio demandent avant de remplacer une configuration du même nom (celle d'un export SlicyWeb précédent), Cura ne remplace jamais un profil existant. Par prudence, sauvegardez vos réglages avant l'import, avec le menu indiqué dans la fenêtre.

## Enregistrer et rouvrir un projet {#project}

Un projet **.wyproj** garde les objets, leur place, leurs réglages, l'imprimante, le matériau et le filament.

- Fichier > Enregistrer le projet (Ctrl+S), Enregistrer sous (Ctrl+Maj+S).
- Fichier > Ouvrir un projet (Ctrl+O), Projets récents, ou un double-clic sur le fichier dans Windows.
- Fichier > Nouveau projet (Ctrl+N) vide la scène.

Le titre de la fenêtre montre un point (•) quand le projet a des modifications non enregistrées. Avant de fermer ou d'ouvrir un autre projet, SlicyWeb demande s'il faut les enregistrer.

### Après un arrêt brutal

Pendant que vous travaillez, SlicyWeb garde toutes les 5 minutes une copie de secours du projet modifié, dans son propre dossier (jamais dans votre fichier). Après une panne de courant ou un plantage, SlicyWeb affiche au démarrage **« SlicyWeb ne s'est pas fermé normalement »** :

- **Récupérer** rouvre le projet tel qu'il était à la dernière copie ; enregistrez-le ensuite avec Ctrl+S.
- **Ignorer** supprime la copie.

L'intervalle de la copie, ou son arrêt, se règle dans Édition > Préférences > Projet.

## Profils et préférences {#profiles}

### Actualiser les profils

Les profils d'imprimantes, de matériaux et de filaments viennent du dépôt officiel de SlicyWeb. Imprimante > Actualiser les profils télécharge la dernière version ; SlicyWeb vérifie sa signature avant de l'utiliser. Sans Internet, les profils actuels sont gardés. La vérification automatique au démarrage se règle dans Édition > Préférences > Général.

### Importer et exporter vos profils

Fichier > Exporter des profils… écrit dans un fichier vos imprimantes, vos filaments et vos presets cochés (par exemple pour un autre ordinateur). Fichier > Importer des profils… les lit : pour un profil qui existe déjà, choisissez de garder les deux ou de remplacer.

### Bibliothèque de presets

Dans l'onglet Réglages, **Enregistrer comme preset…** garde les réglages de l'objet sous un nom, pour les réutiliser sur d'autres objets et d'autres projets. Outils > Gérer les presets… permet de les renommer et de les supprimer.

### Préférences

Édition > Préférences (Ctrl+,) a quatre pages :

- **Général** : langue, choix de la dernière imprimante et du dernier filament au démarrage, recherche automatique des profils et des nouvelles versions.
- **Plateau** : espace entre les objets.
- **Coûts** : devise, prix de l'électricité, puissance de l'imprimante.
- **Projet** : copie de secours automatique et son intervalle.

Chaque valeur est gardée dès qu'elle est changée. Le menu Langue change aussi la langue : anglais, français ou hébreu.

## Raccourcis clavier {#shortcuts}

### Projet

- **Ctrl+N** : nouveau projet
- **Ctrl+O** : ouvrir un projet
- **Ctrl+I** : importer des modèles
- **Ctrl+S** : enregistrer ; **Ctrl+Maj+S** : enregistrer sous
- **Ctrl+E** : exporter vers le slicer

### Édition

- **Ctrl+Z** : annuler ; **Ctrl+Y** ou **Ctrl+Maj+Z** : rétablir
- **Ctrl+D** : dupliquer ; **Suppr** : supprimer
- **A** : ranger les objets
- **Ctrl+A** : tout sélectionner ; **Échap** : tout désélectionner
- **Ctrl+,** : préférences

### Objets et vue

- **G**, **R**, **S** : déplacer, pivoter, mettre à l'échelle
- **F2** : renommer l'objet sélectionné
- **H** : masquer ou réafficher ; **Alt+H** : tout réafficher
- **Origine** : réinitialiser la vue
- **Maj+F10** ou la touche Menu : menu de la sélection

### Aide

- **F1** : ce manuel

## SlicyWeb en ligne {#online}

SlicyWeb fonctionne aussi dans un navigateur sur ordinateur, sans l'installer, à l'adresse **https://slicyweb.pages.dev/** (Aide > À propos de la version Windows donne cette adresse) : Chrome ou Edge 137 ou plus récent, Firefox 129 ou plus récent, Safari 17 ou plus récent. C'est le même programme que pour Windows ; ces points diffèrent :

- À la première visite, lisez la licence d'utilisation et cliquez sur **J'accepte**. Elle n'est redemandée que si la licence change.
- Chrome et Edge : Enregistrer et Ouvrir utilisent les fenêtres de Windows, et Fichier > Projets récents rouvre vos projets (le navigateur demande l'autorisation).
- Firefox et Safari : Enregistrer télécharge le projet dans votre dossier Téléchargements, un nouveau fichier à chaque enregistrement ; rouvrez-le avec Fichier > Ouvrir un projet. Il n'y a pas de liste de projets récents.
- L'export télécharge les fichiers pour le slicer dans votre dossier Téléchargements.
- SlicyWeb ne peut être ouvert que dans un seul onglet. Dans un autre onglet, **Utiliser ici** l'y déplace.
- Vos préférences, vos propres profils et la copie de secours restent dans ce navigateur, pour l'adresse du site. Un autre navigateur ou une autre adresse démarre vide.
- Pas de recherche de nouvelles versions : quand une nouvelle version est en ligne, SlicyWeb vous demande de recharger la page.
- Aide > À propos montre le navigateur et sa version, et un lien pour télécharger SlicyWeb pour Windows.

## Confidentialité {#privacy}

- SlicyWeb en ligne fonctionne entièrement dans votre navigateur. Vos modèles, vos projets et vos réglages ne sont jamais envoyés à un serveur.
- SlicyWeb n'a ni compte, ni publicité, ni statistiques d'utilisation.
- Sur Internet, le site lit seulement les profils à jour (Actualiser les profils), dans le dépôt public de profils de SlicyWeb sur GitHub.
- Le site est hébergé par Cloudflare (Cloudflare Pages). Comme pour tout site, Cloudflare reçoit l'adresse (IP) de l'ordinateur qui charge les pages et peut la garder dans ses journaux ; sa politique de confidentialité : https://www.cloudflare.com/privacypolicy/. SlicyWeb n'en lit rien et n'a aucune statistique de visites.
- Pour effacer ce que SlicyWeb garde dans le navigateur : dans les paramètres du navigateur, supprimez les données du site (cookies et données de site) pour son adresse. Vos préférences, vos propres profils, la copie de secours et l'acceptation de la licence sont effacés ; les projets enregistrés dans vos dossiers restent.

## Questions fréquentes {#faq}

### SlicyWeb remplace-t-il mon slicer ?

Non. SlicyWeb analyse les modèles et recommande les réglages, puis les exporte vers votre slicer, qui tranche le modèle et produit le G-code. Voir [Exporter vers le slicer](#export).

### Pourquoi Windows dit-il « Windows a protégé votre ordinateur » ?

Parce que le programme d'installation n'est pas signé par un certificat. Voir [Installer SlicyWeb](#install).

### La durée estimée diffère de celle de mon slicer. Est-ce normal ?

Oui. Les estimations de SlicyWeb sont indicatives : le slicer calcule les trajets exacts. L'écart reste en général sous 20 %.

### L'export dit que la rétraction n'est pas exportée : pourquoi ?

Le fabricant ne publie pas le type d'extrudeur de cette imprimante. La valeur de rétraction de votre slicer est gardée. Vous pouvez donner le type d'extrudeur dans Imprimante > Gérer les imprimantes (copie de l'imprimante).

### Où sont mes réglages ?

Dans le dossier SlicyWeb de votre profil Windows (%APPDATA%\SlicyWeb). Vos projets sont là où vous les enregistrez.

### SlicyWeb envoie-t-il des données ?

Non. SlicyWeb lit seulement sur Internet les profils à jour et l'existence d'une nouvelle version. Il n'envoie ni vos fichiers ni des statistiques d'utilisation. En ligne, voir [Confidentialité](#privacy).

### Aide > Rechercher les mises à jour dit « Aucune version de SlicyWeb publiée »

Aucune version n'est encore publiée sur la page officielle. Réessayez plus tard.

### Comment poser une question ou signaler un problème ?

Sur la page officielle de SlicyWeb (Aide > À propos). Joignez les informations données par **Copier les informations** dans Aide > À propos.
