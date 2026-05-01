export function nextSeed(seed: number): number {
  return (seed * 1664525 + 1013904223) >>> 0;
}

export function randomFromSeed(seed: number): { value: number; seed: number } {
  const next = nextSeed(seed);
  return {
    seed: next,
    value: next / 0xffffffff
  };
}
