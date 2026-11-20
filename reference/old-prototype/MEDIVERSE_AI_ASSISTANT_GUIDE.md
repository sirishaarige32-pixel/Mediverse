# MEDIVERSE AI — VOICE-FIRST & ADAPTIVE AI ASSISTANT MANUAL

**Version:** 3.0  
**Engine:** Intelligent Multilingual, Role-Aware & Voice-First Healthcare Agent  
**Interface:** Persistent Floating Panel (`#ai-chat-container`) & Hands-Free Audio Controls

---

## 1. System Overview

The MediVerse AI Assistant is a clinical co-pilot designed to bridge healthcare accessibility gaps. It operates in real time across **all five portals**:
1. **Patient Portal:** Symptom exploration, OPD token status, nearby ICU beds, medicine price comparison, Jan Aushadhi generic recommendations, doctor appointment reservations.
2. **Doctor Portal:** Active OPD queue briefs, current patient cabin summary, vital sign alerts, ABDM consent checks.
3. **Hospital Portal:** Bed occupancy rates, ICU capacity, walk-in registration kiosk mode, emergency trauma triage.
4. **Laboratory Portal:** Analytical test orders, pending supervisor reviews, anti-self-approval safety enforcement.
5. **Platform Admin Portal:** System telemetry, hospital account verification, ABDM gateway health, audit log inspections.

---

## 2. Adaptive Communication Modes

To ensure medical advice is understood by both non-literate rural patients and clinical super-specialists, the assistant provides 3 instant communication modes:

### 2.1 Simple Mode (`simple`)
- **Audience:** Rural farmers, elderly individuals, users with limited medical literacy.
- **Tone:** Empathetic, simple everyday analogies, short sentences, zero confusing Latin medical jargon.
- **Example (Blood Sugar / HbA1c in Telugu):**
  > "రక్తంలో చక్కెర పరిమాణం కొద్దిగా పెరిగింది. ఇది చెరువులో నీరు ఎక్కువైనట్లుగా, శరీరంలో నష్టాన్ని కలిగించవచ్చు. తీపి పదార్థాలు తగ్గించి, ప్రతిరోజూ నడవండి."
- **Speech Pace:** Automatically defaults to **0.8x slower speech** with clear phonetics.

### 2.2 Standard Mode (`standard`)
- **Audience:** General patients, family caregivers.
- **Tone:** Balanced, structured guidance with clear values, lifestyle suggestions, and specialist doctor consultation paths.
- **Example:**
  > "Your recent blood test reports indicate borderline HbA1c (6.8%) and average blood pressure of 138/82 mmHg. We recommend booking a review with a General Physician."

### 2.3 Professional Mode (`professional`)
- **Audience:** Doctors, nurses, hospital administrators, laboratory technicians.
- **Tone:** Formal clinical terminology, quantitative telemetry, differential diagnostic flags, compliance notes.
- **Example:**
  > "CLINICAL OPD BRIEF: Attending Physician Dr. Sandeep Mehta. Patient in cabin presents with exertional dyspnea and persistent grade-1 hypertension (BP 138/82 mmHg, PR 76 bpm). HbA1c 6.8%. Authorized under ABDM Patient Consent."

---

## 3. Voice-First Architecture (STT & TTS)

### 3.1 Speech-to-Text (STT)
- Integrated with browser `webkitSpeechRecognition` / `SpeechRecognition`.
- Automatically configures recognition language based on active selection (`te-IN`, `hi-IN`, `en-IN`, `ur-PK`, etc.).
- Animated visual sound-wave visualizer (`#voice-wave-indicator`) gives instant feedback while speaking.
- Hands-free voice commands route directly to dashboard pages (e.g. saying "ఆసుపత్రి" routes to Hospital Finder).

### 3.2 Text-to-Speech (TTS)
- Driven by Web Speech Synthesis (`SpeechSynthesisUtterance`).
- Strips markdown formatting, symbols, and emojis before synthesis to ensure natural pronunciation.
- Maps language codes to regional Indian voice engines.

### 3.3 Audio Control Bar
- **Stop Audio (`#ai-stop-speech-btn`):** Instantly cancels active voice utterance.
- **Repeat Audio (`#ai-repeat-speech-btn`):** Replays the last AI message in full.
- **Slower Pace (`#ai-slow-speech-btn`):** Toggles between 0.8x and 1.0x playback rate.
- **Clear Chat (`#ai-clear-btn`):** Resets the conversation transcript.

---

## 4. Low-Network (2G) & Rural Accessibility Mode

Users in low-connectivity rural environments can toggle the **2G/Low-Net Mode** (`#ai-low-net-checkbox`):
- Audio autoplay is immediately suspended to conserve cellular bandwidth.
- Responses prioritize text-only payload transmission.
- Contextual suggestion chips reduce repetitive typing on mobile keypads.

---

## 5. Contextual Screen Guidance

The AI assistant automatically queries `GET /api/ai/context?role=<role>&screen=<screen>&lang=<lang>` on navigation:
- Suggests 3 to 4 quick action chips tailored specifically to what the user is currently looking at.
- Clicking any chip instantly submits the query without typing.
