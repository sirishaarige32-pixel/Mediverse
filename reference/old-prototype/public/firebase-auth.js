/**
 * MediVerse AI — Client-Side Firebase Authentication Service
 * Project: mediverse-64f42
 *
 * Implements:
 * 1. Email/Password Registration and Login via Firebase Auth SDK
 * 2. Mobile Phone Number OTP Login via Firebase Phone Auth (RecaptchaVerifier + signInWithPhoneNumber)
 * 3. Email Verification Dispatch (sendEmailVerification)
 * 4. Password Reset Dispatch (sendPasswordResetEmail)
 * 5. Secure Session Synchronization with Backend (POST /api/auth/firebase-session)
 * 6. Role Approval Notice and Role Restriction Guards
 * 7. Zero plain password or password hash storage
 */

import { app, firebaseConfig } from './firebase-config.js';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  RecaptchaVerifier,
  signInWithPhoneNumber
} from 'firebase/auth';

export const auth = getAuth(app);

// Keep reference to phone confirmation result
let phoneConfirmationResult = null;
let recaptchaVerifier = null;

/**
 * Client-side password policy validator
 */
export function validatePassword(password) {
  const errors = [];
  if (!password || typeof password !== 'string') {
    return { valid: false, errors: ['Password is required.'] };
  }
  if (password.length < 8) errors.push('Password must be at least 8 characters long.');
  if (!/[A-Z]/.test(password)) errors.push('Password must contain at least one uppercase letter.');
  if (!/[a-z]/.test(password)) errors.push('Password must contain at least one lowercase letter.');
  if (!/[0-9]/.test(password)) errors.push('Password must contain at least one number.');

  return {
    valid: errors.length === 0,
    errors,
    strength: calculatePasswordStrength(password)
  };
}

export function calculatePasswordStrength(password) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 25;
  if (password.length >= 12) score += 15;
  if (/[A-Z]/.test(password)) score += 20;
  if (/[a-z]/.test(password)) score += 15;
  if (/[0-9]/.test(password)) score += 15;
  if (/[^A-Za-z0-9]/.test(password)) score += 10;
  return Math.min(100, score);
}

/**
 * Register a new user with Firebase Authentication.
 * Never transmits or stores passwords in database/Firestore.
 */
export async function registerWithFirebase({
  fullName,
  email,
  phone,
  role = 'PATIENT',
  dateOfBirth,
  gender,
  password,
  confirmPassword,
  consents
}) {
  // 1. Password policy verification
  if (password !== confirmPassword) {
    throw new Error('Password and Confirm Password do not match.');
  }

  const pwCheck = validatePassword(password);
  if (!pwCheck.valid) {
    throw new Error(pwCheck.errors[0]);
  }

  // 2. Create user with Firebase Auth SDK
  const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const user = userCredential.user;

  // 3. Update Firebase user display name
  if (fullName && fullName.trim()) {
    try {
      await updateProfile(user, { displayName: fullName.trim() });
    } catch (e) {
      console.warn('[FirebaseAuth] updateProfile warning:', e.message);
    }
  }

  // 4. Send email verification
  let emailVerificationSent = false;
  try {
    await sendEmailVerification(user);
    emailVerificationSent = true;
  } catch (evErr) {
    console.warn('[FirebaseAuth] Email verification send warning:', evErr.message);
  }

  // 5. Get Firebase ID token
  const idToken = await user.getIdToken();

  // 6. Synchronize with Backend (POST /api/auth/firebase-session)
  const res = await fetch('/api/auth/firebase-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({
      idToken,
      fullName: fullName ? fullName.trim() : user.displayName,
      phone: phone || '',
      role: role || 'PATIENT',
      dateOfBirth: dateOfBirth || null,
      gender: gender || null,
      consents: consents || { termsAccepted: true, privacyAccepted: true, healthDataConsented: true }
    })
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to initialize session with backend.');
  }

  return {
    user: data.user,
    emailVerificationSent,
    roleApprovalNotice: data.roleApprovalNotice || null,
    csrfToken: data.csrfToken
  };
}

