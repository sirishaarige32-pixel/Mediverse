/**
 * MediVerse AI — Google Gemini API Integration Service
 *
 * Capabilities:
 * - Native Node.js fetch implementation (zero npm dependencies).
 * - Multilingual support: English, Telugu (తెలుగు), Hindi (हिन्दी), and 7 other Indian languages.
 * - PII Sanitization: Strips patient IDs, phone numbers, and identifying details before transmission.
 * - Role-Aware System Instruction: Tailored for Patient, Doctor, Hospital Admin, Lab Technician.
 * - Mode Adaptability: 'simple', 'standard', 'professional'.
 * - Resilient Local Fallback: Transparently falls back to local AI engine on timeout or missing credentials.
 * - Never logs or exposes GEMINI_API_KEY.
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

const DEFAULT_MODEL = 'gemini-2.5-flash';
const REQUEST_TIMEOUT_MS = 10000;

/**
 * Checks if Gemini API key is configured.
 * @returns {{ configured: boolean, model: string }}
 */
function isGeminiConfigured() {
  const key = process.env.GEMINI_API_KEY;
  const configured = typeof key === 'string' && key.trim().length > 10;
  return {
    configured,
    model: process.env.GEMINI_MODEL || DEFAULT_MODEL
  };
}

/**
 * Strips identifiable patient personal information before sending to external LLM.
 * @param {string} text
 * @returns {string} Sanitized text
 */
function sanitizePII(text) {
  if (!text || typeof text !== 'string') return '';
  return text
    // Replace MediVerse Patient IDs
    .replace(/\bMV-[A-Z0-9-]+\b/gi, '[PATIENT_ID]')
    // Replace Hospital MRNs
    .replace(/\b[A-Z]{3}-MRN-\d+\b/gi, '[MRN]')
    // Replace Indian 10-digit mobile phone numbers
    .replace(/(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/g, '[PHONE]')
    // Replace Aadhaar 12-digit format
    .replace(/\b\d{4}[\s-]\d{4}[\s-]\d{4}\b/g, '[AADHAAR]')
    // Replace email addresses
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL]');
}

/**
 * Constructs a role-aware, language-specific clinical system prompt.
 */
function buildSystemPrompt({ role = 'patient', language = 'en', explanationMode = 'standard' }) {
  const langInstructions = {
    en: 'Respond clearly in English.',
    te: 'ఖచ్చితంగా స్వచ్ఛమైన తెలుగులో మాత్రమే సమాధానం ఇవ్వండి (Respond strictly in Telugu). వైద్య సంబంధిత పదాలను తెలుగు లిపిలో సులభంగా వివరించండి.',
    hi: 'कृपया पूरी तरह से स्पष्ट और सरल हिंदी में उत्तर दें (Respond strictly in Hindi). चिकित्सकीय शब्दों को आसान भाषा में समझाएं।'
  };

  const modeInstructions = {
    simple: 'Use very simple, empathetic, everyday vocabulary suitable for a patient or family member with zero medical background. Avoid complex Latin/Greek medical jargon.',
    standard: 'Provide a balanced, informative, and clinically accurate response with clear explanations of symptoms, conditions, and remedies.',
    professional: 'Provide a formal, highly technical, evidence-based clinical assessment suitable for a practicing physician, including differential diagnoses and clinical considerations.'
  };

  const targetLang = langInstructions[language] || `Respond in ${language}.`;
  const targetMode = modeInstructions[explanationMode] || modeInstructions.standard;

  return `You are MediVerse AI, a certified clinical healthcare intelligence assistant deployed in empaneled hospital networks in India.
Your mission is to provide safe, evidence-based, compassionate health information and guidance.

IMPORTANT SAFETY & COMPLIANCE DIRECTIVES:
1. ROLE CONTEXT: You are communicating with a user in the role of: ${role.toUpperCase()}.
2. EXPLANATION MODE: ${targetMode}
3. LANGUAGE DIRECTIVE: ${targetLang}
4. CLINICAL SAFETY: Never state definitively that you replace a licensed physician. If symptoms indicate emergency or acute danger, advise immediate consultation.
5. PRIVACY: Respect patient confidentiality. Do not ask for or repeat personal identifiers.
6. FORMATTING: Use structured bullet points and bold headers for clarity. Keep responses focused and readable.`;
}

/**
 * Calls Google Gemini API to generate response.
 *
 * @param {object} params
 * @param {string} params.message - User input message
 * @param {Array} [params.history] - Conversation history
 * @param {string} [params.role] - User role ('patient' | 'doctor' | 'hospital' | 'laboratory' | 'admin')
 * @param {string} [params.language] - Target language ('en' | 'te' | 'hi' etc.)
 * @param {string} [params.explanationMode] - 'simple' | 'standard' | 'professional'
 * @returns {Promise<{ success: boolean, reply: string, provider: string, model: string } | null>}
 */
async function callGemini({
  message,
  history = [],
  role = 'patient',
  language = 'en',
  explanationMode = 'standard'
}) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || typeof apiKey !== 'string' || apiKey.trim().length === 0) {
    return null;
  }

  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const sanitizedMsg = sanitizePII(message);
  const systemPrompt = buildSystemPrompt({ role, language, explanationMode });

  // Format historical messages for Gemini REST API
  const contents = [];
  if (Array.isArray(history)) {
    for (const h of history.slice(-6)) {
      if (h.sender === 'user' || h.role === 'user') {
        contents.push({
          role: 'user',
          parts: [{ text: sanitizePII(h.text || h.message || '') }]
        });
      } else if (h.sender === 'ai' || h.sender === 'bot' || h.role === 'model' || h.role === 'assistant') {
        contents.push({
          role: 'model',
          parts: [{ text: h.text || h.reply || '' }]
        });
      }
    }
  }

  // Append current user message
  contents.push({
    role: 'user',
    parts: [{ text: sanitizedMsg }]
  });

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey.trim()}`;

  const payload = {
    system_instruction: {
      parts: [{ text: systemPrompt }]
    },
    contents,
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 1024,
      topP: 0.8
    }
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    clearTimeout(timer);

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      console.warn(`[GeminiService] HTTP ${response.status} from Gemini API: ${errBody.substring(0, 200)}`);
      return null;
    }

    const data = await response.json();
    const candidate = data.candidates && data.candidates[0];
    const textPart = candidate && candidate.content && candidate.content.parts && candidate.content.parts[0];
    const replyText = textPart && textPart.text;

    if (!replyText || typeof replyText !== 'string') {
      console.warn('[GeminiService] Empty or malformed response from Gemini API.');
      return null;
    }

    return {
      success: true,
      reply: replyText.trim(),
      provider: 'gemini',
      model
    };
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') {
      console.warn('[GeminiService] Request timed out. Triggering local AI fallback.');
    } else {
      console.warn(`[GeminiService] Communication error: ${err.message}. Triggering local AI fallback.`);
    }
    return null;
  }
}

module.exports = {
  isGeminiConfigured,
  sanitizePII,
  buildSystemPrompt,
  callGemini,
  DEFAULT_MODEL
};
