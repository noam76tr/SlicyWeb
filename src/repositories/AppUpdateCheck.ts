/**
 * SlicyWeb
 * Application Update Check
 *
 * Looks for a newer version of SlicyWeb (lot 154, ADR-046 Q22 A; decision
 * 160, Q6 A; decision 163, Q5 B): reads latest.json of
 * noam76tr/slicyweb-releases on raw.githubusercontent.com and compares its
 * version with the version of the application.
 * - HTTP 404: no version published yet (the repository or its file does
 *   not exist): notPublished;
 * - a limit of the server (HTTP 429, or 403 with X-RateLimit-Remaining 0
 *   or Retry-After): limited, with the minutes to wait;
 * - another HTTP status than 200: serverError, with the status (the
 *   connection works: the message never speaks of the Internet
 *   connection; lot 154 v5, check 2 of Noam);
 * - no answer (network failure, time out): unreachable;
 * - an answer too large, not JSON, or not valid with the Latest Version
 *   File (format 1, version, page of slicyweb-releases): refused;
 * - a version with a pre-release part is never proposed (Q6 A): upToDate;
 * - a newer version: available, with its version and its page.
 * Redirections are refused; no token, no authentication.
 *
 * No dependency on Electron or Node.js (KI-024, option B): fetch only.
 *
 * Based on:
 * - DATA_SCHEMA.md (Latest Version File, Update Check Result)
 * - SECURITY_SPEC.md (Application Update Check)
 */

import {
  LATEST_VERSION_URL,
  UPDATE_MAX_ANSWER_BYTES,
  UPDATE_TIMEOUT_MS,
} from "../constants/UpdateConstants";
import {
  LatestVersionSchema,
  VERSION_PATTERN,
} from "../schemas/AppUpdateSchema";

export type UpdateCheckResult =
  | { status: "available"; current: string; version: string; url: string }
  | { status: "upToDate"; current: string }
  | { status: "notPublished"; current: string }
  | { status: "limited"; current: string; minutes: number }
  | { status: "serverError"; current: string; code: number }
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
  /** The time now, in milliseconds (tests) */
  now?: () => number;
}

/** Minutes to wait when the limit of the server is unknown: one hour */
export const RATE_LIMIT_DEFAULT_MINUTES = 60;

/** Most minutes ever shown */
export const RATE_LIMIT_MAX_MINUTES = 24 * 60;

/**
 * The minutes to wait when the answer says a limit of the server is
 * reached, or null for another answer. GitHub gives the wait in seconds
 * (Retry-After) or the time when the limit starts again (X-RateLimit-Reset,
 * seconds since 1970); without them, one hour. At least 1 minute.
 */
export function rateLimitMinutes(
  response: Response,
  now: number,
): number | null {
  const remaining = response.headers.get("x-ratelimit-remaining");
  const retryAfter = response.headers.get("retry-after");
  const limited =
    response.status === 429 ||
    (response.status === 403 && (remaining === "0" || retryAfter !== null));

  if (!limited) {
    return null;
  }

  let seconds = Number.NaN;

  if (retryAfter !== null && /^\d{1,6}$/.test(retryAfter.trim())) {
    seconds = Number(retryAfter.trim());
  } else {
    const reset = response.headers.get("x-ratelimit-reset");

    if (reset !== null && /^\d{1,12}$/.test(reset.trim())) {
      seconds = Number(reset.trim()) - now / 1000;
    }
  }

  if (!Number.isFinite(seconds)) {
    return RATE_LIMIT_DEFAULT_MINUTES;
  }

  return Math.min(RATE_LIMIT_MAX_MINUTES, Math.max(1, Math.ceil(seconds / 60)));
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
    const response = await doFetch(options.url ?? LATEST_VERSION_URL, {
      redirect: "error",
      signal: controller.signal,
    });

    if (response.status === 404) {
      return { status: "notPublished", current: currentText };
    }

    const minutes = rateLimitMinutes(response, (options.now ?? Date.now)());

    if (minutes !== null) {
      return { status: "limited", current: currentText, minutes };
    }
    if (response.status !== 200) {
      return {
        status: "serverError",
        current: currentText,
        code: response.status,
      };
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

  const file = LatestVersionSchema.safeParse(json);

  if (!file.success) {
    return { status: "refused", current: currentText };
  }

  const latest = parseVersion(file.data.version);

  // A pre-release (1.0.0-rc.1) is never proposed (Q6 A)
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
    url: file.data.url,
  };
}
