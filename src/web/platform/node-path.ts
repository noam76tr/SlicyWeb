/**
 * SlicyWeb
 * node:path of the online version
 *
 * The online version (npm run build:web) gives this module to the code
 * written for the main process under the name "node:path"
 * (vite.config.mts, mode "web"; ADR-048). The files of the online
 * version live in the file system of the page (node-fs.ts), with "/" as
 * separator, as node:path.posix: "/app/data/printers", "/userData/...".
 *
 * Based on:
 * - DECISIONS.md (ADR-048, platform layer of the online version)
 */

export const sep = "/";

export function isAbsolute(value: string): boolean {
  return value.startsWith("/");
}

/** Removes ".", ".." and double "/"; keeps a leading "/" */
export function normalize(value: string): string {
  if (value === "") {
    return ".";
  }

  const absolute = isAbsolute(value);
  const parts: string[] = [];

  for (const part of value.split("/")) {
    if (part === "" || part === ".") {
      continue;
    }
    if (part === "..") {
      if (parts.length > 0 && parts[parts.length - 1] !== "..") {
        parts.pop();
      } else if (!absolute) {
        parts.push("..");
      }
      continue;
    }
    parts.push(part);
  }

  const joined = parts.join("/");

  if (absolute) {
    return `/${joined}`;
  }
  return joined === "" ? "." : joined;
}

export function join(...parts: string[]): string {
  const kept = parts.filter((part) => part !== "");
  return kept.length === 0 ? "." : normalize(kept.join("/"));
}

export function resolve(...parts: string[]): string {
  let result = "";

  for (let i = parts.length - 1; i >= 0 && !isAbsolute(result); i -= 1) {
    if (parts[i] !== "") {
      result = result === "" ? parts[i] : `${parts[i]}/${result}`;
    }
  }

  return normalize(isAbsolute(result) ? result : `/${result}`);
}

export function dirname(value: string): string {
  const normalized = normalize(value);
  const index = normalized.lastIndexOf("/");

  if (index < 0) {
    return ".";
  }
  return index === 0 ? "/" : normalized.slice(0, index);
}

export function basename(value: string, extension?: string): string {
  const normalized = normalize(value);
  const name =
    normalized === "/" ? "" : normalized.slice(normalized.lastIndexOf("/") + 1);

  return extension && name.endsWith(extension) && name !== extension
    ? name.slice(0, -extension.length)
    : name;
}

export function extname(value: string): string {
  const name = basename(value);
  const index = name.lastIndexOf(".");
  return index <= 0 ? "" : name.slice(index);
}

const path = {
  sep,
  isAbsolute,
  normalize,
  join,
  resolve,
  dirname,
  basename,
  extname,
};

export const posix = path;

export default path;
