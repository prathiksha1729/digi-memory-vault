import CryptoJS from "crypto-js";

// ── AES Encryption / Decryption ───────────────────────────────────────────────
// We use the user's email as part of the key so messages are user-specific.
// In production you'd derive a proper key from a passphrase + salt.

const SECRET_SUFFIX = "DMV_2024_VAULT";

/**
 * Encrypt plaintext using AES with a user-specific key.
 */
export function encrypt(plaintext: string, userEmail: string): string {
  const key = userEmail + SECRET_SUFFIX;
  return CryptoJS.AES.encrypt(plaintext, key).toString();
}

/**
 * Decrypt AES ciphertext using a user-specific key.
 * Returns null if decryption fails.
 */
export function decrypt(ciphertext: string, userEmail: string): string | null {
  try {
    const key = userEmail + SECRET_SUFFIX;
    const bytes = CryptoJS.AES.decrypt(ciphertext, key);
    const result = bytes.toString(CryptoJS.enc.Utf8);
    return result || null;
  } catch {
    return null;
  }
}
