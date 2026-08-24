/**
 * Dynamic Time Warping distance between two integer sequences, normalized by
 * path length so sequences of different lengths remain comparable. Lower is
 * more similar. DTW tolerates tempo differences between the hummed query and
 * the reference melody, unlike a plain element-wise distance.
 */
export function dtwDistance(a: number[], b: number[]): number {
  if (a.length === 0 || b.length === 0) return Infinity;

  const n = a.length;
  const m = b.length;
  const cost: number[][] = Array.from({ length: n + 1 }, () =>
    new Array<number>(m + 1).fill(Infinity)
  );
  cost[0][0] = 0;

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const d = Math.abs(a[i - 1] - b[j - 1]);
      cost[i][j] = d + Math.min(cost[i - 1][j], cost[i][j - 1], cost[i - 1][j - 1]);
    }
  }

  return cost[n][m] / Math.max(n, m);
}
