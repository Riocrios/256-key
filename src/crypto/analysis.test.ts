import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeProgression,
  analyzeGLVAndProjective,
  analyzeGroupDistances,
  runStatisticalArtifactBattery,
  calculateHammingDistance,
} from './analysis.ts';

test('analyzeProgression correctly verifies Montgomery invariants for arithmetic walk', () => {
  const result = analyzeProgression(15n, 7n, 16);
  assert.equal(result.steps.length, 16);
  assert.equal(result.allAdditiveSatisfied, true, 'All additive Montgomery invariants must be satisfied');
  assert.equal(result.allMultiplicativeSatisfied, true, 'All multiplicative Montgomery invariants must be satisfied');
  assert.equal(result.additiveInvariantsSatisfied, 14); // indices 1..14
});

test('analyzeGLVAndProjective verifies scalar splitting and projective invariance', () => {
  const testScalar = 0xabcdef1234567890n;
  const result = analyzeGLVAndProjective(testScalar);

  assert.equal(result.phiMatchesLambda, true);
  assert.equal(result.decomposition.isValid, true);
  assert.equal(result.decomposition.combinedPointMatches, true);
  assert.equal(result.projectiveTests.allReconstructedPointsIdentical, true);
});

test('analyzeGroupDistances calculates Hamming and autocorrelation bounds', () => {
  const result = analyzeGroupDistances(100n, [1, 2, 5, 10]);
  assert.equal(result.pairs.length, 4);
  assert.ok(result.bitCorrelationSummary.meanHammingDist > 80 && result.bitCorrelationSummary.meanHammingDist < 180);
  assert.ok(result.autocorrelation.length > 0);
});

test('calculateHammingDistance returns correct bit differences', () => {
  assert.equal(calculateHammingDistance(0b1010n, 0b1011n), 1);
  assert.equal(calculateHammingDistance(0b1111n, 0b0000n), 4);
  assert.equal(calculateHammingDistance(0n, 0n), 0);
});

test('runStatisticalArtifactBattery computes NIST Monobit, Runs, and Chi-Square', () => {
  const result = runStatisticalArtifactBattery(42n, 19n, 32);
  assert.equal(result.sampleSize, 32);
  assert.ok(result.monobitTest.totalBits === 32 * 256);
  assert.ok(result.runsTest.totalRuns > 0);
  assert.ok(result.chiSquareUniformity.bins === 16);
  assert.equal(result.spuriousNoiseComparison.isSpuriousCorrelation, true);
});
