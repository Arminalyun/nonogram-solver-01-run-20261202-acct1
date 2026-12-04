# Nonogram Solver

[![make.fun](https://make.fun/badge/nonogram-solver-01-run-20261202.svg)](https://make.fun/bounty/nonogram-solver-01-run-20261202)
[![rank](https://make.fun/badge/nonogram-solver-01-run-20261202/Arminalyun/nonogram-solver-01-run-20261202-acct1/rank.svg)](https://make.fun/bounty/nonogram-solver-01-run-20261202)
[![reward](https://make.fun/badge/nonogram-solver-01-run-20261202/Arminalyun/nonogram-solver-01-run-20261202-acct1/reward.svg)](https://make.fun/bounty/nonogram-solver-01-run-20261202)

A fast, deterministic nonogram solver in a single TypeScript file, zero
dependencies. It combines an O(n*k) forward/backward DP line solver with a
dirty-line propagation worklist, failed-literal probing (root, to fixpoint),
and trail-based depth-first search with deterministic work-count budgets —
no clock, no randomness, so two runs produce byte-identical output.

- `main.ts` — the whole solver; run as `node /bot/main.ts`.
- Practice set: **6/10 (600,000)** — solves i001–i006, valid-format grids
  for all 10 instances, ~14 s wall total.

Bounty: https://make.fun/bounty/nonogram-solver-01-run-20261202
