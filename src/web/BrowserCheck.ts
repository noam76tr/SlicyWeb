/**
 * SlicyWeb
 * Browser Check (online version)
 *
 * What the online version needs before it starts (lot 171, ADR-048;
 * decision 175 Q2 A, Q9 A, Q10 A). When something is missing, the site
 * shows a page and does not start half way.
 * - "device": no mouse or trackpad (a phone or a tablet): SlicyWeb needs a
 *   computer (Q2 A);
 * - "browser": a part needed is missing: a secure page (HTTPS), WebGL 2
 *   (3D view), IndexedDB (data of the user), Web Locks (one tab at a time),
 *   module workers and structuredClone, or the Ed25519 signature of Web
 *   Crypto (profile repository). Chrome and Edge 137, Firefox 129 and
 *   Safari 17 have them all (Q9 A).
 * The names of what is missing are given for the console; the page shows
 * only the supported browsers.
 *
 * Based on:
 * - DECISIONS.md (ADR-048)
 * - SECURITY_SPEC.md (Profile Repository Integrity, Online Version)
 */

import { PROFILE_SIGNING_KEY } from "../constants/ProfileSigningKey";
import { fromBase64 } from "../repositories/ProfileSignature";

export type BrowserCheckResult =
  { ok: true } | { ok: false; reason: "device" | "browser"; missing: string[] };

/** The parts of the browser read by the check (the page by default) */
export interface BrowserParts {
  matchMedia?: (query: string) => { matches: boolean };
  isSecureContext?: boolean;
  indexedDB?: unknown;
  locks?: unknown;
  structuredClone?: unknown;
  Worker?: unknown;
  subtle?: SubtleCrypto;
  webgl2?: () => boolean;
}

function hasWebGl2(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2");

    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return context !== null;
  } catch {
    return false;
  }
}

function pageParts(): BrowserParts {
  return {
    matchMedia:
      typeof window.matchMedia === "function"
        ? (query) => window.matchMedia(query)
        : undefined,
    isSecureContext: window.isSecureContext,
    indexedDB: (globalThis as { indexedDB?: unknown }).indexedDB,
    locks: (navigator as { locks?: unknown }).locks,
    structuredClone: (globalThis as { structuredClone?: unknown })
      .structuredClone,
    Worker: (globalThis as { Worker?: unknown }).Worker,
    subtle: globalThis.crypto?.subtle,
    webgl2: hasWebGl2,
  };
}

async function hasEd25519(subtle: SubtleCrypto | undefined): Promise<boolean> {
  const key = fromBase64(PROFILE_SIGNING_KEY);

  if (!subtle || !key) {
    return false;
  }

  try {
    await subtle.importKey("raw", key, { name: "Ed25519" }, false, ["verify"]);
    return true;
  } catch {
    return false;
  }
}

export async function checkBrowser(
  parts: BrowserParts = pageParts(),
): Promise<BrowserCheckResult> {
  // A computer has a mouse or a trackpad: a "fine" pointer
  if (parts.matchMedia && !parts.matchMedia("(any-pointer: fine)").matches) {
    return { ok: false, reason: "device", missing: ["fine pointer"] };
  }

  const missing: string[] = [];

  if (parts.isSecureContext !== true) {
    missing.push("secure context (HTTPS)");
  }
  if (!parts.webgl2?.()) {
    missing.push("WebGL 2");
  }
  if (!parts.indexedDB) {
    missing.push("IndexedDB");
  }
  if (!parts.locks) {
    missing.push("Web Locks");
  }
  if (typeof parts.structuredClone !== "function") {
    missing.push("structuredClone");
  }
  if (typeof parts.Worker !== "function") {
    missing.push("Web Workers");
  }
  if (!(await hasEd25519(parts.subtle))) {
    missing.push("Ed25519 (Web Crypto)");
  }

  return missing.length === 0
    ? { ok: true }
    : { ok: false, reason: "browser", missing };
}
