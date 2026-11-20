/**
 * MediVerse AI — Cryptographic Password & Token Hashing Service
 * Primary: Argon2id (OWASP recommended memory-hard hashing)
 * Fallback: Bcrypt (12 salt rounds via bcryptjs) or Node crypto.scrypt
 */

const crypto = require('crypto');

let argon2 = null;
try {
  argon2 = require('argon2');
} catch (e) {
  argon2 = null;
}

let bcrypt = null;
try {
  bcrypt = require('bcryptjs');
} catch (e) {
  bcrypt = null;
}

/**
 * Hash a plain-text password using Argon2id or Bcrypt.
 * Never stores or exposes plain text passwords.
 * @param {string} plainText
 * @returns {Promise<string>}
 */
async function hashPassword(plainText) {
  if (!plainText || typeof plainText !== 'string') {
    throw new Error('Password must be a non-empty string');
  }

  // 1. Try Argon2id first (Highest security standard)
  if (argon2) {
    try {
      return await argon2.hash(plainText, {
        type: argon2.argon2id,
        memoryCost: 65536, // 64 MB memory
        timeCost: 3,       // 3 iterations
        parallelism: 4     // 4 threads
      });
    } catch (err) {
      console.warn('[Hasher] Argon2id hashing failed, falling back to bcrypt:', err.message);
    }
  }

  // 2. Fallback to Bcrypt (12 rounds)
  if (bcrypt) {
    const salt = await bcrypt.genSalt(12);
    return await bcrypt.hash(plainText, salt);
  }

  // 3. Fallback to native Node.js crypto.scryptSync
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(plainText, salt, 64, { N: 16384, r: 8, p: 1 });
  return `$scrypt$N=16384,r=8,p=1$${salt}$${derivedKey.toString('hex')}`;
}

/**
 * Verify a plain-text password against a stored cryptographic hash.
 * Constant-time comparison resistant to timing attacks.
 * @param {string} hash
 * @param {string} plainText
 * @returns {Promise<boolean>}
 */
async function verifyPassword(hash, plainText) {
  if (!hash || !plainText) return false;

  try {
    // Argon2id hash check
    if (hash.startsWith('$argon2')) {
      if (argon2) {
        return await argon2.verify(hash, plainText);
      }
      throw new Error('Argon2 module required to verify Argon2 hash');
    }

    // Bcrypt hash check ($2a$, $2b$, $2y$)
    if (hash.startsWith('$2')) {
      if (bcrypt) {
        return await bcrypt.compare(plainText, hash);
      }
      throw new Error('Bcrypt module required to verify Bcrypt hash');
    }

    // Scrypt hash check
    if (hash.startsWith('$scrypt$')) {
      const parts = hash.split('$');
      const salt = parts[3];
      const originalKey = parts[4];
      const derivedKey = crypto.scryptSync(plainText, salt, 64, { N: 16384, r: 8, p: 1 });
      return crypto.timingSafeEqual(Buffer.from(originalKey, 'hex'), derivedKey);
    }

    return false;
  } catch (err) {
    console.error('[Hasher] Password verification error:', err.message);
    return false;
  }
}

/**
 * Hash an email verification token before storing in database.
 * The raw token is sent to the user's email; only the SHA-256 hash is persisted.
 * @param {string} rawToken
 * @returns {string} SHA-256 hex digest
 */
function hashEmailVerificationToken(rawToken) {
  if (!rawToken || typeof rawToken !== 'string') {
    throw new Error('Raw verification token required');
  }
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

/**
 * Verify an incoming raw email verification token against stored hash.
 * Uses timing-safe equality comparison.
 * @param {string} rawToken
 * @param {string} storedHash
 * @returns {boolean}
 */
function verifyEmailVerificationToken(rawToken, storedHash) {
  if (!rawToken || !storedHash) return false;
  const computedHash = hashEmailVerificationToken(rawToken);
  try {
    return crypto.timingSafeEqual(Buffer.from(computedHash, 'hex'), Buffer.from(storedHash, 'hex'));
  } catch (e) {
    return false;
  }
}

/**
 * Generate a cryptographically random token (e.g. for email verification or password reset).
 * @param {number} bytes
 * @returns {string} Hex string
 */
function generateSecureToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

module.exports = {
  hashPassword,
  verifyPassword,
  hashEmailVerificationToken,
  verifyEmailVerificationToken,
  generateSecureToken,
  getAlgorithmInUse: () => (argon2 ? 'argon2id' : (bcrypt ? 'bcrypt' : 'scrypt'))
};
