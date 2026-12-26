# Notes de version de SlicyWeb

## SlicyWeb 1.2.0 {#v1.2.0}

Sortie en décembre 2026.

- Plus rien à régler dans le slicer : SlicyWeb donne à OrcaSlicer, Bambu Studio, PrusaSlicer et Cura tout ce dont chaque pièce a besoin ; dans le slicer, il ne reste qu'à découper. OrcaSlicer et Bambu Studio : un seul fichier de filament à importer, plus de profil de traitement. Cura : un profil par imprimante, filament et hauteur de couche, importé une seule fois (l'export dit quand le réimporter). PrusaSlicer : plus de valeurs à recopier à la main.
- Vos réglages ne sont pas modifiés : la fenêtre d'export dit ce que SlicyWeb ajoute dans votre slicer, où sauvegarder d'abord vos propres réglages, et montre les étapes dans un encadré.
- Supports ciblés : SlicyWeb trouve où chaque pièce a besoin d'un support (surplombs prononcés, et tout point qui commence dans le vide, même petit). Le bouton Supports les montre en vert ; un clic sur une zone l'ajoute ou la retire. Ils vont au slicer comme supports peints (bloqueurs dans Cura).
- Réglages experts, calculés pour chaque pièce : couture dans un coin ou à l'arrière, couches plus fines sur les pentes douces et les courbes, lissage d'un dessus plat, plus de murs là où une pièce est fine ou étroite, mur extérieur plus lent pour une petite pièce.
- Optimiser l'orientation regarde aussi les surfaces : moins de traces de support et de marches d'escalier, une grande face plate sur le plateau ou en haut, et les trous ronds verticaux pour une pièce mécanique.
- Vu par-dessous, le plateau devient transparent : on voit la face de dessous des pièces.
- Fichier > Importer… (Ctrl+I) ouvre ensemble les fichiers STL et 3MF.
- Profils d'imprimantes v1.4.0 : des valeurs ajoutées pour 17 imprimantes (vitesses, températures, matériaux conseillés par le fabricant), dont les Elegoo Neptune 4, les UltiMaker S, la BIQU B1 et la Snapmaker J1.
- Les projets sont enregistrés en WYPROJ 3.1.0 (vos supports) ; SlicyWeb 1.1.0 ne peut pas les ouvrir : installez la 1.2.0 sur chaque ordinateur que vous utilisez.

## SlicyWeb 1.1.0 {#v1.1.0}

Sortie en décembre 2026.

- SlicyWeb en ligne : SlicyWeb fonctionne aussi dans un navigateur sur ordinateur, sans l'installer, à l'adresse https://slicyweb.pages.dev/ (Chrome et Edge 137 ou plus récent ; Firefox 129 ou plus récent et Safari 17 ou plus récent, avec des limites). Le même programme : vos modèles et vos projets ne quittent jamais votre navigateur. Voir Aide > Manuel, SlicyWeb en ligne et Confidentialité.
- Une seule licence d'utilisation pour Windows et le site (version 2 du texte).
- Aide > À propos donne l'adresse de SlicyWeb en ligne.
- Actualiser les profils est plus rapide : quand les profils sont à jour, seules leurs listes sont lues ; les fichiers sont téléchargés 6 à la fois.

## SlicyWeb 1.0.1 {#v1.0.1}

Sortie en décembre 2026.

- Mise à jour des profils : SlicyWeb vérifie les profils avec une nouvelle clé de signature. Installez la 1.0.1 pour continuer à recevoir les nouveaux profils : SlicyWeb 1.0.0 les refuse et garde les profils qu'il a.
- Imprimantes : le type d'extrudeur est maintenant connu pour 12 imprimantes de plus (direct drive), d'après les pages de leurs fabricants : Bambu Lab P1S, Creality K2 et K2 Pro, Elegoo Neptune 4 et Neptune 4 Max, Raise3D Pro3 et Pro3 Plus, Snapmaker J1 et U1, Sovol SV06 ACE, SV08 MAX et Zero. Leur rétraction est exportée. Pour 12 imprimantes, le type d'extrudeur n'est toujours pas publié par le fabricant.
- Rechercher les mises à jour : quand deux recherches se terminent dans le désordre, la barre garde le résultat de la dernière demandée.

## SlicyWeb 1.0.0 {#v1.0.0}

Sortie en décembre 2026.

### Ce que fait SlicyWeb 1.0

SlicyWeb prépare vos impressions 3D avant le slicer. Vous choisissez votre imprimante, votre matériau et votre filament parmi des profils vérifiés, mis à jour par Internet et signés. Vous importez des modèles STL et 3MF, plateaux multiples compris, et vous les placez sur le plateau. SlicyWeb analyse chaque objet : surplombs, ponts, parois fines, stabilité et maillage. Il reconnaît le type d'objet et recommande pour chacun un préréglage et des réglages complets. Il estime la durée, le filament et le coût, et peut optimiser l'orientation, le temps et la matière. Vous pouvez changer chaque réglage et garder vos propres presets. SlicyWeb exporte le plateau vers Cura, OrcaSlicer, PrusaSlicer et Bambu Studio, avec les étapes à suivre dans le slicer. Les projets .wyproj gardent tout votre travail, avec une copie de secours en cas d'arrêt brutal. L'interface existe en anglais, en français et en hébreu.

### Limites connues

- Le programme d'installation n'est pas signé : Windows peut afficher « Windows a protégé votre ordinateur » (voir Aide > Documentation, « Installer SlicyWeb »).
- SlicyWeb 1.0 fonctionne sous Windows 10 et 11 (64 bits) seulement.
- Les estimations de durée, de filament et de coût sont indicatives ; le slicer donne les valeurs finales.
- Pour 24 imprimantes, le type d'extrudeur n'est pas publié par le fabricant : la rétraction n'est pas exportée, celle du slicer est gardée.
- PrusaSlicer : les réglages de tout le plateau sont à régler à la main (la liste est affichée après l'export).
- Les nouvelles versions ne s'installent pas toutes seules : SlicyWeb ouvre leur page de téléchargement.
