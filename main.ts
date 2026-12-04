// Nonogram solver: line DP + propagation + probing + DFS. Deterministic (work budgets only).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const MN = 72, MK = 40;
const fw = new Uint8Array((MK + 1) * (MN + 2)), bw = new Uint8Array((MK + 1) * (MN + 2));
const pF = new Int32Array(MN + 1), pE = new Int32Array(MN + 1), cE = new Uint8Array(MN), fM = new Int32Array(MN + 1);
const rO = new Int8Array(MN), cO = new Int8Array(MN);
function L(a, o, s, n, c, k, u) {
  for (let i = 0; i < n; i++) { const v = a[o + i * s]; pF[i + 1] = pF[i] + (v === 1 ? 1 : 0); pE[i + 1] = pE[i] + (v === 2 ? 1 : 0); }
  const W1 = n + 1, W2 = n + 2;
  for (let i = 0; i <= n; i++) fw[i] = pF[i] === 0 ? 1 : 0;
  for (let j = 1; j <= k; j++) fw[j * W1] = 0;
  for (let j = 1; j <= k; j++) {
    const l = c[j - 1], b = j * W1, q = (j - 1) * W1;
    for (let i = 1; i <= n; i++) {
      let ok = fw[b + i - 1] === 1 && a[o + (i - 1) * s] !== 1;
      const t = i - l;
      if (!ok && t >= 0 && pE[i] - pE[t] === 0) ok = j === 1 ? fw[t] === 1 : t >= 1 && a[o + (t - 1) * s] !== 1 && fw[q + t - 1] === 1;
      fw[b + i] = ok ? 1 : 0;
    }
  }
  if (fw[k * W1 + n] !== 1) return 0;
  for (let i = 0; i <= n; i++) bw[k * W2 + i] = pF[n] - pF[i] === 0 ? 1 : 0;
  for (let j = 0; j < k; j++) bw[j * W2 + n] = 0;
  for (let j = k - 1; j >= 0; j--) {
    const l = c[j], b = j * W2, q = (j + 1) * W2;
    for (let i = n - 1; i >= 0; i--) {
      let ok = a[o + i * s] !== 1 && bw[b + i + 1] === 1;
      const e = i + l;
      if (!ok && e <= n && pE[e] - pE[i] === 0) ok = j === k - 1 ? bw[k * W2 + e] === 1 : e < n && a[o + e * s] !== 1 && bw[q + e + 1] === 1;
      bw[b + i] = ok ? 1 : 0;
    }
  }
  for (let i = 0; i < n; i++) {
    if (a[o + i * s] === 1) { cE[i] = 0; continue; }
    let e = 0;
    for (let j = 0; j <= k; j++) if (fw[j * W1 + i] === 1 && bw[j * W2 + i + 1] === 1) { e = 1; break; }
    cE[i] = e;
  }
  fM.fill(0, 0, n + 1);
  for (let j = 0; j < k; j++) {
    const l = c[j], b = j * W1;
    for (let s2 = 0; s2 + l <= n; s2++) {
      if (pE[s2 + l] - pE[s2] !== 0) continue;
      const lf = j === 0 ? fw[s2] === 1 : s2 >= 1 && a[o + (s2 - 1) * s] !== 1 && fw[b + s2 - 1] === 1;
      if (!lf) continue;
      const e = s2 + l;
      const rt = j === k - 1 ? bw[k * W2 + e] === 1 : e < n && a[o + e * s] !== 1 && bw[(j + 1) * W2 + e + 1] === 1;
      if (!rt) continue;
      fM[s2]++; fM[e]--;
    }
  }
  let r = 0;
  for (let i = 0; i < n; i++) {
    r += fM[i];
    const f = r > 0, e = cE[i] === 1;
    if (!f && !e) return 0;
    u[i] = f && e ? 0 : f ? 1 : 2;
  }
  return 1;
}
function S(x, c, v) { x.g[c] = v; x.t[x.p++] = c; x.ru[(c / x.W) | 0]--; x.cu[c % x.W]--; }
function U(x, p) { while (x.p > p) { const c = x.t[--x.p]; x.g[c] = 0; x.ru[(c / x.W) | 0]++; x.cu[c % x.W]++; } }
function P(x, sR, sC) {
  const { W, H, g } = x, { rows, cols } = x.q;
  const rd = x.rd, cd = x.cd, qr = x.qr, qc = x.qc;
  rd.fill(0); cd.fill(0);
  let rh = 0, rt = 0, ch = 0, ct = 0;
  const pR = (y) => { if (!rd[y]) { rd[y] = 1; qr[rt++] = y; } };
  const pC = (v) => { if (!cd[v]) { cd[v] = 1; qc[ct++] = v; } };
  if (sR) for (const y of sR) pR(y); else for (let y = 0; y < H; y++) pR(y);
  if (sC) for (const v of sC) pC(v); else for (let v = 0; v < W; v++) pC(v);
  while (rh < rt || ch < ct) {
    while (rh < rt) {
      const y = qr[rh++]; rd[y] = 0;
      if (x.ru[y] === 0) continue;
      if (++x.w > x.b) { x.o = 1; return 1; }
      const b = y * W;
      if (!L(g, b, 1, W, rows[y], rows[y].length, rO)) return 0;
      for (let v = 0; v < W; v++) if (rO[v] !== g[b + v]) { S(x, b + v, rO[v]); pC(v); }
    }
    while (ch < ct) {
      const v = qc[ch++]; cd[v] = 0;
      if (x.cu[v] === 0) continue;
      if (++x.w > x.b) { x.o = 1; return 1; }
      if (!L(g, v, W, H, cols[v], cols[v].length, cO)) return 0;
      for (let y = 0; y < H; y++) if (cO[y] !== g[y * W + v]) { S(x, y * W + v, cO[y]); pR(y); }
    }
  }
  for (let i = 0; i < g.length; i++) if (g[i] === 0) return 1;
  return 2;
}
function T(x, c, v, I, V) {
  const p = x.p, W = x.W;
  S(x, c, v);
  const s = P(x, [(c / W) | 0], [c % W]);
  const n = x.p - p;
  for (let i = 0; i < n; i++) { const q = x.t[p + i]; I[i] = q; V[i] = x.g[q]; }
  U(x, p);
  return { s, n };
}
function A(x, I, V, n) { for (let i = 0; i < n; i++) if (x.g[I[i]] === 0) S(x, I[i], V[i]); }
function B(x) {
  const { g } = x, aI = x.aI, aV = x.aV, bI = x.bI, bV = x.bV;
  for (let q = 0; q < 50; q++) {
    let m = false;
    for (let c = 0; c < g.length; c++) {
      if (g[c] !== 0) continue;
      const A1 = T(x, c, 1, aI, aV);
      if (x.o) return -1;
      if (A1.s === 2) { A(x, aI, aV, A1.n); return 2; }
      const B1 = T(x, c, 2, bI, bV);
      if (x.o) return -1;
      if (B1.s === 2 && A1.s === 0) { A(x, bI, bV, B1.n); return 2; }
      if (A1.s === 0 && B1.s === 0) return 0;
      if (A1.s === 0) { A(x, bI, bV, B1.n); m = true; continue; }
      if (B1.s === 0) { A(x, aI, aV, A1.n); m = true; continue; }
      x.n++;
      for (let i = 0; i < B1.n; i++) { x.k[bI[i]] = x.n; x.kv[bI[i]] = bV[i]; }
      let ch = false;
      for (let i = 0; i < A1.n; i++) {
        const z = aI[i];
        if (g[z] === 0 && x.k[z] === x.n && x.kv[z] === aV[i]) { S(x, z, aV[i]); ch = true; }
      }
      if (ch) {
        const s = P(x);
        if (x.o) return -1;
        if (s === 0) return 0;
        if (s === 2) return 2;
        m = true;
      }
    }
    if (!m) return 1;
  }
  return 1;
}
function C(x) {
  const { W, H, g, ru, cu } = x;
  let n = 1 / 0, r = true, d = -1;
  for (let y = 0; y < H; y++) if (ru[y] > 0 && ru[y] < n) { n = ru[y]; r = true; d = y; }
  for (let v = 0; v < W; v++) if (cu[v] > 0 && cu[v] < n) { n = cu[v]; r = false; d = v; }
  if (d < 0) return -1;
  if (r) { const b = d * W; for (let v = 0; v < W; v++) if (g[b + v] === 0) return b + v; }
  else for (let y = 0; y < H; y++) if (g[y * W + d] === 0) return y * W + d;
  return -1;
}
function D(x, e, sR, sC) {
  x.d++;
  const p = x.p;
  const s = P(x, sR, sC);
  if (x.o) return -1;
  if (s === 0) { U(x, p); return 0; }
  if (s === 2) return 2;
  const c = C(x);
  if (c < 0) { U(x, p); return 0; }
  const y = (c / x.W) | 0, v = c % x.W;
  for (const z of [1, 2]) {
    const q = x.p;
    S(x, c, z);
    const r = D(x, e + 1, [y], [v]);
    if (r === 2) return 2;
    U(x, q);
    if (r === -1 || x.o) { U(x, p); return -1; }
  }
  U(x, p);
  return 0;
}
function V(q) {
  const W = q.width, H = q.height, N = W * H;
  const x = {
    q, W, H, g: new Int8Array(N), t: new Int32Array(N), p: 0,
    ru: new Int32Array(H).fill(W), cu: new Int32Array(W).fill(H),
    rd: new Uint8Array(H), cd: new Uint8Array(W),
    qr: new Int32Array(2 * N + H + W + 16), qc: new Int32Array(2 * N + H + W + 16),
    aI: new Int32Array(N), aV: new Int8Array(N), bI: new Int32Array(N), bV: new Int8Array(N),
    k: new Int32Array(N), kv: new Int8Array(N), n: 0,
    w: 0, d: 0, o: 0, b: N <= 1000 ? 50000 : N <= 2500 ? 200000 : 100000,
  };
  let s = false;
  const st = P(x);
  if (!x.o && st === 2) s = true;
  else if (!x.o && st === 1) {
    const pr = B(x);
    if (pr === 2) s = true;
    else if (pr === 1 && D(x, 0, [], []) === 2) s = true;
  }
  return { g: x.g, s, w: x.w, d: x.d, o: x.o === 1 };
}
function R(t) {
  const l = t.trim().split('\n');
  const [W, H] = l[0].split(' ').map(Number);
  const cl = (z) => (z.trim() === '0' ? [] : z.trim().split(/\s+/).map(Number));
  return { width: W, height: H, rows: l.slice(1, 1 + H).map(cl), cols: l.slice(1 + H, 1 + H + W).map(cl) };
}
function G(q, g) {
  const o = [];
  for (let y = 0; y < q.height; y++) {
    let r = '';
    for (let v = 0; v < q.width; v++) r += g[y * q.width + v] === 1 ? '#' : '.';
    o.push(r);
  }
  return o.join('\n') + '\n';
}
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
for (const id of readdirSync(I).sort()) {
  const q = R(readFileSync(join(I, id, 'puzzle.txt'), 'utf8'));
  const { g } = V(q);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), G(q, g));
}
