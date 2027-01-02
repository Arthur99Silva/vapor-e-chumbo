// Níveis de qualidade e o que está valendo.
export let q = {msaa: 4, bloom: true, sm: 2048, pr: 1.5, n: 2};

export const poeQ = v => {
  q = v;
};

export const Q = [
  {msaa: 0, bloom: false, sm: 1024, pr: 0.8, n: 0},
  {msaa: 2, bloom: true, sm: 2048, pr: 1, n: 1},
  {msaa: 4, bloom: true, sm: 3072, pr: 1.5, n: 2},
];
