import React, { useState } from 'react';
import {
  BookOpen,
  Search,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  HeartPulse,
  Info,
  ChevronDown,
  ChevronUp,
  Sparkles
} from 'lucide-react';
import { DiseaseWikiEntry } from '../../types/index.js';

const MOCK_WIKI_ENTRIES: DiseaseWikiEntry[] = [
  {
    id: 'wiki-1',
    diseaseName: 'Type 2 Diabetes Mellitus',
    scientificName: 'Diabetes Mellitus Non-Insulin-Dependent',
    icdCode: 'ICD-11: 5A11',
    category: 'CHRONIC',
    commonSymptoms: [
      'Frequent urination (polyuria), especially at night',
      'Increased thirst (polydipsia) and dry mouth',
      'Unexplained weight loss despite normal appetite',
      'Chronic lethargy and generalized fatigue',
      'Slow-healing cuts, sores or recurrent fungal infections',
      'Blurred vision and peripheral tingling sensations'
    ],
    redFlagEmergencySigns: [
      'Fruity/acetone breath odor accompanied by rapid breathing (Diabetic Ketoacidosis)',
      'Severe confusion, extreme drowsiness, or loss of consciousness',
      'Persistent blood glucose readings > 350 mg/dL with ketones',
      'Chest tightness or shortness of breath (silent myocardial ischemia)'
    ],
    preventiveMeasures: [
      'Engage in 150 minutes of moderate-intensity aerobic physical exercise weekly',
      'Adopt a balanced low-glycemic, fiber-rich diet with portion-controlled carbohydrates',
      'Maintain an optimal body mass index (BMI 18.5 - 24.9 kg/m² for Indian phenotype)',
      'Routine annual HbA1c and lipid screening after age 30'
    ],
    treatmentOverview: 'First-line lifestyle modification and Metformin therapy, followed by SGLT2 inhibitors or GLP-1 receptor agonists if cardiorenal risks are present, and insulin titration when beta-cell reserves decline.',
    disclaimer: 'MediVerse Disease Wiki is intended solely for general health literacy and public education. It does NOT provide a medical diagnosis, triage, or clinical prescription. Always consult a licensed physician.'
  },
  {
    id: 'wiki-2',
    diseaseName: 'Essential Hypertension',
    scientificName: 'Primary Systemic Arterial Hypertension',
    icdCode: 'ICD-11: BA00',
    category: 'CHRONIC',
    commonSymptoms: [
      'Often asymptomatic ("The Silent Killer") for years',
      'Morning occipital throbbing headache',
      'Dizziness, lightheadedness, or light vertigo',
      'Episodic nosebleeds (epistaxis)',
      'Mild shortness of breath upon routine exertion'
    ],
    redFlagEmergencySigns: [
      'Systolic blood pressure > 180 mmHg or Diastolic > 120 mmHg (Hypertensive Crisis)',
      'Acute severe chest pressure or radiating arm/jaw pain',
      'Sudden neurological weakness, speech slurring, or facial drooping (Stroke)',
      'Acute blurred vision or sudden retinal detachment'
    ],
    preventiveMeasures: [
      'Restrict dietary sodium intake to < 2,000 mg/day (less than 1 level teaspoon of table salt)',
      'Incorporate DASH diet principles (rich in potassium from fruits, greens, and pulses)',
      'Limit alcohol consumption and eliminate all forms of tobacco and smoking',
      'Practice regular mindfulness, deep breathing, and stress reduction'
    ],
    treatmentOverview: 'Lifestyle optimization paired with standard antihypertensive pharmacotherapy including ACE inhibitors, ARBs (e.g. Telmisartan), Calcium Channel Blockers (e.g. Amlodipine), and Thiazide diuretics as prescribed by a physician.',
    disclaimer: 'MediVerse Disease Wiki is intended solely for general health literacy and public education. It does NOT provide a medical diagnosis, triage, or clinical prescription. Always consult a licensed physician.'
  },
  {
    id: 'wiki-3',
    diseaseName: 'Dengue Viral Fever',
    scientificName: 'Dengue Flavivirus Infection',
    icdCode: 'ICD-11: 1D20',
    category: 'INFECTIOUS',
    commonSymptoms: [
      'Sudden high-grade fever (up to 104°F / 40°C)',
      'Severe retro-orbital pain (pain behind the eyeballs)',
      'Severe generalized arthralgia and myalgia ("Breakbone fever")',
      'Maculopapular rash appearing 2-5 days after fever onset',
      'Nausea, persistent vomiting, and loss of appetite'
    ],
    redFlagEmergencySigns: [
      'Severe persistent abdominal pain and tenderness',
      'Persistent vomiting (unable to retain oral fluids for > 6 hours)',
      'Mucosal bleeding (bleeding from gums, nose, hematemesis, or melena)',
      'Sudden drop in platelet count < 50,000 /cumm or rapid hematocrit rise',
      'Extreme restlessness, lethargy, cold clammy extremities (Dengue Shock Syndrome)'
    ],
    preventiveMeasures: [
      'Eliminate stagnant water collections in coolers, pots, and tires where Aedes mosquitoes breed',
      'Use DEET or picaridin mosquito repellents during peak dawn and dusk biting times',
      'Wear protective full-sleeved clothing and utilize mosquito window nettings'
    ],
    treatmentOverview: 'Supportive hydration therapy (oral rehydration solution or isotonic IV fluids). Antipyresis with Paracetamol only. NSAIDs (Aspirin, Ibuprofen) are STRICTLY CONTRAINDICATED due to hemorrhagic risk.',
    disclaimer: 'MediVerse Disease Wiki is intended solely for general health literacy and public education. It does NOT provide a medical diagnosis, triage, or clinical prescription. Always consult a licensed physician.'
  }
];

