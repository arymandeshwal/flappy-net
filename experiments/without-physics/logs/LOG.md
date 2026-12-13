# Log

Written automatically after every run. Do not edit.

| Version | Run | Courses | Passed | Average pipes |
|---|---|---|---|---|
| p00 | 1 | 0-999 | 0 / 1000 | 0 |
| p01 | 2 | 0-999 | 0 / 1000 | 0 |
| p02 | 3 | 0-999 | 0 / 1000 | 1.78 |
| p03 | 4 | 0-999 | 1000 / 1000 | 100 |
| p03 | 5 | 2000000-2099999 | 99843 / 100000 | 99.91 |
| p04 | 6 | 2000000-2099999 | 99902 / 100000 | 99.95 |
| p04 | 7 | 2000000-2099999 | 99902 / 100000 | 99.95 |
| p05 | 8 | 2000000-2099999 | 99955 / 100000 | 99.98 |
| p06 | 9 | 2000000-2099999 | 100000 / 100000 | 100 |
| p06 | 10 | 3000000-3999999 | 999932 / 1000000 | 99.9967 |
| p07 | 11 | 3000000-3999999 | 983128 / 1000000 | 99.1634 |
| p08 | 12 | 3000000-3999999 | 999971 / 1000000 | 99.9989 |
| p09 | 13 | 3000000-3999999 | 999689 / 1000000 | 99.9849 |
| p10 | 14 | 3000000-3999999 | 967726 / 1000000 | 98.378 |
| p11 | 15 | 3000000-3999999 | 999979 / 1000000 | 99.999 |
| p12 | 16 | 3000000-3999999 | 1000000 / 1000000 | 100 |

## p00

**Why:** Starting point: exact copy of v00

- + input distance
- + input heightDiff
- + neuron h1 (tanh, bias -0.19)
- + connection distance → h1 (weight -0.16)
- + connection heightDiff → h1 (weight -0.14)
- + neuron h2 (tanh, bias 0.15)
- + connection distance → h2 (weight -0.14)
- + connection heightDiff → h2 (weight -0.08)
- + neuron h3 (tanh, bias -0.15)
- + connection distance → h3 (weight 0.1)
- + connection heightDiff → h3 (weight -0.32)
- + neuron h4 (tanh, bias -0.27)
- + connection distance → h4 (weight 0.23)
- + connection heightDiff → h4 (weight -0.44)
- + neuron flap (linear, bias -0.46)
- + connection h1 → flap (weight -0.2)
- + connection h2 → flap (weight -0.15)
- + connection h3 → flap (weight 0.43)
- + connection h4 → flap (weight -0.32)

**Run 1** (2026-12-13 18:01 UTC, courses 0-999): 0 / 1000 passed, average 0 pipes

- 1000 × floor

## p01

**Why:** Baseline: one linear neuron, flap whenever the bird is below the gap middle (heightDiff > 0).

- − neuron h1 (tanh, bias -0.19)
- − connection distance → h1 (weight -0.16)
- − connection heightDiff → h1 (weight -0.14)
- − neuron h2 (tanh, bias 0.15)
- − connection distance → h2 (weight -0.14)
- − connection heightDiff → h2 (weight -0.08)
- − neuron h3 (tanh, bias -0.15)
- − connection distance → h3 (weight 0.1)
- − connection heightDiff → h3 (weight -0.32)
- − neuron h4 (tanh, bias -0.27)
- − connection distance → h4 (weight 0.23)
- − connection heightDiff → h4 (weight -0.44)
- bias flap: -0.46 → 0
- − connection h1 → flap (weight -0.2)
- − connection h2 → flap (weight -0.15)
- − connection h3 → flap (weight 0.43)
- − connection h4 → flap (weight -0.32)
- + connection heightDiff → flap (weight 1)

**Run 2** (2026-12-13 18:17 UTC, courses 0-999): 0 / 1000 passed, average 0 pipes

- 624 × top pipe, inside (first pipe)
- 273 × top pipe, front edge (first pipe)
- 103 × top pipe, on the way out (first pipe)

## p02

**Why:** Lower the flap threshold: flap only when heightDiff > 0.1, since every bird overshot into the top pipe.

- bias flap: 0 → -0.1

**Run 3** (2026-12-13 18:17 UTC, courses 0-999): 0 / 1000 passed, average 1.78 pipes

- 182 × top pipe, inside (first pipe)
- 165 × top pipe, inside (gap at similar height)
- 130 × top pipe, on the way out (first pipe)
- 123 × top pipe, inside (gap was higher than the last)
- 109 × top pipe, inside (gap was lower than the last)
- 83 × top pipe, front edge (gap at similar height)
- 44 × top pipe, on the way out (gap at similar height)
- 41 × top pipe, on the way out (gap was lower than the last)
- 36 × top pipe, front edge (gap was lower than the last)
- 31 × top pipe, front edge (first pipe)
- 30 × top pipe, front edge (gap was higher than the last)
- 26 × top pipe, on the way out (gap was higher than the last)

## p03

