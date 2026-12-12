/**
 * SlicyWeb
 * Third-Party Licenses (types of third-party-licenses.mjs, for
 * vite.config.mts and the unit tests)
 */

export interface ThirdPartyPackage {
  name: string;
  version: string;
  license: string;
  text: string;
}

export const KNOWN_LICENSES: string[];

export const SHIPPED_TOOLS: string[];

export function isKnownLicense(expression: string): boolean;

export function collectThirdPartyLicenses(root: string): {
  packages: ThirdPartyPackage[];
  problems: string[];
};
