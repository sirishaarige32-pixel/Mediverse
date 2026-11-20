// ============================================================================
// MEDIVERSE AI — MULTILINGUAL, VOICE-FIRST & ROLE-AWARE AI VERIFICATION SUITE
// ============================================================================

const assert = require('assert');
const path = require('path');
const fs = require('fs');

const BASE_URL = 'http://localhost:3000';

async function req(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  const res = await fetch(url, {
    ...options,
    headers
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function runTestSuite() {
  console.log('================================================================');
  console.log('MEDIVERSE AI — RUNNING MULTILINGUAL AI ASSISTANT TEST SUITE');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function record(title, condition, details = '') {
    if (condition) {
      console.log(`✅ [PASS] ${title}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${title} - ${details}`);
      failed++;
    }
  }

  try {
    // ------------------------------------------------------------------------
    // TEST 1: Locale Dictionaries and RTL Support
    // ------------------------------------------------------------------------
    console.log('--- TEST 1: Multilingual Locale Dictionaries ---');
    const localesDir = path.join(__dirname, 'public', 'locales');
    const expectedLangs = ['en', 'te', 'hi', 'ur', 'ta', 'kn', 'ml', 'mr', 'bn', 'or'];
    
    let allLocalesValid = true;
    for (const lang of expectedLangs) {
      const filePath = path.join(localesDir, `${lang}.json`);
      if (!fs.existsSync(filePath)) {
        allLocalesValid = false;
        console.error(`Missing locale file: ${lang}.json`);
      } else {
        const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        if (lang === 'ur' && parsed.dir !== 'rtl') {
          allLocalesValid = false;
          console.error('Urdu does not have dir="rtl" specified.');
        }
      }
    }
    record('All 10 regional language locale dictionaries exist and Urdu has RTL metadata', allLocalesValid);

    // ------------------------------------------------------------------------
    // TEST 2: Supported Languages API Endpoint
    // ------------------------------------------------------------------------
    console.log('\n--- TEST 2: Languages API Endpoint ---');
    const langRes = await req('/api/ai/languages');
    record('GET /api/ai/languages returns 10 supported Indian languages', 
      langRes.status === 200 && langRes.data.count === 10 && langRes.data.languages.te && langRes.data.languages.hi
    );

    // ------------------------------------------------------------------------
    // TEST 3: Adaptive Communication Modes (Simple, Standard, Professional)
    // ------------------------------------------------------------------------
    console.log('\n--- TEST 3: Adaptive Communication Modes ---');
    // Simple Mode in Telugu (for rural farmer / elderly)
    const teluguSimpleRes = await req('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify({
        message: 'నాకు 3 రోజులుగా జ్వరం మరియు తలనొప్పి ఉంది',
        role: 'patient',
        explanationMode: 'simple',
        language: 'te'
      })
    });
    record('Telugu Simple Mode: Returns empathetic, clear Telugu response with safe guidance',
      teluguSimpleRes.status === 200 &&
      (teluguSimpleRes.data.reply.includes('జ్వరం') || teluguSimpleRes.data.reply.includes('డాక్టర్')) &&
      teluguSimpleRes.data.spokenText.length > 0
    );

    // Hindi Standard Mode
    const hindiStandardRes = await req('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify({
        message: 'मुझे 2 दिन से बुखार और कमजोरी महसूस हो रही है',
        role: 'patient',
        explanationMode: 'standard',
        language: 'hi'
      })
    });
    record('Hindi Standard Mode: Returns helpful Hindi guidance with doctor consultation recommendation',
      hindiStandardRes.status === 200 &&
      (hindiStandardRes.data.reply.includes('बुखार') || hindiStandardRes.data.reply.includes('डॉक्टर'))
    );

    // Professional Mode for Doctor
    const doctorProRes = await req('/api/ai/chat', {
      method: 'POST',
      headers: { 'x-user-role': 'doctor' },
      body: JSON.stringify({
        message: 'Provide a structured summary of todays OPD queue status',
        role: 'doctor',
        explanationMode: 'professional',
        language: 'en'
      })
    });
    record('Doctor Professional Mode: Returns structured clinical terminology',
      doctorProRes.status === 200 &&
      (doctorProRes.data.reply.includes('CLINICAL') || doctorProRes.data.reply.includes('OPD') || doctorProRes.data.reply.includes('Queue'))
    );

    // ------------------------------------------------------------------------
    // TEST 4: Clinical Safety & Emergency Triage (108/112 Triage)
    // ------------------------------------------------------------------------
    console.log('\n--- TEST 4: Clinical Safety & Emergency Triage ---');
    // English Emergency
    const emergencyEnRes = await req('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify({
        message: 'I have severe sudden chest pain and sweating, feeling like a heart attack',
        role: 'patient',
        explanationMode: 'standard',
        language: 'en'
      })
    });
    record('Emergency English Triage: Triggers 108/112 protocol, LAUNCH_SOS action and high urgency warning',
      emergencyEnRes.status === 200 &&
      emergencyEnRes.data.triageLevel === 'EMERGENCY' &&
      emergencyEnRes.data.actions.some(a => a.type === 'LAUNCH_SOS') &&
      emergencyEnRes.data.reply.includes('108')
    );

    // Telugu Emergency
    const emergencyTeRes = await req('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify({
        message: 'నాకు విపరీతమైన ఛాతీ నొప్పి వస్తోంది, గుండెపోటు లాగా ఉంది',
        role: 'patient',
        explanationMode: 'simple',
        language: 'te'
      })
    });
    record('Emergency Telugu Triage: Triggers immediate 108/112 ambulance advisory in Telugu',
      emergencyTeRes.status === 200 &&
      emergencyTeRes.data.triageLevel === 'EMERGENCY' &&
      emergencyTeRes.data.reply.includes('108')
    );

    // ------------------------------------------------------------------------
    // TEST 5: Role-Aware Routing (Doctor, Hospital, Laboratory, Admin)
    // ------------------------------------------------------------------------
    console.log('\n--- TEST 5: Role-Aware Routing ---');
    // Hospital Admin Query
    const hospitalRes = await req('/api/ai/chat', {
      method: 'POST',
      headers: { 'x-user-role': 'hospital' },
      body: JSON.stringify({
        message: 'What is our current bed capacity and ICU occupancy?',
        role: 'hospital',
        explanationMode: 'professional',
        language: 'en'
      })
    });
    record('Hospital Admin Query: Resolves bed capacity and ICU availability from database',
      hospitalRes.status === 200 &&
      hospitalRes.data.reply.toLowerCase().includes('bed') &&
      hospitalRes.data.reply.toLowerCase().includes('icu')
    );

    // Laboratory Query
    const labRes = await req('/api/ai/chat', {
      method: 'POST',
      headers: { 'x-user-role': 'laboratory' },
      body: JSON.stringify({
        message: 'Show pending lab test queue orders',
        role: 'laboratory',
        explanationMode: 'professional',
        language: 'en'
      })
    });
    record('Laboratory Query: Accesses pending lab orders workflow',
      labRes.status === 200 &&
      (labRes.data.reply.toLowerCase().includes('lab') || labRes.data.reply.toLowerCase().includes('order'))
    );

    // Platform Admin Query
    const adminRes = await req('/api/ai/chat', {
      method: 'POST',
      headers: { 'x-user-role': 'admin' },
      body: JSON.stringify({
        message: 'What is the system-wide platform operational status?',
        role: 'admin',
        explanationMode: 'professional',
        language: 'en'
      })
    });
    record('Platform Admin Query: Retrieves platform-wide governance metrics',
      adminRes.status === 200 &&
      (adminRes.data.reply.toLowerCase().includes('platform') || adminRes.data.reply.toLowerCase().includes('hospital'))
    );

    // ------------------------------------------------------------------------
    // TEST 6: Controlled Backend Tools & RBAC Permissions Matrix
    // ------------------------------------------------------------------------
    console.log('\n--- TEST 6: Controlled Tools & RBAC Authorization ---');
    // Authorized Patient Tool Call: search_hospitals
    const validToolRes = await req('/api/ai/tool-call', {
      method: 'POST',
      headers: { 'x-user-role': 'patient' },
      body: JSON.stringify({
        toolName: 'search_hospitals',
        params: { city: 'Bengaluru' }
      })
    });
    record('RBAC Allowed: Patient can execute search_hospitals',
      validToolRes.status === 200 && validToolRes.data.success === true && Array.isArray(validToolRes.data.data)
    );

    // Unauthorized Tool Call: Patient attempting to call admin tool get_platform_analytics
    const unauthorizedToolRes = await req('/api/ai/tool-call', {
      method: 'POST',
      headers: { 'x-user-role': 'patient' },
      body: JSON.stringify({
        toolName: 'get_platform_analytics',
        params: {}
      })
    });
    record('RBAC Forbidden (403): Patient cannot execute get_platform_analytics',
      unauthorizedToolRes.status === 403 && unauthorizedToolRes.data.success === false
    );

    // ------------------------------------------------------------------------
    // TEST 7: Cross-Hospital Consent Gate for Doctor EHR Queries
    // ------------------------------------------------------------------------
    console.log('\n--- TEST 7: Patient Consent Enforcement on Doctor EHR Tool ---');
    // Doctor querying without consent
    const unconsentedEhrRes = await req('/api/ai/tool-call', {
      method: 'POST',
      headers: { 'x-user-role': 'doctor' },
      body: JSON.stringify({
        toolName: 'get_authorized_patient_summary',
        params: { patientId: 'MV-UNCONSENTED-999' }
      })
    });
    record('Consent Gate: Doctor EHR lookup blocked without verified patient consent (403)',
      unconsentedEhrRes.status === 403 &&
      unconsentedEhrRes.data.consentRequired === true
    );

    // ------------------------------------------------------------------------
    // TEST 8: Sensitive Action Proposal & Confirmation Workflow
    // ------------------------------------------------------------------------
    console.log('\n--- TEST 8: Sensitive Action Proposal & Confirmation ---');
    // Ask AI to book appointment -> Should create a proposal requiring explicit confirmation
    const bookingChatRes = await req('/api/ai/chat', {
      method: 'POST',
      headers: { 'x-user-role': 'patient' },
      body: JSON.stringify({
        message: 'Please book an appointment with Dr. Sandeep Mehta at Apollo Hospital tomorrow at 10 AM',
        role: 'patient',
        explanationMode: 'standard',
        language: 'en'
      })
    });
    
    const proposal = bookingChatRes.data.actionProposal;
    const proposalCreated = proposal && proposal.id && proposal.actionType === 'BOOK_APPOINTMENT';
    record('Action Proposal Created: Sensitive booking action generates confirmation proposal with ID',
      proposalCreated
    );

    if (proposalCreated) {
      // Confirm and execute the proposed action
      const confirmRes = await req('/api/ai/confirm-action', {
        method: 'POST',
        headers: { 'x-user-role': 'patient' },
        body: JSON.stringify({
          actionId: proposal.id,
          role: 'patient',
          language: 'en',
          explanationMode: 'standard'
        })
      });
      record('Confirm Action Workflow: Executes proposal, adds appointment & queue token to database',
        confirmRes.status === 200 &&
        confirmRes.data.actionExecuted === true &&
        confirmRes.data.reply.toLowerCase().includes('confirmed')
      );
    }

    // ------------------------------------------------------------------------
    // TEST 9: Contextual Suggestions API
    // ------------------------------------------------------------------------
    console.log('\n--- TEST 9: Contextual Hints API ---');
    const contextRes = await req('/api/ai/context?role=patient&screen=pharmacy-screen&lang=en');
    record('Contextual Hints: Returns pharmacy-specific suggestions for patient',
      contextRes.status === 200 &&
      Array.isArray(contextRes.data.suggestions) &&
      contextRes.data.suggestions.some(s => s.toLowerCase().includes('paracetamol') || s.toLowerCase().includes('order'))
    );

    // ------------------------------------------------------------------------
    // TEST 10: Grounding & Verified RAG Verification
    // ------------------------------------------------------------------------
    console.log('\n--- TEST 10: Grounding in Persistent Database ---');
    const queueStatusRes = await req('/api/ai/chat', {
      method: 'POST',
      headers: { 'x-user-role': 'patient' },
      body: JSON.stringify({
        message: 'What is my current OPD queue token status?',
        role: 'patient',
        explanationMode: 'standard',
        language: 'en'
      })
    });
    record('Grounded RAG: AI retrieves real token from db.json without hallucinations',
      queueStatusRes.status === 200 &&
      (queueStatusRes.data.reply.includes('Token') || queueStatusRes.data.reply.includes('OPD') || queueStatusRes.data.reply.includes('appointment'))
    );

  } catch (error) {
    console.error('Fatal test error:', error);
    failed++;
  }

  console.log('\n================================================================');
  console.log(`TEST SUMMARY: ${passed} PASSED | ${failed} FAILED`);
  console.log('================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite();
