# SlicyWeb Manual

## Install SlicyWeb {#install}

Download **SlicyWeb-Setup** from the official page of SlicyWeb (Help > About gives its address), then run it.

At the first start, Windows may show **"Windows protected your PC"**. The installer is not yet signed with a paid certificate: this message does not mean that it is dangerous.

1. Click **More info**.
2. Check that the app is **SlicyWeb-Setup**.
3. Click **Run anyway**.

Then:

1. Read the user licence, check **I accept the terms of the License Agreement**, then click **Next**.
2. Choose the installation folder (the one proposed is fine), then **Install**.
3. SlicyWeb is installed for your Windows account only, without administrator rights. A shortcut is created on the Desktop and in the Start menu.

**.wyproj** project files open in SlicyWeb with a double-click. If SlicyWeb is already open, the project opens in the same window (SlicyWeb first asks whether to save the current project).

### New versions

At start, SlicyWeb looks at most once a day for a new version. If there is one, a bar at the top of the window says so: **Download** opens its page in the browser. Nothing installs by itself: run the new installer, it replaces the old version and keeps your settings. Help > Check For Updates searches right away. To stop the search at start, clear the check box in Edit > Preferences > General.

### Uninstall

Windows Settings > Apps > SlicyWeb > Uninstall. Your settings, printers, filaments and presets are kept for a next installation. Your projects are never deleted.

## Choose the printer and the filament {#printer}

Everything is set in the **Printer** tab of the Properties panel, on the right.

1. **Printer**: choose your model in the list (or Printer > Select Printer). Its build volume, nozzle and limits are shown. The plate of the 3D view takes its size.
2. **Material**: the family of material (PLA, PETG, ABS…).
3. **Filament**: the brand and the exact product, if you know it. The values of its manufacturer (temperatures, retraction) are used for the recommendations.

Your printer is not in the list? Printer > Manage Printers: create yours, or copy a similar printer and change its values. The same for your filaments: Filament > Manage Filaments (with their price per kg for the cost estimate).

SlicyWeb can choose the last printer and the last filament again at start (Edit > Preferences > General).

## Import models {#import}

Three ways to import an **STL** or **3MF** file:

- the **Import** button of the toolbar;
- File > Import… (Ctrl+I), which shows the STL and 3MF files together;
- a drag and drop of the files onto the 3D view.

Several files can be imported together. Each new object is placed on a free place of the plate, away from the others (Edit > Preferences > Plate). The objects already placed do not move.

A 3MF file that holds **several plates** opens a window: check the plates to import. Each plate keeps the layout of its objects.

### Place the objects

- Click an object to select it; Ctrl+click adds or removes one; Ctrl+A selects all.
- Drag an object to move it. **G**, **R** and **S** choose Move, Rotate or Scale; the handles act on one axis.
- Exact values are typed in the **Object** tab (Transform section).
- **A** (Edit > Arrange) arranges all the objects on the plate.
- A right-click on an object opens its menu: Rename, Duplicate, Delete, Hide, Lock, Preset…

When the view goes under the plate (View > Bottom, or by turning the view), the plate becomes transparent: you see the face underneath the parts.

