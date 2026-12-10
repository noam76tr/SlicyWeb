/**
 * SlicyWeb
 * Profile Signing Key
 *
 * The public key that checks the signature of each index.json of the
 * SlicyWeb profile repository noam76tr/slicyweb-profiles (lot 148;
 * ADR-046, Q8 A, Q9 A since decision 156, Q10 A; KI-025): one key, the
 * key of Noam. Its private key is kept by Noam outside the project, with
 * a backup copy of the key file (encrypted by its password) in his cloud
 * or his password manager (DEVELOPER_MANUAL.md, Profile Signing Key).
 *
 * The 32 bytes of an Ed25519 public key in base64 (44 characters). Empty:
 * not set, it accepts nothing; every download of the repository is then
 * refused (SYNC_004) and the profiles in use are kept.
 *
 * Written by npm run profiles:keygen (scripts/build/profiles-keygen.mjs),
 * never by hand: the command replaces the line of the key. After a lost
 * key, a new version of SlicyWeb carries a new key
 * (npm run profiles:keygen -- --replace).
 *
 * Based on:
 * - DECISIONS.md (ADR-046, Q8 to Q10)
 * - SECURITY_SPEC.md (Profile Repository Signature)
 * - DATA_SCHEMA.md (Profile Repository Index Signature Schema)
 */

/** Ed25519 public key, 32 bytes in base64; "" when not set */
export const PROFILE_SIGNING_KEY = "2VdYj0yUPEhGpgUtx2P38kWcuB5hZzJVGKqvfWw3ZWA=";
