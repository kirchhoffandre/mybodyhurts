/** Which skull bone a point of the skull belongs to. */
export const SKULL = new Set([
  'os_frontale',
  'os_parietale',
  'os_temporale',
  'os_occipitale',
  'os_sphenoidale',
  'os_zygomaticum',
  'maxilla',
  'os_nasale',
  'os_lacrimale',
  'os_ethmoidale',
  'os_palatinum',
]);
export function skullBone(x, y, z) {
  if (y < 1.69 && x < 0.0085 && y > 1.672 && z > 0.066) return 'os_nasale';
  if (x < 0.0152 && y > 1.672 && y < 1.696 && z > 0.048 && z < 0.08)
    return z > 0.064 ? 'os_lacrimale' : 'os_ethmoidale';
  if (y < 1.66 && z > 0.012 && z < 0.036 && x < 0.022)
    return z > 0.022 && y < 1.65 && x < 0.011 ? 'os_palatinum' : 'os_sphenoidale';
  if (x > 0.031 && y < 1.694 && y > 1.655 && z > 0.024) return 'os_zygomaticum';
  if (y < 1.684 && z > 0.03 && x < 0.04)
    return z < 0.046 && y < 1.65 && x < 0.016 ? 'os_palatinum' : z < 0.05 && y > 1.668 ? 'os_sphenoidale' : 'maxilla';
  const cor = 0.026 - (y - 1.72) * 0.3;
  if (z > cor && y > 1.69 && !(x > 0.05 && y < 1.712 && z < 0.034)) return 'os_frontale';
  if (x > 0.036 && y < 1.716 && y > 1.668 && z > 0.012 && z < 0.04) return 'os_sphenoidale';
  if (x > 0.04 && y < 1.69 && z > -0.034 && z < 0.012) return 'os_temporale';
  if ((z < -0.05 - (y - 1.715) * 0.75 && y < 1.765) || (y < 1.658 && x < 0.036 && z < 0.012)) return 'os_occipitale';
  const sq = 1.722 - Math.max(0, Math.abs(z + 0.008) - 0.012) * 0.55;
  if (y < sq && x > 0.03) return 'os_temporale';
  if (y < 1.668) return z > 0 ? 'os_sphenoidale' : 'os_occipitale';
  return 'os_parietale';
}
export const SINGLE = new Set(['os_frontale', 'os_occipitale', 'os_sphenoidale', 'os_ethmoidale']);
