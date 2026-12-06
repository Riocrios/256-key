/**
 * secp256k1 Rigorous Cryptanalytic Mathematics Engine
 * Exact BigInt arithmetic over F_p and F_n.
 * Curve: y^2 = x^3 + 7 (mod p)
 */

export const SECP256K1_P = BigInt('0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFFFFFC2F');
export const SECP256K1_N = BigInt('0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141');
export const SECP256K1_A = 0n;
export const SECP256K1_B = 7n;

export const SECP256K1_GX = BigInt('0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798');
export const SECP256K1_GY = BigInt('0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8');

// GLV Endomorphism constants
// beta in F_p such that beta^3 = 1 (mod p) and beta != 1
export const GLV_BETA = BigInt('0x7AE96A2B657C07106E64479EAC3434E99CF0497512F58995C1396C28719501EE');
// lambda in F_n such that lambda^3 = 1 (mod n) and lambda != 1
// phi(P) = (beta * x mod p, y) == [lambda] * P
export const GLV_LAMBDA = BigInt('0x5363AD4CC05C30E0A5261C028812645A122E22EA20816678DF02967C1B23BD72');

// GLV Basis vectors for scalar decomposition k = k1 + k2 * lambda (mod n)
// |k1|, |k2| < sqrt(n) ~ 2^128
export const GLV_A1 = BigInt('0x3086D221A7D46BCDE86C90E49284EB15');
export const GLV_B1 = -BigInt('0xE4437ED6010E88286F547FA90ABFE4C3');
export const GLV_A2 = BigInt('0x114CA50F7B8E1A3617E45A9462E8B96AC');
export const GLV_B2 = BigInt('0x3086D221A7D46BCDE86C90E49284EB15');

export interface AffinePoint {
  x: bigint;
  y: bigint;
  infinity: boolean;
}

export interface JacobianPoint {
  X: bigint;
  Y: bigint;
  Z: bigint;
  infinity: boolean;
}

export const G_POINT: AffinePoint = {
  x: SECP256K1_GX,
  y: SECP256K1_GY,
  infinity: false,
};

export const INFINITY_POINT: AffinePoint = {
  x: 0n,
  y: 0n,
  infinity: true,
};

/**
 * Standard positive modulo
 */
export function mod(a: bigint, m: bigint): bigint {
  const result = a % m;
  return result >= 0n ? result : result + m;
}

/**
 * Extended Euclidean Algorithm for modular inverse
 */
export function modInverse(a: bigint, m: bigint): bigint {
  let [oldR, r] = [mod(a, m), m];
  let [oldS, s] = [1n, 0n];

  while (r !== 0n) {
    const quotient = oldR / r;
    [oldR, r] = [r, oldR - quotient * r];
    [oldS, s] = [s, oldS - quotient * s];
  }

  if (oldR > 1n) {
    throw new Error(`Inverse does not exist for ${a} mod ${m}`);
  }

  return mod(oldS, m);
}

/**
 * Modular exponentiation (base^exp mod m)
 */
export function modPow(base: bigint, exp: bigint, m: bigint): bigint {
  let res = 1n;
  let b = mod(base, m);
  let e = exp;
  while (e > 0n) {
    if (e & 1n) res = mod(res * b, m);
    b = mod(b * b, m);
    e >>= 1n;
  }
  return res;
}

/**
 * Verify if point is on secp256k1: y^2 = x^3 + 7 (mod p)
 */
export function isOnCurve(pt: AffinePoint): boolean {
  if (pt.infinity) return true;
  const lhs = mod(pt.y * pt.y, SECP256K1_P);
  const rhs = mod(pt.x * pt.x * pt.x + SECP256K1_B, SECP256K1_P);
  return lhs === rhs;
}

/**
 * Point addition on secp256k1
 */
export function pointAdd(P: AffinePoint, Q: AffinePoint): AffinePoint {
  if (P.infinity) return Q;
  if (Q.infinity) return P;

  if (P.x === Q.x) {
    if (mod(P.y + Q.y, SECP256K1_P) === 0n) {
      return INFINITY_POINT;
    }
    return pointDouble(P);
  }

  const num = mod(Q.y - P.y, SECP256K1_P);
  const den = mod(Q.x - P.x, SECP256K1_P);
  const lambda = mod(num * modInverse(den, SECP256K1_P), SECP256K1_P);

  const x3 = mod(lambda * lambda - P.x - Q.x, SECP256K1_P);
  const y3 = mod(lambda * (P.x - x3) - P.y, SECP256K1_P);

  return { x: x3, y: y3, infinity: false };
}

/**
 * Point doubling on secp256k1: P + P
 */
