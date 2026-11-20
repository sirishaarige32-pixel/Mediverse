# MEDIVERSE AI — MULTILINGUAL LANGUAGE & LOCALIZATION SYSTEM

**Version:** 3.0  
**Scope:** Pan-Indian Multilingual Healthcare Support  
**Target Audience:** Rural farmers, elderly patients, urban families, clinical doctors, hospital staff, laboratory technicians, platform administrators.

---

## 1. Supported Languages Overview

MediVerse AI features a centralized internationalization engine (`public/i18n.js`) with complete dictionary coverage across 10 constitutionally recognized Indian languages.

| Code | Language | Native Name | Script Direction | Regional Speech Locale | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `en` | English | English (India) | LTR | `en-IN` | **Fully Active (Gold)** |
| `te` | Telugu | తెలుగు | LTR | `te-IN` | **Fully Active (Gold)** |
| `hi` | Hindi | हिन्दी | LTR | `hi-IN` | **Fully Active (Gold)** |
| `ur` | Urdu | اردو | **RTL** | `ur-PK` | **Fully Active (Gold)** |
| `ta` | Tamil | தமிழ் | LTR | `ta-IN` | **Active** |
| `kn` | Kannada | ಕನ್ನಡ | LTR | `kn-IN` | **Active** |
| `ml` | Malayalam | മലയാളം | LTR | `ml-IN` | **Active** |
| `mr` | Marathi | मराठी | LTR | `mr-IN` | **Active** |
| `bn` | Bengali | বাংলা | LTR | `bn-IN` | **Active** |
| `or` | Odia | ଓଡ଼ିଆ | LTR | `or-IN` | **Active** |

---

## 2. Localization Architecture

### 2.1 File Organization
All translation dictionaries reside in the `public/locales/` directory as standard JSON documents:
```
public/
  ├── i18n.js                 # Centralized i18n engine with offline fallback caches
  └── locales/
      ├── en.json             # English (Indian English idioms)
      ├── te.json             # Telugu (Regional medical terms & analogies)
      ├── hi.json             # Hindi (Devanagari, simple rural phrasing)
      ├── ur.json             # Urdu (Nastaliq RTL layout enabled)
      ├── ta.json             # Tamil
      ├── kn.json             # Kannada
      ├── ml.json             # Malayalam
      ├── mr.json             # Marathi
      ├── bn.json             # Bengali
      └── or.json             # Odia
```

### 2.2 Translation Keys Specification
Each locale JSON file maintains a strict hierarchical structure:
- `header`: Navigation branding, portal tabs, SOS emergency labels.
- `navigation`: Sidebar menu links across all 5 portals.
- `dashboard`: Statistics cards, queue token status, quick actions, nearby hospitals.
- `ai`: Assistant title, explanation modes, voice status strings, disclaimer texts.
- `emergency`: Critical ambulance dispatch alerts (108/112).
- `pharmacy`: Order buttons, verified drug badges, pricing notices.
- `common`: Standard actions (Confirm, Cancel, Save, Close, Loading, Error).

### 2.3 Centralized i18n Engine (`public/i18n.js`)
The `i18n` singleton is exposed globally on `window.i18n` with the following API:
- `init()`: Detects saved language from `localStorage` (`mediverse_preferred_lang`) or browser locale, loads dictionaries, applies translations to all elements with `data-i18n` attributes.
- `setLanguage(langCode)`: Dynamically swaps the active locale across the entire DOM without reloading the web page.
- `t(key, params)`: Dot-notation string resolver with template string substitution (e.g. `i18n.t('ai.welcome', { name: 'Aarav' })`).
- `getLanguageMetadata()`: Returns active language object including native script, text direction (`ltr` / `rtl`), and speech recognition code.

---

## 3. Right-to-Left (RTL) Layout for Urdu

When Urdu (`ur`) is selected, `i18n.js` and `public/styles.css` automatically adapt the visual layout:
1. `document.documentElement.dir = 'rtl'` is set dynamically.
2. `document.body.classList.add('rtl-layout')` is applied.
3. Top navigation header reverses order (`flex-direction: row-reverse`).
4. Sidebar moves to the right-hand margin with a mirrored left border.
5. AI floating assistant bubble and chat panel mirror to the bottom-left corner (`left: 24px; right: auto;`).
6. Chat message bubbles mirror alignment (user messages align left, AI responses align right).
7. Nastaliq typography font fallbacks (`Noto Nastaliq Urdu`, `Jameel Noori Nastaleeq`) are activated.

---

## 4. Regional Typography & Legibility

To guarantee readability on low-cost Android smartphones and for elderly users:
- **Telugu:** High-contrast legibility using `'Tenali Ramakrishna', 'Suranna', 'Gautami', 'Segoe UI', sans-serif`.
- **Hindi & Marathi:** Clear Devanagari rendering using `'Noto Sans Devanagari', 'Mangal', 'Segoe UI', sans-serif`.
- **Text Scaling:** Integrated `#text-scale` button allows instant 1.25x and 1.5x font scaling.
- **High Contrast:** Instant toggle for high-contrast accessibility mode for users with low vision or cataract impairments.

---

## 5. Adding New Regional Languages

To add a new language (e.g. Punjabi `pa`, Gujarati `gu`, Assamese `as`):
1. Create `public/locales/<langCode>.json` copying `en.json` structure.
2. Add metadata entry to `SUPPORTED_LANGUAGES` in `public/i18n.js` and `ai_engine.js`.
3. Add `<option value="<langCode>">` to `#lang-select` in `public/index.html`.
4. Run `node build_bundle.js` to refresh the offline bundle.
