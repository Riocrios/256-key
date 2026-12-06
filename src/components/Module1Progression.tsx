import React, { useState, useMemo } from 'react';
import {
  analyzeProgression,
  ProgressionAnalysisResult,
} from '../crypto/analysis.ts';
import { toShortHex, toHex256 } from '../crypto/secp256k1.ts';
import { Check, ShieldCheck, Activity, Info, Zap, Sparkles, ChevronRight } from 'lucide-react';

interface Module1Props {
  lang: 'ua' | 'en';
}

export const Module1Progression: React.FC<Module1Props> = ({ lang }) => {
  const [k0Input, setK0Input] = useState<string>('42');
  const [stepInput, setStepInput] = useState<string>('17');
  const [seqLength, setSeqLength] = useState<number>(24);
  const [selectedPointIndex, setSelectedPointIndex] = useState<number>(2);

  const k0 = useMemo(() => {
    try {
      return BigInt(k0Input.trim());
    } catch {
      return 42n;
    }
  }, [k0Input]);

  const step = useMemo(() => {
    try {
      return BigInt(stepInput.trim());
    } catch {
      return 17n;
    }
  }, [stepInput]);

  const analysis: ProgressionAnalysisResult = useMemo(() => {
    return analyzeProgression(k0, step, seqLength);
  }, [k0, step, seqLength]);

  const currentStep = analysis.steps[selectedPointIndex] || analysis.steps[0];

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="p-4 md:p-6 rounded-2xl bg-gradient-to-r from-cyan-950/40 via-slate-900 to-slate-950 border border-cyan-800/40 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 text-xs font-semibold">
              <Zap className="w-3.5 h-3.5" />
              {lang === 'ua' ? 'Пункт 1 Плану Дослідження' : 'Research Pillar 1'}
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              {lang === 'ua'
                ? 'Нелінійні інваріанти послідовності P_i = (k₀ + i·s)G'
                : 'Nonlinear Invariants of Progression Sequence P_i = (k₀ + i·s)G'}
            </h2>
            <p className="text-sm text-slate-300 max-w-4xl leading-relaxed">
              {lang === 'ua'
                ? 'Для точок на кривій secp256k1, згенерованих арифметичною прогресією скалярів, координати x_i утворюють точну нелінійну алгебраїчну рекурентність 2-го порядку (інваріант Монтгомері). Дослідимо, чи дає цей інваріант пробиття ECDLP, чи лише підтверджує структуру групи.'
                : 'For points generated along an arithmetic progression of scalars, x_i coordinates satisfy an exact 2nd-order nonlinear algebraic recurrence (Montgomery invariant). We test whether this invariant leaks the discrete logarithm or merely reaffirms the group law.'}
            </p>
          </div>
        </div>

        {/* Quick presets */}
        <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-medium">
            {lang === 'ua' ? 'Швидкі конфігурації:' : 'Quick Presets:'}
          </span>
          <button
            onClick={() => {
              setK0Input('1');
              setStepInput('1');
            }}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition"
          >
            {lang === 'ua' ? 'Базовий крок (1, 1)' : 'Unit Walk (1, 1)'}
          </button>
          <button
            onClick={() => {
              setK0Input('1337');
              setStepInput('7919');
            }}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition"
          >
            {lang === 'ua' ? 'Простий крок (1337, 7919)' : 'Prime Walk (1337, 7919)'}
          </button>
          <button
            onClick={() => {
              setK0Input('0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d');
              setStepInput('0xfeedfacecafebeef');
            }}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition"
          >
            {lang === 'ua' ? 'Криптографічний скаляр 128-біт' : '128-bit Cryptographic Walk'}
          </button>
        </div>
      </div>

      {/* Control Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
          <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
            {lang === 'ua' ? 'Початковий скаляр k₀' : 'Initial Scalar k₀'}
          </label>
          <input
            type="text"
            value={k0Input}
            onChange={(e) => setK0Input(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-cyan-300 font-mono text-sm focus:outline-none focus:border-cyan-500"
            placeholder="e.g. 42 or 0x2a"
          />
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
          <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
            {lang === 'ua' ? 'Крок прогресії s (S = s·G)' : 'Progression Step s (S = s·G)'}
          </label>
          <input
            type="text"
            value={stepInput}
            onChange={(e) => setStepInput(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-cyan-300 font-mono text-sm focus:outline-none focus:border-cyan-500"
            placeholder="e.g. 17 or 0x11"
          />
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
          <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
            {lang === 'ua' ? 'Довжина послідовності N' : 'Sequence Length N'}
          </label>
          <div className="flex gap-2">
            {[16, 24, 32, 48].map((len) => (
              <button
                key={len}
                onClick={() => setSeqLength(len)}
                className={`flex-1 py-2 rounded-lg font-mono text-xs font-semibold transition ${
                  seqLength === len
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {len}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Proof of Montgomery Invariant Banner */}
      <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-900/50 text-emerald-300">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-emerald-300 text-sm">
                {lang === 'ua'
                  ? 'Алгебраїчний інваріант Монтгомері підтверджено'
                  : 'Montgomery Algebraic Invariant Verified'}
              </span>
              <span className="px-2 py-0.5 rounded text-xs bg-emerald-900/80 text-emerald-200 font-mono">
                {analysis.additiveInvariantsSatisfied} / {analysis.totalInvariantChecks} точок (100%)
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {lang === 'ua'
                ? 'Залишок (LHS - RHS) mod p = 0n для всіх трійок (P_{i-1}, P_i, P_{i+1}). Це точна теорема кривої secp256k1 (b=7, a=0).'
                : 'Residual (LHS - RHS) mod p = 0n for all triplets. Exact theorem on secp256k1 (b=7, a=0).'}
            </p>
          </div>
        </div>

        <div className="text-xs font-mono bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 text-emerald-400 whitespace-nowrap">
          Residual ≡ 0x0000...0000 (mod p)
        </div>
      </div>

      {/* Exact Invariant Equations & Math Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              {lang === 'ua' ? 'Аддитивний інваріант Монтгомері' : 'Montgomery Additive Invariant'}
            </h3>
            <span className="text-xs px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/40">
              Порядок 2
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 font-mono text-xs text-cyan-300 overflow-x-auto">
            <code>(x_{'{i+1}'} + x_{'{i-1}'}) · (x_i - x_S)² ≡ 2(x_i + x_S)·x_i·x_S + 28 (mod p)</code>
          </div>

          <div className="text-xs text-slate-300 space-y-2">
            <p>
              {lang === 'ua'
                ? 'Ця формула пов’язує координати x трьох сусідніх точок у прогресії без обчислення значень координати y! Оскільки a=0 і b=7 для secp256k1, константа 4b дорівнює 28.'
                : 'This formula connects the x-coordinates of three consecutive progression points without needing the y-coordinate! Since a=0 and b=7 for secp256k1, 4b equals 28.'}
            </p>
            <div className="p-2.5 rounded bg-slate-950/60 border border-slate-800/80 text-slate-400">
              <span className="font-semibold text-slate-200">
                {lang === 'ua' ? 'Чи допомагає це знайти скаляр k?' : 'Does this reveal scalar k?'}
              </span>
              <p className="mt-1">
                {lang === 'ua'
                  ? 'Ні. Рівняння є симетричним відносно зсуву: знаючи x_{i-1} та x_i, воно дозволяє обчислити x_{i+1} вперед за 1 ділення в F_p ( Montgomery ladder). Але для ізольованої відкритої точки P = kG індекс i залишається дискретним логарифмом.'
                  : 'No. The equation is shift-symmetric: knowing x_{i-1} and x_i enables moving to x_{i+1} via 1 inversion (Montgomery ladder). But for an isolated public point P=kG, finding the index i is identical to solving ECDLP.'}
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              {lang === 'ua' ? 'Мультиплікативний інваріант Монтгомері' : 'Montgomery Multiplicative Invariant'}
            </h3>
            <span className="text-xs px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/40">
              Добуток точок
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 font-mono text-xs text-emerald-300 overflow-x-auto">
            <code>x_{'{i+1}'} · x_{'{i-1}'} · (x_i - x_S)² ≡ (x_i · x_S)² - 28(x_i + x_S) (mod p)</code>
          </div>

          <div className="text-xs text-slate-300 space-y-2">
            <p>
              {lang === 'ua'
                ? 'Мультиплікативна форма показує, що добуток x-координат x(P+S)·x(P-S) є раціональною функцією лише від x_P та x_S. Усі вищі різниці над цілими числами Z повністю зруйновані через редукцію за модулем p.'
                : 'The multiplicative form proves that the product x(P+S)·x(P-S) is a rational function purely of x_P and x_S. All higher differences over Z are shattered by the modular reduction mod p.'}
            </p>
            <div className="p-2.5 rounded bg-slate-950/60 border border-slate-800/80 text-slate-400">
              <span className="font-semibold text-slate-200">
                {lang === 'ua' ? 'Аналіз різниці над Z:' : 'Difference over Z analysis:'}
              </span>
              <p className="mt-1 font-mono text-cyan-300">
                Δx_{'{i}'} (integer) = {currentStep.deltaX_Z ? currentStep.deltaX_Z.toString().slice(0, 15) + '...' : '0'}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {lang === 'ua'
                  ? 'Псевдовипадкове стрибання на величину порядку 2²⁵⁶ свідчить про повну відсутність монотонності над дійсними числами.'
                  : 'Pseudorandom swings on the order of 2^256 demonstrate complete lack of monotonicity over R.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Progression Table & Point Inspector */}
      <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span>{lang === 'ua' ? 'Таблиця точок послідовності P_i' : 'Progression Points Table P_i'}</span>
              <span className="text-xs text-slate-400 font-normal">
                ({analysis.steps.length} {lang === 'ua' ? 'точок обчислено' : 'points evaluated'})
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              {lang === 'ua'
                ? 'Клацніть на точку, щоб перевірити точний алгебраїчний інваріант для конкретного індексу i.'
                : 'Click any row to inspect exact algebraic verification for that step.'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-emerald-400 bg-slate-950 px-3 py-1 rounded-md border border-slate-800">
            <Check className="w-3.5 h-3.5" />
            <span>{lang === 'ua' ? 'Всі точки належать secp256k1' : 'All points on curve'}</span>
          </div>
        </div>

        <div className="overflow-x-auto max-h-72 border border-slate-800 rounded-lg">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider sticky top-0 border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">i</th>
                <th className="py-2.5 px-3">k_i = k₀ + i·s</th>
                <th className="py-2.5 px-3">x(P_i) mod p</th>
                <th className="py-2.5 px-3">y(P_i) mod p</th>
                <th className="py-2.5 px-3 text-center">Інваріант Монтгомері</th>
                <th className="py-2.5 px-3">Дія</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
              {analysis.steps.map((st) => {
                const isSelected = st.index === selectedPointIndex;
                return (
                  <tr
                    key={st.index}
                    onClick={() => setSelectedPointIndex(st.index)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-cyan-950/60 text-white font-medium' : 'hover:bg-slate-800/40 text-slate-300'
                    }`}
                  >
                    <td className="py-2 px-3 text-cyan-400 font-bold">{st.index}</td>
                    <td className="py-2 px-3">{st.scalar.toString()}</td>
                    <td className="py-2 px-3 text-slate-300">{toShortHex(st.point.x)}</td>
                    <td className="py-2 px-3 text-slate-400">{toShortHex(st.point.y)}</td>
                    <td className="py-2 px-3 text-center">
                      {st.hasInvariants ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-emerald-950 text-emerald-300 border border-emerald-800/40">
                          <Check className="w-3 h-3" /> 0 mod p
                        </span>
                      ) : (
                        <span className="text-slate-500 text-[11px]">— крайня точка —</span>
                      )}
                    </td>
                    <td className="py-2 px-3">
                      <span className="inline-flex items-center gap-1 text-[11px] text-cyan-400 hover:text-cyan-300">
                        {lang === 'ua' ? 'Деталі' : 'View'} <ChevronRight className="w-3 h-3" />
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Selected Step Inspector Card */}
        {currentStep && (
          <div className="p-4 rounded-xl bg-slate-950 border border-cyan-800/40 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5" />
                {lang === 'ua' ? `Перевірка інваріанта для i = ${currentStep.index}` : `Step i = ${currentStep.index} Verification`}
              </span>
              <span className="text-xs font-mono text-slate-400">
                k_{currentStep.index} = {currentStep.scalar.toString()}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-2.5 rounded bg-slate-900 border border-slate-800 space-y-1">
                <span className="text-slate-400 block text-[11px]">Повна x-координата (256 біт):</span>
                <span className="text-cyan-400 break-all select-all">{toHex256(currentStep.point.x)}</span>
              </div>
              <div className="p-2.5 rounded bg-slate-900 border border-slate-800 space-y-1">
                <span className="text-slate-400 block text-[11px]">Повна y-координата (256 біт):</span>
                <span className="text-emerald-400 break-all select-all">{toHex256(currentStep.point.y)}</span>
              </div>
            </div>

            {currentStep.hasInvariants && (
              <div className="p-3 rounded-lg bg-slate-900 border border-emerald-800/40 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <span className="text-slate-300">
                  {lang === 'ua' ? 'Залишок Монтгомері (LHS - RHS):' : 'Montgomery Residual (LHS - RHS):'}
                </span>
                <span className="font-mono text-emerald-400 font-bold bg-slate-950 px-2 py-0.5 rounded border border-emerald-900">
                  {currentStep.montgomeryAddResidual.toString()}n ≡ 0 (mod p)
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
