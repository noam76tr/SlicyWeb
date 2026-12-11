/**
 * SlicyWeb
 * Application Update Check
 *
 * Looks for a newer version of SlicyWeb (lot 154, ADR-046 Q22 A; decision
 * 160, Q5 and Q6 A): reads the latest release of noam76tr/slicyweb-releases
 * with the API of GitHub and compares its version with the version of the
 * application.
 * - HTTP 404: no version published yet (the repository or its first
 *   release does not exist): notPublished;
 * - a network failure, a time out, another HTTP status: unreachable;
 * - an answer too large, not JSON, or not valid with the Latest Release
 *   Schema (version, page of slicyweb-releases): refused;
 * - a draft or a pre-release is never proposed (Q6 A): upToDate;
 * - a newer version: available, with its version and its page.
 * Redirections are refused; no token, no authentication.
 *
 * No dependency on Electron or Node.js (KI-024, option B): fetch only.
 *
 * Based on:
 * - DATA_SCHEMA.md (Latest Release Schema, Update Check Result)
 * - SECURITY_SPEC.md (Application Update Check)
 */

import {
  LATEST_RELEASE_URL,
  UPDATE_MAX_ANSWER_BYTES,
  UPDATE_TIMEOUT_MS,
} from "../constants/UpdateConstants";
import {
  LatestReleaseSchema,
  VERSION_PATTERN,
} from "../schemas/AppUpdateSchema";

export type UpdateCheckResult =
  | { status: "available"; current: string; version: string; url: string }
  | { status: "upToDate"; current: string }
  | { status: "notPublished"; current: string }
  | { status: "unreachable"; current: string }
  | { status: "refused"; current: string };

export interface ParsedVersion {
  major: number;
  minor: number;
  patch: number;
  /** Parts of the pre-release ("rc", "1"), empty for a release */
  pre: string[];
}

/** A version "X.Y.Z[-pre]" (a "v" first is allowed), or null */
export function parseVersion(text: string): ParsedVersion | null {
  const match = VERSION_PATTERN.exec(text.trim());

  if (!match) {
    return null;
  }

  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    pre: match[4] ? match[4].split(".") : [],
  };
}

/**
 * Order of two versions (Semantic Versioning 2.0.0, section 11):
 * negative when a is older, 0 when equal, positive when a is newer.
 * 1.0.0-rc.1 is older than 1.0.0.
 */
export function compareVersions(a: ParsedVersion, b: ParsedVersion): number {
  for (const key of ["major", "minor", "patch"] as const) {
    if (a[key] !== b[key]) {
      return a[key] - b[key];
    }
  }

  if (a.pre.length === 0 || b.pre.length === 0) {
    return b.pre.length - a.pre.length;
  }

  for (let i = 0; i < Math.min(a.pre.length, b.pre.length); i++) {
    const x = a.pre[i];
    const y = b.pre[i];

    if (x === y) {
      continue;
    }

    const xNumber = /^\d+$/.test(x);
    const yNumber = /^\d+$/.test(y);

    if (xNumber && yNumber) {
      return Number(x) - Number(y);
    }
    if (xNumber !== yNumber) {
      return xNumber ? -1 : 1;
    }

    return x < y ? -1 : 1;
  }

  return a.pre.length - b.pre.length;
}

/** The version without its "v" */
function plain(version: ParsedVersion): string {
  const base = `${version.major}.${version.minor}.${version.patch}`;

  return version.pre.length > 0 ? `${base}-${version.pre.join(".")}` : base;
}

export interface UpdateCheckOptions {
  fetch?: typeof fetch;
  url?: string;
  timeoutMs?: number;
}

export async function checkForUpdate(
  currentVersion: string,
  options: UpdateCheckOptions = {},
): Promise<UpdateCheckResult> {
  const current = parseVersion(currentVersion);
  const currentText = current ? plain(current) : currentVersion;
  const doFetch = options.fetch ?? ((...args) => globalThis.fetch(...args));
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? UPDATE_TIMEOUT_MS,
  );

  let text: string;

  try {
    const response = await doFetch(options.url ?? LATEST_RELEASE_URL, {
      redirect: "error",
      signal: controller.signal,
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });

    if (response.status === 404) {
      return { status: "notPublished", current: currentText };
    }
    if (!response.ok) {
      return { status: "unreachable", current: currentText };
    }

    const length = Number(response.headers.get("content-length"));

    if (Number.isFinite(length) && length > UPDATE_MAX_ANSWER_BYTES) {
      return { status: "refused", current: currentText };
    }

    text = await response.text();
  } catch {
    return { status: "unreachable", current: currentText };
  } finally {
    clearTimeout(timer);
  }

  if (new TextEncoder().encode(text).length > UPDATE_MAX_ANSWER_BYTES) {
    return { status: "refused", current: currentText };
  }

  let json: unknown;

  try {
    json = JSON.parse(text);
  } catch {
    return { status: "refused", current: currentText };
  }

  const release = LatestReleaseSchema.safeParse(json);

  if (!release.success) {
    return { status: "refused", current: currentText };
  }
  if (release.data.draft || release.data.prerelease) {
    return { status: "upToDate", current: currentText };
  }

  const latest = parseVersion(release.data.tag_name);

  // A pre-release written in the tag only is never proposed either
  if (!latest || latest.pre.length > 0) {
    return { status: "upToDate", current: currentText };
  }
  if (current && compareVersions(latest, current) <= 0) {
    return { status: "upToDate", current: currentText };
  }

  return {
    status: "available",
    current: currentText,
    version: plain(latest),
    url: release.data.html_url,
  };
}
