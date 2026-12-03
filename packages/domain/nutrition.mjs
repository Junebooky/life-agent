export function nutritionFromLabel({ name, packageGrams, proteinGrams, sugarGrams, priceWon, basis }) {
  if (typeof name !== 'string' || !name.trim()) throw new RangeError('name');
  if (!['package', '100g'].includes(basis)) throw new RangeError('basis');
  if (!Number.isFinite(packageGrams) || packageGrams <= 0) throw new RangeError('packageGrams');
  if (!Number.isSafeInteger(priceWon) || priceWon <= 0) throw new RangeError('priceWon');
  const basisGrams = basis === '100g' ? 100 : packageGrams;
  if (!Number.isFinite(proteinGrams) || proteinGrams < 0 || proteinGrams > basisGrams) throw new RangeError('proteinGrams');
  if (!Number.isFinite(sugarGrams) || sugarGrams < 0 || sugarGrams > basisGrams) throw new RangeError('sugarGrams');
  if (proteinGrams + sugarGrams > basisGrams) throw new RangeError('labelGrams');
  const proteinPer100g = proteinGrams / basisGrams * 100;
  const sugarPer100g = sugarGrams / basisGrams * 100;
  const proteinPer1000Won = proteinGrams * (packageGrams / basisGrams) / priceWon * 1000;
  if (![proteinPer100g, sugarPer100g, proteinPer1000Won].every(Number.isFinite)) {
    throw new RangeError('labelGrams');
  }
  return { name: name.trim(), packageGrams, priceWon, proteinPer100g, sugarPer100g, proteinPer1000Won };
}