An object outside the build volume is reported at the bottom of the window. See also [the keyboard shortcuts](#shortcuts).

## Read the analysis and the recommendations {#analysis}

After the import, SlicyWeb analyzes each object. Select an object to see the results.

### Object tab, Analysis section

- **Dimensions**, volume and surface.
- **Mesh**: a mesh that is not closed (holes) makes the volume and the wall thickness approximate. Repair the model if you can.
- **Overhangs**: the faces that lean too much and need supports. View > Show Overhangs colors them red in the 3D view.
- **Bridges**, **thin walls** and **stability** (risk that the object tips over during the print).

### Settings tab

- **Print Preset**: chosen automatically from the type of object (figurine, mechanical part, vase…), or chosen by you for each object.
- **Recommendations**: layer height, walls, infill, supports, adhesion, temperatures, fan, speeds and retraction, with the useful warnings. Each value can be changed; a changed value is marked and can be reset.
- **Estimation**: time, weight and length of filament, cost. These are indicative estimates (sign ≈): the slicer gives the final values.

### Supports

SlicyWeb chooses where the supports go: the faces that lean more than 60 degrees and the points that start in the air (the tip of a finger, a point turned down), always. The **Supports** button above the 3D view (or View > Show Supports) shows them: green will be supported, red is an overhang left without support. Click a zone on the object to add or remove its support; **Back to the zones of SlicyWeb** (Settings tab, Recommendations) cancels your changes. After a rotation or a scale, the zones are computed again and your changes no longer apply. The export gives these zones to the slicer: OrcaSlicer, Bambu Studio and PrusaSlicer put supports only there; Cura uses its own supports, with blockers on the zones left without support.

### Optimize

- Tools > Optimize Orientation: looks for the position that needs the fewest supports and stays stable. It also looks at the surfaces: the fewest support marks and stair steps on gentle slopes, a large flat face on the plate or at the top. For a **Mechanical Part** (Object type), it prefers vertical round holes: they come out round. A locked object does not move.
- Tools > Optimize Time And Material: proposes faster or more economical settings, with their estimated figures. Choose one, then **Apply**.

All these actions are undone with Ctrl+Z.

## Export to the slicer {#export}

SlicyWeb does not slice the models: it prepares the work for your slicer. File > Export To Slicer… (Ctrl+E) opens the export window.

1. Choose the slicer: **Cura**, **OrcaSlicer**, **PrusaSlicer** or **Bambu Studio**.
2. Check the list of the objects and their settings. What stops the export is shown at the top (for example an object outside the volume: use Edit > Arrange).
3. Click **Export…** and choose the folder and the name of the file.
4. Follow the steps shown for this slicer. **Show in folder** opens the folder of the files written.

What is written:

- **Cura**: a 3MF file with the objects and their own settings, and the Cura profile of this printer, this filament and this layer height (for example “SlicyWeb BIQU B1 PLA 0.20”), with the settings of the whole plate. Import it once; the report says when its values changed and it must be imported again.
- **OrcaSlicer** and **Bambu Studio**: a 3MF file with the objects and their own settings, and next to it a filament profile, the only file to import. Choose the process named in the report (or another process of the printer): each object brings its own layer height, walls, infill and supports.
- **PrusaSlicer**: a 3MF file with the objects and their own settings. The settings of the whole plate (temperatures, fan, retraction, travel, skirt) are those of the printer and filament profiles of PrusaSlicer named in the report: nothing to copy by hand.

Hidden objects are not exported. When objects of the same plate have different settings that apply to the whole plate (temperature, layer height in Cura…), SlicyWeb says so and gives the value used.

### Several filaments

With a printer that takes several filaments (AMS, CFS, several heads…), add them in the Printer tab, section **Filaments of the project**: **Add a filament**, then its color and its material. Filament 1 is the one of the Material and Filament sections. Then give each object a filament: Object tab, section **Filament**, or right click > **Filament**. A 3MF file of OrcaSlicer, Bambu Studio or PrusaSlicer keeps its parts and their filaments; each part is chosen in the list **Parts** of the Object tab. Each object and each part is shown in the color of its filament.

At the export: OrcaSlicer and Bambu Studio get one filament profile per filament, with its color (import them all together); PrusaSlicer needs the printer with MMU3 or several heads; Cura gives each object a filament only on a printer with two heads (UltiMaker S5 to S8, Factor 4 Plus), otherwise the whole plate goes with filament 1. The report says which filament to choose for each slot. In OrcaSlicer and Bambu Studio, open the project first, then choose for each line of the Filament list, line 1 included, the exact profile the report gives. If the slicer says a plate “is not suggested” for a filament and asks for a bed temperature that is not zero, a line still has a factory profile: choose its SlicyWeb profile. When the project opens, the slicer gives the lines its own colors: the colors of the object are right only after the SlicyWeb profile of each line is chosen.

### Painted colors of a 3MF

A 3MF file painted in OrcaSlicer, Bambu Studio or PrusaSlicer keeps its paint: each painted color becomes a filament of the project, with the color and the material the file gives. The colors of the 3MF standard (color of an object or of a triangle) are read the same way when the file has no paint of a slicer: the most used color becomes the filament of the object, the others are painted. The painted faces are shown in the color of their filament when the object is not selected; a finely painted triangle is shown in its main color. SlicyWeb does not paint: painting is done in the slicer.

At the export, OrcaSlicer, Bambu Studio and PrusaSlicer get the paint as it is. Cura does not read paint: the object goes with its filament only, and the report says so. If you remove a filament of the project, its painted faces go to filament 1.

### Expert settings

For each object, SlicyWeb adds settings computed from its shape, listed in the report under “Expert settings”:

- **Seam**: in a corner for a mechanical part, at the back for a figurine, a vase or a decorative object, with a **scarf joint** (except Bambu Studio, which has no such setting).
- **Variable layer height**: thinner layers on gentle slopes and curves (OrcaSlicer, Bambu Studio, PrusaSlicer; in Cura, the adaptive layers only when every object of the plate has them, with a profile of its own whose name ends with “adaptive”). With tree supports, OrcaSlicer and Bambu Studio get the tree style “Tree Hybrid”, because the slicers refuse variable layers with organic supports; PrusaSlicer, whose only tree is organic, keeps its supports and has no variable layers for that part.
- **Ironing of the top**: when the flat top covers at least 15 % of the footprint; never for a figurine.
- **Stronger walls**: 2 more walls where the object is thin or narrow (in Cura, on the whole object).
- **Small part**: the outer wall twice slower when the part is small or its layers very short.
- **Precise outer wall** (OrcaSlicer) for a mechanical part.

### Your settings are not changed

Before the steps, the window reminds what SlicyWeb adds in the slicer: a profile in its own name (OrcaSlicer, Bambu Studio, Cura), or no profile (PrusaSlicer). Your profiles stay as they are: OrcaSlicer and Bambu Studio ask before replacing a config with the same name (the one from a previous SlicyWeb export), Cura never replaces an existing profile. To be safe, save your settings before the import, with the menu shown in the window.

## Save and reopen a project {#project}

A **.wyproj** project keeps the objects, their place, their settings, the printer, the material and the filament.

- File > Save Project (Ctrl+S), Save As (Ctrl+Shift+S).
- File > Open Project (Ctrl+O), Recent Projects, or a double-click on the file in Windows.
- File > New Project (Ctrl+N) empties the scene.

The title of the window shows a dot (•) when the project has unsaved changes. Before closing or opening another project, SlicyWeb asks whether to save them.

### After a crash

While you work, SlicyWeb keeps every 5 minutes a recovery copy of the modified project, in its own folder (never in your file). After a power cut or a crash, SlicyWeb shows at start **"SlicyWeb did not close normally"**:

- **Recover** opens the project as it was at the last copy; then save it with Ctrl+S.
- **Ignore** deletes the copy.

The interval of the copy, or turning it off, is set in Edit > Preferences > Project.

## Profiles and preferences {#profiles}

### Refresh the profiles

The printer, material and filament profiles come from the official repository of SlicyWeb. Printer > Refresh Profiles downloads the latest version; SlicyWeb checks its signature before using it. Without Internet, the current profiles are kept. The automatic check at start is set in Edit > Preferences > General.

### Import and export your profiles

File > Export Profiles… writes the printers, filaments and presets you check into a file (for example for another computer). File > Import Profiles… reads them: for a profile that already exists, choose to keep both or to replace.

### Preset library

In the Settings tab, **Save as preset…** keeps the settings of the object under a name, to use them again on other objects and other projects. Tools > Manage Presets… renames and deletes them.

### Preferences

Edit > Preferences (Ctrl+,) has four pages:

- **General**: language, the last printer and filament chosen again at start, automatic check of the profiles and of new versions.
- **Plate**: space between objects.
- **Costs**: currency, electricity price, power of the printer.
- **Project**: automatic recovery copy and its interval.

Each value is kept as soon as it is changed. The Language menu also changes the language: English, French or Hebrew.

## Keyboard shortcuts {#shortcuts}

### Project

- **Ctrl+N**: new project
- **Ctrl+O**: open a project
- **Ctrl+I**: import models
- **Ctrl+S**: save; **Ctrl+Shift+S**: save as
- **Ctrl+E**: export to the slicer

### Edit

- **Ctrl+Z**: undo; **Ctrl+Y** or **Ctrl+Shift+Z**: redo
- **Ctrl+D**: duplicate; **Del**: delete
- **A**: arrange the objects
- **Ctrl+A**: select all; **Esc**: deselect all
- **Ctrl+,**: preferences

### Objects and view

- **G**, **R**, **S**: move, rotate, scale
- **F2**: rename the selected object
- **H**: hide or unhide; **Alt+H**: unhide all
- **Home**: reset the view
- **Shift+F10** or the Menu key: menu of the selection

### Help

- **F1**: this manual

## SlicyWeb online {#online}

SlicyWeb also works in a browser on a computer, without installing it, at **https://slicyweb.pages.dev/** (Help > About in the Windows version gives this address): Chrome or Edge 137 or later, Firefox 129 or later, Safari 17 or later. It is the same program as for Windows; these points differ:

- At the first visit, read the user licence and click **I accept**. It is asked again only if the licence changes.
- Chrome and Edge: Save and Open use the windows of Windows, and File > Recent Projects reopens your projects (the browser asks for the permission).
- Firefox and Safari: Save downloads the project to your Downloads folder, a new file at each save; open it again with File > Open Project. There is no list of recent projects.
- Export downloads the files for the slicer to your Downloads folder.
- SlicyWeb can be open in one tab only. In another tab, **Use here** moves it there.
- Your preferences, your own profiles and the recovery copy stay in this browser, for the address of the site. Another browser or another address starts empty.
- No search for new versions: when a new version is online, SlicyWeb asks you to reload the page.
- Help > About shows the browser and its version, and a link to download SlicyWeb for Windows.

## Privacy {#privacy}

- SlicyWeb online runs entirely in your browser. Your models, your projects and your settings are never sent to a server.
- SlicyWeb has no account, no advertising and no usage statistics.
- On the Internet, the site only reads the updated profiles (Refresh Profiles), from the public profile repository of SlicyWeb on GitHub.
- The site is hosted by Cloudflare (Cloudflare Pages). Like any website, Cloudflare receives the address (IP) of the computer that loads the pages, and can keep it in its logs; its privacy policy: https://www.cloudflare.com/privacypolicy/. SlicyWeb reads nothing of them and has no statistics of visits.
- To erase what SlicyWeb keeps in the browser: in the settings of the browser, delete the data of the site (cookies and site data) for its address. Your preferences, your own profiles, the recovery copy and the acceptance of the licence are erased; the projects saved in your folders stay.

## Frequently asked questions {#faq}

### Does SlicyWeb replace my slicer?

No. SlicyWeb analyzes the models and recommends the settings, then exports them to your slicer, which slices the model and makes the G-code. See [Export to the slicer](#export).

### Why does Windows say "Windows protected your PC"?

Because the installer is not signed with a certificate. See [Install SlicyWeb](#install).

### The estimated time differs from my slicer. Is that normal?

Yes. The estimates of SlicyWeb are indicative: the slicer computes the exact paths. The gap usually stays under 20 %.

### The export says that the retraction is not exported: why?

The manufacturer does not publish the type of extruder of this printer. The retraction value of your slicer is kept. You can give the type of extruder in Printer > Manage Printers (copy of the printer).

### Where are my settings?

In the SlicyWeb folder of your Windows profile (%APPDATA%\SlicyWeb). Your projects are where you save them.

### Does SlicyWeb send data?

No. SlicyWeb only reads on the Internet the updated profiles and whether a new version exists. It sends neither your files nor usage statistics. Online, see [Privacy](#privacy).

### Help > Check For Updates says "No version of SlicyWeb published"

No version is published on the official page yet. Try again later.

### How do I ask a question or report a problem?

On the official page of SlicyWeb (Help > About). Add the information given by **Copy Information** in Help > About.
