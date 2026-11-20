/**
 * MediVerse AI — openFDA Drug Label Public API Service
 *
 * Integrates the official US FDA Drug Label Public API (api.fda.gov)
 * to provide clinical indications, warnings, and adverse reactions for medicines.
 *
 * Safety & Architecture:
 * - Read-only: Never mutates database, inventory, pricing, or orders.
 * - Input validation & sanitization: Prevents injection or malformed query strings.
 * - 5-second timeout with AbortController.
 * - In-memory LRU-style cache (1-hour TTL) for performance and rate-limit preservation.
 * - US/UK pharmacopeia mapping (e.g. Paracetamol -> Acetaminophen).
 * - Clear source attribution & regulatory disclaimer (FDA vs CDSCO/India).
 * - Graceful fallback when an ingredient is not in the US FDA database.
 */

const OPENFDA_BASE_URL = 'https://api.fda.gov/drug/label.json';
const TIMEOUT_MS = 5000;
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

// In-memory cache: query -> { data, timestamp }
const labelCache = new Map();

// Regional international salt name aliases (Indian/British Pharmacopoeia -> US Pharmacopoeia)
const DRUG_NAME_ALIASES = {
  'paracetamol': 'acetaminophen',
  'dolo': 'acetaminophen',
  'crocin': 'acetaminophen',
  'amoxycillin': 'amoxicillin',
  'clavulanic acid': 'clavulanate',
  'salbutamol': 'albuterol',
  'frusemide': 'furosemide',
  'pantoprazole sodium': 'pantoprazole',
  'atorvastatin calcium': 'atorvastatin',
  'montelukast sodium': 'montelukast',
  'levocetirizine dihydrochloride': 'levocetirizine',
  'glimepiride': 'glimepiride',
  'metformin hydrochloride': 'metformin',
  'telmisartan': 'telmisartan'
};

const REGULATORY_DISCLAIMER =
  'Notice: This drug labeling data is sourced from the US Food and Drug Administration (openFDA) ' +
  'for informational reference only. In India, pharmaceuticals are regulated by the Central Drugs Standard ' +
  'Control Organization (CDSCO) and state licensing authorities. Indian brand names, combinations, strengths, ' +
  'and indications may differ from US-approved formulations. Always follow your prescribing doctor\'s advice.';

/**
 * Cleans raw FDA text fields (removes section numbering headers, trims length).
 * @param {string} text
 * @param {number} maxLen
 * @returns {string}
 */
function cleanFdaText(text, maxLen = 600) {
  if (!text || typeof text !== 'string') return '';
  let cleaned = text
    .replace(/^[0-9]+(\.[0-9]+)*\s+[A-Z\s,/-]+(\n|\r\n)?/, '') // remove leading section title like "1 INDICATIONS AND USAGE"
    .replace(/\[see\s+[^\]]+\]/gi, '') // remove cross references like [see Warnings and Precautions (5.1)]
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.length > maxLen) {
    const cut = cleaned.substring(0, maxLen);
    const lastPeriod = cut.lastIndexOf('.');
    cleaned = (lastPeriod > 200 ? cut.substring(0, lastPeriod + 1) : cut) + ' ...';
  }
  return cleaned;
}

/**
 * Extracts searchable drug terms from a composite medicine name or composition.
 * E.g., "Amoxicillin 500mg + Clavulanic Acid 125mg" -> ["amoxicillin", "clavulanate"]
 * @param {string} input
 * @returns {string[]}
 */
function extractSearchTerms(input) {
  if (!input || typeof input !== 'string') return [];
  // Strip dosages, IP/BP/USP standards, and filler words
  const sanitized = input
    .toLowerCase()
    .replace(/\b[0-9]+(\.[0-9]+)?\s*(mg|mcg|gm|g|ml|iu| tablet| capsule| strip| duo| pr| sr| er)\b/gi, ' ')
    .replace(/\b(ip|bp|usp|salt|salts|prolonged release|sustained release|extended release|hydrochloride|sodium|calcium|potassium)\b/gi, ' ')
    .replace(/[+&/,]/g, ' ')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .trim();

  const rawTokens = sanitized.split(/\s+/).filter(t => t.length > 2);
  const terms = [];

  for (const token of rawTokens) {
    const mapped = DRUG_NAME_ALIASES[token] || token;
    if (!terms.includes(mapped)) {
      terms.push(mapped);
    }
  }

  return terms;
}

/**
 * Queries openFDA API for a given search query.
 * @param {string} term
 * @returns {Promise<object|null>}
 */
