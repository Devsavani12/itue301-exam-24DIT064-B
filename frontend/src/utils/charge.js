export function calculateCharge(weightKg, serviceType = 'standard') {
  const numericWeight = Number(weightKg);
  if (!Number.isFinite(numericWeight) || numericWeight <= 0) {
    return 0;
  }
  const base = 50 + 20 * numericWeight;
  const multiplier = serviceType === 'express' ? 1.5 : 1;
  return Math.round(base * multiplier);
}
