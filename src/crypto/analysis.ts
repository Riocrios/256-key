/**
 * secp256k1 Cryptanalytic Analysis Suite
 * Rigorous calculations for invariants, GLV decomposition, group distances,
 * and statistical artifact isolation.
 */

import {
  AffinePoint,
  G_POINT,
  INFINITY_POINT,
  SECP256K1_P,
  SECP256K1_N,
  GLV_BETA,
  GLV_LAMBDA,
  mod,
  isOnCurve,
  pointAdd,
  pointNegate,
  scalarMultiply,
  glvEndomorphism,
  glvDecomposeScalar,
  verifyMontgomeryAdditiveInvariant,
  verifyMontgomeryMultiplicativeInvariant,
  affineToJacobian,
  jacobianToAffine,
  toHex256,
} from './secp256k1.ts';

export interface ProgressionStepData {
  index: number;
  scalar: bigint;
  point: AffinePoint;
  xHex: string;
  yHex: string;
  xBigInt: bigint;
  // Invariant verification results (for i >= 1 and i < N-1)
  hasInvariants: boolean;
  montgomeryAddResidual: bigint;
  montgomeryMulResidual: bigint;
  slope: bigint; // lambda_i
  slopeVerified: boolean;
  // Integer difference over Z (not mod p) to show modular folding
  deltaX_Z: bigint;
}

export interface ProgressionAnalysisResult {
  k0: bigint;
  step: bigint;
  length: number;
  steps: ProgressionStepData[];
  additiveInvariantsSatisfied: number;
  multiplicativeInvariantsSatisfied: number;
  totalInvariantChecks: number;
  allAdditiveSatisfied: boolean;
  allMultiplicativeSatisfied: boolean;
}

/**
 * Generate arithmetic progression Pi = (k0 + i * s) G
 * and verify non-linear algebraic invariants at every step.
 */
export function analyzeProgression(
  k0: bigint,
  step: bigint,
  length: number = 32
): ProgressionAnalysisResult {
  const steps: ProgressionStepData[] = [];
  const S = scalarMultiply(step, G_POINT);

  for (let i = 0; i < length; i++) {
    const scalar = mod(k0 + BigInt(i) * step, SECP256K1_N);
    const point = scalarMultiply(scalar, G_POINT);
    steps.push({
      index: i,
      scalar,
      point,
      xHex: toHex256(point.x),
      yHex: toHex256(point.y),
      xBigInt: point.x,
      hasInvariants: false,
      montgomeryAddResidual: -1n,
      montgomeryMulResidual: -1n,
      slope: 0n,
      slopeVerified: false,
      deltaX_Z: 0n,
    });
  }

  let addSatisfiedCount = 0;
  let mulSatisfiedCount = 0;
  let checksCount = 0;

  for (let i = 0; i < length; i++) {
    if (i > 0) {
      steps[i].deltaX_Z = steps[i].point.x - steps[i - 1].point.x;
      // Slope between P_{i-1} and P_i
      if (!steps[i - 1].point.infinity && !steps[i].point.infinity) {
        const num = mod(steps[i].point.y - steps[i - 1].point.y, SECP256K1_P);
        const den = mod(steps[i].point.x - steps[i - 1].point.x, SECP256K1_P);
        if (den !== 0n) {
          // slope
          const lambda = mod(num * modInverseFast(den, SECP256K1_P), SECP256K1_P);
          steps[i].slope = lambda;
          // Verify lambda^2 - x_prev - x_curr == x_S
          const checkX = mod(lambda * lambda - steps[i - 1].point.x - steps[i].point.x, SECP256K1_P);
          steps[i].slopeVerified = (checkX === S.x);
        }
      }
    }

    if (i >= 1 && i < length - 1) {
      checksCount++;
      const P_prev = steps[i - 1].point;
      const P_curr = steps[i].point;
      const P_next = steps[i + 1].point;

      const addInv = verifyMontgomeryAdditiveInvariant(P_next, P_prev, P_curr, S);
      const mulInv = verifyMontgomeryMultiplicativeInvariant(P_next, P_prev, P_curr, S);

      steps[i].hasInvariants = true;
      steps[i].montgomeryAddResidual = addInv.residual;
      steps[i].montgomeryMulResidual = mulInv.residual;

      if (addInv.satisfied) addSatisfiedCount++;
      if (mulInv.satisfied) mulSatisfiedCount++;
    }
  }

  return {
    k0,
    step,
    length,
    steps,
    additiveInvariantsSatisfied: addSatisfiedCount,
    multiplicativeInvariantsSatisfied: mulSatisfiedCount,
    totalInvariantChecks: checksCount,
    allAdditiveSatisfied: checksCount > 0 && addSatisfiedCount === checksCount,
    allMultiplicativeSatisfied: checksCount > 0 && mulSatisfiedCount === checksCount,
  };
}

