import React, { useState } from 'react';
import {
  Microscope,
  Search,
  BookOpen,
  ExternalLink,
  Tag,
  Sparkles,
  ShieldCheck,
  Calendar,
  Layers,
  ArrowRight
} from 'lucide-react';
import { MedicalDiscoveryArticle } from '../../types/index.js';

const MOCK_ARTICLES: MedicalDiscoveryArticle[] = [
  {
    id: 'art-1',
    title: 'Dual SGLT2 Inhibitor & GLP-1 RA Therapy in Type 2 Diabetes & Cardiorenal Protection',
    category: 'CARDIOLOGY',
    summary: 'Large multi-center international trial examining combined cardiorenal risk reduction in diabetic kidney disease and heart failure with preserved ejection fraction.',
    sourceJournal: 'The New England Journal of Medicine (NEJM)',
    publishedDate: '2026-10-14',
    doi: '10.1056/NEJMoa2608112',
    evidenceLevel: 'META_ANALYSIS',
    keyFindings: [
      '31% relative risk reduction in major adverse cardiovascular events (MACE)',
      'Sustained preservation of estimated glomerular filtration rate (eGFR)',
      'Statistically significant reduction in all-cause cardiovascular mortality'
    ],
    clinicalSignificance: 'Supports early combination pharmacotherapy in high-risk metabolic patients before advanced organ compromise.'
  },
  {
    id: 'art-2',
    title: 'Multi-Cancer Early Detection (MCED) Blood Assays via Cell-Free DNA Methylation Profiling',
    category: 'ONCOLOGY',
    summary: 'Clinical validation of targeted cfDNA methylation analysis capable of screening >20 cancer types from a single peripheral blood sample with high specificity.',
    sourceJournal: 'The Lancet Oncology',
    publishedDate: '2026-09-28',
    doi: '10.1016/S1470-2045(26)00391-2',
    evidenceLevel: 'CLINICAL_TRIAL_PHASE_3',
    keyFindings: [
      'Overall sensitivity of 76.3% across Stage I-III solid organ malignancies',
      'Specificity of 99.1% with low false-positive rate (<1%)',
      'Tissue of Origin (TOO) prediction accuracy exceeded 88%'
    ],
    clinicalSignificance: 'Paves the way for non-invasive community-level oncology screening across asymptomatic populations.'
  },
  {
    id: 'art-3',
    title: 'Real-Time Edge AI Ultrasound Guidance for Point-of-Care Echocardiography in Rural Clinics',
    category: 'AI_HEALTH',
    summary: 'Deployment of lightweight neural networks on handheld ultrasound probes enabling community health workers to detect rheumatic heart disease with expert-level precision.',
    sourceJournal: 'Nature Digital Medicine',
    publishedDate: '2026-11-02',
    doi: '10.1038/s41746-026-01290-x',
    evidenceLevel: 'PEER_REVIEWED',
    keyFindings: [
      'Diagnostic concordance of 94.2% compared to board-certified cardiologists',
      'Automated left ventricular ejection fraction calculation within 1.8 seconds',
      'Operates completely offline on low-cost Android hardware'
    ],
    clinicalSignificance: 'Democratizes high-end cardiac diagnostics for primary healthcare centers across underserved districts.'
  },
  {
    id: 'art-4',
    title: 'CRISPR-Cas9 In Vivo Gene Editing for Severe Familial Hypercholesterolemia',
    category: 'GENOMICS',
    summary: 'Lipid nanoparticle delivery targeting PCSK9 in hepatocyte nuclei achieves sustained lifetime reductions in circulating low-density lipoprotein cholesterol.',
    sourceJournal: 'Journal of the American College of Cardiology (JACC)',
    publishedDate: '2026-08-19',
    doi: '10.1016/j.jacc.2026.07.018',
    evidenceLevel: 'CLINICAL_TRIAL_PHASE_3',
    keyFindings: [
      'Average 62% reduction in serum LDL-C maintained at 18-month follow-up',
      'Zero documented off-target genomic cleavage events in clinical trial cohort',
      'Replaces the need for bi-weekly monoclonal antibody injections'
    ],
    clinicalSignificance: 'Represents a definitive therapeutic paradigm shift from chronic chronic-disease management to single-dose genetic correction.'
  }
];

export const DiscoveryCenter: React.FC = () => {
  const [articles] = useState<MedicalDiscoveryArticle[]>(MOCK_ARTICLES);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const filtered = articles.filter((art) => {
    const matchesSearch =
      art.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      art.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
      art.sourceJournal.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || art.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = [
    { key: 'ALL', label: 'All Fields' },
    { key: 'CARDIOLOGY', label: 'Cardiology' },
    { key: 'ONCOLOGY', label: 'Oncology' },
    { key: 'AI_HEALTH', label: 'AI Health' },
    { key: 'GENOMICS', label: 'Genomics' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-navy-900 via-navy-850 to-navy-900 border border-navy-700 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-tr from-cyan-500 to-emerald-400 flex items-center justify-center text-navy-950 shadow-glow-emerald">
            <Microscope className="h-8 w-8 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
                MediVerse Discovery Center
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
                <Sparkles className="h-3 w-3" />
                PEER-REVIEWED
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Curated clinical breakthroughs, published trials, and verified medical advancements worldwide.
            </p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-navy-900 border border-navy-700 space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-md">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search studies, journals, conditions, treatments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setSelectedCategory(cat.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  selectedCategory === cat.key
                    ? 'bg-cyan-500 text-navy-950 shadow-glow-cyan'
                    : 'bg-navy-950 text-slate-400 hover:text-white border border-navy-800'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Article Feed */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs rounded-2xl bg-navy-900 border border-navy-700">
            No clinical breakthroughs match your search parameters.
          </div>
        ) : (
          filtered.map((art) => (
            <div
              key={art.id}
              className="rounded-2xl bg-navy-900 border border-navy-700 p-6 space-y-4 hover:border-cyan-500/40 transition shadow-xl"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    {art.category}
                  </span>
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-navy-950 text-slate-300 border border-navy-800">
                    {art.evidenceLevel.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{art.publishedDate}</span>
                </div>
              </div>

              <div>
                <h2 className="text-base font-bold text-white leading-snug hover:text-cyan-300 transition">
                  {art.title}
                </h2>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">{art.summary}</p>
              </div>

              {/* Key Findings List */}
              <div className="p-4 rounded-xl bg-navy-950 border border-navy-800 space-y-2">
                <span className="text-[11px] font-extrabold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  Key Clinical Trial Findings:
                </span>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {art.keyFindings.map((finding, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0"></span>
                      <span>{finding}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Clinical Significance Callout */}
              <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-xs text-emerald-300">
                <span className="font-bold text-emerald-400">Clinical Impact: </span>
                <span>{art.clinicalSignificance}</span>
              </div>

              {/* Journal citation & DOI */}
              <div className="pt-3 border-t border-navy-800 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-400 gap-2">
                <div>
                  Published in: <span className="font-bold text-slate-200">{art.sourceJournal}</span>
                </div>
                {art.doi && (
                  <span className="font-mono text-[11px] text-cyan-400">
                    DOI: {art.doi}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
