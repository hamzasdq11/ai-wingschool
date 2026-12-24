// The learning part of Model Studio: a one-layer neural network (softmax
// regression) trained in the browser. Small on purpose: a class of forty can
// train it on old school PCs in a blink, and because it is linear every
// prediction can be explained exactly, input by input.

/** Sparse vector: feature ids and their values. */
export type Features = { ids: number[]; values: number[] };

export type Net = {
  classes: number;
  weights: Float32Array[];
  bias: Float32Array;
};

export type Sample = { x: Features; y: number };
export type History = { accuracy: number[]; loss: number[] };

function forward(net: Net, x: Features, out: Float64Array): void {
  const { ids, values } = x;
  let max = -Infinity;
  for (let c = 0; c < net.classes; c++) {
    let s = net.bias[c];
    const w = net.weights[c];
    for (let i = 0; i < ids.length; i++) s += w[ids[i]] * values[i];
    out[c] = s;
    if (s > max) max = s;
  }
  let sum = 0;
  for (let c = 0; c < net.classes; c++) sum += out[c] = Math.exp(out[c] - max);
  for (let c = 0; c < net.classes; c++) out[c] /= sum;
}

/** Probability of each answer; they add up to 1. */
export function predict(net: Net, x: Features): number[] {
  const out = new Float64Array(net.classes);
  forward(net, x, out);
  return Array.from(out);
}

export type TrainOptions = {
  epochs?: number;
  rate?: number;
  /** Pulls weights toward zero so rare features don't dominate. */
  decay?: number;
};

/**
 * Full-batch gradient descent. Classes are partly re-weighted so one answer
 * with a few more examples doesn't win by default, but a badly unbalanced set
 * still leans. That is worth seeing in class, so it isn't corrected fully.
 */
export function train(
  samples: Sample[],
  classes: number,
  dims: number,
  options: TrainOptions = {},
): { net: Net; history: History } {
  const { epochs = 160, rate = 1.2, decay = 0.0015 } = options;
  const net: Net = {
    classes,
    weights: Array.from({ length: classes }, () => new Float32Array(dims)),
    bias: new Float32Array(classes),
  };
  const history: History = { accuracy: [], loss: [] };
  if (samples.length === 0) return { net, history };

  const counts = new Array<number>(classes).fill(0);
  for (const s of samples) counts[s.y]++;
  const present = counts.filter((c) => c > 0).length;
  const weightOf = counts.map((c) => (c ? Math.sqrt(samples.length / (present * c)) : 0));
  let total = 0;
  for (const s of samples) total += weightOf[s.y];

  const grads = Array.from({ length: classes }, () => new Float32Array(dims));
  const gradBias = new Float64Array(classes);
  const p = new Float64Array(classes);

  for (let e = 0; e < epochs; e++) {
    for (const g of grads) g.fill(0);
    gradBias.fill(0);
    let loss = 0;
    let right = 0;
    for (const s of samples) {
      forward(net, s.x, p);
      const w = weightOf[s.y] / total;
      loss -= w * Math.log(Math.max(p[s.y], 1e-9));
      let best = 0;
      for (let c = 1; c < classes; c++) if (p[c] > p[best]) best = c;
      if (best === s.y) right++;
      const { ids, values } = s.x;
      for (let c = 0; c < classes; c++) {
        const err = (p[c] - (c === s.y ? 1 : 0)) * w;
        gradBias[c] += err;
        const g = grads[c];
        for (let i = 0; i < ids.length; i++) g[ids[i]] += err * values[i];
      }
    }
    for (let c = 0; c < classes; c++) {
      if (!counts[c]) {
        net.bias[c] = -20; // nothing taught for this answer: never pick it
        continue;
      }
      net.bias[c] -= rate * 0.25 * gradBias[c];
      const w = net.weights[c];
      const g = grads[c];
      for (let i = 0; i < dims; i++) w[i] -= rate * (g[i] + decay * w[i]);
    }
    history.accuracy.push(right / samples.length);
    history.loss.push(loss);
  }
  return { net, history };
}

/** How much each input pushed the answer toward `label`, compared with the
 *  average push across all answers. */
export function contributions(net: Net, x: Features, label: number): Map<number, number> {
  const out = new Map<number, number>();
  x.ids.forEach((f, i) => {
    let mean = 0;
    for (let c = 0; c < net.classes; c++) mean += net.weights[c][f] / net.classes;
    out.set(f, (net.weights[label][f] - mean) * x.values[i]);
  });
  return out;
}

export function argmax(values: number[]): number {
  let best = 0;
  for (let i = 1; i < values.length; i++) if (values[i] > values[best]) best = i;
  return best;
}
