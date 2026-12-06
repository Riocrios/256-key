import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SECP256K1_P,
  SECP256K1_N,
  G_POINT,
  GLV_BETA,
  GLV_LAMBDA,
  isOnCurve,
  pointAdd,
  pointDouble,
  pointNegate,
  scalarMultiply,
  glvEndomorphism,
  affineToJacobian,
  jacobianToAffine,
  isJacobianOnCurve,
  verifyMontgomeryAdditiveInvariant,
  verifyMontgomeryMultiplicativeInvariant,
  mod,
} from './secp256k1.ts';

test('Generator point G is on secp256k1 curve', () => {
  assert.equal(isOnCurve(G_POINT), true);
});

test('GLV algebraic cube roots of unity', () => {
  const beta3 = mod(GLV_BETA * GLV_BETA * GLV_BETA, SECP256K1_P);
  assert.equal(beta3, 1n, 'beta^3 must be 1 mod p');

  const lambda3 = mod(GLV_LAMBDA * GLV_LAMBDA * GLV_LAMBDA, SECP256K1_N);
  assert.equal(lambda3, 1n, 'lambda^3 must be 1 mod n');
});

test('GLV endomorphism phi(P) strictly equals [lambda]P', () => {
  // Test with G
  const phiG = glvEndomorphism(G_POINT);
  assert.equal(isOnCurve(phiG), true);

  const lambdaG = scalarMultiply(GLV_LAMBDA, G_POINT);
  assert.equal(phiG.x, lambdaG.x, 'phi(G).x must match [lambda]G.x');
  assert.equal(phiG.y, lambdaG.y, 'phi(G).y must match [lambda]G.y');

  // Test with 3G
  const pt3 = scalarMultiply(3n, G_POINT);
  const phi3 = glvEndomorphism(pt3);
  const lambda3 = scalarMultiply(GLV_LAMBDA, pt3);
  assert.equal(phi3.x, lambda3.x);
  assert.equal(phi3.y, lambda3.y);
});

test('Jacobian coordinates transformation and curve satisfaction', () => {
  const randomZ = 12345678901234567890n;
  const jac = affineToJacobian(G_POINT, randomZ);
  assert.equal(isJacobianOnCurve(jac), true);

  const recovered = jacobianToAffine(jac);
  assert.equal(recovered.x, G_POINT.x);
  assert.equal(recovered.y, G_POINT.y);
});

test('Montgomery non-linear recurrence step holds with exact 0 residual mod p', () => {
  // Arithmetic progression: P_i = (k0 + i * s) G
  const k0 = 42n;
  const s = 17n;

  // Let i = 5: P_curr = (42 + 5*17)G = 127G
  // P_plus = (127 + 17)G = 144G
  // P_minus = (127 - 17)G = 110G
  // S = 17G
  const S = scalarMultiply(s, G_POINT);
  const P_curr = scalarMultiply(k0 + 5n * s, G_POINT);
  const P_plus = pointAdd(P_curr, S);
  const P_minus = pointAdd(P_curr, pointNegate(S));

  const addInv = verifyMontgomeryAdditiveInvariant(P_plus, P_minus, P_curr, S);
  assert.equal(addInv.satisfied, true);
  assert.equal(addInv.residual, 0n, 'Montgomery additive residual must be 0 mod p');

  const mulInv = verifyMontgomeryMultiplicativeInvariant(P_plus, P_minus, P_curr, S);
  assert.equal(mulInv.satisfied, true);
  assert.equal(mulInv.residual, 0n, 'Montgomery multiplicative residual must be 0 mod p');
});

test('Group negation and group order identity', () => {
  const P = scalarMultiply(7n, G_POINT);
  const negP = pointNegate(P);
  const zero = pointAdd(P, negP);
  assert.equal(zero.infinity, true);

  // (n - 1) * G == -G
  const nMinus1_G = scalarMultiply(SECP256K1_N - 1n, G_POINT);
  const negG = pointNegate(G_POINT);
  assert.equal(nMinus1_G.x, negG.x);
  assert.equal(nMinus1_G.y, negG.y);
});
