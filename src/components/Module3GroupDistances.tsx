import React, { useState, useMemo } from 'react';
import {
  analyzeGroupDistances,
  GroupDistanceAnalysisResult,
} from '../crypto/analysis.ts';
import { toShortHex } from '../crypto/secp256k1.ts';
import { GitCommit, BarChart3, Binary, ShieldAlert, CheckCircle2, TrendingUp } from 'lucide-react';

interface Module3Props {
  lang: 'ua' | 'en';
}

export const Module3GroupDistances: React.FC<Module3Props> = ({ lang }) => {
  const [baseScalarInput, setBaseScalarInput] = useState<string>('0x42f0a1');
  const [customLag, setCustomLag] = useState<string>('1');

  const baseScalar = useMemo(() => {
    try {
      return BigInt(baseScalarInput.trim());
    } catch {
      return 1000n;
    }
  }, [baseScalarInput]);

  const lags = useMemo(() => {
    return [1, 2, 3, 5, 8, 13, 21, 34, 55, 100, 1000, 65537];
  }, []);

  const analysis: GroupDistanceAnalysisResult = useMemo(() => {
    return analyzeGroupDistances(baseScalar, lags);
  }, [baseScalar, lags]);

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="p-4 md:p-6 rounded-2xl bg-gradient-to-r from-cyan-950/40 via-slate-900 to-slate-950 border border-cyan-800/40 shadow-xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 text-xs font-semibold">
            <GitCommit className="w-3.5 h-3.5" />
            {lang === 'ua' ? 'Пункт 3 Плану Дослідження' : 'Research Pillar 3'}
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
            {lang === 'ua'
              ? 'Залежності між точками на різних групових відстанях Δk'
              : 'Dependencies Across Group Distances Δk'}
          </h2>
          <p className="text-sm text-slate-300 max-w-4xl leading-relaxed">
            {lang === 'ua'
              ? 'Дослідження поведінки координат точок P = kG та Q = (k + Δk)G для малих та великих групових зсувів Δk. Аналіз лавинного ефекту (avalanche effect), автокореляції та метрики Геммінга.'
              : 'Investigating coordinate behavior between points P = kG and Q = (k + Δk)G across small and large group shifts. Evaluating the avalanche effect, autocorrelation, and Hamming metric.'}
          </p>
        </div>

        {/* Base scalar presets */}
        <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-medium">
            {lang === 'ua' ? 'Базові скаляри:' : 'Base Scalars:'}
          </span>
          <button
            onClick={() => setBaseScalarInput('7')}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition"
          >
            Малий скаляр (k = 7)
          </button>
          <button
            onClick={() => setBaseScalarInput('0x112233445566778899aabbccddeeff00')}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition"
          >
            128-бітний скаляр
          </button>
          <button
            onClick={() => setBaseScalarInput('0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798')}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition"
          >
            G_x скаляр
          </button>
        </div>
      </div>

      {/* Control */}
      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
        <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
          {lang === 'ua' ? 'Базовий скаляр k' : 'Base Scalar k'}
        </label>
        <input
          type="text"
          value={baseScalarInput}
          onChange={(e) => setBaseScalarInput(e.target.value)}
          className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-cyan-300 font-mono text-sm focus:outline-none focus:border-cyan-500"
        />
      </div>

      {/* Key Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
          <span className="text-xs text-slate-400 font-medium">
            {lang === 'ua' ? 'Середня відстань Геммінга' : 'Mean Hamming Distance'}
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-cyan-400">
              {analysis.bitCorrelationSummary.meanHammingDist.toFixed(1)}
            </span>
            <span className="text-xs text-slate-400">/ 256 біт</span>
          </div>
          <span className="text-[11px] text-emerald-400 block">
            {lang === 'ua' ? 'Очікувана для рівномірного шуму: 128.0 біт' : 'Theoretical uniform mean: 128.0 bits'}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
          <span className="text-xs text-slate-400 font-medium">
            {lang === 'ua' ? 'Відхилення від 128 біт' : 'Deviation from 128 bits'}
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-emerald-400">
              ±{analysis.bitCorrelationSummary.maxDeviationFromUniform.toFixed(2)}
            </span>
            <span className="text-xs text-slate-400">біт (в межах 1σ)</span>
          </div>
          <span className="text-[11px] text-slate-400 block">
            {lang === 'ua' ? 'Лавинний ефект: 50% біт змінюються навіть при Δk = 1' : 'Avalanche: ~50% bits flip even at Δk=1'}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
          <span className="text-xs text-slate-400 font-medium">
            {lang === 'ua' ? 'Максимальна автокореляція R(τ)' : 'Max Autocorrelation R(τ)'}
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-cyan-400">
              {Math.max(...analysis.autocorrelation.map((a) => Math.abs(a.r))).toFixed(3)}
            </span>
            <span className="text-xs text-emerald-400">
              &lt; 0.25 (білий шум)
            </span>
          </div>
          <span className="text-[11px] text-slate-400 block">
            {lang === 'ua' ? 'Координати не корелюють за лагами τ' : 'No lag correlation in Euclidean coordinates'}
          </span>
        </div>
      </div>

      {/* Autocorrelation Chart */}
      <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-cyan-400" />
              {lang === 'ua' ? 'Автокореляційна функція R(τ) для кроків τ = 1..16' : 'Autocorrelation Function R(τ) for lags τ = 1..16'}
            </h3>
            <p className="text-xs text-slate-400">
              {lang === 'ua'
                ? 'Для траєкторії скалярного блукання k, k+1, k+2... обчислено кореляцію Пірсона між x_i та x_{i+τ}.'
                : 'Pearson correlation between x_i and x_{i+τ} along a sequential scalar walk.'}
            </p>
          </div>
          <div className="text-xs px-2.5 py-1 rounded bg-slate-950 text-slate-400 border border-slate-800">
            95% Довірча смуга: ±0.245
          </div>
        </div>

        {/* Visual Bar representation of ACF */}
        <div className="space-y-2 pt-2">
          {analysis.autocorrelation.map((item) => {
            const widthPct = Math.min(100, Math.abs(item.r) * 200);
            const isPositive = item.r >= 0;
            return (
              <div key={item.lag} className="flex items-center gap-3 text-xs font-mono">
                <span className="w-12 text-slate-400 text-right">τ = {item.lag}</span>
                <div className="flex-1 h-5 bg-slate-950 rounded relative flex items-center border border-slate-800/80 px-2 overflow-hidden">
                  <div className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-700" />
                  {/* Confidence boundary indicators */}
                  <div className="absolute left-[38%] top-0 bottom-0 w-px border-r border-dotted border-rose-500/40" />
                  <div className="absolute left-[62%] top-0 bottom-0 w-px border-r border-dotted border-rose-500/40" />
                  
                  <div
                    className={`h-3 rounded-sm transition-all duration-300 ${
                      isPositive ? 'bg-cyan-500/70 ml-[50%]' : 'bg-emerald-500/70 mr-[50%] self-end'
                    }`}
                    style={{
                      width: `${Math.max(2, widthPct / 2)}%`,
                      marginLeft: isPositive ? '50%' : `calc(50% - ${widthPct / 2}%)`,
                    }}
                  />
                </div>
                <span className={`w-16 text-right font-bold ${Math.abs(item.r) > 0.245 ? 'text-amber-400' : 'text-slate-300'}`}>
                  {item.r.toFixed(3)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Group Distances Table */}
      <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Binary className="w-4 h-4 text-emerald-400" />
          <span>{lang === 'ua' ? 'Порівняння точок на різних відстанях Δk' : 'Point Comparison across Lags Δk'}</span>
        </h3>

        <div className="overflow-x-auto border border-slate-800 rounded-lg">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Групова відстань Δk</th>
                <th className="py-2.5 px-3">x(P₁) (базова)</th>
                <th className="py-2.5 px-3">x(P₂) (зсунута)</th>
                <th className="py-2.5 px-3">Відстань Геммінга</th>
                <th className="py-2.5 px-3">Модулярна відстань |x₁ - x₂|</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
              {analysis.pairs.map((p, idx) => (
                <tr key={idx} className="hover:bg-slate-800/30">
                  <td className="py-2 px-3 text-cyan-400 font-bold">+{p.deltaK.toString()}</td>
                  <td className="py-2 px-3 text-slate-300">{toShortHex(p.P1.x)}</td>
                  <td className="py-2 px-3 text-slate-300">{toShortHex(p.P2.x)}</td>
                  <td className="py-2 px-3">
                    <span className="font-bold text-emerald-400">{p.hammingDistance}</span>
                    <span className="text-slate-500 text-[11px]"> / 256</span>
                  </td>
                  <td className="py-2 px-3 text-slate-400">{toShortHex(p.modularDistance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Cryptanalytic insight */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-2">
          <div className="flex items-center gap-2 text-cyan-400 font-semibold">
            <TrendingUp className="w-4 h-4" />
            <span>
              {lang === 'ua'
                ? 'Криптографічний лавинний ефект у secp256k1'
                : 'Cryptographic Avalanche Effect in secp256k1'}
            </span>
          </div>
          <p className="leading-relaxed">
            {lang === 'ua'
              ? 'Навіть при мінімально можливій зміні скаляра Δk = 1, відстань Геммінга між x(P) та x(P+G) становить біля 128 біт (тобто половина всіх бітів випадково інвертуються). Це доводить, що метрика евклідового простору не має неперервності з груповою метрикою (Cayley distance). Єдиний спосіб пов’язати точки на груповій відстані Δk — це групове додавання точок у полі F_p.'
              : 'Even at the minimal step Δk = 1, the Hamming distance between x(P) and x(P+G) is ~128 bits (50% bits flip). Euclidean metric does not preserve group distance. The only bridge is the exact algebraic group law.'}
          </p>
        </div>
      </div>
    </div>
  );
};
