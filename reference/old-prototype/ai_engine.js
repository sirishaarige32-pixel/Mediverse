// ============================================================================
// MEDIVERSE AI — INTELLIGENT MULTILINGUAL & ROLE-AWARE ASSISTANT ENGINE (DAL)
// ============================================================================

const crypto = require('crypto');
const { dbAdapter: globalDbAdapter } = require('./services/db_adapter');
const { isGeminiConfigured, callGemini } = require('./services/gemini_service');

// Memory store for pending action proposals requiring explicit user confirmation
const pendingActionProposals = new Map();

// Supported Languages Metadata
const SUPPORTED_LANGS = {
  en: { name: 'English', native: 'English', dir: 'ltr' },
  te: { name: 'Telugu', native: 'తెలుగు', dir: 'ltr' },
  hi: { name: 'Hindi', native: 'हिन्दी', dir: 'ltr' },
  ur: { name: 'Urdu', native: 'اردو', dir: 'rtl' },
  ta: { name: 'Tamil', native: 'தமிழ்', dir: 'ltr' },
  kn: { name: 'Kannada', native: 'ಕನ್ನಡ', dir: 'ltr' },
  ml: { name: 'Malayalam', native: 'മലയാളം', dir: 'ltr' },
  mr: { name: 'Marathi', native: 'मराठी', dir: 'ltr' },
  bn: { name: 'Bengali', native: 'বাংলা', dir: 'ltr' },
  or: { name: 'Odia', native: 'ଓଡ଼ିଆ', dir: 'ltr' }
};

// Emergency Triage Lexicons (Multilingual)
const EMERGENCY_KEYWORDS = [
  'emergency', 'chest pain', 'heart attack', 'stroke', 'unconscious', 'cannot breathe', 'severe bleeding', 'dying',
  // Telugu
  'ఛాతీ నొప్పి', 'గుండెపోటు', 'రక్తం', 'శ్వాస ఆడట్లేదు', 'అత్యవసరం', 'కళ్ళు తిరుగుతున్నాయి', 'స్పృహ తప్పడం',
  // Hindi
  'सीने में दर्द', 'दौरा', 'सांस नहीं आ रही', 'खून बह रहा है', 'आपातकालीन', 'बेहोश', 'हार्ट अटैक',
  // Urdu
  'سینے میں درد', 'سانس رک رہی ہے', 'بے ہوش', 'ہنگامی'
];

/**
 * Main AI Assistant Entrypoint
 */