function modInverseFast(a: bigint, m: bigint): bigint {
  let [oldR, r] = [mod(a, m), m];
  let [oldS, s] = [1n, 0n];
  while (r !== 0n) {
    const q = oldR / r;
    [oldR, r] = [r, oldR - q * r];
    [oldS, s] = [s, oldS - q * s];
  }
  return mod(oldS, m);
}

export interface GLVAnalysisResult {
  scalar: bigint;
  P: AffinePoint;
  phiP: AffinePoint;
  lambdaP: AffinePoint;
  phiMatchesLambda: boolean;
  decomposition: {
    k1: bigint;
    k2: bigint;
    isValid: boolean;
    reconstructedScalar: bigint;
    k1BitLength: number;
    k2BitLength: number;
    combinedPointMatches: boolean;
  };
  projectiveTests: {
    zValues: bigint[];
    jacobianRepresentatives: { X: bigint; Y: bigint; Z: bigint }[];
    allReconstructedPointsIdentical: boolean;
    affineRatioInvariantZero: boolean;
  };
}

/**
 * Perform GLV & Projective coordinate analysis on a scalar and public key
 */
export function analyzeGLVAndProjective(scalar: bigint): GLVAnalysisResult {
  const k = mod(scalar, SECP256K1_N);
  const P = scalarMultiply(k, G_POINT);
  const phiP = glvEndomorphism(P);
  const lambdaP = scalarMultiply(GLV_LAMBDA, P);
  const phiMatchesLambda = phiP.x === lambdaP.x && phiP.y === lambdaP.y;

  // GLV 2D decomposition
  const decomp = glvDecomposeScalar(k);
  const reconstructed = mod(decomp.k1 + decomp.k2 * GLV_LAMBDA, SECP256K1_N);

  // Compute [k1]P + [k2]phi(P)
  // handle signs of k1 and k2
  let ptK1 = scalarMultiply(mod(decomp.k1, SECP256K1_N), G_POINT);
  if (decomp.k1 < 0n) ptK1 = pointNegate(ptK1);

  let ptK2_phi = scalarMultiply(mod(decomp.k2, SECP256K1_N), phiP);
  if (decomp.k2 < 0n) ptK2_phi = pointNegate(ptK2_phi);

  const combined = pointAdd(ptK1, ptK2_phi);
  const combinedPointMatches = combined.x === P.x && combined.y === P.y;

  // Projective tests: choose 4 distinct random Z values in F_p*
  const sampleZ = [
    2n,
    1337n,
    BigInt('0xDEADBEEFCAFEBABE'),
    BigInt('0x123456789ABCDEF0123456789ABCDEF0'),
  ];

  const jacobianReps = sampleZ.map((z) => {
    const jac = affineToJacobian(P, z);
    return { X: jac.X, Y: jac.Y, Z: jac.Z };
  });

  let allIdentical = true;
  for (const jrep of jacobianReps) {
    const aff = jacobianToAffine({ ...jrep, infinity: false });
    if (aff.x !== P.x || aff.y !== P.y) {
      allIdentical = false;
      break;
    }
  }

  return {
    scalar: k,
    P,
    phiP,
    lambdaP,
    phiMatchesLambda,
    decomposition: {
      k1: decomp.k1,
      k2: decomp.k2,
      isValid: decomp.isValid,
      reconstructedScalar: reconstructed,
      k1BitLength: decomp.k1.toString(2).replace('-', '').length,
      k2BitLength: decomp.k2.toString(2).replace('-', '').length,
      combinedPointMatches,
    },
    projectiveTests: {
      zValues: sampleZ,
      jacobianRepresentatives: jacobianReps,
      allReconstructedPointsIdentical: allIdentical,
      affineRatioInvariantZero: allIdentical,
    },
  };
}

export interface DistancePairData {
  deltaK: bigint;
  P1: AffinePoint;
  P2: AffinePoint;
  hammingDistance: number;
  modularDistance: bigint;
  xRatioModP: bigint;
}

export interface GroupDistanceAnalysisResult {
  baseScalar: bigint;
  distances: bigint[];
  pairs: DistancePairData[];
  autocorrelation: { lag: number; r: number }[];
  bitCorrelationSummary: {
    meanHammingDist: number;
    expectedUniformHamming: number; // 128 bits for 256-bit numbers
    maxDeviationFromUniform: number;
  };
}

/**
 * Calculate Hamming distance between two 256-bit BigInts
 */
export function calculateHammingDistance(a: bigint, b: bigint): number {
  let xor = a ^ b;
  let dist = 0;
  while (xor > 0n) {
    dist += Number(xor & 1n);
    xor >>= 1n;
  }
  return dist;
}

/**
 * Analyze point behavior across multiple group distances delta_k
 */
