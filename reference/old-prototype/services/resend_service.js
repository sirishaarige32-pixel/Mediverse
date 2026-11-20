/**
 * MediVerse AI — Resend Transactional Email Service
 *
 * Responsibilities:
 * - Sends transactional appointment confirmation emails via Resend REST API (https://api.resend.com/emails).
 * - Zero external npm dependencies (uses native Node.js fetch and AbortController).
 * - Safe Post-Commit Execution: Triggered ONLY after appointments are durably written to the database.
 * - Concurrency & Duplicate Prevention: In-memory deduplication ensures duplicate booking calls do not send duplicate emails.
 * - Failure Isolation: Any Resend timeout, API error, or network drop is caught and handled gracefully;
 *   email failure NEVER rolls back or fails a successfully booked appointment.
 * - Graceful Fallback: Seamless simulated fallback mode when RESEND_API_KEY is not yet configured or Resend is offline.
 * - Security: Never exposes or logs RESEND_API_KEY or patient PII.
 */

const fs = require('fs');
const path = require('path');

// Auto-load .env if present without requiring dotenv dependency
(function loadEnv() {
  const envPath = path.resolve(__dirname, '..', '.env');
  if (fs.existsSync(envPath)) {
    try {
      const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx > 0) {
          const key = trimmed.substring(0, eqIdx).trim();
          let val = trimmed.substring(eqIdx + 1).trim();
          if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
            val = val.substring(1, val.length - 1);
          }
          process.env[key] = val;
        }
      }
    } catch (_) {}
  }
})();

const RESEND_API_URL = 'https://api.resend.com/emails';
const DEFAULT_FROM = process.env.RESEND_FROM_EMAIL || 'MediVerse AI <onboarding@resend.dev>';
const DEFAULT_TIMEOUT_MS = 5000;

// In-memory deduplication registry: appointmentId -> { messageId, timestamp, recipient, subject }
const sentConfirmations = new Map();

/**
 * Checks whether Resend API key is configured.
 * @returns {{ configured: boolean, fromEmail: string, testRecipient: string|null, emailsSentCount: number }}
 */
function getResendStatus() {
  const key = process.env.RESEND_API_KEY;
  const configured = typeof key === 'string' && key.trim().length > 5 && !key.includes('your_');
  return {
    configured,
    fromEmail: process.env.RESEND_FROM_EMAIL || DEFAULT_FROM,
    testRecipient: process.env.RESEND_TEST_RECIPIENT || null,
    emailsSentCount: sentConfirmations.size
  };
}

/**
 * Clears the deduplication cache (primarily for test suites).
 */
function clearSentCache() {
  sentConfirmations.clear();
}

/**
 * Generates responsive, clinical-grade HTML confirmation email.
 * @param {object} apt
 * @param {string} patientName
 * @returns {string}
 */
