/**
 * MediVerse AI — Session Security & Cookie Management Service
 * Features:
 * 1. HttpOnly, Secure, SameSite=Strict cookies (no tokens in localStorage/sessionStorage)
 * 2. Double-Submit CSRF cookie & header verification (XSRF-TOKEN cookie + X-CSRF-Token header)
 * 3. Session rotation after authentication (new session ID on login/register/privilege change)
 * 4. Server-side session invalidation on logout
 * 5. Sliding 24-hour session expiration
 * 6. Explicit Separation of Consents (Terms, Privacy Notice, Health Data Processing)
 */

const crypto = require('crypto');

// Server-side session store: sessionId -> sessionData
const sessionStore = new Map();

// Configuration constants
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours sliding window
const COOKIE_NAME_SESSION = 'mv_session';
const COOKIE_NAME_CSRF = 'XSRF-TOKEN';

/**
 * Parse cookies from raw Cookie header string.
 * Zero-dependency robust parser.
 */
function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return cookies;
  
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx < 0) continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    try {
      cookies[key] = decodeURIComponent(val);
    } catch (e) {
      cookies[key] = val;
    }
  }
  return cookies;
}

/**
 * Format a Set-Cookie header string with security flags.
 */
function serializeCookie(name, val, options = {}) {
  const encVal = encodeURIComponent(val);
  const parts = [`${name}=${encVal}`];

  if (options.maxAge !== undefined) {
    parts.push(`Max-Age=${Math.floor(options.maxAge)}`);
  }
  if (options.expires) {
    parts.push(`Expires=${options.expires.toUTCString()}`);
  }
  if (options.path) {
    parts.push(`Path=${options.path}`);
  } else {
    parts.push('Path=/');
  }
  if (options.httpOnly) {
    parts.push('HttpOnly');
  }
  if (options.secure) {
    parts.push('Secure');
  }
  if (options.sameSite) {
    const ss = options.sameSite.toLowerCase();
    if (ss === 'strict') parts.push('SameSite=Strict');
    else if (ss === 'lax') parts.push('SameSite=Lax');
    else if (ss === 'none') parts.push('SameSite=None');
  }

  return parts.join('; ');
}

/**
 * Generate a new cryptographically random CSRF token.
 */
function generateCsrfToken() {
  return crypto.randomBytes(24).toString('hex');
}

/**
 * Create a new authenticated session, attach secure cookies to response.
 * Implements session rotation: deletes old session if provided.
 */
function createSession(res, user, req, oldSessionId = null) {
  if (oldSessionId && sessionStore.has(oldSessionId)) {
    sessionStore.delete(oldSessionId);
  }

  const sessionId = crypto.randomBytes(32).toString('hex');
  const csrfToken = generateCsrfToken();
  const now = Date.now();
  const clientIp = req ? (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1') : '127.0.0.1';
  const userAgent = req ? (req.headers['user-agent'] || 'Unknown') : 'Unknown';

  const sessionData = {
    sessionId,
    userId: user.id,
    patientId: user.patientId || (user.role === 'PATIENT' ? 'MV-DEMO-001' : null),
    role: user.role || 'PATIENT',
    name: user.name,
    csrfToken,
    createdAt: now,
    lastActiveAt: now,
    expiresAt: now + SESSION_TTL_MS,
    clientIp,
    userAgent,
    familyMembers: user.familyMembers || []
  };

  sessionStore.set(sessionId, sessionData);

  // Set cookies on response
  const isHttps = process.env.NODE_ENV === 'production';
  const cookieHeaders = [
    serializeCookie(COOKIE_NAME_SESSION, sessionId, {
      httpOnly: true,
      secure: isHttps,
      sameSite: 'Strict',
      maxAge: SESSION_TTL_MS / 1000,
      path: '/'
    }),
    serializeCookie(COOKIE_NAME_CSRF, csrfToken, {
      httpOnly: false, // Frontend reads this to include in X-CSRF-Token header
      secure: isHttps,
      sameSite: 'Strict',
      maxAge: SESSION_TTL_MS / 1000,
      path: '/'
    })
  ];

  res.setHeader('Set-Cookie', cookieHeaders);
  return sessionData;
}

/**
 * Invalidate session on server and clear cookies on client.
 */
function destroySession(req, res) {
  const cookies = parseCookies(req.headers.cookie);
  const sessionId = cookies[COOKIE_NAME_SESSION];

  if (sessionId && sessionStore.has(sessionId)) {
    sessionStore.delete(sessionId);
  }

  // Clear cookies
  const expiredDate = new Date(0);
  const cookieHeaders = [
    serializeCookie(COOKIE_NAME_SESSION, '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict',
      expires: expiredDate,
      path: '/'
    }),
    serializeCookie(COOKIE_NAME_CSRF, '', {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict',
      expires: expiredDate,
      path: '/'
    })
  ];

  res.setHeader('Set-Cookie', cookieHeaders);
}

