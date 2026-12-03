export type NutritionBasis = 'package' | '100g';
export type NutritionLabel = {
  name: string;
  packageGrams: number;
  proteinGrams: number;
  sugarGrams: number;
  priceWon: number;
  basis: NutritionBasis;
};
export type NutritionComparison = {
  name: string;
  packageGrams: number;
  priceWon: number;
  proteinPer100g: number;
  sugarPer100g: number;
  proteinPer1000Won: number;
};
export function nutritionFromLabel(input: NutritionLabel): NutritionComparison;
