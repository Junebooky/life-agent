export function per100(amount, grams) {
  if (!Number.isFinite(amount) || amount < 0 || !Number.isFinite(grams) || grams <= 0) throw new RangeError('Invalid nutrition data');
  return amount / grams * 100;
}
export function proteinPer1000Won(protein, won) {
  if (!Number.isFinite(protein) || protein < 0 || !Number.isFinite(won) || won <= 0) throw new RangeError('Invalid price or protein');
  return protein / won * 1000;
}
export function measurementDelta(reference, candidate) {
  if (reference.length !== candidate.length || reference.some(x => !Number.isFinite(x) || x <= 0) || candidate.some(x => !Number.isFinite(x) || x <= 0)) throw new RangeError('Invalid measurements');
  return candidate.map((v,i) => Math.round((v-reference[i])*10)/10);
}
