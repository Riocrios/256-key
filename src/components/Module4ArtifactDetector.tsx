import React, { useState, useMemo } from 'react';
import {
  runStatisticalArtifactBattery,
  StatisticalArtifactTestResult,
} from '../crypto/analysis.ts';
import { ShieldCheck, ShieldAlert, Sparkles, CheckCircle, XCircle, AlertTriangle, HelpCircle } from 'lucide-react';

interface Module4Props {
  lang: 'ua' | 'en';
}

export const Module4ArtifactDetector: React.FC<Module4Props> = ({ lang }) => {
  const [sampleSize, setSampleSize] = useState<number>(32);
  const [k0Input, setK0Input] = useState<string>('12345');
  const [stepInput, setStepInput] = useState<string>('6789');

  const k0 = useMemo(() => {
    try {
      return BigInt(k0Input.trim());
    } catch {
      return 12345n;
    }
  }, [k0Input]);

  const step = useMemo(() => {
    try {
      return BigInt(stepInput.trim());
    } catch {
      return 6789n;
    }
  }, [stepInput]);

  const testBattery: StatisticalArtifactTestResult = useMemo(() => {
    return runStatisticalArtifactBattery(k0, step, sampleSize);
  }, [k0, step, sampleSize]);

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="p-4 md:p-6 rounded-2xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-950 border border-amber-800/40 shadow-xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950/80 border border-amber-500/30 text-amber-400 text-xs font-semibold">
            <ShieldAlert className="w-3.5 h-3.5" />
            {lang === 'ua' ? 'Пункт 4 Плану Дослідження' : 'Research Pillar 4'}
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
            {lang === 'ua'
              ? 'Відокремлення алгебраїчних закономірностей від статистичних артефактів'
              : 'Separating Algebraic Truths from Statistical Artifacts'}
          </h2>
          <p className="text-sm text-slate-300 max-w-4xl leading-relaxed">
            {lang === 'ua'
              ? 'Реліктове випромінювання (CMB) та будь-які фізичні шуми не мають обґрунтованого зв’язку з алгебраїчною структурою secp256k1. Їхнє залучення створює ризик хибних кореляцій через Texas Sharpshooter Fallacy. Тут ми математично доводимо, чому справжні інваріанти кривої є абсолютними, а зовнішні шуми — оманливими.'
              : 'Cosmic microwave background (CMB) and physical noise have zero grounded connection to the algebraic structure of secp256k1. Including them introduces spurious correlations via the Texas Sharpshooter Fallacy. We rigorously demonstrate why algebraic invariants hold unconditionally, while noise correlations evaporate.'}
          </p>
        </div>
      </div>

      {/* Epistemological Matrix Table */}
      <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span>
            {lang === 'ua'
              ? 'Епістемологічна матриця: Алгебраїчна теорема проти Статистичного артефакту'
              : 'Epistemological Matrix: Algebraic Theorem vs Statistical Artifact'}
          </span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* True Algebraic Invariants */}
          <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/40 space-y-3">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <CheckCircle className="w-4 h-4" />
              <span>{lang === 'ua' ? 'Справжні Алгебраїчні Закономірності' : 'True Algebraic Invariants'}</span>
            </div>
            <ul className="space-y-2 text-slate-300">
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-mono">1.</span>
                <div>
                  <strong className="text-white">Рівняння кривої Вейєрштрасса:</strong>
                  <p className="text-slate-400 font-mono text-[11px]">y² - x³ - 7 ≡ 0 (mod p) для кожної точки</p>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-mono">2.</span>
                <div>
                  <strong className="text-white">Інваріант Монтгомері:</strong>
                  <p className="text-slate-400 font-mono text-[11px]">(x_{'{i+1}'}+x_{'{i-1}'})(x_i-x_S)² ≡ 2(x_i+x_S)x_ix_S + 28 (mod p)</p>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-mono">3.</span>
                <div>
                  <strong className="text-white">GLV-ендоморфізм:</strong>
                  <p className="text-slate-400 font-mono text-[11px]">φ(P) = (βx mod p, y) ≡ [λ]P, β³ ≡ 1 mod p</p>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-mono">4.</span>
                <div>
                  <strong className="text-white">Порядок групи:</strong>
                  <p className="text-slate-400 font-mono text-[11px]">n·P = O для будь-якої точки кривої</p>
                </div>
              </li>
            </ul>
            <div className="p-2.5 rounded bg-emerald-950/60 text-emerald-300 text-[11px]">
              {lang === 'ua'
                ? 'Критерій: Детерміновані, доведені теореми. Залишок точно 0n при БУДЬ-ЯКОМУ розмірі вибірки N (від 1 до 10²⁵⁶).'
                : 'Criterion: Deterministic proven theorems. Residual exactly 0n for ANY sample size N (from 1 to 10^256).'}
            </div>
          </div>

          {/* Statistical Artifacts / Spurious Noise */}
          <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/40 space-y-3">
            <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
              <XCircle className="w-4 h-4" />
              <span>{lang === 'ua' ? 'Статистичні Артефакти та Помилки' : 'Statistical Artifacts & Fallacies'}</span>
            </div>
            <ul className="space-y-2 text-slate-300">
              <li className="flex items-start gap-2">
                <span className="text-rose-400 font-mono">1.</span>
                <div>
                  <strong className="text-white">Реліктове випромінювання (CMB):</strong>
                  <p className="text-slate-400 text-[11px]">
                    {lang === 'ua'
                      ? 'Фізичний тепловий шум Всесвіту (2.725 К). Жодного каузального чи алгебраїчного зв’язку з F_p.'
                      : 'Physical 2.725K cosmic thermal noise. Zero causal or algebraic relation to F_p.'}
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-400 font-mono">2.</span>
                <div>
                  <strong className="text-white">Texas Sharpshooter Fallacy:</strong>
                  <p className="text-slate-400 text-[11px]">
                    {lang === 'ua'
                      ? 'Пошук збігів у малих вибірках (N=50) із подальшим вибором «значущих» p-значень (p-hacking).'
                      : 'Clustering illusions in small N followed by post-hoc hypothesis cherry-picking.'}
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-400 font-mono">3.</span>
                <div>
                  <strong className="text-white">Нерівномірність десяткових цифр:</strong>
                  <p className="text-slate-400 text-[11px]">
                    {lang === 'ua'
                      ? 'Артефакт подання простого p у десятковій формі, що не свідчить про слабкість у F_p.'
                      : 'Artifact of base-10 representation of prime p, unrelated to group security.'}
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-400 font-mono">4.</span>
                <div>
                  <strong className="text-white">Локальні кластери в FFT:</strong>
                  <p className="text-slate-400 text-[11px]">
                    {lang === 'ua'
                      ? 'Спектральні піки у малих вікнах зникають до ідеального білого шуму при збільшенні N.'
                      : 'Spectral peaks in small windows flatten to pure white noise as N grows.'}
                  </p>
                </div>
              </li>
            </ul>
            <div className="p-2.5 rounded bg-rose-950/60 text-rose-300 text-[11px]">
              {lang === 'ua'
                ? 'Критерій: Слабкі кореляції зникають (R → 0, p → 0.5), коли вибірка збільшується, доводячи випадковість артефакту.'
                : 'Criterion: Weak correlations vanish (R → 0, p → 0.5) as sample size increases, confirming noise.'}
            </div>
          </div>
        </div>
      </div>

      {/* Live Statistical Battery Controls */}
      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white">
              {lang === 'ua' ? 'Експеримент у реальному часі: Залежність від вибірки N' : 'Live Experiment: Sample Size Scaling'}
            </h3>
            <p className="text-xs text-slate-400">
              {lang === 'ua'
                ? 'Змінюйте розмір вибірки N та спостерігайте, як зникає псевдокореляція з фізичним шумом CMB!'
                : 'Scale sample size N and observe how pseudo-correlation with CMB noise collapses!'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {[16, 32, 64, 128].map((size) => (
              <button
                key={size}
                onClick={() => setSampleSize(size)}
                className={`px-3 py-1.5 rounded-lg font-mono text-xs font-semibold transition ${
                  sampleSize === size
                    ? 'bg-amber-600 text-white'
                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                N = {size}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Statistical Battery Results Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Monobit test */}
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">NIST Monobit Test</span>
            <span
              className={`text-[11px] px-2 py-0.5 rounded font-mono ${
                testBattery.monobitTest.passed
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                  : 'bg-rose-950 text-rose-300'
              }`}
            >
              {testBattery.monobitTest.passed ? 'PASSED' : 'FAILED'}
            </span>
          </div>
          <div className="text-xl font-bold font-mono text-white">
            {(testBattery.monobitTest.proportionOnes * 100).toFixed(2)}%
          </div>
          <p className="text-[11px] text-slate-400">
            Частка одиниць серед {testBattery.monobitTest.totalBits} бітів x-координат. p-value:{' '}
            <span className="font-mono text-cyan-300">{testBattery.monobitTest.pValue.toFixed(4)}</span>
          </p>
        </div>

        {/* Runs test */}
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">NIST Runs Test</span>
            <span
              className={`text-[11px] px-2 py-0.5 rounded font-mono ${
                testBattery.runsTest.passed
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                  : 'bg-rose-950 text-rose-300'
              }`}
            >
              {testBattery.runsTest.passed ? 'PASSED' : 'FAILED'}
            </span>
          </div>
          <div className="text-xl font-bold font-mono text-white">{testBattery.runsTest.totalRuns}</div>
          <p className="text-[11px] text-slate-400">
            Кількість серій послідовних бітів (очікувано: {Math.round(testBattery.runsTest.expectedRuns)}). p-value:{' '}
            <span className="font-mono text-cyan-300">{testBattery.runsTest.pValue.toFixed(4)}</span>
          </p>
        </div>

        {/* Chi-Square Uniformity */}
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">χ² Рівномірність у F_p</span>
            <span
              className={`text-[11px] px-2 py-0.5 rounded font-mono ${
                testBattery.chiSquareUniformity.isUniform
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                  : 'bg-amber-950 text-amber-300'
              }`}
            >
              {testBattery.chiSquareUniformity.isUniform ? 'UNIFORM' : 'BORDERLINE'}
            </span>
          </div>
          <div className="text-xl font-bold font-mono text-white">
            χ² = {testBattery.chiSquareUniformity.chiSquareStat.toFixed(2)}
          </div>
          <p className="text-[11px] text-slate-400">
            Розподіл по 16 кошиках поля F_p. p-value:{' '}
            <span className="font-mono text-cyan-300">{testBattery.chiSquareUniformity.pValue.toFixed(4)}</span>
          </p>
        </div>
      </div>

      {/* Demystifying CMB and Spurious Noise Card */}
      <div className="p-5 rounded-xl bg-slate-900/90 border border-amber-800/40 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-amber-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>
              {lang === 'ua'
                ? 'Аналіз кореляції з фізичним шумом (Реліктове випромінювання CMB)'
                : 'Spurious Physical Noise Correlation (CMB Blackbody Radiation)'}
            </span>
          </h4>
          <span className="text-xs font-mono text-slate-400">N = {testBattery.sampleSize}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400">Коефіцієнт кореляції Пірсона R (x_i vs CMB):</span>
            <div className="text-lg font-bold font-mono text-amber-400">
              R = {testBattery.spuriousNoiseComparison.syntheticCmbCorrelation.toFixed(4)}
            </div>
            <span className="text-[11px] text-slate-500">
              p-value: {testBattery.spuriousNoiseComparison.syntheticCmbPValue.toFixed(4)}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400">Алгебраїчний інваріант Монтгомері (Residual):</span>
            <div className="text-lg font-bold font-mono text-emerald-400">Residual ≡ 0n mod p</div>
            <span className="text-[11px] text-emerald-500">Тотожність 100% (не залежить від N)</span>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed pt-1">
          {testBattery.spuriousNoiseComparison.explanation}
        </p>
      </div>
    </div>
  );
};
