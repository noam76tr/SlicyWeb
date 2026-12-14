# SlicyWeb

SlicyWeb prepares your 3D prints before the slicer.

Choose your printer, your material and your filament, import your models, and SlicyWeb tells you how to print each one. Then it sends the plate to your slicer with the right settings.

## What SlicyWeb does

- **Printers, materials and filaments:** checked profiles, updated over the Internet and signed.
- **Import:** STL and 3MF models, several plates included, placed on the build plate.
- **Analysis:** overhangs, bridges, thin walls, stability and mesh of each object.
- **Recommendations:** the type of each object, a print preset and complete settings, which you can change; your own presets are kept.
- **Estimates:** time, filament and cost (indicative), and an optimization of the orientation, the time and the material.
- **Export:** to Cura, OrcaSlicer, PrusaSlicer and Bambu Studio, with the steps to follow in the slicer.
- **Projects:** `.wyproj` files keep all your work, with a recovery copy after a crash.
- **Languages:** English, French and Hebrew.

SlicyWeb sends no statistics and no crash report. It contacts only GitHub, to update the profiles and to look for a new version.

## Download and install

SlicyWeb 1.0 runs on **Windows 10 and 11, 64-bit**.

1. Download `SlicyWeb-Setup-<version>.exe` from the official page: <https://github.com/noam76tr/slicyweb-releases/releases>
2. Run it. Windows may show **"Windows protected your PC"**: the installer is not signed with a paid certificate yet. Click **More info**, check that the app is SlicyWeb-Setup, then **Run anyway**.
3. Accept the user licence, choose the folder, then **Install**. No administrator rights are needed.

New versions do not install by themselves: SlicyWeb shows a bar with a **Download** button that opens the page of the new version.

The full manual is inside the application: **Help > Documentation** (F1).

## Problems and questions

Open an issue on the official page: <https://github.com/noam76tr/slicyweb-releases/issues>. Paste the information given by **Help > About > Copy Information**.

## Licence

SlicyWeb is free to download and to use, for personal or professional use. Copying it to redistribute it, changing it, decompiling it or selling it is not allowed. The installed program is covered by the user licence shown in the installer and in **Help > About**. The source code in this repository is covered by [LICENSE.md](LICENSE.md): all rights reserved.

SlicyWeb is not affiliated with any printer manufacturer or slicer publisher. The names of the products are used only to say which products SlicyWeb works with.

## For developers

The documentation of the project is in [docs/](docs/). Start with [PASSATION.md](PASSATION.md) and [docs/03-development/DEVELOPER_MANUAL.md](docs/03-development/DEVELOPER_MANUAL.md).
