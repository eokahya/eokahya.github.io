// Public aggregate counts only. See docs/SOURCES.md for the fixed revision and denominators.
export const pilotRevision = '60ef1ddc27e1381ec160b9a2f22511ad9b1d77a7';
export const seeds = [17, 29, 43];
export const angles = [0, 90, 180, 270];
export const originals = 2000;
export const views = originals * angles.length;

// Primary correct counts per seed, reconstructed from per_run.csv (pilot_soft07_acc).
export const arms = [
  { id: 'U', params: 182956, correct: [7316, 7262, 7312] },
  { id: 'S', params: 182956, correct: [7657, 7649, 7662] },
  { id: 'Cwide', params: 183177, correct: [7667, 7674, 7726] },
  { id: 'Baux', params: 182110, correct: [7574, 7556, 7560] },
  { id: 'Bplain', params: 181658, correct: [7552, 7511, 7531] },
  { id: 'Csmall', params: 121486, correct: [7625, 7621, 7670] },
];

// Rows = actual rotation, columns = S expert. Each entry sums the correct
// predictions of one expert over the same 2,000 originals in three runs.
// This diagnostic comes from expert_by_transform_acc, before mixing scores.
export const byAngle = [
  [5787, 1401, 1907, 1501],
  [1301, 5793, 1507, 1826],
  [1971, 1421, 5799, 1581],
  [1476, 1996, 1261, 5785],
];

export function mean(correct: number[]) {
  return correct.reduce((sum, count) => sum + count, 0) / correct.length;
}

export const papers = [
  {
    year: 1991, venue: 'Neural Computation 3(1)',
    title: 'Adaptive Mixtures of Local Experts',
    by: 'R. A. Jacobs, M. I. Jordan, S. J. Nowlan & G. E. Hinton',
    url: 'https://www.cs.toronto.edu/~hinton/absps/jjnh91.pdf',
  },
  {
    year: 2016, venue: 'ICML',
    title: 'Group Equivariant Convolutional Networks',
    by: 'T. Cohen & M. Welling',
    url: 'https://proceedings.mlr.press/v48/cohenc16.html',
  },
  {
    year: 2017, venue: 'ICLR',
    title: 'Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer',
    by: 'N. Shazeer, A. Mirhoseini, K. Maziarz, A. Davis, Q. Le, G. Hinton & J. Dean',
    url: 'https://arxiv.org/abs/1701.06538',
  },
  {
    year: 2023, venue: 'ICML',
    title: 'Equivariance with Learned Canonicalization Functions',
    by: 'S.-O. Kaba, A. K. Mondal, Y. Zhang, Y. Bengio & S. Ravanbakhsh',
    url: 'https://proceedings.mlr.press/v202/kaba23a.html',
  },
];
