/**
 * SlicyWeb
 * Headers of the online version
 *
 * The file _headers of the site (Phase 18 subject 4, lot 177; decision 183
 * Q36 A), read by Cloudflare Pages (Q34 A) and never served: the HTTP
 * headers of every page and file of the site.
 * - Content-Security-Policy: the policy of the page (the same as its meta
 *   tag), with frame-ancestors 'none', which a meta tag cannot give: no
 *   other site can show SlicyWeb in a frame (article 3 of the licence);
 * - X-Frame-Options: DENY, the same for older browsers;
 * - X-Content-Type-Options: nosniff;
 * - Referrer-Policy: no-referrer;
 * - Permissions-Policy: no camera, microphone or position.
 *
 * Used by vite.config.mts (mode "web"): written into dist/web/ by
 * npm run build:web.
 *
 * Based on:
 * - SECURITY_SPEC.md (Online Version Security)
 * - DECISIONS.md (ADR-048)
 */

/** Name of the file in dist/web/ */
export const HEADERS_FILE = "_headers";

/** The text of _headers for this Content Security Policy */
export function buildWebHeaders(contentSecurityPolicy) {
  if (/[\r\n]/.test(contentSecurityPolicy)) {
    throw new Error("The Content Security Policy must be one line.");
  }

  return [
    "/*",
    `  Content-Security-Policy: ${contentSecurityPolicy}; frame-ancestors 'none'`,
    "  X-Frame-Options: DENY",
    "  X-Content-Type-Options: nosniff",
    "  Referrer-Policy: no-referrer",
    "  Permissions-Policy: camera=(), microphone=(), geolocation=()",
    "",
  ].join("\n");
}
