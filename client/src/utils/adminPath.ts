import CryptoJS from 'crypto-js';

const ADMIN_KEY =
  import.meta.env.VITE_ADMIN_ENCRYPTION_KEY || 'default_admin_encryption_key';
const ADMIN_SEED = import.meta.env.VITE_ADMIN_PATH_SEED || 'admin-control-panel';

/**
 * Generates a deterministic, URL-safe encrypted route segment for the Admin section
 * using the encryption key present in `.env` (`VITE_ADMIN_ENCRYPTION_KEY`).
 *
 * Changing `VITE_ADMIN_ENCRYPTION_KEY` in `.env` automatically rotates the Admin URL path.
 */
export function getEncryptedAdminSegment(): string {
  const hmac = CryptoJS.HmacSHA256(ADMIN_SEED, ADMIN_KEY).toString(
    CryptoJS.enc.Hex
  );
  // 16-char URL-safe encrypted token prefixed with 'portal-'
  return `portal-${hmac.slice(0, 16)}`;
}

/**
 * Full base path for admin routes, e.g. `/portal-9a4f3c...`
 */
export const ADMIN_BASE_PATH = `/${getEncryptedAdminSegment()}`;

/**
 * Helper to build encrypted admin sub-paths
 */
export function adminRoute(subPath = ''): string {
  const clean = subPath.replace(/^\/+/, '');
  return clean ? `${ADMIN_BASE_PATH}/${clean}` : ADMIN_BASE_PATH;
}

/**
 * AES encrypt/decrypt helpers for sensitive admin tokens/metadata using the .env key
 */
export function encryptAdminPayload(plainText: string): string {
  return CryptoJS.AES.encrypt(plainText, ADMIN_KEY).toString();
}

export function decryptAdminPayload(cipherText: string): string {
  const bytes = CryptoJS.AES.decrypt(cipherText, ADMIN_KEY);
  return bytes.toString(CryptoJS.enc.Utf8);
}
