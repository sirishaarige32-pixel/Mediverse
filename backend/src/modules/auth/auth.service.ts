import crypto from 'crypto';
import { query, pool } from '../../database/pool.js';
import { withTransaction } from '../../database/transaction.js';
import { config } from '../../config/index.js';
import { SendOtpInput, VerifyOtpInput, RegisterUserInput } from './auth.schemas.js';

export class AuthService {
  /**
   * Generates a 6-digit OTP, salts and hashes it, and stores it in otp_challenge.
   */
  static async sendOtp(input: SendOtpInput) {
    const { phone, purpose } = input;

    // Generate 6-digit code using secure cryptographic random
    const otp = crypto.randomInt(100000, 1000000).toString();
    const salt = crypto.randomBytes(16).toString('hex');
    const otpHash = crypto.createHash('sha256').update(otp + salt).digest('hex');

    const expiresAt = new Date(Date.now() + config.otpTtlMinutes * 60 * 1000);

    const challengeRes = await query(
      `INSERT INTO otp_challenge (phone, otp_hash, salt, purpose, expires_at)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, phone, purpose, expires_at;`,
      [phone, otpHash, salt, purpose, expiresAt]
    );

    const challenge = challengeRes.rows[0];

    // Enqueue SMS notification into notification_outbox
    const idempotencyKey = `otp_${challenge.id}_${Date.now()}`;
    await query(
      `SELECT enqueue_notification($1, NULL::text, $2, 'SMS', 'OTP_VERIFICATION', $3::jsonb);`,
      [
        idempotencyKey,
        phone,
        JSON.stringify({
          phone,
          purpose,
          template: `Your MediVerse AI verification code is ${otp}. Valid for ${config.otpTtlMinutes} minutes. Do not share with anyone.`,
        }),
      ]
    );

    return {
      success: true,
      challengeId: challenge.id,
      phone: challenge.phone,
      purpose: challenge.purpose,
      expiresAt: challenge.expires_at,
      // In development mode, provide devOtp for local testing
      ...(config.nodeEnv === 'development' ? { devOtp: otp } : {}),
    };
  }

  /**
   * Verifies the OTP challenge against database stored hash.
   */
  static async verifyOtp(
    input: VerifyOtpInput,
    clientInfo: { userAgent?: string; ipAddress?: string }
  ) {
    const { phone, otp, purpose } = input;

    // Call stored procedure verify_otp
    const result = await query('SELECT verify_otp($1, $2, $3) AS res;', [phone, otp, purpose]);
    const res = result.rows[0]?.res;

    if (!res || !res.success) {
      return {
        success: false,
        error: res?.error || 'INVALID_OTP',
        message: res?.message || 'Invalid or expired OTP code.',
        remainingAttempts: res?.remaining_attempts,
      };
    }

    // If existing user: issue active session token
    if (res.user_id) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = new Date(Date.now() + config.sessionTtlDays * 24 * 60 * 60 * 1000);

      const sessionRes = await query(
        `INSERT INTO user_session (user_id, token_hash, user_agent, ip_address, expires_at)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, expires_at;`,
        [res.user_id, tokenHash, clientInfo.userAgent || null, clientInfo.ipAddress || null, expiresAt]
      );

      const userRes = await query(
        `SELECT id, phone, full_name, role, preferred_language, is_active FROM app_user WHERE id = $1;`,
        [res.user_id]
      );
      const user = userRes.rows[0];

      return {
        success: true,
        isNewUser: false,
        token: rawToken,
        expiresAt: sessionRes.rows[0].expires_at,
        user: {
          id: user.id,
          phone: user.phone,
          fullName: user.full_name,
          role: user.role,
          preferredLanguage: user.preferred_language,
        },
      };
    }

    // New user: return challenge verified indicator
    return {
      success: true,
      isNewUser: true,
      challengeId: res.challenge_id,
      phone,
      message: 'OTP verified successfully. Complete your profile registration.',
    };
  }

  /**
   * Registers a new user and creates corresponding entity profile.
   */
  static async register(
    input: RegisterUserInput,
    clientInfo: { userAgent?: string; ipAddress?: string }
  ) {
    const { phone, fullName, role, languagePreference } = input;

    return await withTransaction(async (client) => {
      // Check if user already exists
      const existing = await client.query('SELECT id FROM app_user WHERE phone = $1;', [phone]);
      if (existing.rows.length > 0) {
        throw new Error('USER_ALREADY_REGISTERED: A user with this mobile number already exists.');
      }

      // Insert app_user
      const userRes = await client.query(
        `INSERT INTO app_user (phone, full_name, role, preferred_language)
         VALUES ($1, $2, $3, $4)
         RETURNING id, phone, full_name, role, preferred_language;`,
        [phone, fullName, role, languagePreference]
      );
      const user = userRes.rows[0];

      // Insert role-specific profile
      if (role === 'PATIENT') {
        await client.query(
          `INSERT INTO patient (user_id, full_name)
           VALUES ($1, $2);`,
          [user.id, fullName]
        );
      } else if (role === 'DOCTOR') {
        await client.query(
          `INSERT INTO doctor (user_id, medical_council_registration, qualifications)
           VALUES ($1, 'PENDING_VERIFICATION', 'MBBS');`,
          [user.id]
        );
      }

      // Issue active session token
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = new Date(Date.now() + config.sessionTtlDays * 24 * 60 * 60 * 1000);

      const sessionRes = await client.query(
        `INSERT INTO user_session (user_id, token_hash, user_agent, ip_address, expires_at)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, expires_at;`,
        [user.id, tokenHash, clientInfo.userAgent || null, clientInfo.ipAddress || null, expiresAt]
      );

      return {
        success: true,
        token: rawToken,
        expiresAt: sessionRes.rows[0].expires_at,
        user: {
          id: user.id,
          phone: user.phone,
          fullName: user.full_name,
          role: user.role,
          preferredLanguage: user.preferred_language,
        },
      };
    });
  }

  /**
   * Revokes the current session token in user_session.
   */
  static async logout(rawToken: string, reason = 'USER_LOGOUT') {
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const result = await query('SELECT revoke_session($1, $2) AS success;', [tokenHash, reason]);
    return result.rows[0]?.success === true;
  }
}