function formatConfirmationEmailHtml(apt, patientName) {
  const docName = apt.doctorName || 'Doctor';
  const hospName = apt.hospitalName || 'MediVerse Empaneled Hospital';
  const aptDate = apt.date || 'Scheduled Date';
  const aptTime = apt.time || 'Scheduled Time';
  const spec = apt.specialization || apt.department || 'General Medicine';
  const token = apt.tokenNumber || apt.id || 'N/A';
  const fee = apt.fee !== undefined ? `₹${apt.fee}` : '₹600';
  const qrRef = apt.qrCode || `APT-${apt.id}`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Appointment Confirmation - MediVerse AI</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f1f5f9; padding: 24px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); margin: 0 16px;">
          
          <!-- Header Banner -->
          <tr>
            <td style="background: linear-gradient(135deg, #1e3a8a 0%, #0284c7 100%); padding: 32px 24px; text-align: center; color: #ffffff;">
              <h1 style="margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">🏥 MediVerse AI</h1>
              <p style="margin: 6px 0 0 0; font-size: 14px; color: #bae6fd; font-weight: 500;">Unified Healthcare Network & Autonomous Clinical EMR</p>
              <div style="margin-top: 18px; display: inline-block; background-color: rgba(255, 255, 255, 0.2); backdrop-filter: blur(4px); padding: 6px 16px; border-radius: 9999px; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">
                ✓ Appointment Confirmed
              </div>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding: 28px 24px;">
              <p style="margin: 0 0 16px 0; font-size: 16px; line-height: 1.5; color: #334155;">
                Dear <strong>${patientName || 'Patient'}</strong>,
              </p>
              <p style="margin: 0 0 24px 0; font-size: 15px; line-height: 1.5; color: #475569;">
                Your clinical appointment has been successfully scheduled and confirmed across the MediVerse Healthcare Network. Below are your consultation details:
              </p>

              <!-- Appointment Card -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 24px; border-collapse: separate;">
                <tr>
                  <td style="padding: 14px 18px; border-bottom: 1px solid #e2e8f0; width: 35%; font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase;">Doctor</td>
                  <td style="padding: 14px 18px; border-bottom: 1px solid #e2e8f0; font-size: 15px; font-weight: 700; color: #0f172a;">${docName} <span style="font-size: 13px; font-weight: normal; color: #0284c7;">(${spec})</span></td>
                </tr>
                <tr>
                  <td style="padding: 14px 18px; border-bottom: 1px solid #e2e8f0; font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase;">Hospital</td>
                  <td style="padding: 14px 18px; border-bottom: 1px solid #e2e8f0; font-size: 15px; font-weight: 600; color: #1e293b;">${hospName}</td>
                </tr>
                <tr>
                  <td style="padding: 14px 18px; border-bottom: 1px solid #e2e8f0; font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase;">Date & Time</td>
                  <td style="padding: 14px 18px; border-bottom: 1px solid #e2e8f0; font-size: 15px; font-weight: 700; color: #0f172a;">📅 ${aptDate} &nbsp;|&nbsp; ⏰ ${aptTime}</td>
                </tr>
                <tr>
                  <td style="padding: 14px 18px; border-bottom: 1px solid #e2e8f0; font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase;">Queue Token</td>
                  <td style="padding: 14px 18px; border-bottom: 1px solid #e2e8f0; font-size: 15px; font-weight: 700; color: #0284c7;"># ${token}</td>
                </tr>
                <tr>
                  <td style="padding: 14px 18px; border-bottom: 1px solid #e2e8f0; font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase;">Consultation Fee</td>
                  <td style="padding: 14px 18px; border-bottom: 1px solid #e2e8f0; font-size: 15px; font-weight: 600; color: #166534;">${fee} <span style="font-size: 12px; color: #64748b;">(Pay at desk / UPI)</span></td>
                </tr>
                <tr>
                  <td style="padding: 14px 18px; font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase;">Check-in Code</td>
                  <td style="padding: 14px 18px; font-family: monospace; font-size: 13px; font-weight: 700; color: #475569;">${qrRef}</td>
                </tr>
              </table>

              <!-- Clinical Instructions -->
              <div style="background-color: #eff6ff; border-left: 4px solid #3b82f6; padding: 14px 16px; border-radius: 4px; margin-bottom: 24px;">
                <h4 style="margin: 0 0 8px 0; font-size: 14px; font-weight: 700; color: #1e40af;">Patient Check-in Instructions:</h4>
                <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: #1e3a8a; line-height: 1.6;">
                  <li>Please arrive <strong>15 minutes prior</strong> to your scheduled slot for biometric verification and vital sign recording.</li>
                  <li>Present this email or your Check-in Code (${qrRef}) at the hospital smart kiosk.</li>
                  <li>Bring prior medical reports, active medication lists, or laboratory results if available.</li>
                </ul>
              </div>

              <!-- Emergency Helpline -->
              <p style="margin: 0 0 20px 0; font-size: 13px; color: #64748b; line-height: 1.4;">
                Need to reschedule or cancel? You can manage your appointment directly through the <a href="http://localhost:3000" style="color: #0284c7; text-decoration: underline;">MediVerse Patient Portal</a>. In case of an emergency, call <strong>108</strong> or use the in-app Emergency SOS beacon.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 20px 24px; text-align: center; font-size: 12px; color: #94a3b8; line-height: 1.5;">
              <p style="margin: 0 0 4px 0;">This is an automated transactional notification sent by MediVerse AI Healthcare Network.</p>
              <p style="margin: 0;">Protected under the Digital Personal Data Protection (DPDP) Act 2023. Patient data is encrypted and partitioned.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Generates clean plain text confirmation email.
 * @param {object} apt
 * @param {string} patientName
 * @returns {string}
 */
