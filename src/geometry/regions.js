import { state } from '../state.ts';
import { V, clamp } from './math.js';
import { E, S, W, armD, hd, hn, ht, legD, torsoD } from './body.js';
import { bust } from './figure.js';

export function region(X, y, z) {
  const x = Math.abs(X),
    side = X >= 0 ? 'l' : 'r',
    sd = (id, mid = 0.016) => [id, x < mid ? null : side];
  const dA = x > 0.09 && y > 0.6 ? armD(x, y, z) : 9,
    dL = y < 1.02 ? legD(x, y, z) : 9,
    dT = torsoD(x, y, z);
  if (
    y > 1.3 &&
    y < 1.385 &&
    Math.abs(z + 0.012) < 0.05 &&
    (dA < dT ? x < V.mix(S, E, (S[1] - y) / (S[1] - E[1]))[0] - 0.012 : x > 0.135)
  )
    return ['rAxil', side];
  if (dA < dT && dA < dL) {
    if (y < W[1] + 0.012) {
      const q = V.sub([x, y, z], W),
        a = V.dot(q, hd),
        b = V.dot(q, ht),
        c = V.dot(q, hn);
      if (a < 0.014) return ['rWrist', side];
      if (b > 0.036 && a > 0.03 && a < 0.12 && c > 0.002) return ['rThumb', side];
      return [a > 0.098 ? 'rFing' : c > 0.002 ? 'rPalm' : 'rHandB', side];
    }
    const ab = V.sub(E, S),
      t = V.dot(V.sub([x, y, z], S), ab) / V.dot(ab, ab),
      f = z > V.mix(S, E, clamp(t, 0, 1))[2];
    if (t < 0.42) return ['rShould', side];
    if (t < 0.9) return [f ? 'rArmF' : 'rArmB', side];
    const u = V.sub(W, E),
      s = V.dot(V.sub([x, y, z], E), u) / V.dot(u, u);
    if (s < 0.13) return [z > E[2] ? 'rElbF' : 'rElbB', side];
    if (s > 0.93) return ['rWrist', side];
    const c = V.mix(E, W, s),
      n = V.mix([0, 0, 1], hn, s);
    return [V.dot(V.sub([x, y, z], c), n) > 0 ? 'rForF' : 'rForB', side];
  }
  if (dL < dT || y < 0.84) {
    if (y < 0.125) {
      if (y < 0.008) return [z > 0.125 ? 'rToes' : z < -0.02 ? 'rHeel' : 'rSole', side];
      if (z > 0.128) return ['rToes', side];
      if (z < -0.034 && y < 0.075) return ['rHeel', side];
      if (y > 0.062 && z < 0.035) return ['rAnkle', side];
      return ['rFootT', side];
    }
    if (y < 0.45) return [z > -0.006 ? 'rShin' : 'rCalf', side];
    if (y < 0.555) return [z > -0.006 ? 'rKneeF' : 'rKneeB', side];
    if (y > 0.84) {
      if (z < -0.03) return ['rGlut', side];
      if (x > 0.13) return ['rHip', side];
      if (z > 0 && y > 0.875) return ['rGroin', side];
    }
    return [z > -0.004 ? 'rThF' : 'rThB', side];
  }
  if (y > 1.585 && !(z < -0.02 && y < 1.62)) {
    if (y > 1.775) return sd('rCrown');
    if (z < -0.05) return sd('rOcc');
    if (y > 1.712 && z > 0.03) return sd('rFore');
    if (x > 0.055 && y > 1.65) return y > 1.76 ? sd('rCrown') : ['rTemple', side];
    if (y < 1.612 || (x > 0.045 && y < 1.635)) return sd('rJaw');
    return sd('rFace');
  }
  if (y > 1.475 && x < 0.085)
    return z < -0.035 ? sd('rNeckB') : x < 0.032 && z > 0 ? ['rNeckF', null] : ['rNeckS', side];
  if (z < -0.012) {
    if (y > 1.455 && x > 0.12) return ['rShould', side];
    if (y > 1.15) return x < 0.034 ? ['rVert', null] : x > 0.142 ? ['rSideT', side] : ['rScap', side];
    if (y > 1.0) return x > 0.115 ? ['rFlank', side] : sd('rLumb', 0.02);
    if (y > 0.955 && x < 0.045) return ['rSac', null];
    return x > 0.145 ? ['rHip', side] : ['rGlut', side];
  }
  if (state.sex === 'f' && bust(x, y) > 0.03) return ['rBreast', side];
  if (y > 1.225) return x > 0.14 ? ['rSideT', side] : x < 0.02 ? ['rStern', null] : ['rChest', side];
  if (y > 1.115) return x > 0.088 ? ['rFlank', side] : sd('rEpi');
  if (y > 1.005) return x > 0.085 ? ['rFlank', side] : sd('rUmb');
  if (y < 0.905 && x < 0.05) return ['rUro', null];
  if (x > 0.135) return ['rHip', side];
  return x > 0.055 && y < 0.985 ? ['rGroin', side] : sd('rHypo');
}
