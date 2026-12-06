import React from 'react';
import { ShieldAlert, Binary, Cpu, Compass, CheckCircle2 } from 'lucide-react';

interface HeaderProps {
  lang: 'ua' | 'en';
  setLang: (l: 'ua' | 'en') => void;
}

export const Header: React.FC<HeaderProps> = ({ lang, setLang }) => {
  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 px-4 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)]">
            <Compass className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg md:text-xl font-bold tracking-tight text-white flex items-center gap-2">
                <span>secp256k1</span>
                <span className="text-cyan-400 font-mono text-sm font-normal px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-800/40">
                  y² = x³ + 7
                </span>
              </h1>
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/30 text-emerald-300 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                {lang === 'ua' ? 'Точна арифметика F_p' : 'Exact F_p Arithmetic'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {lang === 'ua'
                ? 'Криптоаналітичне дослідження прихованих алгебраїчних інваріантів та фільтрація артефактів'
                : 'Cryptanalytic laboratory for algebraic invariants & statistical artifact separation'}
            </p>
          </div>
        </div>

        {/* Status badges & Language switch */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-between md:justify-end text-xs">
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-slate-300">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-slate-400">j(E):</span>
              <span className="font-mono text-cyan-300">0</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-slate-300">
              <Binary className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-slate-400">GLV:</span>
              <span className="font-mono text-emerald-300">Endomorphism β</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-950/40 border border-amber-800/40 text-amber-300">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>{lang === 'ua' ? 'Шум CMB: Відхилено' : 'CMB Noise: Rejected'}</span>
            </div>
          </div>

          <div className="flex rounded-lg bg-slate-900 p-0.5 border border-slate-800">
            <button
              onClick={() => setLang('ua')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                lang === 'ua' ? 'bg-cyan-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              UA
            </button>
            <button
              onClick={() => setLang('en')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                lang === 'en' ? 'bg-cyan-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