/**
 * Sign in existing user with Email & Password via Firebase Auth
 */
export async function loginWithFirebase(email, password) {
  if (!email || !password) {
    throw new Error('Please enter both your email address and password.');
  }

  // 1. Authenticate with Firebase Authentication
  const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
  const user = userCredential.user;

  // 2. Get ID token
  const idToken = await user.getIdToken();

  // 3. Establish server session
  const res = await fetch('/api/auth/firebase-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({ idToken })
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Authentication succeeded with Firebase, but server session failed.');
  }

  return {
    user: data.user,
    emailVerified: user.emailVerified,
    csrfToken: data.csrfToken
  };
}

/**
 * Send password reset email via Firebase Auth
 */
export async function sendFirebasePasswordReset(email) {
  if (!email || !email.includes('@')) {
    throw new Error('Please enter a valid email address to receive password reset instructions.');
  }
  await sendPasswordResetEmail(auth, email.trim());
  return { success: true };
}

/**
 * Initialize reCAPTCHA for Phone Authentication
 */
export function initPhoneRecaptcha(containerId = 'recaptcha-container') {
  if (recaptchaVerifier) {
    try { recaptchaVerifier.clear(); } catch (_) {}
  }
  recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
    size: 'invisible',
    callback: () => {
      console.log('[FirebaseAuth] reCAPTCHA solved for Phone Auth');
    },
    'expired-callback': () => {
      console.warn('[FirebaseAuth] reCAPTCHA expired. Resetting.');
    }
  });
  return recaptchaVerifier;
}

/**
 * Send SMS OTP using Firebase Phone Authentication
 */
export async function sendPhoneOtp(phoneNumber, containerId = 'recaptcha-container') {
  if (!phoneNumber || phoneNumber.trim().length < 8) {
    throw new Error('Please enter a valid mobile number with country code (e.g. +91 98765 43210).');
  }

  const verifier = recaptchaVerifier || initPhoneRecaptcha(containerId);
  const normalizedPhone = phoneNumber.startsWith('+') ? phoneNumber.trim() : `+91${phoneNumber.trim()}`;

  phoneConfirmationResult = await signInWithPhoneNumber(auth, normalizedPhone, verifier);
  return { success: true, phoneNumber: normalizedPhone };
}

/**
 * Verify SMS OTP and complete phone sign-in
 */
export async function verifyPhoneOtp(otpCode) {
  if (!phoneConfirmationResult) {
    throw new Error('No active verification session. Please request a new OTP code.');
  }
  if (!otpCode || otpCode.trim().length < 6) {
    throw new Error('Please enter the complete 6-digit SMS verification code.');
  }

  const userCredential = await phoneConfirmationResult.confirm(otpCode.trim());
  const user = userCredential.user;
  const idToken = await user.getIdToken();

  const res = await fetch('/api/auth/firebase-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({ idToken, phone: user.phoneNumber })
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Server session failed following phone authentication.');
  }

  phoneConfirmationResult = null;
  return {
    user: data.user,
    csrfToken: data.csrfToken
  };
}

/**
 * Sign out of Firebase and invalidate server session
 */
export async function logoutFromFirebase() {
  try {
    await signOut(auth);
  } catch (e) {
    console.warn('[FirebaseAuth] signOut warning:', e.message);
  }

  try {
    await fetch('/api/auth/session/logout', { method: 'POST', credentials: 'same-origin' });
  } catch (e) {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    } catch (_) {}
  }

  localStorage.removeItem('mv_logged_in');
  localStorage.removeItem('mv_profile_name');
  localStorage.removeItem('mv_active_patient_id');
  return { success: true };
}

// Attach to window object for access from legacy application scripts
if (typeof window !== 'undefined') {
  window.MediVerseAuth = {
    auth,
    registerWithFirebase,
    loginWithFirebase,
    sendFirebasePasswordReset,
    sendPhoneOtp,
    verifyPhoneOtp,
    logoutFromFirebase,
    validatePassword,
    calculatePasswordStrength
  };
  console.log('[FirebaseAuth] MediVerse Authentication module loaded and bound to window.MediVerseAuth');
}