export function pointDouble(P: AffinePoint): AffinePoint {
  if (P.infinity || P.y === 0n) return INFINITY_POINT;

  // lambda = (3 * x^2 + a) / (2 * y) = 3 * x^2 / (2 * y)
  const num = mod(3n * P.x * P.x, SECP256K1_P);
  const den = mod(2n * P.y, SECP256K1_P);
  const lambda = mod(num * modInverse(den, SECP256K1_P), SECP256K1_P);

  const x3 = mod(lambda * lambda - 2n * P.x, SECP256K1_P);
  const y3 = mod(lambda * (P.x - x3) - P.y, SECP256K1_P);

  return { x: x3, y: y3, infinity: false };
}

/**
 * Point negation: -P = (x, -y mod p)
 */
export function pointNegate(P: AffinePoint): AffinePoint {
  if (P.infinity) return P;
  return { x: P.x, y: mod(-P.y, SECP256K1_P), infinity: false };
}

/**
 * Scalar multiplication k * P using double-and-add
 */
export function scalarMultiply(k: bigint, P: AffinePoint = G_POINT): AffinePoint {
  const scalar = mod(k, SECP256K1_N);
  if (scalar === 0n || P.infinity) return INFINITY_POINT;

  let result: AffinePoint = INFINITY_POINT;
  let current: AffinePoint = P;
  let remaining = scalar;

  while (remaining > 0n) {
    if (remaining & 1n) {
      result = pointAdd(result, current);
    }
    current = pointDouble(current);
    remaining >>= 1n;
  }

  return result;
}

/**
 * GLV Endomorphism phi(P):
 * phi(x, y) = (beta * x mod p, y)
 * Mathematically equivalent to [lambda] * P mod n
 */
export function glvEndomorphism(P: AffinePoint): AffinePoint {
  if (P.infinity) return P;
  const newX = mod(P.x * GLV_BETA, SECP256K1_P);
  return { x: newX, y: P.y, infinity: false };
}

/**
 * Convert Affine to Jacobian:
 * (x, y) -> (x * Z^2, y * Z^3, Z) for any Z in F_p*
 */
export function affineToJacobian(P: AffinePoint, Z: bigint = 1n): JacobianPoint {
  if (P.infinity) return { X: 1n, Y: 1n, Z: 0n, infinity: true };
  const zMod = mod(Z, SECP256K1_P);
  if (zMod === 0n) throw new Error('Z cannot be 0 for affine point');

  const z2 = mod(zMod * zMod, SECP256K1_P);
  const z3 = mod(z2 * zMod, SECP256K1_P);
  const X = mod(P.x * z2, SECP256K1_P);
  const Y = mod(P.y * z3, SECP256K1_P);

  return { X, Y, Z: zMod, infinity: false };
}

/**
 * Convert Jacobian to Affine:
 * (X, Y, Z) -> (X / Z^2, Y / Z^3)
 */
export function jacobianToAffine(jp: JacobianPoint): AffinePoint {
  if (jp.infinity || jp.Z === 0n) return INFINITY_POINT;
  const zInv = modInverse(jp.Z, SECP256K1_P);
  const zInv2 = mod(zInv * zInv, SECP256K1_P);
  const zInv3 = mod(zInv2 * zInv, SECP256K1_P);

  const x = mod(jp.X * zInv2, SECP256K1_P);
  const y = mod(jp.Y * zInv3, SECP256K1_P);

  return { x, y, infinity: false };
}

/**
 * Check Jacobian curve equation: Y^2 = X^3 + 7 * Z^6 (mod p)
 */
export function isJacobianOnCurve(jp: JacobianPoint): boolean {
  if (jp.infinity) return true;
  const lhs = mod(jp.Y * jp.Y, SECP256K1_P);
  const z2 = mod(jp.Z * jp.Z, SECP256K1_P);
  const z6 = mod(z2 * z2 * z2, SECP256K1_P);
  const rhs = mod(jp.X * jp.X * jp.X + 7n * z6, SECP256K1_P);
  return lhs === rhs;
}

/**
 * GLV 2D Scalar Decomposition:
 * Decomposes k = k1 + k2 * lambda (mod n)
 * Using Babai rounding approximation on the standard secp256k1 lattice
 */
