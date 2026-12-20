/**
 * SlicyWeb
 * Platform
 *
 * Where the window runs: the Windows version (Electron) or the online
 * version (a browser; lot 172, ADR-048). Read by the window only for what
 * it shows differently (decision 175):
 * - Q13 A: Recent Projects only where the browser can open a file of the
 *   computer again (File System Access: Chrome, Edge);
 * - Q14 A: the export is downloaded, no folder to show;
 * - Q16 A: the question of the browser when the tab is closed;
 * - Q23 A: no shortcut for New Project on the site (Ctrl+N belongs to
 *   the browser);
 * - Q20 A, Q29 A (lot 174): no search for a new version; Help > About
 *   names the browser.
 *
 * Based on:
 * - DECISIONS.md (ADR-048)
 * - GUI_SPEC.md (Online Version)
 */

/** The online version (window.slicyWeb of the web bridge) */
export function isWeb(): boolean {
  return globalThis.window?.slicyWeb?.platform === "web";
}

/** Files of the computer opened again later (recent projects) */
export function canReopenFiles(): boolean {
  const pickers = globalThis.window as
    { showOpenFilePicker?: unknown } | undefined;

  return !isWeb() || typeof pickers?.showOpenFilePicker === "function";
}

/** Browsers named by Help > About, in the order they are looked for */
const BROWSERS: [name: string, pattern: RegExp][] = [
  ["Edge", /\bEdg\/([\d.]+)/],
  ["Opera", /\bOPR\/([\d.]+)/],
  ["Firefox", /\bFirefox\/([\d.]+)/],
  // Also HeadlessChrome (a browser driven by a program)
  ["Chrome", /Chrome\/([\d.]+)/],
  ["Safari", /\bVersion\/([\d.]+).*\bSafari\//],
];

/**
 * The browser and its version for Help > About of the online version
 * (lot 174, decision 175 Q29 A), read in the user agent: "Edge 140.0.0.0";
 * "" when unknown
 */
export function browserVersion(
  userAgent: string = globalThis.navigator?.userAgent ?? "",
): string {
  for (const [name, pattern] of BROWSERS) {
    const match = pattern.exec(userAgent);

    if (match) {
      return `${name} ${match[1]}`;
    }
  }
  return "";
}
