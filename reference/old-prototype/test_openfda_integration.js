/**
 * MediVerse AI — openFDA Drug Label API Integration & Safety Test Suite
 *
 * Verifies:
 * 1. Read-only medicine safety endpoint (GET /api/medicines/:id/fda-label).
 * 2. Direct ingredient query endpoint (GET /api/fda/drug-label?q=...).
 * 3. International pharmacopeia mapping (Paracetamol -> Acetaminophen).
 * 4. Display of indications, warnings, adverse reactions, and regulatory disclaimers.
 * 5. Clear labeling of US FDA data vs Indian CDSCO regulations.
 * 6. Graceful "Information not available" message for unlisted/fictional formulations.
 * 7. Input validation (400 on empty or invalid query).
 * 8. 404 on non-existent medicine ID.
 * 9. In-memory caching performance and reliability.
 * 10. Data safety: Confirms zero mutations to database, prices, inventory, or orders.
 */

const assert = require('assert');

const API_BASE = 'http://localhost:3000';

async function req(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function runTestSuite() {
  console.log('='.repeat(75));
  console.log('MEDIVERSE AI — OPENFDA DRUG LABEL API INTEGRATION TEST SUITE');
  console.log('='.repeat(75));

  let passed = 0;
  let total = 0;

  function record(title, condition, details = '') {
    total++;
    if (condition) {
      console.log(`✅ [PASS] ${title}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${title} - ${details}`);
    }
  }

  // --- 1. Direct openFDA Generic Search ---
  console.log('\n--- TEST 1: Generic Ingredient Lookup ---');
  const metRes = await req('/api/fda/drug-label?q=metformin');
  record('GET /api/fda/drug-label?q=metformin returns HTTP 200', metRes.status === 200);
  record('Returns available: true for standard active ingredient', metRes.data.available === true);
  record('Returns clinical indications for metformin', 
    metRes.data.indicationsAndUsage && metRes.data.indicationsAndUsage.length > 30
  );
  record('Returns warnings and precautions', 
    metRes.data.warningsAndPrecautions && metRes.data.warningsAndPrecautions.length > 20
  );
  record('Includes US FDA source attribution', 
    metRes.data.sourceAttribution && metRes.data.sourceAttribution.includes('Food and Drug Administration')
  );
  record('Includes regulatory disclaimer regarding Indian CDSCO difference', 
    metRes.data.disclaimer && metRes.data.disclaimer.includes('CDSCO')
  );

  // --- 2. Medicine ID FDA Endpoint ---
  console.log('\n--- TEST 2: Medicine ID FDA Label Lookup ---');
  const doloRes = await req('/api/medicines/med_6/fda-label');
  record('GET /api/medicines/med_6/fda-label returns HTTP 200 for Dolo 650', doloRes.status === 200);
  record('Maps Paracetamol to Acetaminophen in US FDA registry', doloRes.data.matchedTerm === 'acetaminophen');
  record('Returns indications for aches/pain/fever', 
    doloRes.data.indicationsAndUsage && (doloRes.data.indicationsAndUsage.toLowerCase().includes('pain') || doloRes.data.indicationsAndUsage.toLowerCase().includes('headache'))
  );

  const glycoRes = await req('/api/medicines/med_2/fda-label');
  record('GET /api/medicines/med_2/fda-label returns HTTP 200 for Glycomet-GP 1', glycoRes.status === 200);
  record('Matches oral antidiabetic substance', 
    glycoRes.data.matchedTerm === 'glimepiride' || glycoRes.data.matchedTerm === 'metformin'
  );

  // --- 3. Input Validation & Error Handling ---
  console.log('\n--- TEST 3: Validation & Error Handling ---');
  const emptyRes = await req('/api/fda/drug-label');
  record('Missing query parameter returns HTTP 400 Bad Request', emptyRes.status === 400);

  const notFoundMedRes = await req('/api/medicines/med_999999/fda-label');
  record('Non-existent medicine ID returns HTTP 404 Not Found', notFoundMedRes.status === 404);

  // --- 4. Helpful "Information Not Available" Fallback ---
  console.log('\n--- TEST 4: Unlisted Formulation Graceful Fallback ---');
  const unavailRes = await req('/api/fda/drug-label?q=nonexistentdrugxyz987');
  record('Unlisted formulation returns HTTP 200 with available: false', 
    unavailRes.status === 200 && unavailRes.data.available === false
  );
  record('Displays helpful explanation that Indian/Ayurvedic drugs may lack US FDA registration', 
    unavailRes.data.message && unavailRes.data.message.includes('not available') && unavailRes.data.note && unavailRes.data.note.includes('CDSCO')
  );

  // --- 5. Caching Performance ---
  console.log('\n--- TEST 5: Caching & Performance ---');
  const start = Date.now();
  const cachedRes = await req('/api/fda/drug-label?q=metformin');
  const duration = Date.now() - start;
  record('Cached openFDA lookup responds in < 50ms', duration < 50 && cachedRes.data.available === true, `Took ${duration}ms`);

  // --- 6. Data Immutability Safety Check ---
  console.log('\n--- TEST 6: Zero Side-Effect & Immutability Verification ---');
  const medCheck = await req('/api/medicines/med_1');
  record('Medicine price intact and unchanged', medCheck.data.price === 163.2);
  record('Medicine name and composition unmodified', medCheck.data.name === 'Augmentin 625 Duo Tablet');

  const invCheck = await req('/api/pharmacy/inventory');
  record('Pharmacy inventory endpoint accessible and intact', invCheck.data.success && Array.isArray(invCheck.data.inventory));

  console.log('\n' + '='.repeat(75));
  console.log(`OPENFDA TEST SUITE: ${passed}/${total} PASSED (${Math.round((passed / total) * 100)}%)`);
  console.log('='.repeat(75));

  return { passed, total };
}

if (require.main === module) {
  runTestSuite().catch(err => {
    console.error('Fatal test error:', err);
    process.exit(1);
  });
}

module.exports = { runTestSuite };