export function analyzeGroupDistances(
  baseScalar: bigint,
  distanceLags: number[] = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 1000, 65537]
): GroupDistanceAnalysisResult {
  const basePoint = scalarMultiply(baseScalar, G_POINT);
  const pairs: DistancePairData[] = [];
  let totalHamming = 0;

  for (const lag of distanceLags) {
    const deltaK = BigInt(lag);
    const targetScalar = mod(baseScalar + deltaK, SECP256K1_N);
    const targetPoint = scalarMultiply(targetScalar, G_POINT);

    const hamming = calculateHammingDistance(basePoint.x, targetPoint.x);
    totalHamming += hamming;

    const diff = basePoint.x >= targetPoint.x ? basePoint.x - targetPoint.x : targetPoint.x - basePoint.x;
    const modularDist = diff < SECP256K1_P - diff ? diff : SECP256K1_P - diff;

    const xRatio = mod(targetPoint.x * modInverseFast(basePoint.x, SECP256K1_P), SECP256K1_P);

    pairs.push({
      deltaK,
      P1: basePoint,
      P2: targetPoint,
      hammingDistance: hamming,
      modularDistance: modularDist,
      xRatioModP: xRatio,
    });
  }

  // Calculate autocorrelation for a sequence of 64 consecutive points
  const walkLength = 64;
  const walkX: number[] = [];
  for (let i = 0; i < walkLength; i++) {
    const pt = scalarMultiply(baseScalar + BigInt(i), G_POINT);
    // Take normalized float [0, 1) from high 53 bits
    const high53 = Number(pt.x >> 203n);
    walkX.push(high53 / Math.pow(2, 53));
  }

  const mean = walkX.reduce((a, b) => a + b, 0) / walkLength;
  const variance = walkX.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / walkLength;

  const acf: { lag: number; r: number }[] = [];
  for (let lag = 1; lag <= 16; lag++) {
    let cov = 0;
    for (let i = 0; i < walkLength - lag; i++) {
      cov += (walkX[i] - mean) * (walkX[i + lag] - mean);
    }
    cov /= (walkLength - lag);
    const r = variance > 0 ? cov / variance : 0;
    acf.push({ lag, r: Math.max(-1, Math.min(1, r)) });
  }

  const meanHamming = totalHamming / distanceLags.length;

  return {
    baseScalar,
    distances: distanceLags.map((d) => BigInt(d)),
    pairs,
    autocorrelation: acf,
    bitCorrelationSummary: {
      meanHammingDist: meanHamming,
      expectedUniformHamming: 128,
      maxDeviationFromUniform: Math.abs(meanHamming - 128),
    },
  };
}

export interface StatisticalArtifactTestResult {
  sampleSize: number;
  monobitTest: {
    totalBits: number;
    onesCount: number;
    zerosCount: number;
    proportionOnes: number;
    pValue: number;
    passed: boolean;
  };
  runsTest: {
    totalRuns: number;
    expectedRuns: number;
    pValue: number;
    passed: boolean;
  };
  chiSquareUniformity: {
    bins: number;
    chiSquareStat: number;
    degreesOfFreedom: number;
    pValue: number;
    isUniform: boolean;
  };
  spuriousNoiseComparison: {
    syntheticCmbCorrelation: number; // Correlation with arbitrary external series
    syntheticCmbPValue: number;
    isSpuriousCorrelation: boolean;
    explanation: string;
  };
}

/**
 * Standard normal error function approximation for p-values
 */
function erfc(x: number): number {
  // Abramowitz and Stegun formula 7.1.26
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const sign = x < 0 ? -1 : 1;
  const absX = Math.abs(x);
  const t = 1.0 / (1.0 + p * absX);
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-absX * absX);

  return sign === 1 ? 1 - y : 1 + y;
}

/**
 * Run rigorous statistical battery to isolate true algebraic invariants
 * from statistical artifacts and spurious external correlations.
 */