/**
 * Middleware: Cookie parsing + Session authentication.
 * Attaches req.user, req.session, req.cookies.
 */
function sessionAuthMiddleware(req, res, next) {
  req.cookies = parseCookies(req.headers.cookie);
  const sessionId = req.cookies[COOKIE_NAME_SESSION];

  if (sessionId && sessionStore.has(sessionId)) {
    const session = sessionStore.get(sessionId);
    const now = Date.now();

    if (now > session.expiresAt) {
      sessionStore.delete(sessionId);
    } else {
      // Sliding window extension
      session.lastActiveAt = now;
      session.expiresAt = now + SESSION_TTL_MS;

      req.session = session;
      req.user = {
        id: session.userId,
        patientId: session.patientId,
        role: session.role,
        name: session.name,
        familyMembers: session.familyMembers
      };
      return next();
    }
  }

  // Gated Demo / Dev Legacy Fallback: ONLY active in development / demo mode!
  // In production (or when simulating production), unauthenticated requests are NEVER bypassed.
  const isProd = process.env.NODE_ENV === 'production' || req.headers['x-simulate-prod'] === 'true';
  const isDemoPermitted = !isProd && (process.env.NODE_ENV !== 'production' || process.env.ENABLE_DEMO_MODE === 'true');

  if (isDemoPermitted) {
    req.user = {
      id: 'usr_demo_pat_1',
      patientId: 'MV-DEMO-001',
      role: 'PATIENT',
      name: 'Aarav Sharma',
      isDemoFallback: true,
      familyMembers: [
        { id: 'fam_1', patientId: 'MV-FAM-001', name: 'Kanta Sharma' },
        { id: 'fam_2', patientId: 'MV-FAM-002', name: 'Priya Sharma' },
        { id: 'fam_3', patientId: 'MV-FAM-003', name: 'Kabir Sharma' }
      ]
    };
    return next();
  }

  req.user = null;
  req.session = null;
  next();
}

/**
 * Middleware: Enforces that user is authenticated.
 */
function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required. Please sign in.'
    });
  }
  next();
}

/**
 * Middleware: CSRF double-submit protection on state-changing requests.
 */
function verifyCsrf(req, res, next) {
  // Safe methods skip CSRF
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  // Gated test suite exemption in dev
  const isDev = process.env.NODE_ENV !== 'production';
  if (isDev && req.headers['x-mediverse-test'] === 'true') {
    return next();
  }

  const cookieCsrf = req.cookies ? req.cookies[COOKIE_NAME_CSRF] : parseCookies(req.headers.cookie)[COOKIE_NAME_CSRF];
  const sessionId = req.cookies ? req.cookies[COOKIE_NAME_SESSION] : parseCookies(req.headers.cookie)[COOKIE_NAME_SESSION];
  const headerCsrf = req.headers['x-csrf-token'] || req.headers['x-xsrf-token'];

  // Double-submit CSRF specifically protects authenticated cookie-based sessions
  if (!sessionId && !cookieCsrf) {
    return next();
  }

  if (!cookieCsrf || !headerCsrf || cookieCsrf !== headerCsrf) {
    return res.status(403).json({
      success: false,
      error: 'CSRF token validation failed. State-changing requests must include a valid X-CSRF-Token header.'
    });
  }

  next();
}

/**
 * Construct separate consent records (Correction 2).
 * Separates Terms acceptance, Privacy Notice acknowledgement, and health data processing consent.
 */
function createConsentsRecord({
  termsAccepted = true,
  termsVersion = 'v2.1',
  privacyAcknowledged = true,
  privacyVersion = 'v2.1',
  healthDataProcessingConsented = true,
  healthDataProcessingPurpose = 'CLINICAL_CARE_AND_DIGITAL_HEALTH_LOCKER',
  clientIp = '127.0.0.1'
} = {}) {
  const timestamp = new Date().toISOString();
  return {
    termsOfService: {
      accepted: !!termsAccepted,
      version: termsVersion,
      timestamp,
      ip: clientIp
    },
    privacyNotice: {
      acknowledged: !!privacyAcknowledged,
      version: privacyVersion,
      timestamp,
      ip: clientIp
    },
    healthDataProcessing: {
      consented: !!healthDataProcessingConsented,
      purpose: healthDataProcessingPurpose,
      version: privacyVersion,
      timestamp,
      ip: clientIp
    }
  };
}

module.exports = {
  parseCookies,
  serializeCookie,
  createSession,
  destroySession,
  sessionAuthMiddleware,
  requireAuth,
  verifyCsrf,
  createConsentsRecord,
  _getSessionStore: () => sessionStore,
  _testReset: () => sessionStore.clear()
};