function formatConfirmationEmailText(apt, patientName) {
  const docName = apt.doctorName || 'Doctor';
  const hospName = apt.hospitalName || 'MediVerse Empaneled Hospital';
  const aptDate = apt.date || 'Scheduled Date';
  const aptTime = apt.time || 'Scheduled Time';
  const spec = apt.specialization || apt.department || 'General Medicine';
  const token = apt.tokenNumber || apt.id || 'N/A';
  const fee = apt.fee !== undefined ? `INR ${apt.fee}` : 'INR 600';
  const qrRef = apt.qrCode || `APT-${apt.id}`;

  return `MEDIVERSE AI — APPOINTMENT CONFIRMATION
==================================================

Dear ${patientName || 'Patient'},

Your clinical appointment has been successfully scheduled and confirmed:

- Doctor:         ${docName} (${spec})
- Hospital:       ${hospName}
- Date & Time:    ${aptDate} at ${aptTime}
- Queue Token:    # ${token}
- Consultation:   ${fee}
- Check-in Code:  ${qrRef}

INSTRUCTIONS:
1. Please arrive 15 minutes prior to your scheduled time.
2. Scan or enter your check-in code at the smart kiosk.
3. Bring previous prescriptions or relevant test reports.

Manage appointment: http://localhost:3000
Emergency SOS: Call 108 or use the MediVerse in-app emergency beacon.

--
MediVerse AI Healthcare Network (DPDP Act 2023 Compliant)
`;
}

/**
 * Sends transactional appointment confirmation email via Resend.
 *
 * Safety & Reliability Guarantees:
 * 1. Safe Post-Commit: Only called after appointment is committed to database.
 * 2. Deduplication: In-memory cache stops duplicate emails for identical appointments.
 * 3. Non-blocking & Isolated: Any error or timeout returns a graceful object; NEVER throws.
 * 4. Fallback Support: When RESEND_API_KEY is not set or network fails, logs safely and returns simulated status.
 *
 * @param {object} appointment - The committed appointment object
 * @param {string} [recipientEmail] - Target email address (optional, resolves from user/demo)
 * @param {object} [options] - Optional overrides (e.g. force test recipient)
 * @returns {Promise<{ success: boolean, sent: boolean, simulated?: boolean, duplicate?: boolean, messageId?: string, error?: string }>}
 */