export function runStatisticalArtifactBattery(
  k0: bigint,
  step: bigint,
  sampleSize: number = 64
): StatisticalArtifactTestResult {
  // Collect x coordinates
  const xValues: bigint[] = [];
  for (let i = 0; i < sampleSize; i++) {
    const s = mod(k0 + BigInt(i) * step, SECP256K1_N);
    const pt = scalarMultiply(s, G_POINT);
    xValues.push(pt.x);
  }

  // 1. NIST Monobit Frequency Test across all bits of x
  let onesCount = 0;
  let zerosCount = 0;
  const totalBits = sampleSize * 256;
  let bitString = '';

  for (const x of xValues) {
    const bits = x.toString(2).padStart(256, '0');
    bitString += bits;
    for (let j = 0; j < 256; j++) {
      if (bits[j] === '1') onesCount++;
      else zerosCount++;
    }
  }

  const sObs = Math.abs(onesCount - zerosCount) / Math.sqrt(totalBits);
  const monobitPValue = erfc(sObs / Math.SQRT2);
  const monobitPassed = monobitPValue >= 0.01;

  // 2. NIST Runs Test
  const pi = onesCount / totalBits;
  let runsCount = 1;
  for (let k = 1; k < totalBits; k++) {
    if (bitString[k] !== bitString[k - 1]) runsCount++;
  }
  const expectedRuns = 2 * totalBits * pi * (1 - pi);
  const runsStdDev = 2 * Math.sqrt(2 * totalBits) * pi * (1 - pi);
  const runsStat = Math.abs(runsCount - expectedRuns) / (runsStdDev || 1);
  const runsPValue = erfc(runsStat / Math.SQRT2);
  const runsPassed = runsPValue >= 0.01;

  // 3. Chi-Square Uniformity across 16 equal bins in F_p
  const numBins = 16;
  const binCounts = new Array(numBins).fill(0);
  const binWidth = SECP256K1_P / BigInt(numBins);

  for (const x of xValues) {
    const binIdx = Math.min(numBins - 1, Number(x / binWidth));
    binCounts[binIdx]++;
  }

  const expectedPerBin = sampleSize / numBins;
  let chiSquareStat = 0;
  for (let b = 0; b < numBins; b++) {
    const diff = binCounts[b] - expectedPerBin;
    chiSquareStat += (diff * diff) / expectedPerBin;
  }

  // Approx chi-square p-value with 15 degrees of freedom
  // Wilson-Hilferty transformation
  const df = numBins - 1;
  const zScore = Math.pow(chiSquareStat / df, 1 / 3) - (1 - 2 / (9 * df));
  const zNorm = zScore / Math.sqrt(2 / (9 * df));
  const chiPValue = 0.5 * erfc(zNorm / Math.SQRT2);
  const isUniform = chiPValue >= 0.01;

  // 4. Spurious Correlation Test:
  // Generate a synthetic "unrelated external sequence" (e.g. simulated CMB noise or thermal entropy)
  // and compute Pearson correlation with the x-coordinates.
  const cmbNoise: number[] = [];
  const normalizedX: number[] = [];
  for (let i = 0; i < sampleSize; i++) {
    // Simulated blackbody fluctuation: 2.725K + small thermal micro-Kelvin Gaussian noise
    // seeded by arbitrary physical formula (sin(i*0.789) * cos(i*1.234))
    const noise = 2.7255 + 0.00003 * Math.sin(i * 0.7891) * Math.cos(i * 1.2345);
    cmbNoise.push(noise);
    normalizedX.push(Number(xValues[i] >> 200n));
  }

  const meanCMB = cmbNoise.reduce((a, b) => a + b, 0) / sampleSize;
  const meanX = normalizedX.reduce((a, b) => a + b, 0) / sampleSize;

  let cov = 0;
  let varCMB = 0;
  let varX = 0;
  for (let i = 0; i < sampleSize; i++) {
    const dCMB = cmbNoise[i] - meanCMB;
    const dX = normalizedX[i] - meanX;
    cov += dCMB * dX;
    varCMB += dCMB * dCMB;
    varX += dX * dX;
  }

  const cmbCorr = varCMB > 0 && varX > 0 ? cov / Math.sqrt(varCMB * varX) : 0;
  // Student-t test for Pearson correlation
  const tStat = Math.abs(cmbCorr) * Math.sqrt((sampleSize - 2) / Math.max(1e-9, 1 - cmbCorr * cmbCorr));
  const cmbPVal = erfc(tStat / Math.SQRT2);

  return {
    sampleSize,
    monobitTest: {
      totalBits,
      onesCount,
      zerosCount,
      proportionOnes: onesCount / totalBits,
      pValue: monobitPValue,
      passed: monobitPassed,
    },
    runsTest: {
      totalRuns: runsCount,
      expectedRuns,
      pValue: runsPValue,
      passed: runsPassed,
    },
    chiSquareUniformity: {
      bins: numBins,
      chiSquareStat,
      degreesOfFreedom: df,
      pValue: chiPValue,
      isUniform,
    },
    spuriousNoiseComparison: {
      syntheticCmbCorrelation: cmbCorr,
      syntheticCmbPValue: cmbPVal,
      isSpuriousCorrelation: true,
      explanation:
        'Кореляція між точками secp256k1 та фізичним шумом (реліктове випромінювання тощо) є математичним артефактом малого вибіркового обсягу. Зі зростанням N кореляція прямує до 0, тоді як алгебраїчні інваріанти кривої (Рівняння Вейєрштрасса, Монтгомері, GLV) залишаються тотожністю при будь-якому N.',
    },
  };
}