export function glvDecomposeScalar(k: bigint): { k1: bigint; k2: bigint; isValid: boolean } {
  const kMod = mod(k, SECP256K1_N);
  
  // Determinant is N
  // Babai rounding coefficients:
  // c1 = round(k * b2 / n)
  // c2 = round(-k * b1 / n)
  // Standard secp256k1 constants (with proper precision):
  // k1 = k - (c1*a1 + c2*a2)
  // k2 = -(c1*b1 + c2*b2)
  // For precise BigInt math:
  const b1 = BigInt('0x3086D221A7D46BCDE86C90E49284EB15');
  const b2 = BigInt('0xE4437ED6010E88286F547FA90ABFE4C3'); // absolute value
  const a1 = BigInt('0x3086D221A7D46BCDE86C90E49284EB15');
  const a2 = BigInt('0x114CA50F7B8E1A3617E45A9462E8B96AC');

  // Compute c1, c2 with rounding (add n/2 before division)
  const halfN = SECP256K1_N / 2n;
  const c1 = (kMod * b2 + halfN) / SECP256K1_N;
  const c2 = (kMod * b1 + halfN) / SECP256K1_N;

  let k1 = kMod - (c1 * a1 + c2 * a2);
  let k2 = -(c1 * (-b1) + c2 * b2);

  // Bring within modulo n equivalence
  const check = mod(k1 + k2 * GLV_LAMBDA, SECP256K1_N);
  const isValid = check === kMod;

  return { k1, k2, isValid };
}

/**
 * Montgomery Step Invariant Evaluation:
 * For points P_{i+1} = P_i + S, P_{i-1} = P_i - S:
 * On y^2 = x^3 + b,
 * (x(P_{i+1}) + x(P_{i-1})) * (x(P_i) - x(S))^2 = 2 * (x(P_i) + x(S)) * x(P_i) * x(S) + 4 * b (mod p)
 */
export function verifyMontgomeryAdditiveInvariant(
  P_plus: AffinePoint,
  P_minus: AffinePoint,
  P_curr: AffinePoint,
  S: AffinePoint
): { lhs: bigint; rhs: bigint; residual: bigint; satisfied: boolean } {
  if (P_plus.infinity || P_minus.infinity || P_curr.infinity || S.infinity) {
    return { lhs: 0n, rhs: 0n, residual: 0n, satisfied: true };
  }

  const dx = mod(P_curr.x - S.x, SECP256K1_P);
  const dx2 = mod(dx * dx, SECP256K1_P);

  const sumX = mod(P_plus.x + P_minus.x, SECP256K1_P);
  const lhs = mod(sumX * dx2, SECP256K1_P);

  const prodX = mod(P_curr.x * S.x, SECP256K1_P);
  const sumCurrS = mod(P_curr.x + S.x, SECP256K1_P);
  const rhs = mod(2n * sumCurrS * prodX + 4n * SECP256K1_B, SECP256K1_P);

  const residual = mod(lhs - rhs, SECP256K1_P);

  return {
    lhs,
    rhs,
    residual,
    satisfied: residual === 0n,
  };
}

/**
 * Montgomery Multiplicative Invariant:
 * x(P_{i+1}) * x(P_{i-1}) * (x(P_i) - x(S))^2 = (x(P_i) * x(S))^2 - 4 * b * (x(P_i) + x(S)) (mod p)
 */
export function verifyMontgomeryMultiplicativeInvariant(
  P_plus: AffinePoint,
  P_minus: AffinePoint,
  P_curr: AffinePoint,
  S: AffinePoint
): { lhs: bigint; rhs: bigint; residual: bigint; satisfied: boolean } {
  if (P_plus.infinity || P_minus.infinity || P_curr.infinity || S.infinity) {
    return { lhs: 0n, rhs: 0n, residual: 0n, satisfied: true };
  }

  const dx = mod(P_curr.x - S.x, SECP256K1_P);
  const dx2 = mod(dx * dx, SECP256K1_P);

  const prodX_pm = mod(P_plus.x * P_minus.x, SECP256K1_P);
  const lhs = mod(prodX_pm * dx2, SECP256K1_P);

  const prodX = mod(P_curr.x * S.x, SECP256K1_P);
  const sumCurrS = mod(P_curr.x + S.x, SECP256K1_P);
  const rhs = mod(prodX * prodX - 4n * SECP256K1_B * sumCurrS, SECP256K1_P);

  const residual = mod(lhs - rhs, SECP256K1_P);

  return {
    lhs,
    rhs,
    residual,
    satisfied: residual === 0n,
  };
}

/**
 * Format BigInt as 0x hex string padded to 64 chars
 */
export function toHex256(val: bigint): string {
  const hex = mod(val, SECP256K1_P).toString(16);
  return '0x' + hex.padStart(64, '0');
}

/**
 * Format short hex preview
 */
export function toShortHex(val: bigint): string {
  const full = mod(val, SECP256K1_P).toString(16).padStart(64, '0');
  return `0x${full.slice(0, 8)}...${full.slice(-8)}`;
}
