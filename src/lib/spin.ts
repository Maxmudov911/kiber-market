export const SPIN_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export const SPIN_SEGMENTS = [
  { value: 5, weight: 35 },
  { value: 10, weight: 28 },
  { value: 20, weight: 20 },
  { value: 40, weight: 12 },
  { value: 70, weight: 4 },
  { value: 100, weight: 1 },
] as const;

export function pickSpinSegmentIndex(): number {
  const totalWeight = SPIN_SEGMENTS.reduce((sum, s) => sum + s.weight, 0);
  let roll = Math.random() * totalWeight;
  for (let i = 0; i < SPIN_SEGMENTS.length; i++) {
    roll -= SPIN_SEGMENTS[i].weight;
    if (roll <= 0) return i;
  }
  return SPIN_SEGMENTS.length - 1;
}

export function msUntilNextSpin(lastSpinAt: Date | null): number {
  if (!lastSpinAt) return 0;
  const elapsed = Date.now() - lastSpinAt.getTime();
  return Math.max(0, SPIN_COOLDOWN_MS - elapsed);
}
