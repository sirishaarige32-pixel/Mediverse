/**
 * MediVerse AI — Six Portals Read-Only Comprehensive Audit (Aligned with server.js routes)
 */

const assert = require('assert');

const BASE_URL = 'http://localhost:3000';

async function audit() {
  console.log('===========================================================================');
  console.log('MEDIVERSE AI — SIX CLINICAL PORTALS END-TO-END READ-ONLY AUDIT');
  console.log('===========================================================================\n');

  let passed = 0;
  let total = 0;

  async function check(name, fn) {
    total++;
    try {
      const res = await fn();
      if (res.ok) {
        passed++;
        console.log(`  ✅ [PASS] ${name}${res.detail ? ' — ' + res.detail : ''}`);
      } else {
        console.error(`  ❌ [FAIL] ${name} — ${res.detail}`);
      }
    } catch (e) {
      console.error(`  ❌ [FAIL] ${name} — ${e.message}`);
    }
  }

  // --- PORTAL 1: PATIENT PORTAL ---
  console.log('--- 1. PATIENT PORTAL & CLINICAL WORKFLOWS ---');
  await check('Patient Primary Profile (GET /api/profile)', async () => {
    const r = await fetch(`${BASE_URL}/api/profile`);
    const d = await r.json();
    return { ok: r.ok && Boolean(d.name), detail: `Patient: ${d.name || d.patientId}` };
  });

  await check('Family Profiles & ABDM Linked Dependents (GET /api/family)', async () => {
    const r = await fetch(`${BASE_URL}/api/family`);
    const d = await r.json();
    return { ok: r.ok && Array.isArray(d), detail: `Count: ${d.length} members` };
  });

  await check('Patient Clinical Appointments (GET /api/appointments)', async () => {
    const r = await fetch(`${BASE_URL}/api/appointments`);
    const d = await r.json();
    return { ok: r.ok && Array.isArray(d), detail: `Active: ${d.length} appointments` };
  });

  await check('Patient EMR Health Records & Vault (GET /api/medical-records)', async () => {
    const r = await fetch(`${BASE_URL}/api/medical-records`);
    const d = await r.json();
    return { ok: r.ok && Array.isArray(d), detail: `Vault records: ${d.length}` };
  });

  await check('DPDP Consent Grants & Requests (GET /api/consent/requests)', async () => {
    const r = await fetch(`${BASE_URL}/api/consent/requests`);
    const d = await r.json();
    return { ok: r.ok && Array.isArray(d), detail: `Consent grants: ${d.length}` };
  });

  await check('Patient Bills & Payments Telemetry (GET /api/bills)', async () => {
    const r = await fetch(`${BASE_URL}/api/bills`);
    const d = await r.json();
    return { ok: r.ok && Array.isArray(d), detail: `Bills tracked: ${d.length}` };
  });

  // --- PORTAL 2: DOCTOR PORTAL ---
  console.log('\n--- 2. DOCTOR PORTAL & CONSULTATION ROSTER ---');
  await check('Doctor Directory via DAL (GET /api/doctors)', async () => {
    const r = await fetch(`${BASE_URL}/api/doctors`);
    const d = await r.json();
    return { ok: r.ok && Array.isArray(d), detail: `Doctors: ${d.length}` };
  });

  await check('Single Doctor Details & Specialization (GET /api/doctors/doc_demo_1)', async () => {
    const r = await fetch(`${BASE_URL}/api/doctors/doc_demo_1`);
    const d = await r.json();
    return { ok: r.ok && Boolean(d.name), detail: `${d.name} (${d.specialization})` };
  });

  await check('Doctor Clinic Dashboard (GET /api/doctor/dashboard)', async () => {
    const r = await fetch(`${BASE_URL}/api/doctor/dashboard`);
    const d = await r.json();
    return { ok: r.ok, detail: `Loaded for: ${d.doctorName || 'Dr. Sandeep Mehta'}` };
  });

  // --- PORTAL 3: HOSPITAL OPERATIONS PORTAL ---
  console.log('\n--- 3. HOSPITAL OPERATIONS & CLINIC MANAGEMENT PORTAL ---');
  await check('Hospital Facilities Directory (GET /api/hospitals)', async () => {
    const r = await fetch(`${BASE_URL}/api/hospitals`);
    const d = await r.json();
    return { ok: r.ok && Array.isArray(d), detail: `Facilities: ${d.length}` };
  });

  await check('Hospital Clinic Operations & Telemetry (GET /api/hospital/clinic-operations)', async () => {
    const r = await fetch(`${BASE_URL}/api/hospital/clinic-operations`);
    const d = await r.json();
    return { ok: r.ok && d.status === 'OK', detail: `Status: ${d.status}` };
  });

  await check('Live OPD Queue Tokens (GET /api/queue-tokens)', async () => {
    const r = await fetch(`${BASE_URL}/api/queue-tokens`);
    const d = await r.json();
    return { ok: r.ok && Array.isArray(d), detail: `Tokens issued: ${d.length}` };
  });

  await check('Emergency Ambulance Fleet & SOS Alerts (GET /api/sos-alerts)', async () => {
    const r = await fetch(`${BASE_URL}/api/sos-alerts`);
    const d = await r.json();
    return { ok: r.ok && Array.isArray(d), detail: `SOS dispatches: ${d.length}` };
  });

  // --- PORTAL 4: PHARMACY PORTAL ---
  console.log('\n--- 4. PHARMACY & FORMULARY PORTAL ---');
  await check('Pharmacy Formulary & Medicine Catalog (GET /api/medicines)', async () => {
    const r = await fetch(`${BASE_URL}/api/medicines`);
    const d = await r.json();
    return { ok: r.ok && Array.isArray(d), detail: `Medicines: ${d.length}` };
  });

  await check('Pharmacy Real-Time Inventory & Stock (GET /api/pharmacy/inventory)', async () => {
    const r = await fetch(`${BASE_URL}/api/pharmacy/inventory`);
    const d = await r.json();
    const count = d.count || (Array.isArray(d.inventory) ? d.inventory.length : 0);
    return { ok: r.ok && count > 0, detail: `SKUs tracked: ${count}` };
  });

  await check('openFDA US Drug Label Integration (GET /api/medicines/med_6/fda-label)', async () => {
    const r = await fetch(`${BASE_URL}/api/medicines/med_6/fda-label`);
    const d = await r.json();
    return { ok: r.ok && d.success === true, detail: `Active: ${d.searchIngredient || 'Acetaminophen'}` };
  });

  // --- PORTAL 5: LABORATORY & DIAGNOSTICS PORTAL ---
  console.log('\n--- 5. LABORATORY & DIAGNOSTICS PORTAL ---');
  await check('Laboratory Orders & Diagnostics Telemetry (GET /api/laboratory/orders)', async () => {
    const r = await fetch(`${BASE_URL}/api/laboratory/orders`);
    const d = await r.json();
    return { ok: r.ok && Array.isArray(d), detail: `Orders tracked: ${d.length}` };
  });

  await check('Laboratory Diagnostic Inventory (GET /api/lab/inventory)', async () => {
    const r = await fetch(`${BASE_URL}/api/lab/inventory`);
    const d = await r.json();
    const count = d.count || (Array.isArray(d.inventory) ? d.inventory.length : 0);
    return { ok: r.ok && count > 0, detail: `Diagnostic items: ${count}` };
  });

  // --- PORTAL 6: ADMIN & SECURITY AUDIT PORTAL ---
  console.log('\n--- 6. ADMIN, GOVERNANCE & SECURITY AUDIT PORTAL ---');
  await check('DPDP Regulatory Audit Logs (GET /api/security/audit-logs)', async () => {
    const r = await fetch(`${BASE_URL}/api/security/audit-logs`);
    const d = await r.json();
    return { ok: r.ok && Array.isArray(d), detail: `Audit events: ${d.length}` };
  });

  await check('Multilingual Localization Engine (GET /api/ai/languages)', async () => {
    const r = await fetch(`${BASE_URL}/api/ai/languages`);
    const d = await r.json();
    return { ok: r.ok && Boolean(d.supportedLanguages), detail: `Languages: ${Object.keys(d.supportedLanguages || {}).length}` };
  });

  await check('AI Provider Telemetry (GET /api/ai/provider-status)', async () => {
    const r = await fetch(`${BASE_URL}/api/ai/provider-status`);
    const d = await r.json();
    return { ok: r.ok && d.success === true, detail: `Provider: ${d.activeProvider} (${d.gemini?.model})` };
  });

  await check('Transactional Email Telemetry (GET /api/email/status)', async () => {
    const r = await fetch(`${BASE_URL}/api/email/status`);
    const d = await r.json();
    return { ok: r.ok && d.configured === true, detail: `Provider: ${d.provider} (${d.fromEmail})` };
  });

  await check('Real-Time Notifications Telemetry (GET /api/notifications)', async () => {
    const r = await fetch(`${BASE_URL}/api/notifications`);
    const d = await r.json();
    return { ok: r.ok && Array.isArray(d), detail: `Active notifications: ${d.length}` };
  });

  console.log('\n===========================================================================');
  console.log(`SIX PORTALS AUDIT RESULTS: ${passed}/${total} PASSED (${Math.round((passed/total)*100)}%)`);
  console.log('===========================================================================');
}

audit();