export const DiseaseWiki: React.FC = () => {
  const [entries] = useState<DiseaseWikiEntry[]>(MOCK_WIKI_ENTRIES);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>('wiki-1');

  const filtered = entries.filter((e) => {
    const matchesSearch =
      e.diseaseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.scientificName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.icdCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.commonSymptoms.some((s) => s.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'ALL' || e.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-navy-900 via-navy-850 to-navy-900 border border-navy-700 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-tr from-cyan-500 to-emerald-400 flex items-center justify-center text-navy-950 shadow-glow-emerald">
            <BookOpen className="h-8 w-8 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
                MediVerse Disease Wiki & Health Guide
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                ICD-11 INDEXED
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Plain-language medical encyclopedia with symptom overviews, clinical red flags, and preventive guidelines.
            </p>
          </div>
        </div>
      </div>

      {/* Mandatory Clinical Disclaimer Banner */}
      <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-3">
        <ShieldAlert className="h-5 w-5 shrink-0 text-amber-400" />
        <p className="leading-relaxed">
          <strong className="text-white">Notice: </strong>
          This encyclopedia is provided for informational and educational purposes only. It is not an automated diagnosis or triage tool. If you experience severe symptoms or red flags, proceed immediately to the nearest Emergency Room or call 108 / 112.
        </p>
      </div>

      {/* Search and Category Filters */}
      <div className="p-4 rounded-2xl bg-navy-900 border border-navy-700 space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-md">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search diseases, ICD codes, symptoms (e.g. fever, headache)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex items-center gap-2">
            {['ALL', 'CHRONIC', 'INFECTIOUS', 'AUTOIMMUNE'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  selectedCategory === cat
                    ? 'bg-cyan-500 text-navy-950 shadow-glow-cyan'
                    : 'bg-navy-950 text-slate-400 hover:text-white border border-navy-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Wiki Cards */}
      <div className="space-y-4">
        {filtered.map((entry) => {
          const isExpanded = expandedId === entry.id;
          return (
            <div
              key={entry.id}
              className="rounded-2xl bg-navy-900 border border-navy-700 overflow-hidden shadow-xl transition"
            >
              {/* Header Toggle */}
              <div
                onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                className="p-5 flex items-center justify-between cursor-pointer hover:bg-navy-850/60 transition"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-base">{entry.diseaseName}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono text-cyan-300 bg-cyan-950/60 border border-cyan-800">
                      {entry.icdCode}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-navy-950 text-slate-400 border border-navy-800">
                      {entry.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 italic mt-0.5">{entry.scientificName}</p>
                </div>

                <div className="flex items-center gap-2 text-slate-400">
                  <span className="text-xs hidden sm:inline">{isExpanded ? 'Collapse' : 'Read Guide'}</span>
                  {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                </div>
              </div>

              {/* Collapsible Content */}
              {isExpanded && (
                <div className="p-5 pt-0 space-y-5 border-t border-navy-800 bg-navy-950/40 text-xs">
                  {/* Common Symptoms */}
                  <div>
                    <h3 className="font-extrabold text-white text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <HeartPulse className="h-4 w-4 text-cyan-400" />
                      Typical Clinical Symptoms:
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {entry.commonSymptoms.map((sym, i) => (
                        <div key={i} className="p-2.5 rounded-lg bg-navy-900 border border-navy-800 text-slate-300 flex items-start gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0"></span>
                          <span>{sym}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Red Flags / Emergency Warnings */}
                  <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 space-y-2">
                    <h3 className="font-extrabold text-rose-300 text-xs uppercase tracking-wider flex items-center gap-1.5">
                      <AlertTriangle className="h-4 w-4 text-rose-400" />
                      Red Flag Warning Signs — Seek Immediate Emergency Care:
                    </h3>
                    <ul className="space-y-1.5 text-rose-200">
                      {entry.redFlagEmergencySigns.map((flag, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-rose-400 font-bold shrink-0">⚠</span>
                          <span>{flag}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Preventive Measures */}
                  <div>
                    <h3 className="font-extrabold text-white text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-emerald-400" />
                      Evidence-Based Prevention & Lifestyle Strategy:
                    </h3>
                    <div className="space-y-1.5">
                      {entry.preventiveMeasures.map((measure, i) => (
                        <div key={i} className="p-2.5 rounded-lg bg-navy-900 border border-navy-800 text-slate-300 flex items-start gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0"></span>
                          <span>{measure}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Clinical Treatment Overview */}
                  <div className="p-3.5 rounded-xl bg-navy-900 border border-navy-800 text-slate-300 leading-relaxed">
                    <span className="font-bold text-white block mb-1">Standard Clinical Management Approach:</span>
                    {entry.treatmentOverview}
                  </div>

                  {/* Educational Disclaimer */}
                  <div className="text-[11px] text-slate-500 italic p-2.5 rounded-lg bg-navy-950 border border-navy-900">
                    {entry.disclaimer}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
