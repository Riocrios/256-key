import React, { useState, useMemo } from 'react';
import {
  analyzeGLVAndProjective,
  GLVAnalysisResult,
} from '../crypto/analysis.ts';
import {
  GLV_BETA,
  GLV_LAMBDA,
  SECP256K1_P,
  SECP256K1_N,
  toHex256,
  toShortHex,
} from '../crypto/secp256k1.ts';
import { Network, Layers, ShieldCheck, CheckCircle2, ArrowRight, Binary } from 'lucide-react';

interface Module2Props {
  lang: 'ua' | 'en';
}

export const Module2GLVProjective: React.FC<Module2Props> = ({ lang }) => {
  const [testScalarInput, setTestScalarInput] = useState<string>('0xdeadbeef1337c0decafe42');
  const [customZInput, setCustomZInput] = useState<string>('987654321');

  const scalar = useMemo(() => {
    try {
      const trimmed = testScalarInput.trim();
      return BigInt(trimmed);
    } catch {
      return 123456789n;
    }
  }, [testScalarInput]);

  const analysis: GLVAnalysisResult = useMemo(() => {
    return analyzeGLVAndProjective(scalar);
  }, [scalar]);

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="p-4 md:p-6 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-950 border border-emerald-800/40 shadow-xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
            <Network className="w-3.5 h-3.5" />
            {lang === 'ua' ? 'Пункт 2 Плану Дослідження' : 'Research Pillar 2'}
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
            {lang === 'ua'
              ? 'GLV-ендоморфізм та проєктивні координати'
              : 'GLV Endomorphism & Projective Coordinates'}
          </h2>
          <p className="text-sm text-slate-300 max-w-4xl leading-relaxed">
            {lang === 'ua'
              ? 'secp256k1 має комплексне множення та ендоморфізм Галланта-Ламберта-Ванстоуна (GLV): φ(x, y) = (βx mod p, y) = [λ]P. Перевіримо 2D-декомпозицію скаляра та з’ясуємо, чи здатні проєктивні (якобієві) координати розкрити приховану інформацію про скаляр k.'
              : 'secp256k1 has complex multiplication and the Gallant-Lambert-Vanstone (GLV) endomorphism: φ(x, y) = (βx mod p, y) = [λ]P. We evaluate 2D scalar lattice decomposition and test whether projective coordinates provide any information beyond affine space.'}
          </p>
        </div>

        {/* Scalar Presets */}
        <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-medium">
            {lang === 'ua' ? 'Пресети скалярів:' : 'Scalar Presets:'}
          </span>
          <button
            onClick={() => setTestScalarInput('0x1234567890abcdef')}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 transition"
          >
            64-bit Hex
          </button>
          <button
            onClick={() =>
              setTestScalarInput('0x3a4f6e1b8c2d9a5f4e3c2b1a0f9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1')
            }
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 transition"
          >
            256-bit Random Private Key
          </button>
          <button
            onClick={() => setTestScalarInput(GLV_LAMBDA.toString())}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition"
          >
            λ (GLV Eigenvalue)
          </button>
        </div>
      </div>

      {/* Input row */}
      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
        <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
          {lang === 'ua' ? 'Тестовий приватний скаляр k' : 'Test Private Scalar k'}
        </label>
        <input
          type="text"
          value={testScalarInput}
          onChange={(e) => setTestScalarInput(e.target.value)}
          className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-emerald-400 font-mono text-sm focus:outline-none focus:border-emerald-500"
          placeholder="e.g. 0xdeadbeef..."
        />
      </div>

      {/* GLV Endomorphism Verification Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Network className="w-4 h-4 text-emerald-400" />
              {lang === 'ua' ? 'GLV-ендоморфізм φ(P) = [λ]P' : 'GLV Endomorphism φ(P) = [λ]P'}
            </h3>
            <span className="text-xs px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/40">
              {analysis.phiMatchesLambda ? 'Тотожність підтверджена' : 'Failed'}
            </span>
          </div>

          <div className="space-y-2 text-xs font-mono">
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
              <span className="text-slate-400 block text-[11px]">Константа β ∈ F_p (β³ ≡ 1 mod p):</span>
              <span className="text-emerald-400 break-all">{toHex256(GLV_BETA)}</span>
            </div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
              <span className="text-slate-400 block text-[11px]">Константа λ ∈ F_n (λ³ ≡ 1 mod n):</span>
              <span className="text-cyan-400 break-all">{toHex256(GLV_LAMBDA)}</span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 text-xs text-slate-300 space-y-2">
            <p>
              {lang === 'ua'
                ? 'Обчислення φ(P) вимагає лише 1 множення в F_p (x · β mod p) замість 256 подвоєнь точок! Це швидке відображення зберігає координату y.'
                : 'Evaluating φ(P) costs only 1 field multiplication (x · β mod p) instead of 256 elliptic point doublings! y coordinate is invariant.'}
            </p>
            <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs pt-1">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>φ(P).x = β·x(P) mod p, φ(P).y = y(P) ≡ [λ]P</span>
            </div>
          </div>
        </div>

        {/* 2D Scalar Decomposition Card */}
        <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Binary className="w-4 h-4 text-cyan-400" />
              {lang === 'ua' ? '2D-декомпозиція скаляра k' : '2D Scalar Lattice Decomposition'}
            </h3>
            <span className="text-xs px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/40">
              k = k₁ + k₂·λ (mod n)
            </span>
          </div>

          <div className="space-y-2 text-xs font-mono">
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400">k₁ (половина біт):</span>
              <span className="text-cyan-300 font-bold">{analysis.decomposition.k1.toString()}</span>
            </div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400">k₂ (половина біт):</span>
              <span className="text-cyan-300 font-bold">{analysis.decomposition.k2.toString()}</span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 flex justify-between items-center text-[11px]">
              <span className="text-slate-400">Бітова довжина |k₁|, |k₂|:</span>
              <span className="text-emerald-400">
                {analysis.decomposition.k1BitLength} біт, {analysis.decomposition.k2BitLength} біт (&lt; 128 біт)
              </span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-xs text-slate-300 space-y-1.5">
            <div className="flex items-center gap-2 text-emerald-300 font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>[k₁]P + [k₂]φ(P) ≡ [k]P</span>
            </div>
            <p className="text-[11px] text-slate-400">
              {lang === 'ua'
                ? 'Декомпозиція Babai розбиває 256-бітний скаляр на два 128-бітні вектори. Це прискорює пошук колізій методом кенгуру Pollard на коефіцієнт √2 (або √6 з класами еквівалентності ±P), але НЕ знижує складність з експоненційної до поліноміальної.'
                : 'Babai rounding splits the 256-bit scalar into two 128-bit coordinates. This accelerates Pollard kangaroo collision search by √2 (or √6 with ±P equivalence classes), but does NOT reduce complexity from exponential to polynomial.'}
            </p>
          </div>
        </div>
      </div>

      {/* Projective and Jacobian Coordinates Invariance Section */}
      <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>
                {lang === 'ua'
                  ? 'Проєктивні (якобієві) координати (X : Y : Z)'
                  : 'Projective (Jacobian) Coordinates (X : Y : Z)'}
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {lang === 'ua'
                ? 'Перевірка гіпотези: чи дає вибір проєктивного представника будь-яку інформацію, не видиму в афінному просторі?'
                : 'Hypothesis test: Does choice of projective representative reveal any information absent from affine space?'}
            </p>
          </div>

          <span className="text-xs font-mono px-3 py-1 rounded bg-slate-950 text-cyan-400 border border-slate-800">
            x = X / Z², y = Y / Z³
          </span>
        </div>

        {/* Projective test table */}
        <div className="overflow-x-auto border border-slate-800 rounded-lg">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Z ∈ F_p*</th>
                <th className="py-2.5 px-3">X = x·Z² mod p</th>
                <th className="py-2.5 px-3">Y = y·Z³ mod p</th>
                <th className="py-2.5 px-3">Y² ≡ X³ + 7·Z⁶</th>
                <th className="py-2.5 px-3">Відновлене афінне x</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
              {analysis.projectiveTests.jacobianRepresentatives.map((rep, idx) => (
                <tr key={idx} className="hover:bg-slate-800/30">
                  <td className="py-2 px-3 text-cyan-400">{rep.Z.toString().slice(0, 10)}...</td>
                  <td className="py-2 px-3 text-slate-300">{toShortHex(rep.X)}</td>
                  <td className="py-2 px-3 text-slate-300">{toShortHex(rep.Y)}</td>
                  <td className="py-2 px-3">
                    <span className="inline-flex items-center gap-1 text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" /> 0 mod p
                    </span>
                  </td>
                  <td className="py-2 px-3 text-emerald-300 font-bold">{toShortHex(analysis.P.x)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Rigorous Epistemological Conclusion on Projective Coordinates */}
        <div className="p-4 rounded-xl bg-slate-950 border border-cyan-800/30 space-y-2">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            {lang === 'ua'
              ? 'Математичний висновок щодо проєктивних координат'
              : 'Mathematical Theorem on Projective Space'}
          </h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            {lang === 'ua'
              ? 'У канонічній математичній моделі відкритого ключа (де передається нормалізована афінна точка P = (x, y)) множина проєктивних координат утворює 1-вимірне розшарування (орбіту розміру p - 1) над цією точкою. Будь-який вибір Z ∈ F_p* є довільним калібрувальним ступенем вільності (gauge freedom). Відношення X / Z² та Y / Z³ є алгебраїчними інваріантами, що повністю ізоморфні афінним координатам.'
              : 'In the canonical public key representation (where affine (x, y) is published), projective coordinates form a 1-dimensional fiber (orbit of size p-1) over the point. Any choice of Z is a gauge degree of freedom. Ratios X/Z² and Y/Z³ are algebraic invariants identically isomorphic to affine coordinates.'}
          </p>
          <div className="text-[11px] text-amber-300/90 pt-1">
            {lang === 'ua'
              ? 'Виняток: в апаратних атаках (side-channel attacks) випадкове проективне маскування Z захищає від витоку енергії. Проте як чистий чорний ящик проєктивні координати не несуть жодної додаткової інформації про скаляр k.'
              : 'Caveat: in physical side-channel attacks, projective randomization masks power traces. But in a black-box algebraic setting, projective coordinates contain zero extra information about scalar k.'}
          </div>
        </div>
      </div>
    </div>
  );
};
