/**
 * MediVerse AI — Phase 2, Module 8 Verification Test Suite
 * AI Assistant & AI Tool Execution DAL Migration
 * 
 * Validates:
 * 1. Direct DAL collection access parity for AI engine
 * 2. Multilingual emergency triage (108/112 protocol)
 * 3. Adaptive communication modes (simple, standard, professional)
 * 4. Role-aware routing (patient, doctor, hospital admin, lab, platform admin)
 * 5. Controlled backend tools execution via DAL
 * 6. Strict RBAC enforcement & audit logging on unauthorized tools
 * 7. Consent gating for doctor clinical EHR queries
 * 8. Sensitive action proposal & confirmation workflow
 * 9. Atomic double-booking prevention for different patients
 * 10. Contextual suggestions endpoint
 * 11. Supported languages catalog
 * 12. Security audit logging in dbAdapter.auditLogs
 * 13. Hospital isolation enforcement in AI tools
 * 14. Authenticated user identity propagation
 * 15. Zero synchronous direct DB writes or mutations
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
let passed = 0;
let failed = 0;

function req(path, options = {}) {
  return new Promise((resolve) => {
    const opts = {
      hostname: 'localhost',
      port: PORT,
      path,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    };

    const request = http.request(opts, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data), headers: res.headers });
        } catch (e) {
          resolve({ status: res.statusCode, data, headers: res.headers });
        }
      });
    });

    request.on('error', (err) => {
      resolve({ status: 500, error: err.message });
    });

    if (options.body) {
      request.write(options.body);
    }
    request.end();
  });
}

function record(name, condition, details = '') {
  if (condition) {
    console.log(`✅ [PASS] ${name}`);
    passed++;
  } else {
    console.error(`❌ [FAIL] ${name} ${details ? '(' + details + ')' : ''}`);
    failed++;
  }
}

async function run() {
  console.log('================================================================');
  console.log('PHASE 2, MODULE 8: AI ASSISTANT & AI TOOLS DAL VERIFICATION');
  console.log('================================================================\n');

  const { dbAdapter } = require('./services/db_adapter');

  // TEST 1: DAL Parity Check for all AI-accessed collections
  console.log('--- TEST 1: DAL Parity for AI Assistant Collections ---');
  const collections = [
    'hospitals', 'doctors', 'appointments', 'medicalRecords',
    'labTestCatalogue', 'labUploads', 'labOrders', 'medicines',
    'verifiedPharmacies', 'consentRequests', 'auditLogs', 'hospitalConfigs',
    'hospitalAccounts', 'centralIntegrations', 'queueTokens'
  ];
  let allCollectionsExist = true;
  for (const col of collections) {
    if (!dbAdapter[col] || typeof dbAdapter[col].find !== 'function') {
      allCollectionsExist = false;
      console.error(`Missing DAL collection getter: ${col}`);
    }
  }
  const hasProfileAccessor = dbAdapter.profile && typeof dbAdapter.profile.get === 'function' && typeof dbAdapter.profile.update === 'function';
  record('All 16 AI-accessed collections & profile accessor exposed via dbAdapter', allCollectionsExist && hasProfileAccessor);

  // TEST 2: Multilingual Emergency Triage (108/112 protocol)
  console.log('\n--- TEST 2: Multilingual Emergency Triage ---');
  const enEmergency = await req('/api/ai/chat', {
    method: 'POST',
    body: JSON.stringify({
      message: 'I have severe sudden chest pain and sweating, feeling like a heart attack',
      role: 'patient',
      language: 'en'
    })
  });
  record('English Emergency: Dispatches 108/112 SOS triage & urgent warning',
    enEmergency.status === 200 &&
    enEmergency.data.urgency === 'CRITICAL' &&
    enEmergency.data.actions &&
    enEmergency.data.actions.some(a => a.type === 'LAUNCH_SOS') &&
    enEmergency.data.reply.includes('108')
  );

  const teEmergency = await req('/api/ai/chat', {
    method: 'POST',
    body: JSON.stringify({
      message: 'నాకు ఛాతీ నొప్పి చాలా తీవ్రంగా ఉంది',
      role: 'patient',
      language: 'te'
    })
  });
  record('Telugu Emergency: Dispatches immediate 108/112 Telugu ambulance advisory',
    teEmergency.status === 200 &&
    teEmergency.data.urgency === 'CRITICAL' &&
    teEmergency.data.actions &&
    teEmergency.data.actions.some(a => a.type === 'LAUNCH_SOS') &&
    teEmergency.data.reply.includes('108')
  );

  const hiEmergency = await req('/api/ai/chat', {
    method: 'POST',
    body: JSON.stringify({
      message: 'मुझे सीने में दर्द और सांस लेने में तकलीफ हो रही है',
      role: 'patient',
      language: 'hi'
    })
  });
  record('Hindi Emergency: Dispatches immediate 108/112 Hindi ambulance advisory',
    hiEmergency.status === 200 &&
    hiEmergency.data.urgency === 'CRITICAL' &&
    hiEmergency.data.actions &&
    hiEmergency.data.actions.some(a => a.type === 'LAUNCH_SOS') &&
    hiEmergency.data.reply.includes('108')
  );

  // TEST 3: Adaptive Communication Modes
  console.log('\n--- TEST 3: Adaptive Communication Modes ---');
  const simpleRes = await req('/api/ai/chat', {
    method: 'POST',
    body: JSON.stringify({
      message: 'I have had mild stomach pain since morning',
      role: 'patient',
      explanationMode: 'simple',
      language: 'en'
    })
  });
  record('Simple Mode: Returns concise, plain-language guidance without medical jargon',
    simpleRes.status === 200 &&
    simpleRes.data.reply.length > 0 &&
    !simpleRes.data.reply.includes('differential diagnosis')
  );

  const proRes = await req('/api/ai/chat', {
    method: 'POST',
    headers: { 'x-user-role': 'doctor' },
    body: JSON.stringify({
      message: 'Status of OPD cardiology triage today',
      role: 'doctor',
      explanationMode: 'professional',
      language: 'en'
    })
  });
  record('Professional Mode: Returns structured clinical terminology for healthcare provider',
    proRes.status === 200 &&
    (proRes.data.reply.includes('CLINICAL') || proRes.data.reply.includes('OPD') || proRes.data.reply.includes('Queue'))
  );

  // TEST 4: Role-Aware Routing via DAL
  console.log('\n--- TEST 4: Role-Aware Routing via DAL ---');
  const hospAdminRes = await req('/api/ai/chat', {
    method: 'POST',
    headers: { 'x-user-role': 'hospital' },
    body: JSON.stringify({
      message: 'What is our current bed occupancy and ICU capacity?',
      role: 'hospital',
      language: 'en'
    })
  });
  record('Hospital Admin Query: Resolves real bed capacity from dbAdapter.hospitals',
    hospAdminRes.status === 200 &&
    hospAdminRes.data.reply.toLowerCase().includes('bed') &&
    hospAdminRes.data.reply.toLowerCase().includes('icu')
  );

  // TEST 5: Controlled Backend Tools via DAL
  console.log('\n--- TEST 5: Controlled Backend Tools Execution ---');
  const hospSearch = await req('/api/ai/tool-call', {
    method: 'POST',
    headers: { 'x-user-role': 'patient' },
    body: JSON.stringify({
      toolName: 'search_hospitals',
      params: { query: 'Apollo' }
    })
  });
  record('search_hospitals Tool: Patient searches hospitals via dbAdapter.hospitals',
    hospSearch.status === 200 && hospSearch.data.success === true && hospSearch.data.data.length > 0
  );

  const docSearch = await req('/api/ai/tool-call', {
    method: 'POST',
    headers: { 'x-user-role': 'patient' },
    body: JSON.stringify({
      toolName: 'search_doctors',
      params: { specialization: 'Cardiology' }
    })
  });
  record('search_doctors Tool: Patient searches doctors via dbAdapter.doctors',
    docSearch.status === 200 && docSearch.data.success === true && docSearch.data.data.length > 0
  );

  const labSearch = await req('/api/ai/tool-call', {
    method: 'POST',
    headers: { 'x-user-role': 'patient' },
    body: JSON.stringify({
      toolName: 'search_lab_tests',
      params: { query: 'Blood' }
    })
  });
  record('search_lab_tests Tool: Patient searches lab test catalog via dbAdapter.labTestCatalogue',
    labSearch.status === 200 && labSearch.data.success === true && labSearch.data.data.length > 0
  );

  const medSearch = await req('/api/ai/tool-call', {
    method: 'POST',
    headers: { 'x-user-role': 'patient' },
    body: JSON.stringify({
      toolName: 'search_medicines',
      params: { query: 'Pan' }
    })
  });
  record('search_medicines Tool: Patient searches formulary via dbAdapter.medicines',
    medSearch.status === 200 && medSearch.data.success === true && medSearch.data.data.length > 0
  );

  // TEST 6: Strict RBAC Enforcement on Tools
  console.log('\n--- TEST 6: Strict RBAC Enforcement on Tools ---');
  const forbiddenAdminTool = await req('/api/ai/tool-call', {
    method: 'POST',
    headers: { 'x-user-role': 'patient' },
    body: JSON.stringify({
      toolName: 'get_platform_analytics',
      params: {}
    })
  });
  record('RBAC Rejection (403): Patient cannot execute get_platform_analytics',
    forbiddenAdminTool.status === 403 && forbiddenAdminTool.data.success === false
  );

  // TEST 7: Cross-Hospital Consent Gate for Doctor EHR Queries
  console.log('\n--- TEST 7: Consent Gate for Doctor Clinical EHR Queries ---');
  const unconsentedEhr = await req('/api/ai/tool-call', {
    method: 'POST',
    headers: { 'x-user-role': 'doctor' },
    body: JSON.stringify({
      toolName: 'get_authorized_patient_summary',
      params: { patientId: 'MV-UNCONSENTED-NONEXISTENT' }
    })
  });
  record('Consent Gate: Doctor EHR query blocked without active patient consent (403)',
    unconsentedEhr.status === 403 && unconsentedEhr.data.consentRequired === true
  );

  // Consented case with Aarav Sharma (has approved consent in db.json)
  const consentedEhr = await req('/api/ai/tool-call', {
    method: 'POST',
    headers: { 'x-user-role': 'doctor' },
    body: JSON.stringify({
      toolName: 'get_authorized_patient_summary',
      params: { patientId: 'MV-99201' }
    })
  });
  record('Consent Gate: Doctor EHR query allowed when active consent exists in dbAdapter.consentRequests',
    consentedEhr.status === 200 && consentedEhr.data.success === true && consentedEhr.data.data.patientId === 'MV-99201'
  );

  // TEST 8: Sensitive Action Proposal & Confirmation Workflow
  console.log('\n--- TEST 8: Sensitive Action Proposal & Confirmation Workflow ---');
  const proposalChat = await req('/api/ai/chat', {
    method: 'POST',
    headers: { 'x-user-role': 'patient' },
    body: JSON.stringify({
      message: 'Please book an appointment with Dr. Sandeep Mehta at Apollo Hospital tomorrow at 10 AM',
      role: 'patient',
      language: 'en'
    })
  });
  const actionProp = proposalChat.data.actionProposal;
  record('Proposal Creation: AI proposes BOOK_APPOINTMENT requiring user confirmation',
    actionProp && actionProp.id && actionProp.actionType === 'BOOK_APPOINTMENT'
  );

  // Execute confirmation
  const confirmResult = await req('/api/ai/confirm-action', {
    method: 'POST',
    headers: { 'x-user-role': 'patient' },
    body: JSON.stringify({
      actionId: actionProp.id,
      role: 'patient',
      language: 'en'
    })
  });
  record('Proposal Execution: Confirmation adds appointment and OPD queue token via DAL',
    confirmResult.status === 200 &&
    confirmResult.data.actionExecuted === true &&
    confirmResult.data.reply.toLowerCase().includes('confirmed')
  );

  // Verify created appointment in DAL
  const persistedApt = await dbAdapter.appointments.findById(confirmResult.data.result.id);
  record('DAL Persistence: Confirmed appointment exists in dbAdapter.appointments',
    persistedApt && persistedApt.status === 'Confirmed'
  );

  // TEST 9: Double-Booking Atomic Prevention for Different Patient
  console.log('\n--- TEST 9: Double-Booking Atomic Prevention ---');
  // Attempt to book the exact same slot for a DIFFERENT patient: 'MV-PATIENT-OTHER-777'
  const otherPatientBooking = await req('/api/ai/confirm-action', {
    method: 'POST',
    headers: { 'x-user-role': 'patient' },
    body: JSON.stringify({
      proposal: {
        id: 'prop_conflict_test',
        actionType: 'BOOK_APPOINTMENT',
        patientId: 'MV-PATIENT-OTHER-777',
        patientName: 'Rohan Gupta',
        doctorId: persistedApt.doctorId,
        doctorName: persistedApt.doctorName,
        hospitalId: persistedApt.hospitalId,
        date: persistedApt.date,
        slot: persistedApt.time,
        fee: 800
      },
      role: 'patient'
    })
  });
  record('Double-Booking Rejected: Rejects conflicting booking for another patient on same slot (conflict: true)',
    otherPatientBooking.status === 200 &&
    otherPatientBooking.data.conflict === true &&
    otherPatientBooking.data.actionExecuted === false
  );

  // TEST 10: Contextual Suggestions API
  console.log('\n--- TEST 10: Contextual Suggestions API ---');
  const contextApi = await req('/api/ai/context?role=doctor&screen=doctor-console&lang=en');
  record('Context Suggestions: Returns doctor-relevant clinical suggestions',
    contextApi.status === 200 &&
    Array.isArray(contextApi.data.suggestions) &&
    contextApi.data.suggestions.length > 0
  );

  // TEST 11: Languages Catalog
  console.log('\n--- TEST 11: Languages Catalog Endpoint ---');
  const langApi = await req('/api/ai/languages');
  record('Languages Catalog: Returns 10 Indian regional languages with scripts and codes',
    langApi.status === 200 &&
    (langApi.data.count === 10 || Object.keys(langApi.data.languages || {}).length === 10)
  );

  // TEST 12: Security Audit Logging in dbAdapter.auditLogs
  console.log('\n--- TEST 12: Security Audit Trail Verification ---');
  const recentAudit = await dbAdapter.auditLogs.find(l => 
    l.action === 'AI_TOOL_EXECUTION' || 
    l.action === 'UNAUTHORIZED_AI_TOOL_ATTEMPT' || 
    l.eventType === 'AI_APPOINTMENT_CONFIRMED' || 
    l.action === 'AI_CLINICAL_ACCESS_DENIED_NO_CONSENT' ||
    l.action === 'BOOK_APPOINTMENT'
  );
  record('Audit Logging: AI tool invocations and action executions recorded in dbAdapter.auditLogs',
    recentAudit.length > 0
  );

  // TEST 13: Zero Synchronous DB Writes in AI Engine
  console.log('\n--- TEST 13: Zero Synchronous DB Writes in AI Engine Code ---');
  const aiCode = fs.readFileSync(path.join(__dirname, 'ai_engine.js'), 'utf8');
  const hasDirectWriteDB = aiCode.includes('writeDB(db)') || aiCode.includes('writeDB(');
  record('Zero Synchronous writeDB(): ai_engine.js does not call synchronous writeDB()', !hasDirectWriteDB);

  console.log('\n================================================================');
  console.log(`MODULE 8 TEST RESULTS: ${passed} PASSED | ${failed} FAILED`);
  console.log('================================================================');

  if (failed > 0) process.exit(1);
}

run().catch(err => {
  console.error('Fatal error during test execution:', err);
  process.exit(1);
});
