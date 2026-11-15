import { describe, it, expect } from 'vitest';
import { SendOtpSchema, VerifyOtpSchema, RegisterUserSchema } from '../src/modules/auth/auth.schemas.js';
import { hashToken } from '../src/middleware/auth.js';

describe('Auth & Session Unit Test Suite (Zero Network Dependency)', () => {
  it('SendOtpSchema accepts valid Indian mobile numbers with +91 prefix', () => {
    const valid = SendOtpSchema.safeParse({ phone: '+919876543210', purpose: 'LOGIN' });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.phone).toBe('+919876543210');
      expect(valid.data.purpose).toBe('LOGIN');
    }
  });

  it('SendOtpSchema rejects invalid or non-Indian phone formats', () => {
    const invalid1 = SendOtpSchema.safeParse({ phone: '9876543210' }); // missing +91
    expect(invalid1.success).toBe(false);

    const invalid2 = SendOtpSchema.safeParse({ phone: '+1234567890' }); // invalid country
    expect(invalid2.success).toBe(false);

    const invalid3 = SendOtpSchema.safeParse({ phone: '+911234567890' }); // starts with 1 instead of 6-9
    expect(invalid3.success).toBe(false);
  });

  it('VerifyOtpSchema requires 4 to 6 digit verification codes', () => {
    const valid = VerifyOtpSchema.safeParse({ phone: '+919876543210', otp: '482190', purpose: 'LOGIN' });
    expect(valid.success).toBe(true);

    const tooShort = VerifyOtpSchema.safeParse({ phone: '+919876543210', otp: '12' });
    expect(tooShort.success).toBe(false);

    const tooLong = VerifyOtpSchema.safeParse({ phone: '+919876543210', otp: '1234567' });
    expect(tooLong.success).toBe(false);
  });

  it('RegisterUserSchema enforces full name length and approved roles', () => {
    const valid = RegisterUserSchema.safeParse({
      phone: '+919876543210',
      fullName: 'Ramesh Kumar',
      role: 'PATIENT',
      languagePreference: 'te',
    });
    expect(valid.success).toBe(true);

    const invalidRole = RegisterUserSchema.safeParse({
      phone: '+919876543210',
      fullName: 'Test User',
      role: 'INVALID_ROLE',
    });
    expect(invalidRole.success).toBe(false);
  });

  it('hashToken generates deterministic 64-character SHA-256 hex string', () => {
    const rawToken = 'super_secret_session_token_32_bytes_long';
    const hash1 = hashToken(rawToken);
    const hash2 = hashToken(rawToken);

    expect(hash1).toBe(hash2);
    expect(hash1).toHaveLength(64);
    expect(hash1).not.toBe(rawToken);
  });
});
