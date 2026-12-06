/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Header } from './components/Header.tsx';
import { Module1Progression } from './components/Module1Progression.tsx';
import { Module2GLVProjective } from './components/Module2GLVProjective.tsx';
import { Module3GroupDistances } from './components/Module3GroupDistances.tsx';
import { Module4ArtifactDetector } from './components/Module4ArtifactDetector.tsx';
import { Module5AuditReport } from './components/Module5AuditReport.tsx';
import {
  Activity,
  Network,
  GitCommit,
  ShieldAlert,
  FileCheck2,
  BookOpen,
} from 'lucide-react';

export default function App() {
  const [lang, setLang] = useState<'ua' | 'en'>('ua');
  const [activeTab, setActiveTab] = useState<
    'progression' | 'glv' | 'distances' | 'artifacts' | 'audit'
  >('progression');

  const tabs = [
    {
      id: 'progression',
      label: lang === 'ua' ? '1. Інваріанти послідовності' : '1. Progression Invariants',
      shortLabel: '1. P_i = (k₀+i·s)G',
      icon: Activity,
    },
    {
      id: 'glv',
      label: lang === 'ua' ? '2. GLV та Проєктивні' : '2. GLV & Projective',
      shortLabel: '2. GLV & (X:Y:Z)',
      icon: Network,
    },
    {
      id: 'distances',
      label: lang === 'ua' ? '3. Групові відстані Δk' : '3. Group Distances',
      shortLabel: '3. Distances Δk',
      icon: GitCommit,
    },
    {
      id: 'artifacts',
      label: lang === 'ua' ? '4. Алгебра vs Артефакти' : '4. Invariants vs Artifacts',
      shortLabel: '4. No CMB Noise',
      icon: ShieldAlert,
    },
    {
      id: 'audit',
      label: lang === 'ua' ? '5. Звіт v3 & Дорожня карта' : '5. v3 Audit & Roadmap',
      shortLabel: '5. Audit & v4',
      icon: FileCheck2,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      <Header lang={lang} setLang={setLang} />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6 space-y-6">
        {/* Navigation Tabs Bar */}
        <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-slate-900/90 border border-slate-800 overflow-x-auto no-scrollbar shadow-inner">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-cyan-600 text-white shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Active Module Content */}
        <div className="transition-all duration-200">
          {activeTab === 'progression' && <Module1Progression lang={lang} />}
          {activeTab === 'glv' && <Module2GLVProjective lang={lang} />}
          {activeTab === 'distances' && <Module3GroupDistances lang={lang} />}
          {activeTab === 'artifacts' && <Module4ArtifactDetector lang={lang} />}
          {activeTab === 'audit' && <Module5AuditReport lang={lang} />}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/90 px-4 lg:px-8 py-4 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-slate-400" />
            <span>secp256k1 Cryptanalytic Rigorous Research Lab</span>
            <span className="text-slate-600">•</span>
            <span className="text-emerald-400 font-mono">F_p BigInt Certified</span>
          </div>
          <div className="text-slate-400 text-center sm:text-right">
            {lang === 'ua'
              ? 'Математичний захист ECDLP базується на алгебрі групи, а не евклідових кореляціях.'
              : 'ECDLP cryptographic hardness is grounded in group variety, not Euclidean correlations.'}
          </div>
        </div>
      </footer>
    </div>
  );
}