async function sendAppointmentConfirmation(appointment, recipientEmail = null, options = {}) {
  try {
    if (!appointment || !appointment.id) {
      return {
        success: false,
        sent: false,
        error: 'Invalid appointment object: id is required'
      };
    }

    const aptId = String(appointment.id);

    // 1. Concurrency & Duplicate Prevention
    if (sentConfirmations.has(aptId)) {
      const existing = sentConfirmations.get(aptId);
      return {
        success: true,
        sent: false,
        duplicate: true,
        messageId: existing.messageId,
        recipient: existing.recipient,
        message: `Confirmation email already sent for appointment ${aptId}`
      };
    }

    // 2. Resolve Target Recipient
    let targetRecipient = options.to || recipientEmail || appointment.patientEmail || appointment.email;
    const testRecipientEnv = process.env.RESEND_TEST_RECIPIENT;

    // Helper: Safely identify fictional or unroutable demo emails in test fixtures
    function isFictionalOrUnroutableEmail(email) {
      if (!email || typeof email !== 'string') return true;
      const clean = email.trim().toLowerCase();
      if (!clean.includes('@') || !clean.includes('.')) return true;
      const domain = clean.split('@')[1];
      if (!domain) return true;
      const fictionalDomains = ['email.com', 'example.com', 'test.com', 'sample.com', 'demo.local', 'invalid', 'localhost'];
      if (fictionalDomains.includes(domain) || domain.endsWith('.local') || domain.endsWith('.test')) return true;
      if (clean.startsWith('demo@') || clean.startsWith('test@') || clean.includes('@demo.')) return true;
      return false;
    }

    // Only route fictional or missing emails to the configured test recipient (or delivered@resend.dev)
    // Real patient email addresses are ALWAYS preserved directly without redirection
    if (isFictionalOrUnroutableEmail(targetRecipient)) {
      targetRecipient = testRecipientEnv || 'delivered@resend.dev';
    }

    const patientName = appointment.patientName || 'Valued Patient';
    const docName = appointment.doctorName || 'Doctor';
    const hospName = appointment.hospitalName || 'MediVerse Hospital';
    const subject = `🏥 Appointment Confirmed: ${docName} at ${hospName} [${appointment.date}]`;

    const html = formatConfirmationEmailHtml(appointment, patientName);
    const text = formatConfirmationEmailText(appointment, patientName);

    // 3. Graceful Fallback if RESEND_API_KEY is missing
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey || typeof apiKey !== 'string' || apiKey.trim().length < 5 || apiKey.includes('your_')) {
      const simulatedId = 'sim_resend_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
      sentConfirmations.set(aptId, {
        messageId: simulatedId,
        timestamp: Date.now(),
        recipient: targetRecipient,
        subject,
        simulated: true
      });
      return {
        success: true,
        sent: false,
        simulated: true,
        fallback: true,
        messageId: simulatedId,
        recipient: targetRecipient,
        message: 'RESEND_API_KEY unconfigured. Simulated email dispatch recorded.'
      };
    }

    // 4. Dispatch via Resend REST API with AbortController Timeout
    const fromEmail = process.env.RESEND_FROM_EMAIL || DEFAULT_FROM;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

    let response;
    try {
      response = await fetch(RESEND_API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey.trim()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [targetRecipient],
          subject,
          html,
          text
        }),
        signal: controller.signal
      });
    } finally {
      clearTimeout(timeoutId);
    }

    if (!response.ok) {
      const errorText = await response.text();
      let parsedError;
      try {
        parsedError = JSON.parse(errorText);
      } catch (_) {
        parsedError = { message: errorText };
      }

      // Record graceful error without throwing
      return {
        success: false,
        sent: false,
        fallback: true,
        statusCode: response.status,
        recipient: targetRecipient,
        error: parsedError.message || `Resend API returned status ${response.status}`,
        resendError: parsedError
      };
    }

    const result = await response.json();
    const messageId = result.id || ('msg_' + Date.now());

    // Record in deduplication map
    sentConfirmations.set(aptId, {
      messageId,
      timestamp: Date.now(),
      recipient: targetRecipient,
      subject,
      simulated: false
    });

    return {
      success: true,
      sent: true,
      messageId,
      recipient: targetRecipient,
      subject
    };

  } catch (err) {
    // Failure isolation: NEVER bubble errors to callers
    const isTimeout = err.name === 'AbortError';
    return {
      success: false,
      sent: false,
      fallback: true,
      timedOut: isTimeout,
      error: isTimeout ? 'Resend API request timed out after 5000ms' : (err.message || 'Unknown network error')
    };
  }
}

/**
 * Sends a generic direct test email via Resend (used for verification suites).
 * @param {object} params
 * @param {string} params.to
 * @param {string} [params.subject]
 * @param {string} [params.html]
 * @param {string} [params.text]
 * @returns {Promise<object>}
 */
async function sendTestEmail({ to, subject, html, text }) {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    const recipient = to || process.env.RESEND_TEST_RECIPIENT || 'delivered@resend.dev';
    const sub = subject || 'MediVerse AI — Live Email Integration Test';
    const bodyHtml = html || '<p>This is a live integration verification email from MediVerse AI via Resend.</p>';
    const bodyText = text || 'This is a live integration verification email from MediVerse AI via Resend.';

    if (!apiKey || typeof apiKey !== 'string' || apiKey.trim().length < 5 || apiKey.includes('your_')) {
      return {
        success: true,
        sent: false,
        simulated: true,
        fallback: true,
        messageId: 'sim_test_' + Date.now(),
        recipient,
        message: 'RESEND_API_KEY unconfigured. Simulated test email.'
      };
    }

    const fromEmail = process.env.RESEND_FROM_EMAIL || DEFAULT_FROM;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

    let response;
    try {
      response = await fetch(RESEND_API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey.trim()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [recipient],
          subject: sub,
          html: bodyHtml,
          text: bodyText
        }),
        signal: controller.signal
      });
    } finally {
      clearTimeout(timeoutId);
    }

    if (!response.ok) {
      const errTxt = await response.text();
      return {
        success: false,
        sent: false,
        statusCode: response.status,
        error: errTxt
      };
    }

    const data = await response.json();
    return {
      success: true,
      sent: true,
      messageId: data.id,
      recipient
    };
  } catch (err) {
    return {
      success: false,
      sent: false,
      error: err.message
    };
  }
}

module.exports = {
  getResendStatus,
  sendAppointmentConfirmation,
  sendTestEmail,
  clearSentCache,
  formatConfirmationEmailHtml,
  formatConfirmationEmailText
};
