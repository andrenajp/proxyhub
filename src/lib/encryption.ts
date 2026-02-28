/**
 * Encryption Utility for Sensitive Data
 *
 * Uses AES-256-GCM for authenticated encryption of sensitive data
 * like proxy credentials and API keys stored in the database.
 *
 * IMPORTANT: Set DATABASE_ENCRYPTION_KEY in environment variables
 * Generate with: openssl rand -hex 32
 */

import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16; // 128 bits
const AUTH_TAG_LENGTH = 16; // 128 bits
const SALT_LENGTH = 32;

// Prefix for encrypted values to identify them
const ENCRYPTED_PREFIX = "enc:v1:";

/**
 * Get encryption key from environment
 * Key must be 32 bytes (64 hex characters)
 */
function getEncryptionKey(): Buffer {
  const keyHex = process.env.DATABASE_ENCRYPTION_KEY;

  if (!keyHex) {
    console.warn(
      "[Encryption] DATABASE_ENCRYPTION_KEY not set. Encryption disabled."
    );
    throw new Error("DATABASE_ENCRYPTION_KEY not configured");
  }

  if (keyHex.length !== 64) {
    throw new Error(
      "DATABASE_ENCRYPTION_KEY must be 64 hex characters (32 bytes)"
    );
  }

  return Buffer.from(keyHex, "hex");
}

/**
 * Check if encryption is configured
 */
export function isEncryptionEnabled(): boolean {
  return !!process.env.DATABASE_ENCRYPTION_KEY;
}

/**
 * Encrypt a string value
 *
 * @param plaintext - The string to encrypt
 * @returns Encrypted string with format: enc:v1:iv:authTag:ciphertext (all base64)
 */
export function encrypt(plaintext: string): string {
  if (!plaintext) return plaintext;

  // If already encrypted, return as-is
  if (plaintext.startsWith(ENCRYPTED_PREFIX)) {
    return plaintext;
  }

  try {
    const key = getEncryptionKey();
    const iv = crypto.randomBytes(IV_LENGTH);

    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    let encrypted = cipher.update(plaintext, "utf8", "base64");
    encrypted += cipher.final("base64");

    const authTag = cipher.getAuthTag();

    // Format: enc:v1:iv:authTag:ciphertext
    return `${ENCRYPTED_PREFIX}${iv.toString("base64")}:${authTag.toString("base64")}:${encrypted}`;
  } catch (error) {
    console.error("[Encryption] Failed to encrypt:", error);
    // Return plaintext if encryption fails (graceful degradation)
    return plaintext;
  }
}

/**
 * Decrypt a string value
 *
 * @param encrypted - The encrypted string (with enc:v1: prefix)
 * @returns Decrypted plaintext
 */
export function decrypt(encrypted: string): string {
  if (!encrypted) return encrypted;

  // If not encrypted, return as-is
  if (!encrypted.startsWith(ENCRYPTED_PREFIX)) {
    return encrypted;
  }

  try {
    const key = getEncryptionKey();

    // Parse the encrypted string
    const parts = encrypted.slice(ENCRYPTED_PREFIX.length).split(":");
    if (parts.length !== 3) {
      throw new Error("Invalid encrypted format");
    }

    const [ivBase64, authTagBase64, ciphertext] = parts;
    const iv = Buffer.from(ivBase64, "base64");
    const authTag = Buffer.from(authTagBase64, "base64");

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(ciphertext, "base64", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  } catch (error) {
    console.error("[Encryption] Failed to decrypt:", error);
    // Return original if decryption fails (might be plaintext)
    return encrypted;
  }
}

/**
 * Encrypt a JSON object (for apiCredentials)
 */
export function encryptJson(obj: Record<string, unknown>): string {
  if (!obj) return "";
  return encrypt(JSON.stringify(obj));
}

/**
 * Decrypt a JSON object
 */
export function decryptJson<T = Record<string, unknown>>(encrypted: string): T | null {
  if (!encrypted) return null;

  try {
    const decrypted = decrypt(encrypted);
    return JSON.parse(decrypted) as T;
  } catch {
    // If it's already a JSON string (not encrypted), try parsing directly
    try {
      return JSON.parse(encrypted) as T;
    } catch {
      return null;
    }
  }
}

/**
 * Hash a value (one-way, for comparison)
 * Uses SHA-256 with a salt
 */
export function hash(value: string, salt?: string): string {
  const actualSalt = salt || crypto.randomBytes(SALT_LENGTH).toString("hex");
  const hashed = crypto
    .createHash("sha256")
    .update(actualSalt + value)
    .digest("hex");
  return `${actualSalt}:${hashed}`;
}

/**
 * Verify a hashed value
 */
export function verifyHash(value: string, hashedValue: string): boolean {
  const [salt] = hashedValue.split(":");
  if (!salt) return false;
  return hash(value, salt) === hashedValue;
}

/**
 * Rotate encryption key (re-encrypt with new key)
 * This is a utility for key rotation scenarios
 */
export async function rotateKey(
  oldKey: string,
  newKey: string,
  encryptedValue: string
): Promise<string> {
  // Temporarily set old key
  const originalKey = process.env.DATABASE_ENCRYPTION_KEY;
  process.env.DATABASE_ENCRYPTION_KEY = oldKey;

  // Decrypt with old key
  const plaintext = decrypt(encryptedValue);

  // Set new key
  process.env.DATABASE_ENCRYPTION_KEY = newKey;

  // Encrypt with new key
  const newEncrypted = encrypt(plaintext);

  // Restore original key
  process.env.DATABASE_ENCRYPTION_KEY = originalKey;

  return newEncrypted;
}
