# MEDIVERSE AI — EXTERNAL AI & VOICE PROVIDER INTEGRATION MANUAL

**Version:** 3.0  
**Architecture:** "UI-First, Integrations-Later" Configurable Provider Abstraction Layer  
**Current Default:** Certified Local Heuristic Engine + Native Web Speech API  
**Status:** Provider-Agnostic Sandbox Ready

---

## 1. Architectural Philosophy: UI-First, Integrations-Later

In accordance with enterprise development standards, the MediVerse AI prototype is built on an **adapter-based AI provider layer**:
- **Current Operational Mode:** The local heuristic clinical engine (`ai_engine.js`) powers all reasoning, multilingual translations, triage levels, and controlled database tools without incurring external cloud latency or API billing costs.
- **Future Production Mode:** External AI foundation models (Google Gemini, OpenAI, Claude) and specialized speech services (Whisper, ElevenLabs, Azure Speech) can be connected via environment variables without altering the frontend or backend routing architecture.
- **Honesty Rule:** MediVerse AI never falsely claims an external provider is connected until valid credentials have been configured in `.env` and verified via automated test probes.

---

## 2. Configurable Environment Variables

To connect third-party AI or Voice services, configure the following keys in your environment or a `.env` file at the project root:

```env
# =============================================================================
# MEDIVERSE AI — FOUNDATION MODEL CONFIGURATION
# =============================================================================

# AI Provider: 'local' (default) | 'gemini' | 'openai' | 'anthropic'
MEDIVERSE_AI_PROVIDER=local

# Google Gemini API
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-1.5-pro

# OpenAI API
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4o

# Anthropic Claude API
ANTHROPIC_API_KEY=your_anthropic_api_key_here
ANTHROPIC_MODEL=claude-3-5-sonnet-20241022

# =============================================================================
# VOICE & SPEECH CONFIGURATION (STT & TTS)
# =============================================================================

# Speech-to-Text Provider: 'web_speech' (default native) | 'whisper' | 'google_stt'
MEDIVERSE_STT_PROVIDER=web_speech

# Text-to-Speech Provider: 'web_speech' (default native) | 'elevenlabs' | 'azure_tts'
MEDIVERSE_TTS_PROVIDER=web_speech

# ElevenLabs Neural Voice API (Optional)
ELEVENLABS_API_KEY=your_elevenlabs_key_here
ELEVENLABS_VOICE_ID=your_regional_voice_id

# Azure Cognitive Speech Services (Optional)
AZURE_SPEECH_KEY=your_azure_speech_key_here
AZURE_SPEECH_REGION=centralindia
```

---

## 3. Provider Integration Implementation Blueprint

### 3.1 Google Gemini Integration
When `MEDIVERSE_AI_PROVIDER=gemini`:
```javascript
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function callGeminiAssistant({ message, history, role, explanationMode, language, systemPrompt }) {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({
    model: process.env.GEMINI_MODEL || "gemini-1.5-pro",
    systemInstruction: `${systemPrompt}\nRole: ${role}\nLanguage: ${language}\nMode: ${explanationMode}`
  });

  const chat = model.startChat({ history: formatHistoryForGemini(history) });
  const result = await chat.sendMessage(message);
  return result.response.text();
}
```

### 3.2 OpenAI GPT-4o Integration
When `MEDIVERSE_AI_PROVIDER=openai`:
```javascript
const OpenAI = require('openai');

async function callOpenAIAssistant({ message, history, role, explanationMode, language, systemPrompt }) {
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const response = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4o",
    messages: [
      { role: "system", content: `${systemPrompt}\nRole: ${role}\nMode: ${explanationMode}\nLanguage: ${language}` },
      ...history,
      { role: "user", content: message }
    ],
    temperature: 0.2 // Low temperature for clinical precision
  });
  return response.choices[0].message.content;
}
```

### 3.3 ElevenLabs Regional TTS Integration
When `MEDIVERSE_TTS_PROVIDER=elevenlabs`:
```javascript
async function synthesizeElevenLabsVoice({ text, language }) {
  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${process.env.ELEVENLABS_VOICE_ID}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'xi-api-key': process.env.ELEVENLABS_API_KEY
    },
    body: JSON.stringify({
      text,
      model_id: "eleven_multilingual_v2",
      voice_settings: { stability: 0.65, similarity_boost: 0.85 }
    })
  });
  const audioBuffer = await response.arrayBuffer();
  return Buffer.from(audioBuffer).toString('base64');
}
```

---

## 4. Testing Provider Connectivity

Before deploying external keys to production:
1. Ensure the fallback to `local` continues to work cleanly if external network calls time out.
2. Run the automated verification test suite:
   ```bash
   node test_multilingual_ai_assistant.js
   ```
3. All clinical safety gates (108/112 emergency triage, action confirmation proposals, and RBAC matrix) remain strictly active regardless of which AI provider is selected.
