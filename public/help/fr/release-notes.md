# Notes de version de SlicyWeb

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