**Why:** Lower the flap threshold again (heightDiff > 0.2), because all crashes are still top pipe.

- bias flap: -0.1 → -0.2

**Run 4** (2026-12-13 18:17 UTC, courses 0-999): 1000 / 1000 passed, average 100 pipes


**Run 5** (2026-12-13 18:25 UTC, courses 2000000-2099999): 99843 / 100000 passed, average 99.91 pipes

- 157 × top pipe, front edge (gap was lower than the last)

## p04

**Why:** Raise flap threshold from 0.2 to 0.22: all crashes are top pipe, so flap slightly lower

- bias flap: -0.2 → -0.22

**Run 6** (2026-12-13 18:27 UTC, courses 2000000-2099999): 99902 / 100000 passed, average 99.95 pipes

- 98 × top pipe, front edge (gap was lower than the last)

**Run 7** (2026-12-13 18:29 UTC, courses 2000000-2099999): 99902 / 100000 passed, average 99.95 pipes

- 98 × top pipe, front edge (gap was lower than the last)

## p05

**Why:** Lower the flap point from 0.22 to 0.25: top-pipe crashes fell and there are still no bottom-pipe crashes, so continue in the same direction.

- bias flap: -0.22 → -0.25

**Run 8** (2026-12-13 18:29 UTC, courses 2000000-2099999): 99955 / 100000 passed, average 99.98 pipes

- 45 × top pipe, front edge (gap was lower than the last)

## p06

**Why:** Lower the flap point from 0.25 to 0.29: top-pipe crashes keep falling with no bottom-pipe crashes, so look for the other limit.

- bias flap: -0.25 → -0.29

**Run 9** (2026-12-13 18:30 UTC, courses 2000000-2099999): 100000 / 100000 passed, average 100 pipes


**Run 10** (2026-12-13 18:50 UTC, courses 3000000-3999999): 999932 / 1000000 passed, average 99.9967 pipes

- 68 × top pipe, front edge (gap was lower than the last)

## p07

**Why:** Raise the flap threshold from 0.29 to 0.32: all crashes are top pipe, and a higher threshold makes the bird fly lower in the gap.

- bias flap: -0.29 → -0.32

**Run 11** (2026-12-13 18:53 UTC, courses 3000000-3999999): 983128 / 1000000 passed, average 99.1634 pipes

- 9558 × bottom pipe, inside (gap was lower than the last)
- 7312 × bottom pipe, front edge (gap was lower than the last)
- 2 × top pipe, front edge (gap was lower than the last)

## p08

**Why:** Lower the flap threshold from 0.32 to 0.30: 0.32 caused many bottom pipe crashes while 0.29 had none, so this looks for the point where they start.

- bias flap: -0.32 → -0.3

**Run 12** (2026-12-13 18:54 UTC, courses 3000000-3999999): 999971 / 1000000 passed, average 99.9989 pipes

- 29 × top pipe, front edge (gap was lower than the last)

## p09

**Why:** Raise the flap threshold from 0.30 to 0.308: 0.30 still has only top pipe crashes, so there may be room to go lower in the gap before bottom pipe crashes start.

- bias flap: -0.3 → -0.308

**Run 13** (2026-12-13 18:54 UTC, courses 3000000-3999999): 999689 / 1000000 passed, average 99.9849 pipes

- 210 × bottom pipe, inside (gap was lower than the last)
- 86 × bottom pipe, front edge (gap was lower than the last)
- 15 × top pipe, front edge (gap was lower than the last)

## p10

**Why:** Make the threshold depend on distance: 0.30 + 0.03 * distance. This keeps the safe 0.30 near the end of the gap and lets the bird fly lower while the gap is further away, to reduce top pipe crashes.

- bias flap: -0.308 → -0.3
- + connection distance → flap (weight -0.03)

**Run 14** (2026-12-13 18:55 UTC, courses 3000000-3999999): 967726 / 1000000 passed, average 98.378 pipes

- 17305 × bottom pipe, front edge (gap was lower than the last)
- 14945 × bottom pipe, inside (gap was lower than the last)
- 24 × top pipe, front edge (gap was lower than the last)

## p11

**Why:** Reverse the distance slope: threshold 0.31 - 0.03 * distance. Flying lower at far distance caused bottom pipe crashes, so fly higher on approach and lower near the end of the gap.

- bias flap: -0.3 → -0.31
- weight distance → flap: -0.03 → 0.03

**Run 15** (2026-12-13 18:56 UTC, courses 3000000-3999999): 999979 / 1000000 passed, average 99.999 pipes

- 21 × top pipe, front edge (gap was lower than the last)

## p12

**Why:** Steepen the distance slope: threshold 0.325 - 0.07 * distance. The reversed slope cut top pipe crashes with no bottom pipe crashes, so go further in the same direction.

- bias flap: -0.31 → -0.325
- weight distance → flap: 0.03 → 0.07

**Run 16** (2026-12-13 18:56 UTC, courses 3000000-3999999): 1000000 / 1000000 passed, average 100 pipes