async function queryOpenFdaEndpoint(term) {
  if (!term || typeof term !== 'string') return null;
  const cleanTerm = term.trim().toLowerCase();

  // Check cache
  const cached = labelCache.get(cleanTerm);
  if (cached && (Date.now() - cached.timestamp < CACHE_TTL_MS)) {
    return cached.data;
  }

  const encodedTerm = encodeURIComponent(cleanTerm);
  // Multi-field query targeting generic name, substance name, or brand name
  const queryParam = `openfda.generic_name:"${encodedTerm}"+OR+openfda.substance_name:"${encodedTerm}"+OR+openfda.brand_name:"${encodedTerm}"`;
  const url = `${OPENFDA_BASE_URL}?search=${queryParam}&limit=1`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) {
      if (res.status === 404) {
        // Drug not found in US FDA database
        return null;
      }
      console.warn(`[OpenFDA] HTTP ${res.status} from openFDA API for term "${cleanTerm}"`);
      return null;
    }

    const data = await res.json();
    const item = data.results && data.results[0];
    if (!item) return null;

    const parsed = {
      matchedTerm: cleanTerm,
      openfda: {
        brandName: item.openfda?.brand_name?.[0] || null,
        genericName: item.openfda?.generic_name?.[0] || null,
        substanceName: item.openfda?.substance_name?.[0] || null,
        manufacturer: item.openfda?.manufacturer_name?.[0] || null,
        route: item.openfda?.route?.[0] || null
      },
      indications: cleanFdaText(item.indications_and_usage?.[0], 500),
      warnings: cleanFdaText((item.warnings_and_cautions || item.warnings)?.[0], 500),
      boxedWarning: item.boxed_warning?.[0] ? cleanFdaText(item.boxed_warning[0], 400) : null,
      adverseReactions: cleanFdaText(item.adverse_reactions?.[0], 500),
      dosage: cleanFdaText(item.dosage_and_administration?.[0], 400)
    };

    // Save in cache
    labelCache.set(cleanTerm, { data: parsed, timestamp: Date.now() });
    return parsed;
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') {
      console.warn(`[OpenFDA] Request timed out after ${TIMEOUT_MS}ms for term "${cleanTerm}"`);
    } else {
      console.warn(`[OpenFDA] Network/API error for term "${cleanTerm}":`, err.message);
    }
    return null;
  }
}

/**
 * High-level lookup: searches for FDA drug label by medicine name, composition, or generic name.
 * Tries multiple search strategies (generic, composition tokens, then full name).
 *
 * @param {object} params
 * @param {string} [params.name] - Branded medicine name (e.g. "Augmentin 625 Duo")
 * @param {string} [params.genericName] - Generic name (e.g. "Amoxicillin and Potassium Clavulanate")
 * @param {string} [params.composition] - Composition text (e.g. "Amoxicillin 500mg + Clavulanic Acid 125mg")
 * @returns {Promise<object>} Standardized drug safety & label response
 */
async function getDrugLabelInfo({ name = '', genericName = '', composition = '' }) {
  const candidateTerms = [];

  // 1. Direct alias check
  const nameLower = (name || '').toLowerCase().trim();
  for (const [aliasKey, aliasVal] of Object.entries(DRUG_NAME_ALIASES)) {
    if (nameLower.includes(aliasKey) && !candidateTerms.includes(aliasVal)) {
      candidateTerms.push(aliasVal);
    }
  }

  // 2. Generic name terms
  if (genericName) {
    extractSearchTerms(genericName).forEach(t => {
      if (!candidateTerms.includes(t)) candidateTerms.push(t);
    });
  }

  // 3. Composition terms
  if (composition) {
    extractSearchTerms(composition).forEach(t => {
      if (!candidateTerms.includes(t)) candidateTerms.push(t);
    });
  }

  // 4. Name tokens as fallback
  if (name) {
    extractSearchTerms(name).forEach(t => {
      if (!candidateTerms.includes(t)) candidateTerms.push(t);
    });
  }

  let foundData = null;
  for (const term of candidateTerms) {
    foundData = await queryOpenFdaEndpoint(term);
    if (foundData) break;
  }

  if (foundData) {
    return {
      success: true,
      available: true,
      searchedTerms: candidateTerms,
      matchedTerm: foundData.matchedTerm,
      openfda: foundData.openfda,
      indicationsAndUsage: foundData.indications || 'Information on specific indications not listed in summary.',
      warningsAndPrecautions: foundData.warnings || 'Consult physician and product literature for specific warnings.',
      boxedWarning: foundData.boxedWarning,
      adverseReactions: foundData.adverseReactions || 'Refer to prescribing doctor or pharmacist for adverse event guidance.',
      dosageAndAdministration: foundData.dosage || 'Take only as directed by a licensed healthcare professional.',
      sourceAttribution: 'US Food and Drug Administration (openFDA Drug Label API)',
      disclaimer: REGULATORY_DISCLAIMER,
      isUsaData: true,
      retrievedAt: new Date().toISOString()
    };
  }

  // Graceful fallback when not found in US FDA dataset
  return {
    success: true,
    available: false,
    searchedTerms: candidateTerms,
    message: 'Official US FDA drug-label information is not available for this specific formulation or brand name.',
    note: 'Many medicines approved in India by CDSCO or manufactured under Ayurvedic/herbal pharmacopeia are not registered in the US FDA database.',
    sourceAttribution: 'US Food and Drug Administration (openFDA Drug Label API)',
    disclaimer: REGULATORY_DISCLAIMER,
    isUsaData: true,
    retrievedAt: new Date().toISOString()
  };
}

module.exports = {
  getDrugLabelInfo,
  extractSearchTerms,
  cleanFdaText,
  REGULATORY_DISCLAIMER
};