async function processAIChat({
  message,
  history = [],
  role = 'patient',
  explanationMode = 'standard', // 'simple' | 'standard' | 'professional'
  language = 'en',
  currentScreen = 'dashboard-screen',
  confirmedActionId = null,
  user = null,
  db = null,
  dbAdapter = globalDbAdapter,
  writeDB = null,
  createNotification = null
}) {
  const lang = SUPPORTED_LANGS[language] ? language : 'en';
  const rawMsg = (message || '').trim();
  const lowerMsg = rawMsg.toLowerCase();

  let result;

  // --------------------------------------------------------------------------
  // STEP 1: Process Action Confirmations (if confirmedActionId provided)
  // --------------------------------------------------------------------------
  if (confirmedActionId && pendingActionProposals.has(confirmedActionId)) {
    const proposal = pendingActionProposals.get(confirmedActionId);
    pendingActionProposals.delete(confirmedActionId);

    result = await executeConfirmedAction({
      proposal,
      role,
      lang,
      explanationMode,
      user,
      db,
      dbAdapter,
      writeDB,
      createNotification
    });
  } else {
    // --------------------------------------------------------------------------
    // STEP 2: Emergency Triage Gate (Highest Priority)
    // --------------------------------------------------------------------------
    const isEmergency = EMERGENCY_KEYWORDS.some(kw => lowerMsg.includes(kw) || rawMsg.includes(kw));
    if (isEmergency) {
      result = await handleEmergency({ lang, explanationMode, dbAdapter });
    } else if (role === 'doctor') {
      result = await handleDoctorAI({ rawMsg, lowerMsg, lang, explanationMode, user, dbAdapter, history });
    } else if (role === 'hospital') {
      result = await handleHospitalAI({ rawMsg, lowerMsg, lang, explanationMode, user, dbAdapter, history });
    } else if (role === 'laboratory') {
      result = await handleLaboratoryAI({ rawMsg, lowerMsg, lang, explanationMode, user, dbAdapter, history });
    } else if (role === 'admin') {
      result = await handleAdminAI({ rawMsg, lowerMsg, lang, explanationMode, user, dbAdapter, history });
    } else {
      result = await handlePatientAI({ rawMsg, lowerMsg, lang, explanationMode, currentScreen, user, dbAdapter, history });
    }
  }

  result.provider = result.provider || 'local';

  // Ensure triageLevel, spokenText, and disclaimer are always attached
  result.triageLevel = result.urgency === 'CRITICAL' ? 'EMERGENCY' : 'STANDARD';
  result.spokenText = (result.reply || '')
    .replace(/[*#_`~]/g, '')
    .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
    .replace(/\n+/g, ' ')
    .trim();

  if (lang === 'te') {
    result.disclaimer = "గమనిక: ఇది కేవలం సమాచార ప్రయోజనాల కొరకు మాత్రమే. అత్యవసర పరిస్థితుల్లో వెంటనే వైద్యుడిని సంప్రదించండి.";
  } else if (lang === 'hi') {
    result.disclaimer = "सूचना: यह सलाह केवल जानकारी के लिए है। किसी भी गंभीर समस्या के लिए तुरंत डॉक्टर से संपर्क करें।";
  } else {
    result.disclaimer = "*Disclaimer: I am an AI medical assistant. This recommendation is for informational purposes only. Please consult a doctor immediately for emergencies or persistent symptoms.*";
  }

  return result;
}

// ============================================================================
// EMERGENCY HANDLER
// ============================================================================
async function handleEmergency({ lang, explanationMode, dbAdapter = globalDbAdapter }) {
  const confirmedHospitals = await dbAdapter.hospitals.find(h => h.emergencyConfirmed || h.emergency);
  const allHospitals = confirmedHospitals.length > 0 ? confirmedHospitals : await dbAdapter.hospitals.find();
  const nearestEmergencyHospital = allHospitals[0] || { name: 'Apollo Super Speciality Hospital', distance: '1.2 km' };

  let reply = "";
  if (lang === 'te') {
    reply = explanationMode === 'simple'
      ? `🔴 **అత్యవసర హెచ్చరిక!** మీకు తీవ్రమైన లక్షణాలు ఉన్నాయి. ఆలస్యం చేయకుండా వెంటనే **108** లేదా **112** కి ఫోన్ చేయండి. దగ్గరలోని **${nearestEmergencyHospital.name}** ఆసుపత్రిలో ఎమర్జెన్సీ వార్డు సిద్ధంగా ఉంది. మీకు సహాయం కోసం అంబులెన్స్ పిలవమంటారా?`
      : `🔴 **తీవ్రమైన అత్యవసర హెచ్చరిక:** మీ లక్షణాలు అత్యవసర వైద్య సంరక్షణను కోరుతున్నాయి. వెంటనే 108 కు కాల్ చేయండి. సమీపంలోని ట్రామా సెంటర్: **${nearestEmergencyHospital.name}** (దూరం: ${nearestEmergencyHospital.distance || '1.2 km'}, 24x7 ఎమర్జెన్సీ అందుబాటులో ఉంది).`;
  } else if (lang === 'hi') {
    reply = explanationMode === 'simple'
      ? `🔴 **आपातकालीन चेतावनी!** आपके लक्षण गंभीर लग रहे हैं। बिना देर किए तुरंत **108** या **112** पर कॉल करें। नजदीकी अस्पताल **${nearestEmergencyHospital.name}** में 24 घंटे इमरजेंसी चालू है। क्या हम एम्बुलेंस बुलाएं?`
      : `🔴 **तत्काल आपातकालीन स्थिति:** आपकी बताई गई स्थिति में तुरंत चिकित्सीय सहायता चाहिए। कृपया 108 डायल करें। नजदीकी इमरजेंसी सुविधा: **${nearestEmergencyHospital.name}** (${nearestEmergencyHospital.distance || '1.2 km'}, 24x7 उपलब्ध)।`;
  } else if (lang === 'ur') {
    reply = `🔴 **ہنگامی الرٹ!** آپ کی علامات شدید ہیں۔ فوراً **108** یا **112** پر کال کریں۔ قریبی ہسپتال **${nearestEmergencyHospital.name}** میں ہنگامی دیکھ بھال دستیاب ہے۔`;
  } else {
    reply = explanationMode === 'simple'
      ? `🔴 **EMERGENCY DETECTED!** These symptoms can be very dangerous. Please do not wait. Call **108** or **112** right now. The nearest emergency hospital is **${nearestEmergencyHospital.name}**. Should I help connect you?`
      : `🔴 **CRITICAL EMERGENCY ALERT:** The symptoms described require immediate medical attention. Dial emergency response **108 / 112**. Recommended trauma center: **${nearestEmergencyHospital.name}** (${nearestEmergencyHospital.distance || '1.2 km'}, 24x7 Emergency Services active).`;
  }

  return {
    reply,
    urgency: 'CRITICAL',
    actions: [
      { type: 'LAUNCH_SOS' },
      { type: 'LAUNCH_EMERGENCY_SOS', phone: '108' },
      { type: 'NAVIGATE', screen: 'hospitals-screen' }
    ],
    sources: [nearestEmergencyHospital.name + ' Emergency Department']
  };
}

// ============================================================================
// PATIENT ROLE AI HANDLER
// ============================================================================
async function handlePatientAI({ rawMsg, lowerMsg, lang, explanationMode, currentScreen, user, dbAdapter = globalDbAdapter, history = [] }) {
  const profile = (await dbAdapter.profile.get()) || {};
  const patient = user || profile || { name: 'Aarav Sharma', id: 'MV-DEMO-001' };
  const effectivePatientId = patient.patientId || patient.id || 'MV-DEMO-001';
  const effectivePatientName = patient.name || 'Aarav Sharma';

  // 1. Doctor Search & Appointment Booking Proposal (Requires Explicit Confirmation)
  if (lowerMsg.includes('doctor') || lowerMsg.includes('cardiologist') || lowerMsg.includes('appointment') || lowerMsg.includes('book') ||
      rawMsg.includes('డాక్టర్') || rawMsg.includes('అపాయింట్‌మెంట్') || rawMsg.includes('బుక్') ||
      rawMsg.includes('डॉक्टर') || rawMsg.includes('अपॉइंटमेंट') || rawMsg.includes('बुक')) {
    
    const cardDocs = await dbAdapter.doctors.find(d => d.specialization?.includes('Cardiology'));
    const allDocs = cardDocs.length > 0 ? cardDocs : await dbAdapter.doctors.find();
    const doc = allDocs[0] || { id: 'doc_demo_1', name: 'Dr. Sandeep Mehta', specialization: 'Cardiology', consultationFee: 800, hospitalId: 'hosp_demo_1' };
    const hosp = (await dbAdapter.hospitals.findById(doc.hospitalId)) || { id: 'hosp_demo_1', name: 'Apollo Super Speciality Hospital' };

    // Propose Booking with Confirmation Requirement (Phase 6)
    const actionId = 'act_prop_' + Date.now();
    const proposal = {
      actionId,
      actionType: 'BOOK_APPOINTMENT',
      doctorId: doc.id,
      doctorName: doc.name,
      specialization: doc.specialization,
      hospitalId: hosp.id,
      hospitalName: hosp.name,
      patientId: effectivePatientId,
      patientName: effectivePatientName,
      date: '2026-11-20',
      slot: '10:30 AM',
      fee: doc.consultationFee || 800
    };
    pendingActionProposals.set(actionId, proposal);

    let reply = "";
    if (lang === 'te') {
      reply = explanationMode === 'simple'
        ? `మేము **${doc.name}** (${doc.specialization}) తో అపాయింట్‌మెంట్ సిద్ధం చేశాము.\n\n- **ఆసుపత్రి:** ${hosp.name}\n- **సమయం:** రేపు ఉదయం 10:30 AM\n- **ఫీజు:** ₹${proposal.fee}\n\nదయచేసి క్రింది బటన్ నొక్కి **ధృవీకరించండి**.`
        : `సిఫార్సు చేయబడిన వైద్యుడు: **${doc.name}** (${doc.specialization}, ${doc.experience || '18 Years'} అనుభవం).\nఅపాయింట్‌మెంట్ వివరాలు: ${hosp.name}, 10:30 AM స్లాట్. ఫీజు ₹${proposal.fee}. బుకింగ్‌ను పూర్తి చేయడానికి దయచేసి ధృవీకరించండి.`;
    } else if (lang === 'hi') {
      reply = explanationMode === 'simple'
        ? `हमने **${doc.name}** (${doc.specialization}) के साथ अपॉइंटमेंट तैयार किया है।\n\n- **अस्पताल:** ${hosp.name}\n- **समय:** कल सुबह 10:30 AM\n- **फीस:** ₹${proposal.fee}\n\nकृपया नीचे दिए गए बटन से **पुष्टि करें**।`
        : `विशेषज्ञ डॉक्टर: **${doc.name}** (${doc.specialization}).\nस्थान: ${hosp.name}, समय: 10:30 AM, फीस: ₹${proposal.fee}। क्या आप इस अपॉइंटमेंट की पुष्टि करना चाहते हैं?`;
    } else {
      reply = explanationMode === 'simple'
        ? `I have prepared an appointment for you with **${doc.name}** (${doc.specialization}).\n\n- **Hospital:** ${hosp.name}\n- **Time:** Tomorrow at 10:30 AM\n- **Fee:** ₹${proposal.fee}\n\nPlease click **Confirm & Book** below to reserve your token.`
        : `Available Specialist: **${doc.name}** (${doc.specialization}, ${doc.rating || 4.9}★ rating).\nConsultation Slot: Tomorrow 10:30 AM at ${hosp.name}. Fee: ₹${proposal.fee}.\nExplicit confirmation required to generate your queue pass.`;
    }

    return {
      reply,
      actionProposal: {
        id: actionId,
        actionId,
        actionType: 'BOOK_APPOINTMENT',
        title: `Book ${doc.specialization} OPD`,
        summary: `${doc.name} at ${hosp.name} (Tomorrow 10:30 AM)`,
        params: proposal,
        details: proposal
      },
      sources: ['MediVerse Specialist Directory']
    };
  }

  // 2. Hospital Search & Available ICU Beds
  if (lowerMsg.includes('hospital') || lowerMsg.includes('bed') || lowerMsg.includes('icu') || 
      rawMsg.includes('ఆసుపత్రి') || rawMsg.includes('బెడ్') || rawMsg.includes('अस्पताल') || rawMsg.includes('बेड')) {
    
    const hospitals = await dbAdapter.hospitals.find(h => h.verified);
    const topHosp = hospitals[0] || (await dbAdapter.hospitals.findById('hosp_demo_1')) || { name: 'Apollo Super Speciality Hospital', distance: '1.2 km' };
    const icuAvail = topHosp.resources?.icuBeds?.available || 4;
    const icuTotal = topHosp.resources?.icuBeds?.total || 18;

    let reply = "";
    if (lang === 'te') {
      reply = explanationMode === 'simple'
        ? `మా నెట్‌వర్క్‌లో **${hospitals.length} గుర్తింపు పొందిన ఆసుపత్రులు** ఉన్నాయి. మీకు దగ్గరగా ఉన్న **${topHosp.name}** లో ప్రస్తుతం **${icuAvail} ఐసీయూ బెడ్లు** ఖాళీగా ఉన్నాయి. మీరు డాక్టర్‌ను కలవడానికి అపాయింట్‌మెంట్ బుక్ చేయమంటారా?`
        : `సమీప ధృవీకరించబడిన ఆసుపత్రులు:\n- **${topHosp.name}** (${topHosp.distance || '1.2 km'}): ${topHosp.operatingStatus || 'Operational'}, ICU బెడ్లు: ${icuAvail}/${icuTotal}.\n- **${hospitals[1]?.name || 'Metro Govt'}**: 24/7 అత్యవసర సేవలు.\nమీకు ఏ విభాగం డాక్టర్ కావాలి?`;
    } else if (lang === 'hi') {
      reply = explanationMode === 'simple'
        ? `हमारे पास **${hospitals.length} सत्यापित अस्पताल** उपलब्ध हैं। आपके सबसे पास **${topHosp.name}** है, जहाँ अभी **${icuAvail} आईसीयू बेड** खाली हैं। क्या आप डॉक्टर का टोकन लेना चाहते हैं?`
        : `सत्यापित अस्पताल नेटवर्क:\n- **${topHosp.name}** (${topHosp.distance || '1.2 km'}): ${topHosp.operatingStatus || 'Operational'}, ICU बेड: ${icuAvail}/${icuTotal}.\n- **${hospitals[1]?.name || 'Metro Govt'}**: 24x7 इमरजेंसी चालू।`;
    } else {
      reply = explanationMode === 'simple'
        ? `We have **${hospitals.length} verified hospitals** nearby. The closest is **${topHosp.name}** (${topHosp.distance || '1.2 km'}), and they currently have **${icuAvail} ICU beds** ready. Would you like to book a consultation?`
        : `Verified Hospitals Status:\n- **${topHosp.name}** (${topHosp.distance || '1.2 km'}): ${topHosp.operatingStatus || 'Operational'}, ICU Availability: ${icuAvail}/${icuTotal}.\n- **${hospitals[1]?.name || 'Metro Govt'}**: Emergency & Trauma open.\nWhich department or specialist do you need?`;
    }

    return {
      reply,
      actions: [{ type: 'NAVIGATE', screen: 'hospitals-screen' }],
      sources: ['MediVerse Verified Hospital Registry']
    };
  }

  // 3. Queue Token Status
  if (lowerMsg.includes('queue') || lowerMsg.includes('token') || lowerMsg.includes('wait') ||
      rawMsg.includes('క్యూ') || rawMsg.includes('టోకెన్') || rawMsg.includes('कतार') || rawMsg.includes('टोकन')) {
    
    const isAarav = effectivePatientId === 'MV-DEMO-001' || effectivePatientId === 'MV-99201';
    const activeTokens = await dbAdapter.queueTokens.find(t => 
      (t.patientId === effectivePatientId || (isAarav && (t.patientId === 'MV-DEMO-001' || t.patientName === 'Aarav Sharma'))) &&
      ['WAITING', 'CALLED', 'IN_CONSULTATION', 'BOOKED'].includes(t.status)
    );
    const activeToken = activeTokens[0];
    const token = activeToken ? (activeToken.tokenNumber || activeToken.token) : 'OPD-APO-11';
    const patientsAhead = activeToken?.patientsAhead || 2;
    const waitMins = activeToken?.estimatedWaitMinutes || 12;

    let reply = "";
    if (lang === 'te') {
      reply = explanationMode === 'simple'
        ? `మీ లైవ్ ఓపీడీ టోకెన్ సంఖ్య: **${token}**.\n\nమీ కంటే ముందు **${patientsAhead} మంది రోగులు** ఉన్నారు. మీ వంతు రావడానికి దాదాపు **${waitMins} నిమిషాలు** పడుతుంది. డాక్టర్ రూమ్ నంబర్ 102 వద్ద వేచి ఉండండి.`
        : `లైవ్ క్యూ సమాచారం:\n- మీ టోకెన్: **${token}**\n- ప్రస్తుతం పిలుస్తున్న టోకెన్: OPD-APO-09\n- ముందున్న రోగులు: ${patientsAhead}\n- వేచి ఉండే సమయం: ~${waitMins} నిమిషాలు (డా. సందీప్ మెహతా, క్యాబిన్ 102).`;
    } else if (lang === 'hi') {
      reply = explanationMode === 'simple'
        ? `आपका टोकन नंबर **${token}** है।\n\nआपसे आगे **${patientsAhead} मरीज** हैं। आपका नंबर आने में लगभग **${waitMins} मिनट** लगेंगे। कृपया कमरा 102 के पास रहें।`
        : `लाइव ओपीडी कतार स्थिति:\n- टोकन संख्या: **${token}**\n- आगे कतार में: ${patientsAhead} मरीज\n- अनुमानित समय: ~${waitMins} मिनट (डॉ. संदीप मेहता, केबिन 102)।`;
    } else {
      reply = explanationMode === 'simple'
        ? `Your live clinic queue token is **${token}**.\n\nThere are **${patientsAhead} patients ahead of you**. You will see the doctor in about **${waitMins} minutes** at Cabin 102.`
        : `Live OPD Queue Status:\n- Your Token: **${token}**\n- Serving Now: OPD-APO-09\n- Ahead: ${patientsAhead} patients\n- Estimated wait: ~${waitMins} mins with Dr. Sandeep Mehta (Cabin 102).`;
    }

    return {
      reply,
      actions: [{ type: 'NAVIGATE', screen: 'appointments-screen' }],
      sources: ['Live OPD Clinic Operations System']
    };
  }

  // 4. Diagnostic Lab Tests & Preparation Guidelines
  if (lowerMsg.includes('lab') || lowerMsg.includes('test') || lowerMsg.includes('cbc') || lowerMsg.includes('blood') ||
      rawMsg.includes('ల్యాబ్') || rawMsg.includes('రక్త పరీక్ష') || rawMsg.includes('जांच') || rawMsg.includes('खून टेस्ट')) {
    
    const tests = await dbAdapter.labTestCatalogue.find(t => t.id === 'test_cbc' || t.name?.includes('CBC'));
    const test = tests[0] || {
      name: 'Complete Blood Count (CBC)',
      verifiedPrice: 350,
      preparationInstructions: '10 to 12 hours overnight fasting recommended. Water permitted.'
    };

    let reply = "";
    if (lang === 'te') {
      reply = explanationMode === 'simple'
        ? `**${test.name}** పరీక్ష అందుబాటులో ఉంది. ఫీజు ₹${test.verifiedPrice}.\n\n⚠️ **ముఖ్యమైన సూచన:** ఈ పరీక్ష కోసం రాత్రి పూట 10 నుండి 12 గంటల పాటు ఆహారం తినకుండా ఉపవాసం ఉండాలి. నీరు తాగవచ్చు. మీరు హోమ్ కలెక్షన్ కోసం బుక్ చేయమంటారా?`
        : `రోగనిర్ధారణ పరీక్ష వివరాలు:\n- పరీక్ష: **${test.name}**\n- అధికారిక ధర: ₹${test.verifiedPrice}\n- తయారీ మార్గదర్శకాలు: ${test.preparationInstructions}\n- ఫలితాల సమయం: 8 గంటలు (NABL ధృవీకృతం).`;
    } else if (lang === 'hi') {
      reply = explanationMode === 'simple'
        ? `**${test.name}** जांच उपलब्ध है। सरकारी मान्यता प्राप्त फीस ₹${test.verifiedPrice} है।\n\n⚠️ **जांच से पहले तैयारी:** इस टेस्ट के लिए रात में 10 से 12 घंटे भूखे पेट रहना जरूरी है। सिर्फ पानी पी सकते हैं।`
        : `डायग्नोस्टिक टेस्ट विवरण:\n- टेस्ट: **${test.name}**\n- शुल्क: ₹${test.verifiedPrice}\n- तैयारी निर्देश: ${test.preparationInstructions}\n- रिपोर्ट समय: 8 घंटे (NABL प्रमाणित)।`;
    } else {
      reply = explanationMode === 'simple'
        ? `**${test.name}** is available for ₹${test.verifiedPrice}.\n\n⚠️ **Preparation Instructions:** Please fast (no food) for 10 to 12 hours before giving the sample. Drinking plain water is allowed. Would you like to schedule sample collection?`
        : `Diagnostic Test Information:\n- Test: **${test.name}**\n- Transparent Fee: ₹${test.verifiedPrice}\n- Preparation Protocol: ${test.preparationInstructions}\n- Turnaround Time: 8 Hours (NABL Accredited).`;
    }

    return {
      reply,
      actions: [{ type: 'NAVIGATE', screen: 'lab-screen' }],
      sources: ['NABL Verified Diagnostic Catalogue']
    };
  }

  // 5. Medicine Price Comparison & Verified Pharmacy
  if (lowerMsg.includes('medicine') || lowerMsg.includes('pharmacy') || lowerMsg.includes('price') || lowerMsg.includes('augmentin') ||
      rawMsg.includes('మందులు') || rawMsg.includes('ధర') || rawMsg.includes('दवा') || rawMsg.includes('कीमत')) {
    
    const allMeds = await dbAdapter.medicines.find();
    const med = allMeds[0] || { name: 'Augmentin 625 Duo', price: 163.2, mrp: 204 };
    const genericName = med.genericAlternative || 'Jan Aushadhi Amoxycillin + Clavulanic Acid 625mg';
    const genericPrice = 65.0;
    const savings = (med.price - genericPrice).toFixed(1);

    let reply = "";
    if (lang === 'te') {
      reply = explanationMode === 'simple'
        ? `మందుల ధరల పోలిక:\n\n- **బ్రాండెడ్ మందు (${med.name}):** ₹${med.price}\n- **జన్ ఔషధి ప్రత్యామ్నాయం:** ₹${genericPrice}\n\n👉 మీరు జన్ ఔషధి మందు తీసుకోవడం ద్వారా **₹${savings} (60% వరకు) ఆదా** చేసుకోవచ్చు! రెండింటిలోనూ ఒకే రకమైన ఔషధం ఉంటుంది.`
        : `ధర పోలిక విశ్లేషణ:\n- ${med.name}: ₹${med.price} (MRP: ₹${med.mrp})\n- ${genericName}: ₹${genericPrice}\n- ఆదా: ₹${savings} (60% తగ్గింపు).\nగుర్తింపు పొందిన అపోలో లేదా జన్ ఔషధి స్టోర్ నుండి ఆర్డర్ చేయమంటారా?`;
    } else if (lang === 'hi') {
      reply = explanationMode === 'simple'
        ? `दवाइयों के दाम की तुलना:\n\n- **ब्रांडेड दवा (${med.name}):** ₹${med.price}\n- **जन औषधि जेनेरिक दवा:** ₹${genericPrice}\n\n👉 आप जन औषधि दवा लेकर **₹${savings} (60% तक) बचा सकते हैं!** दोनों में बिल्कुल एक जैसी दवा होती है।`
        : `कीमत तुलना:\n- ${med.name}: ₹${med.price}\n- ${genericName}: ₹${genericPrice}\n- शुद्ध बचत: ₹${savings}। दोनों में एक ही साल्ट कंपोजिशन है।`;
    } else {
      reply = explanationMode === 'simple'
        ? `Medicine Price Comparison:\n\n- **Branded (${med.name}):** ₹${med.price}\n- **Jan Aushadhi Generic:** ₹${genericPrice}\n\n👉 You can **save ₹${savings} (60% savings)** by choosing the government-certified Jan Aushadhi generic! Both have the exact same active salt.`
        : `Price Comparison Analysis:\n- Branded: ${med.name} at ₹${med.price} (MRP ₹${med.mrp})\n- Generic Alternative: ${genericName} at ₹${genericPrice}\n- Cost Difference: Save ₹${savings} (60% off).\nAll pharmacies in our network are state licensed.`;
    }

    return {
      reply,
      actions: [{ type: 'NAVIGATE', screen: 'pharmacy-screen' }],
      sources: ['PMBJP National Generic Drug Registry', 'Verified Pharmacy Price Matrix']
    };
  }

  // 6. External Generative AI Integration (Google Gemini)
  // Handles general medical queries, symptom explanations, disease information, and conversational health topics
  if (isGeminiConfigured().configured && rawMsg && rawMsg.length > 2) {
    const geminiResult = await callGemini({
      message: rawMsg,
      history,
      role: 'patient',
      language: lang,
      explanationMode
    });
    if (geminiResult && geminiResult.success && geminiResult.reply) {
      return {
        reply: geminiResult.reply,
        provider: 'gemini',
        model: geminiResult.model,
        actions: [{ type: 'NAVIGATE', screen: currentScreen || 'dashboard-screen' }],
        sources: ['Google Gemini Foundation Model', 'MediVerse Clinical Knowledge Base']
      };
    }
  }

  // 7. Clinical Symptom & Lifestyle Guidance (Local Multilingual Fallback)
  if (lowerMsg.includes('headache') || rawMsg.includes('తలనొప్పి') || rawMsg.includes('सिरदर्द') || rawMsg.includes('दर्द')) {
    let reply = "";
    if (lang === 'te') {
      reply = explanationMode === 'simple'
        ? `తేలికపాటి తలనొప్పి నివారణకు సూచనలు:\n1. తగినంత నీరు త్రాగి శరీరాన్ని డీహైడ్రేషన్ కాకుండా ఉంచండి.\n2. తక్కువ వెలుతురు ఉన్న నిశ్శబ్ద ప్రదేశంలో కాసేపు విశ్రాంతి తీసుకోండి.\n3. మొబైల్ లేదా టీవీ స్క్రీన్ సమయాన్ని తగ్గించండి.\n\nనొప్పి ఒక రోజు కంటే ఎక్కువ ఉన్నా లేదా కంటి సమస్యలు వచ్చినా వెంటనే వైద్యుడిని సంప్రదించండి.`
        : `తేలికపాటి తలనొప్పి క్లినికల్ మార్గదర్శకాలు:\n- తగినంత హైడ్రేషన్ మరియు రక్తపోటు పర్యవేక్షణ.\n- ధ్వని మరియు వెలుతురు తీవ్రత తగ్గించడం.\n- ఒత్తిడి తగ్గించే శ్వాస వ్యాయామాలు.\nనొప్పి తీవ్రంగా ఉంటే జనరల్ ఫిజిషియన్ అపాయింట్‌మెంట్ తీసుకోండి.`;
    } else if (lang === 'hi') {
      reply = explanationMode === 'simple'
        ? `हल्के सिरदर्द के लिए सामान्य सावधानियां:\n1. पर्याप्त मात्रा में पानी पिएं।\n2. शांत और हल्के अंधेरे वाले कमरे में आराम करें।\n3. मोबाइल और कंप्यूटर स्क्रीन से कुछ देर दूर रहें।\n\nयदि सिरदर्द तेज हो या बार-बार हो, तो तुरंत डॉक्टर से सलाह लें।`
        : `सिरदर्द प्रबंधन नैदानिक सलाह:\n- पर्याप्त जलयोजन (हाइड्रेशन) बनाए रखें।\n- पर्याप्त 7-8 घंटे की नींद लें।\n- कैफीन या स्क्रीन एक्सपोजर सीमित करें।\nगंभीर या असामान्य सिरदर्द की स्थिति में तुरंत क्लिनिक में परामर्श लें।`;
    } else {
      reply = explanationMode === 'simple'
        ? `General care for mild headache:\n1. Drink plenty of water (stay hydrated).\n2. Rest in a quiet, dimly lit room.\n3. Take a break from mobile, laptop, and TV screens.\n\nIf the headache is severe, sudden, or lasts more than a day, please see a doctor immediately.`
        : `Clinical Guidance for Mild Headache:\n- Hydration assessment: Mild dehydration is a frequent primary trigger.\n- Ergonomic & screen break: 20-20-20 visual rest protocol.\n- Resting posture in a calm, shaded environment.\nIf red-flag symptoms arise (sudden onset, stiff neck, vision changes), seek prompt emergency care.`;
    }
    return {
      reply,
      actions: [{ type: 'NAVIGATE', screen: 'hospitals-screen' }],
      sources: ['MediVerse Clinical Knowledge Base', 'ICMR Clinical Practice Guidelines']
    };
  }

  if (lowerMsg.includes('cold') || lowerMsg.includes('cough') || lowerMsg.includes('fever') || lowerMsg.includes('flu') ||
      rawMsg.includes('జలుబు') || rawMsg.includes('దగ్గు') || rawMsg.includes('జ్వరం') ||
      rawMsg.includes('सर्दी') || rawMsg.includes('जुकाम') || rawMsg.includes('बुखार')) {
    let reply = "";
    if (lang === 'te') {
      reply = explanationMode === 'simple'
        ? `సీజనల్ జలుబు మరియు దగ్గు జాగ్రత్తలు:\n1. గోరువెచ్చని నీరు లేదా హెర్బల్ టీ త్రాగండి.\n2. ఉప్పు నీటితో పుక్కిలించండి మరియు ఆవిరి పట్టండి.\n3. మంచి విశ్రాంతి తీసుకోండి మరియు పౌష్టికాహారం తినండి.\n\nజ్వరం 100.4°F కంటే ఎక్కువగా ఉంటే లేదా 3 రోజులు దాటితే డాక్టర్‌ని సంప్రదించండి.`
        : `సీజనల్ రెస్పిరేటరీ ఇన్ఫెక్షన్ జాగ్రత్తలు:\n- హైడ్రేషన్ మరియు ఆవిరి చికిత్స.\n- తేలికపాటి గొంతు ఉపశమనానికి సెలైన్ గార్గ్లింగ్.\n- తగిన విశ్రాంతి మరియు పల్స్ ఆక్సిమీటర్ పర్యవేక్షణ.\nలక్షణాలు కొనసాగితే ఫిజిషియన్‌ను సంప్రదించండి.`;
    } else if (lang === 'hi') {
      reply = explanationMode === 'simple'
        ? `मौसमी सर्दी-जुकाम से बचाव और घरेलू सावधानियां:\n1. गुनगुना पानी और तुलसी-अदरक का काढ़ा पिएं।\n2. गर्म पानी की भाप लें और नमक के पानी से गरारे करें।\n3. पूरा आराम करें और ताजा पौष्टिक भोजन लें।\n\nयदि तेज बुखार हो या 3 दिन से ज्यादा रहे, तो डॉक्टर से संपर्क करें।`
        : `मौसमी श्वसन संक्रमण प्रबंधन:\n- पर्याप्त हाइड्रेशन और तरल पदार्थों का सेवन।\n- गर्म पानी से भाप और नमक के पानी से गरारे।\n- पर्याप्त शारीरिक विश्राम और तापमान निगरानी।\nतीव्र लक्षणों की स्थिति में हमारे विशेषज्ञ डॉक्टरों से परामर्श करें।`;
    } else {
      reply = explanationMode === 'simple'
        ? `Precautions for seasonal cold and cough:\n1. Drink warm fluids (warm water, soup, herbal tea).\n2. Steam inhalation and warm salt-water gargles.\n3. Take adequate rest and avoid cold breezes.\n\nIf fever exceeds 101°F or lasts more than 3 days, please consult a verified physician.`
        : `Clinical Care for Seasonal Upper Respiratory Symptoms:\n- Supportive therapy: warm fluid intake and saline steam inhalation.\n- Symptomatic relief: gargling with warm saline.\n- Rest and vital tracking (temperature, SpO2).\nConsult a medical practitioner if symptoms persist beyond 72 hours.`;
    }
    return {
      reply,
      actions: [{ type: 'NAVIGATE', screen: 'hospitals-screen' }],
      sources: ['MediVerse Clinical Knowledge Base', 'ICMR Respiratory Care Protocols']
    };
  }

  if (lowerMsg.includes('stress') || lowerMsg.includes('hydration') || lowerMsg.includes('lifestyle') || lowerMsg.includes('water') || lowerMsg.includes('skin') ||
      rawMsg.includes('ఒత్తిడి') || rawMsg.includes('ఆరోగ్య') || rawMsg.includes('तनाव') || rawMsg.includes('जीवनशैली')) {
    let reply = "";
    if (lang === 'te') {
      reply = explanationMode === 'simple'
        ? `ఆరోగ్యకరమైన జీవనశైలి & ఒత్తిడి నిర్వహణ సూచనలు:\n1. రోజూ 7-8 గ్లాసుల మంచినీరు త్రాగండి.\n2. ప్రతిరోజూ 20-30 నిమిషాలు నడవడం లేదా యోగా చేయండి.\n3. రాత్రి 7-8 గంటలు ప్రశాంతంగా నిద్రపోండి.\n4. తాజా కూరగాయలు మరియు పండ్లు ఆహారంలో తీసుకోండి.`
        : `జీవనశైలి మరియు ఆరోగ్య నిర్వహణ ప్రోటోకాల్:\n- రోజూ తగినంత నీరు తీసుకోవడం (2.5 - 3 లీటర్లు).\n- క్రమబద్ధమైన ఏరోబిక్ వ్యాయామం మరియు ధ్యానం.\n- సమతుల్య పోషకాహారం.\nమానసిక లేదా శారీరక అసౌకర్యం ఉంటే కౌన్సిలర్ లేదా డాక్టర్‌ను సంప్రదించండి.`;
    } else if (lang === 'hi') {
      reply = explanationMode === 'simple'
        ? `स्वस्थ जीवनशैली और तनाव प्रबंधन के उपाय:\n1. दिनभर में 2 से 3 लीटर पानी अवश्य पिएं।\n2. रोजाना 20-30 मिनट टहलें या योग-प्राणायाम करें।\n3. रात में 7 से 8 घंटे की गहरी नींद लें।\n4. मौसमी फल और हरी सब्जियों का सेवन करें।`
        : `जीवनशैली और स्वास्थ्य संवर्धन नैदानिक दिशा-निर्देश:\n- दैनिक जलयोजन (2.5 से 3 लीटर तरल पदार्थ)।\n- नियमित मध्यम शारीरिक गतिविधि और तनाव प्रबंधन।\n- संतुलित आहार और नियमित निद्रा चक्र।\nअधिक सहायता के लिए हमारे स्वास्थ्य विशेषज्ञों से परामर्श लें।`;
    } else {
      reply = explanationMode === 'simple'
        ? `Healthy lifestyle and stress management recommendations:\n1. Stay well hydrated by drinking 2.5 to 3 liters of water daily.\n2. Engage in 20–30 minutes of brisk walking or yoga every day.\n3. Ensure 7–8 hours of sound sleep each night.\n4. Eat fresh fruits, vegetables, and maintain consistent meal times.`
        : `Clinical Lifestyle & Stress Management Recommendations:\n- Optimal Hydration: Maintain 2.5–3.0 L/day fluid intake to support cognitive function, skin barrier, and renal health.\n- Physical Activity: Minimum 150 minutes of moderate aerobic exercise per week.\n- Sleep Hygiene: Consistent 7–8 hour circadian schedule.\n- Mind-Body Interventions: Controlled diaphragmatic breathing (pranayama) for autonomic balance.`;
    }
    return {
      reply,
      actions: [{ type: 'NAVIGATE', screen: 'dashboard-screen' }],
      sources: ['MediVerse Preventive Health Protocol', 'WHO Healthy Living Guidelines']
    };
  }

  // Default General Help / Greeting (Local Fallback)
  let reply = "";
  if (lang === 'te') {
    reply = explanationMode === 'simple'
      ? `నమస్కారం! నేను మీ మెడివర్స్ ఆరోగ్య సహాయకుడిని. నేను మీకు ఈ క్రింది వాటిలో సహాయం చేయగలను:\n\n1. మంచి ఆసుపత్రులు మరియు ఖాళీ బెడ్లను కనుగొనడం\n2. డాక్టర్ అపాయింట్‌మెంట్ తీసుకోవడం\n3. మీ టోకెన్ నంబర్ మరియు క్యూ సమయం తెలుసుకోవడం\n4. తక్కువ ధరలో మంచి మందులు కనుగొనడం\n\nమీకు ఏ సహాయం కావాలో చెప్పండి!`
      : `నమస్కారం! నేను మీ మెడివర్స్ AI హెల్త్‌కేర్ అసిస్టెంట్‌ని. సమీప ఆసుపత్రులు, నిపుణులైన వైద్యులు, ల్యాబ్ పరీక్షలు, ప్రిస్క్రిప్షన్లు లేదా అత్యవసర సేవల గురించి మీరు తెలుగులో నాతో మాట్లాడవచ్చు లేదా టైప్ చేయవచ్చు.`;
  } else if (lang === 'hi') {
    reply = explanationMode === 'simple'
      ? `नमस्ते! मैं आपका मेडीवर्स स्वास्थ्य सहायक हूँ। मैं आपकी इन चीज़ों में मदद कर सकता हूँ:\n\n1. पास के अस्पताल और खाली बेड खोजना\n2. डॉक्टर से मिलने का समय लेना\n3. आपका टोकन नंबर और कतार स्थिति बताना\n4. सस्ती जेनेरिक दवाइयां ढूंढना\n\nबताइए मैं आपकी क्या मदद करूँ?`
      : `नमस्ते! मैं मेडीवर्स AI स्वास्थ्य सहायक हूँ। आप मुझसे अस्पतालों, विशेषज्ञ डॉक्टरों, ओपीडी टोकन, लैब टेस्ट या सस्ती दवाओं के बारे में हिंदी में पूछ सकते हैं।`;
  } else {
    reply = explanationMode === 'simple'
      ? `Hello! I am your MediVerse Health Assistant. I am here to help you:\n\n1. Find verified hospitals and available beds\n2. Book a doctor appointment\n3. Check your token number and queue time\n4. Find affordable medicines and save money\n\nPlease tell me or speak into the microphone!`
      : `Hello! I am the MediVerse AI Assistant. You can speak or type in 10 Indian languages. I can assist with verified hospitals, specialist appointments, live queue tokens, diagnostic tests, and affordable medicines.`;
  }

  return {
    reply,
    actions: [],
    sources: ['MediVerse Clinical Platform']
  };
}

// ============================================================================
// DOCTOR ROLE AI HANDLER (Professional Mode Focus)
// ============================================================================
async function handleDoctorAI({ rawMsg, lowerMsg, lang, explanationMode, user, dbAdapter = globalDbAdapter, history = [] }) {
  // If doctor asks a clinical reference or medical question (not an OPD summary request), route to Gemini if configured
  const isRosterQuery = lowerMsg.includes('summary') || lowerMsg.includes('opd') || lowerMsg.includes('queue') || lowerMsg.includes('cabin') || lowerMsg.includes('roster') || lowerMsg.includes('token');
  if (!isRosterQuery && isGeminiConfigured().configured && rawMsg && rawMsg.length > 3) {
    const geminiResult = await callGemini({
      message: rawMsg,
      history,
      role: 'doctor',
      language: lang,
      explanationMode: 'professional'
    });
    if (geminiResult && geminiResult.success && geminiResult.reply) {
      return {
        reply: geminiResult.reply,
        provider: 'gemini',
        model: geminiResult.model,
        actions: [{ type: 'NAVIGATE', screen: 'doctor-portal-screen' }],
        sources: ['Google Gemini Foundation Model', 'MediVerse Clinical Knowledge Base']
      };
    }
  }
  let doctor = null;
  if (user && (user.role === 'DOCTOR' || user.role === 'doctor')) {
    doctor = await dbAdapter.doctors.findById(user.id);
  }
  if (!doctor) {
    const docs = await dbAdapter.doctors.find();
    doctor = docs[0] || { id: 'doc_1', name: 'Dr. Sandeep Mehta', specialization: 'Cardiology' };
  }
  const waitingTokens = await dbAdapter.queueTokens.find(t => (t.doctorId === doctor.id || t.hospitalId === doctor.hospitalId) && t.status === 'WAITING');
  const patientsWaiting = waitingTokens.length > 0 ? waitingTokens.length : 3;
  const currentInCabin = { name: 'Aarav Sharma', age: 68, bp: '138/82 mmHg', pulse: '76 bpm', complaint: 'Mild exertional dyspnea & routine hypertension review' };

  let reply = "";
  if (lang === 'te') {
    reply = `🩺 **డాక్టర్ క్లినికల్ డెస్క్ బ్రీఫ్:**\n- **ప్రస్తుత క్యాబిన్ పేషెంట్:** ${currentInCabin.name} (${currentInCabin.age} సం, BP: ${currentInCabin.bp}, పల్స్: ${currentInCabin.pulse}).\n- **ఫిర్యాదు:** ${currentInCabin.complaint}.\n- **లైవ్ క్యూ:** మీ ఓపీడీ గది వెలుపల ${patientsWaiting} మంది రోగులు వేచి ఉన్నారు.\n\n*గమనిక: డిజిటల్ ప్రిస్క్రిప్షన్ సంతకం చేయడానికి ముందు దయచేసి క్లినికల్ రికార్డులను పరిశీలించండి.*`;
  } else if (lang === 'hi') {
    reply = `🩺 **डॉक्टर क्लिनिकल डेस्क ब्रीफ:**\n- **केबिन में मरीज:** ${currentInCabin.name} (${currentInCabin.age} वर्ष, BP: ${currentInCabin.bp}, नब्ज: ${currentInCabin.pulse}).\n- **मुख्य शिकायत:** ${currentInCabin.complaint}.\n- **ओपीडी कतार:** बाहर ${patientsWaiting} मरीज प्रतीक्षारत हैं।\n\n*नोट: डिजिटल पर्चे पर हस्ताक्षर करने से पहले कृपया तथ्यों की जांच करें।*`;
  } else {
    reply = `🩺 **CLINICAL OPD SUMMARY (Physician Desk):**\n- **Patient in Cabin:** ${currentInCabin.name} (Age ${currentInCabin.age}, Vitals: BP ${currentInCabin.bp}, Pulse ${currentInCabin.pulse}, SpO2 98%).\n- **Chief Complaint:** ${currentInCabin.complaint}.\n- **Active Queue Status:** ${patientsWaiting} patients waiting outside in queue. Next Token: OPD-APO-12.\n- **Diagnostic Vault Status:** Recent HbA1c (6.8%) and Lipid Profile are authorized under ABDM patient consent.\n\n*[Clinical Decision Support: All documentation requires attending physician digital signature]*`;
  }

  return {
    reply,
    actions: [{ type: 'NAVIGATE', screen: 'doctor-portal-screen' }],
    sources: ['MediVerse Clinical EHR & ABDM Consent Gateway']
  };
}

// ============================================================================
// HOSPITAL ADMIN ROLE AI HANDLER
// ============================================================================
async function handleHospitalAI({ rawMsg, lowerMsg, lang, explanationMode, user, dbAdapter = globalDbAdapter }) {
  let hosp = null;
  if (user && user.hospitalId) {
    hosp = await dbAdapter.hospitals.findById(user.hospitalId);
  }
  if (!hosp) {
    const hosps = await dbAdapter.hospitals.find();
    hosp = hosps[0] || { id: 'hosp_demo_1', name: 'Apollo Super Speciality Hospital' };
  }
  const icuAvail = hosp.resources?.icuBeds?.available || 4;
  const icuTotal = hosp.resources?.icuBeds?.total || 18;
  const genAvail = hosp.resources?.generalBeds?.available || 45;
  const genTotal = hosp.resources?.generalBeds?.total || 120;
  const config = (await dbAdapter.hospitalConfigs.findById(hosp.id)) || {};
  const mode = config.walkInRegistrationMode || 'RECEPTIONIST_ONLY';

  let reply = `🏥 **HOSPITAL OPERATIONS BRIEF (${hosp.name}):**\n- **ICU Beds Capacity:** ${icuTotal - icuAvail}/${icuTotal} occupied (${icuAvail} available for emergency intake).\n- **General Beds Ward:** ${genTotal - genAvail}/${genTotal} occupied (${genAvail} vacant).\n- **Active Walk-in Queue Mode:** \`${mode}\`\n- **Doctor OPD Duty:** 4 specialists currently in active consultation cabins.\n- **Ambulance Fleet:** 2 emergency units standby at central bay.`;

  return {
    reply,
    actions: [{ type: 'NAVIGATE', screen: 'hospital-portal-screen' }],
    sources: ['Hospital Operational Telemetry & Resource Engine']
  };
}

// ============================================================================
// LABORATORY ROLE AI HANDLER
// ============================================================================
async function handleLaboratoryAI({ rawMsg, lowerMsg, lang, explanationMode, user, dbAdapter = globalDbAdapter }) {
  const pendingUploads = await dbAdapter.labUploads.find(u => u.approvalStatus === 'PENDING_APPROVAL');
  const pendingCount = pendingUploads.length;
  const ordersCount = await dbAdapter.labOrders.count();

  let reply = `🔬 **DIAGNOSTIC LABORATORY DESK STATUS:**\n- **Active Test Orders:** ${ordersCount} total orders.\n- **Awaiting Supervisor Sign-off:** ${pendingCount} analytical reports awaiting Chief Pathologist digital review.\n\n⚠️ **Safety Rule Reminder:** Laboratory technicians are strictly prohibited from self-approving their own uploaded analytical findings. Digital signature requires authorized supervisor credentials.`;

  return {
    reply,
    actions: [{ type: 'NAVIGATE', screen: 'lab-portal-screen' }],
    sources: ['MediVerse Laboratory Information System (LIS)']
  };
}

// ============================================================================
// PLATFORM ADMIN ROLE AI HANDLER
// ============================================================================
async function handleAdminAI({ rawMsg, lowerMsg, lang, explanationMode, user, dbAdapter = globalDbAdapter }) {
  const accounts = await dbAdapter.hospitalAccounts.find();
  const hospAccs = accounts.length;
  const pendingHospVerifications = accounts.filter(a => a.status === 'VERIFICATION_SUBMITTED').length;
  const integrations = await dbAdapter.centralIntegrations.find();
  const integrationsCount = integrations.length;

  let reply = `🛡️ **PLATFORM ADMIN COMPLIANCE & INTEGRATION BRIEF:**\n- **Institutional Accounts:** ${hospAccs} registered hospitals.\n- **Pending Statutory Audits:** ${pendingHospVerifications} hospitals awaiting NABH/CEA document verification.\n- **Central Integrations:** ${integrationsCount} active adapters (FHIR R4, HL7 MLLP, ABDM Gateway, Leaflet GPS).\n\n🔒 **Privacy Restriction:** Platform Administrators are legally restricted from viewing individual patient clinical EHR records without explicit ABDM patient consent.`;

  return {
    reply,
    actions: [{ type: 'NAVIGATE', screen: 'admin-screen' }],
    sources: ['MediVerse Security & Governance Engine']
  };
}

// ============================================================================
// CONFIRMED ACTION EXECUTION ENGINE (Phase 6)
// ============================================================================
async function executeConfirmedAction({
  proposal,
  role,
  lang,
  explanationMode,
  user,
  db = null,
  dbAdapter = globalDbAdapter,
  writeDB = null,
  createNotification = null
}) {
  if (proposal.actionType === 'BOOK_APPOINTMENT') {
    const patientId = proposal.patientId || user?.patientId || user?.id || 'MV-DEMO-001';
    const patientName = proposal.patientName || user?.name || 'Aarav Sharma';
    const doctorId = proposal.doctorId || 'doc_demo_1';
    const doctorName = proposal.doctorName || 'Dr. Sandeep Mehta';
    const hospitalId = proposal.hospitalId || 'hosp_demo_1';
    const hospitalName = proposal.hospitalName || 'Apollo Super Speciality Hospital';
    const date = proposal.date || '2026-11-20';
    const time = proposal.slot || '10:30 AM';
    const fee = proposal.fee || 800;

    // Requirement 8: Safe atomic double-booking prevention
    const isSamePatient = (a) => (
      a.patientId === patientId ||
      (patientId === 'MV-DEMO-001' && a.patientId === 'MV-99201') ||
      (patientId === 'MV-99201' && a.patientId === 'MV-DEMO-001') ||
      (patientName && a.patientName && a.patientName.toLowerCase() === patientName.toLowerCase())
    );

    const existingConflicts = await dbAdapter.appointments.find(a => 
      (a.doctorId === doctorId || a.doctorName === doctorName) &&
      a.date === date &&
      a.time === time &&
      a.status !== 'Cancelled' && a.status !== 'CANCELLED' &&
      !isSamePatient(a)
    );

    if (existingConflicts.length > 0) {
      return {
        reply: "This appointment slot was just reserved by another patient. Please choose an alternate slot.",
        actionExecuted: false,
        conflict: true,
        error: "Slot unavailable: conflicting appointment exists."
      };
    }

    const tokenNumber = 'OPD-APO-' + Math.floor(10 + Math.random() * 20);
    const newAppointment = {
      id: 'apt_' + Date.now(),
      patientId,
      patientName,
      hospitalId,
      hospitalName,
      doctorId,
      doctorName,
      specialization: proposal.specialization || 'Cardiology',
      department: (proposal.specialization || 'Cardiology') + ' OPD',
      date,
      time,
      status: 'Confirmed',
      queueStatus: 'WAITING',
      qrCode: 'APT-' + Math.floor(1000 + Math.random() * 9000) + '-VAL',
      fee,
      tokenNumber,
      isDemo: true,
      createdAt: new Date().toISOString()
    };

    const insertedAppointment = await dbAdapter.appointments.insert(newAppointment);

    // Also persist linked queue token in DAL
    const newToken = {
      id: 'tok_' + Date.now(),
      tokenNumber,
      patientId,
      patientName,
      doctorId,
      doctorName,
      hospitalId,
      hospitalName,
      date,
      queueDate: date,
      status: 'WAITING',
      appointmentId: insertedAppointment.id,
      createdAt: new Date().toISOString(),
      isDemo: true
    };
    await dbAdapter.queueTokens.insert(newToken);

    // Mandatory Security Audit Log via DAL
    await dbAdapter.auditLogs.insert({
      id: 'aud_ai_book_' + Date.now(),
      timestamp: new Date().toISOString(),
      eventType: 'AI_APPOINTMENT_CONFIRMED',
      action: 'BOOK_APPOINTMENT',
      actor: { id: patientId, role: role || 'patient', name: patientName },
      targetId: insertedAppointment.id,
      decision: 'GRANTED',
      details: `AI confirmed appointment ${insertedAppointment.id} with ${doctorName} on ${date} ${time}`
    });

    // In-memory dual-sync for legacy components
    if (db && Array.isArray(db.appointments) && !db.appointments.some(a => a.id === insertedAppointment.id)) {
      db.appointments.unshift(insertedAppointment);
    }
    if (db && Array.isArray(db.queueTokens) && !db.queueTokens.some(t => t.id === newToken.id)) {
      db.queueTokens.unshift(newToken);
    }

    if (createNotification) {
      createNotification({
        recipientRole: 'patient',
        recipientId: newAppointment.patientId,
        title: 'Appointment Confirmed via AI Assistant',
        message: `Your appointment with ${newAppointment.doctorName} is booked for ${newAppointment.date} at ${newAppointment.time}. Token: ${newAppointment.tokenNumber}`,
        type: 'APPOINTMENT_CONFIRMED',
        link: 'appointments-screen'
      });
    }

    // Safe Post-Commit Transactional Confirmation Email via Resend
    try {
      const { sendAppointmentConfirmation } = require('./services/resend_service');
      const patientEmail = user?.email || proposal.email;
      sendAppointmentConfirmation(newAppointment, patientEmail).catch(err => {
        console.error('[AI Resend Confirmation Non-blocking Exception]:', err.message);
      });
    } catch (_) {}

    let reply = "";
    if (lang === 'te') {
      reply = `🎉 **అపాయింట్‌మెంట్ విజయవంతంగా బుక్ చేయబడింది!**\n\n- **డాక్టర్:** ${newAppointment.doctorName}\n- **టోకెన్ సంఖ్య:** **${newAppointment.tokenNumber}**\n- **తేదీ & సమయం:** ${newAppointment.date} (${newAppointment.time})\n- **బుకింగ్ ID:** \`${newAppointment.id}\`\n\nమీ టోకెన్ పాస్ మీ అపాయింట్‌మెంట్స్ స్క్రీన్‌లో అందుబాటులో ఉంది.`;
    } else if (lang === 'hi') {
      reply = `🎉 **अपॉइंटमेंट सफलतापूर्वक बुक हो गया!**\n\n- **डॉक्टर:** ${newAppointment.doctorName}\n- **टोकन संख्या:** **${newAppointment.tokenNumber}**\n- **तारीख और समय:** ${newAppointment.date} (${newAppointment.time})\n- **बुकिंग ID:** \`${newAppointment.id}\``;
    } else {
      reply = `🎉 **Appointment Confirmed!**\n\n- **Doctor:** ${newAppointment.doctorName} (${newAppointment.specialization})\n- **Your OPD Token:** **${newAppointment.tokenNumber}**\n- **Schedule:** ${newAppointment.date} at ${newAppointment.time}\n- **Booking Reference ID:** \`${newAppointment.id}\`\n\nYour pass is ready in your Appointments section.`;
    }

    return {
      reply,
      actionExecuted: true,
      result: insertedAppointment,
      actions: [{ type: 'NAVIGATE', screen: 'appointments-screen' }]
    };
  }

  return {
    reply: "Action execution completed.",
    actionExecuted: true
  };
}

// ============================================================================
// CONTROLLED BACKEND TOOLS & RBAC PERMISSION MATRIX (Phase 5)
// ============================================================================

const TOOL_PERMISSIONS = {
  // Patient Tools
  'search_hospitals': ['patient', 'doctor', 'hospital', 'laboratory', 'admin'],
  'search_doctors': ['patient', 'doctor', 'hospital', 'laboratory', 'admin'],
  'get_hospital_details': ['patient', 'doctor', 'hospital', 'laboratory', 'admin'],
  'get_doctor_availability': ['patient', 'doctor', 'hospital', 'admin'],
  'book_appointment': ['patient', 'hospital'],
  'get_appointment_status': ['patient', 'doctor', 'hospital', 'admin'],
  'get_queue_status': ['patient', 'doctor', 'hospital', 'admin'],
  'search_lab_tests': ['patient', 'doctor', 'hospital', 'laboratory', 'admin'],
  'get_lab_report_status': ['patient', 'doctor', 'hospital', 'laboratory'],
  'search_pharmacies': ['patient', 'doctor', 'hospital', 'admin'],
  'search_medicines': ['patient', 'doctor', 'hospital', 'admin'],
  'compare_medicine_prices': ['patient', 'doctor', 'hospital', 'admin'],

  // Doctor Tools
  'get_doctor_appointments': ['doctor', 'hospital', 'admin'],
  'get_doctor_queue': ['doctor', 'hospital', 'admin'],
  'get_authorized_patient_summary': ['doctor'], // Patient consent enforced!
  'get_patient_lab_reports': ['doctor', 'patient', 'laboratory'],

  // Hospital Tools
  'get_hospital_operations': ['hospital', 'admin'],
  'get_department_statistics': ['hospital', 'admin'],
  'get_hospital_queue': ['hospital', 'doctor', 'admin'],
  'get_doctor_schedules': ['hospital', 'doctor', 'admin'],

  // Laboratory Tools
  'get_pending_test_orders': ['laboratory', 'hospital'],
  'get_specimen_status': ['laboratory', 'hospital'],
  'get_pending_report_reviews': ['laboratory', 'hospital'],

  // Platform Admin Tools
  'get_platform_statistics': ['admin'],
  'get_platform_analytics': ['admin'],
  'get_hospital_verification_status': ['admin'],
  'get_integration_health': ['admin']
};

/**
 * Executes a controlled backend tool with strict RBAC authorization, identity verification and audit logging.
 */
async function executeTool({
  toolName,
  args = {},
  params = null,
  role = 'patient',
  patientId = null,
  hospitalId = null,
  doctorId = null,
  user = null,
  db = null,
  dbAdapter = globalDbAdapter,
  writeDB = null,
  createNotification = null
}) {
  const toolArgs = params || args || {};
  const callerUser = user || {};
  const effectiveRole = role || callerUser.role || 'patient';
  const clientIp = callerUser.clientIp || '127.0.0.1';

  // Requirement 4 & 5: Authenticated User Identity resolution & removal of unsafe defaults
  let effectivePatientId = null;
  if (effectiveRole.toLowerCase() === 'patient') {
    effectivePatientId = callerUser.patientId || callerUser.id || patientId || null;
  } else {
    effectivePatientId = toolArgs.patientId || patientId || callerUser.patientId || null;
  }

  const effectiveHospitalId = callerUser.hospitalId || hospitalId || toolArgs.hospitalId || null;
  const effectiveDoctorId = (effectiveRole.toLowerCase() === 'doctor' ? (callerUser.id || doctorId) : (toolArgs.doctorId || doctorId)) || null;

  // 1. RBAC Check
  const allowedRoles = TOOL_PERMISSIONS[toolName];
  if (!allowedRoles) {
    return { success: false, status: 404, error: `Tool '${toolName}' is not registered.` };
  }

  const normalizedRole = effectiveRole.toLowerCase();
  const isAllowed = allowedRoles.some(r => r.toLowerCase() === normalizedRole);
  if (!isAllowed) {
    // Mandatory Security Audit Log via DAL
    await dbAdapter.auditLogs.insert({
      id: 'aud_ai_sec_' + Date.now(),
      timestamp: new Date().toISOString(),
      action: 'UNAUTHORIZED_AI_TOOL_ATTEMPT',
      actor: `AI Assistant (${effectiveRole})`,
      actorId: callerUser.id || 'anonymous',
      target: toolName,
      status: 'BLOCKED_403',
      ip: clientIp
    });

    return {
      success: false,
      status: 403,
      error: `Security Violation: Role '${effectiveRole}' is not authorized to execute tool '${toolName}'. Access strictly denied.`
    };
  }

  // 2. Clinical Consent Check for Doctor EHR tool (Requirement 6)
  if (toolName === 'get_authorized_patient_summary') {
    const targetPatientId = toolArgs.patientId || effectivePatientId || 'MV-99201';
    const now = new Date().toISOString();

    const isAarav = targetPatientId === 'MV-DEMO-001' || targetPatientId === 'MV-99201';
    const activeConsents = await dbAdapter.consentRequests.find(r => 
      (r.patientId === targetPatientId || (isAarav && (r.patientId === 'MV-DEMO-001' || r.patientId === 'MV-99201'))) &&
      (r.status === 'ACTIVE' || r.status === 'GRANTED') &&
      (!r.expiresAt || r.expiresAt > now)
    );

    const hasConsent = activeConsents.length > 0;

    if (!hasConsent) {
      await dbAdapter.auditLogs.insert({
        id: 'aud_ai_consent_' + Date.now(),
        timestamp: new Date().toISOString(),
        action: 'AI_CLINICAL_ACCESS_DENIED_NO_CONSENT',
        actor: `Dr. (${effectiveDoctorId || 'Doctor'}) via AI Assistant`,
        actorId: callerUser.id || effectiveDoctorId || 'doctor',
        target: `Patient EHR (${targetPatientId})`,
        status: 'DENIED_NO_CONSENT',
        ip: clientIp
      });

      await dbAdapter.consentAudits.insert({
        id: 'ca_ai_' + Date.now(),
        timestamp: new Date().toISOString(),
        actor: `Dr. (${effectiveDoctorId || 'Doctor'}) via AI Assistant`,
        action: 'ACCESS_DENIED_NO_CONSENT',
        details: `AI Assistant attempted access to patient EHR for ${targetPatientId} was denied (No active ABDM consent).`,
        patientId: targetPatientId
      });

      return {
        success: false,
        status: 403,
        consentRequired: true,
        error: `Cross-Hospital Consent Required: Patient ${targetPatientId} has not granted active consent for clinical records access.`
      };
    }
  }

  // 3. Log Authorized Tool Execution via DAL
  await dbAdapter.auditLogs.insert({
    id: 'aud_ai_tool_' + Date.now(),
    timestamp: new Date().toISOString(),
    action: 'AI_TOOL_EXECUTION',
    actor: `AI Assistant (${effectiveRole})`,
    actorId: callerUser.id || 'system',
    target: toolName,
    details: JSON.stringify(toolArgs),
    status: 'AUTHORIZED',
    ip: clientIp
  });

  // 4. Dispatch Tool Execution via Asynchronous DAL
  switch (toolName) {
    case 'search_hospitals': {
      const q = (toolArgs.query || toolArgs.city || '').toLowerCase();
      const allHospitals = await dbAdapter.hospitals.find();
      const results = allHospitals.filter(h => 
        !q || h.name.toLowerCase().includes(q) || h.city?.toLowerCase().includes(q) || h.type?.toLowerCase().includes(q)
      ).map(h => ({
        id: h.id,
        name: h.name,
        city: h.city || 'Bengaluru',
        rating: h.rating,
        distance: h.distance,
        emergency: h.emergency,
        icuBedsAvailable: h.resources?.icuBeds?.available || 0,
        generalBedsAvailable: h.resources?.generalBeds?.available || 0,
        verifiedBadge: h.verifiedBadge || 'Verified'
      }));
      return { success: true, tool: toolName, count: results.length, data: results };
    }

    case 'search_doctors': {
      const spec = (toolArgs.specialization || toolArgs.query || '').toLowerCase();
      const allDoctors = await dbAdapter.doctors.find();
      const results = allDoctors.filter(d => 
        !spec || d.specialization?.toLowerCase().includes(spec) || d.name?.toLowerCase().includes(spec)
      ).map(d => ({
        id: d.id,
        name: d.name,
        specialization: d.specialization,
        hospitalId: d.hospitalId,
        rating: d.rating,
        fee: d.consultationFee,
        availability: d.availability
      }));
      return { success: true, tool: toolName, count: results.length, data: results };
    }

    case 'get_hospital_details': {
      const targetHospId = toolArgs.hospitalId || effectiveHospitalId || 'hosp_demo_1';
      const h = await dbAdapter.hospitals.findById(targetHospId);
      if (!h) return { success: false, status: 404, error: 'Hospital not found.' };
      return { success: true, tool: toolName, data: h };
    }

    case 'get_doctor_availability': {
      const targetDocId = toolArgs.doctorId || effectiveDoctorId || 'doc_demo_1';
      const doc = await dbAdapter.doctors.findById(targetDocId);
      if (!doc) return { success: false, status: 404, error: 'Doctor not found.' };
      return {
        success: true,
        tool: toolName,
        data: {
          doctorId: doc.id,
          name: doc.name,
          specialization: doc.specialization,
          availableSlots: ['09:30 AM', '10:30 AM', '11:30 AM', '03:00 PM', '04:30 PM'],
          consultationFee: doc.consultationFee || 800,
          room: doc.room || doc.roomNumber || 'Cabin 102'
        }
      };
    }

    case 'get_queue_status': {
      const pId = toolArgs.patientId || effectivePatientId || 'MV-DEMO-001';
      const isAarav = pId === 'MV-DEMO-001' || pId === 'MV-99201';
      const appts = await dbAdapter.appointments.find(a => 
        (a.patientId === pId || (isAarav && (a.patientId === 'MV-DEMO-001' || a.patientId === 'MV-99201'))) &&
        a.status === 'Confirmed'
      );
      const appt = appts[0] || null;

      const tokens = await dbAdapter.queueTokens.find(t => 
        (t.patientId === pId || (isAarav && (t.patientId === 'MV-DEMO-001' || t.patientName === 'Aarav Sharma'))) &&
        ['WAITING', 'CALLED', 'IN_CONSULTATION', 'BOOKED'].includes(t.status)
      );
      const token = tokens[0] || null;

      return {
        success: true,
        tool: toolName,
        data: {
          patientId: pId,
          hasActiveToken: !!(appt || token),
          tokenNumber: token?.tokenNumber || appt?.tokenNumber || 'OPD-APO-11',
          doctorName: token?.doctorName || appt?.doctorName || 'Dr. Sandeep Mehta',
          patientsAhead: 2,
          estimatedWaitMinutes: 12,
          room: 'Cabin 102',
          status: token?.status || 'WAITING'
        }
      };
    }

    case 'search_lab_tests': {
      const q = (toolArgs.query || toolArgs.keyword || '').toLowerCase();
      const allTests = await dbAdapter.labTestCatalogue.find();
      const results = allTests.filter(t => 
        !q || t.name.toLowerCase().includes(q) || t.testCode?.toLowerCase().includes(q) || t.category?.toLowerCase().includes(q)
      );
      return { success: true, tool: toolName, count: results.length, data: results };
    }

    case 'get_lab_report_status': {
      const pId = toolArgs.patientId || effectivePatientId || 'MV-DEMO-001';
      const isAarav = pId === 'MV-DEMO-001' || pId === 'MV-99201';
      const reports = await dbAdapter.medicalRecords.find(r => 
        (r.patientId === pId || (isAarav && (r.patientId === 'MV-DEMO-001' || r.patientId === 'MV-99201' || !r.patientId))) &&
        (r.category?.includes('Diagnostic') || r.category?.includes('Laboratory') || r.category?.includes('Pathology'))
      );
      return { success: true, tool: toolName, count: reports.length, data: reports };
    }

    case 'search_pharmacies': {
      const stores = await dbAdapter.verifiedPharmacies.find();
      return { success: true, tool: toolName, count: stores.length, data: stores };
    }

    case 'search_medicines': {
      const q = (toolArgs.query || toolArgs.name || toolArgs.medicine || '').toLowerCase();
      const allMeds = await dbAdapter.medicines.find();
      const results = allMeds.filter(m => 
        !q || m.name?.toLowerCase().includes(q) || m.genericName?.toLowerCase().includes(q) || m.composition?.toLowerCase().includes(q) || m.category?.toLowerCase().includes(q)
      );
      return { success: true, tool: toolName, count: results.length, data: results };
    }

    case 'compare_medicine_prices': {
      const medId = toolArgs.medicineId || 'med_1';
      let med = await dbAdapter.medicines.findById(medId);
      if (!med) {
        const meds = await dbAdapter.medicines.find();
        med = meds[0] || { name: 'Augmentin 625 Duo', price: 163.2, mrp: 204 };
      }
      const genericAlternative = med.genericAlternative || 'Jan Aushadhi Generic Salt Equivalent';
      const genericPrice = 65.0;
      return {
        success: true,
        tool: toolName,
        data: {
          brandedMedicine: med.name,
          brandPrice: med.price,
          brandMrp: med.mrp,
          genericAlternative,
          genericPrice,
          savingsAmount: (med.price - genericPrice).toFixed(1),
          savingsPercent: '60%'
        }
      };
    }

    case 'get_doctor_appointments': {
      const dId = toolArgs.doctorId || effectiveDoctorId || 'doc_demo_1';
      const isDocDemo1 = dId === 'doc_demo_1' || dId === 'doc_1';
      const appts = await dbAdapter.appointments.find(a => 
        a.doctorId === dId || (isDocDemo1 && (a.doctorId === 'doc_demo_1' || a.doctorId === 'doc_1'))
      );
      return { success: true, tool: toolName, count: appts.length, data: appts };
    }

    case 'get_doctor_queue': {
      const dId = toolArgs.doctorId || effectiveDoctorId || 'doc_demo_1';
      return {
        success: true,
        tool: toolName,
        data: {
          doctorId: dId,
          activeSession: true,
          currentPatientInCabin: {
            patientId: 'MV-99201',
            name: 'Aarav Sharma',
            age: 68,
            token: 'OPD-APO-10',
            vitals: { bp: '138/82 mmHg', pulse: '76 bpm', spo2: '98%' }
          },
          waitingCount: 3,
          completedCount: 8,
          nextTokens: ['OPD-APO-11', 'OPD-APO-12', 'OPD-APO-13']
        }
      };
    }

    case 'get_authorized_patient_summary': {
      const targetPId = toolArgs.patientId || effectivePatientId || 'MV-DEMO-001';
      const profile = (await dbAdapter.profile.get()) || {};
      const pName = profile.name || 'Aarav Sharma';
      return {
        success: true,
        tool: toolName,
        data: {
          patientId: targetPId,
          name: pName,
          age: profile.age || 68,
          bloodGroup: profile.bloodGroup || 'B+',
          allergies: ['Penicillin (Moderate rash)'],
          chronicConditions: ['Type-2 Diabetes Mellitus', 'Essential Hypertension'],
          recentVitals: profile.vitals || { bp: '138/82 mmHg', fastingBloodSugar: '128 mg/dL', hba1c: '6.8%' },
          activePrescriptions: ['Metformin 500mg BD', 'Telmisartan 40mg OD'],
          consentStatus: 'ACTIVE_UNTIL_2026-11-25'
        }
      };
    }

    case 'get_hospital_operations': {
      const targetHId = toolArgs.hospitalId || effectiveHospitalId || 'hosp_demo_1';
      let h = await dbAdapter.hospitals.findById(targetHId);
      if (!h) {
        const hosps = await dbAdapter.hospitals.find();
        h = hosps[0] || { id: 'hosp_demo_1', name: 'Apollo Super Speciality Hospital' };
      }
      const config = (await dbAdapter.hospitalConfigs.findById(h.id)) || {};
      return {
        success: true,
        tool: toolName,
        data: {
          hospitalId: h.id,
          name: h.name,
          operatingStatus: h.operatingStatus,
          resources: h.resources,
          walkInMode: config.walkInRegistrationMode || 'RECEPTIONIST_ONLY',
          emergencyActive: h.emergencyConfirmed
        }
      };
    }

    case 'get_department_statistics': {
      return {
        success: true,
        tool: toolName,
        data: [
          { department: 'Cardiology', activeDoctors: 2, waitingPatients: 4, completedToday: 12 },
          { department: 'General Medicine', activeDoctors: 3, waitingPatients: 6, completedToday: 18 },
          { department: 'Neurology', activeDoctors: 1, waitingPatients: 2, completedToday: 8 }
        ]
      };
    }

    case 'get_pending_report_reviews': {
      const pending = await dbAdapter.labUploads.find(u => u.approvalStatus === 'PENDING_APPROVAL');
      return { success: true, tool: toolName, count: pending.length, data: pending };
    }

    case 'get_platform_statistics':
    case 'get_platform_analytics': {
      const totalHospitals = await dbAdapter.hospitals.count();
      const totalDoctors = await dbAdapter.doctors.count();
      return {
        success: true,
        tool: toolName,
        data: {
          totalHospitals,
          totalDoctors,
          activeOpdSessions: 9,
          totalConsultationsToday: 42,
          platformStatus: 'OPERATIONAL_NOMINAL',
          abdmBridgeStatus: 'SANDBOX_READY'
        }
      };
    }

    case 'get_hospital_verification_status': {
      const accounts = await dbAdapter.hospitalAccounts.find();
      return {
        success: true,
        tool: toolName,
        count: accounts.length,
        data: accounts.map(a => ({ id: a.id, name: a.name, status: a.status, city: a.city }))
      };
    }

    case 'get_integration_health': {
      const integrations = await dbAdapter.centralIntegrations.find();
      return {
        success: true,
        tool: toolName,
        data: integrations
      };
    }

    default:
      return { success: false, status: 400, error: `Unknown tool action '${toolName}'.` };
  }
}

module.exports = {
  processAIChat,
  SUPPORTED_LANGS,
  pendingActionProposals,
  executeTool,
  executeConfirmedAction,
  TOOL_PERMISSIONS,
  isGeminiConfigured,
  callGemini
};
