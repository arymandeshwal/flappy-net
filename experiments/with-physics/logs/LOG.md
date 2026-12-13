# Log

Written automatically by `npm run play`. Do not edit.

| Version | Run | Courses | Passed | Average pipes |
|---|---|---|---|---|
| v00 | 1 | 0-999 | 0 / 1000 | 0 |
| v01 | 2 | 0-999 | 1000 / 1000 | 100 |
| v02 | 3 | 0-999 | 1000 / 1000 | 100 |
| v02 | 4 | 1000-1999 | 1000 / 1000 | 100 |
| v03 | 5 | 0-999 | 1000 / 1000 | 100 |
| v04 | 6 | 0-999 | 1000 / 1000 | 100 |
| v05 | 7 | 0-999 | 1000 / 1000 | 100 |
| v05 | 8 | 2000-2999 | 1000 / 1000 | 100 |
| v06 | 9 | 0-999 | 1000 / 1000 | 100 |
| v06 | 10 | 2000-2999 | 1000 / 1000 | 100 |

## v00

**Why:** Starting point: small arbitrary weights, knows nothing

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

**Run 1** (2026-12-13 17:20 UTC, courses 0-999): 0 / 1000 passed, average 0 pipes

- 1000 × floor

## v01

**Why:** v00 never flapped. Made h4 a height detector that switches on 22px below the gap centre, and let it alone decide. A flap rises 57px with 45px of room each side, so the trigger must sit between 12 and 31px. Silenced h1, h2 and h3, which were noise.

- bias h4: -0.27 → -2.2
- weight distance → h4: 0.23 → 0
- weight heightDiff → h4: -0.44 → 10
- bias flap: -0.46 → 0
- weight h1 → flap: -0.2 → 0
- weight h2 → flap: -0.15 → 0
- weight h3 → flap: 0.43 → 0
- weight h4 → flap: -0.32 → 1

**Run 2** (2026-12-13 17:31 UTC, courses 0-999): 1000 / 1000 passed, average 100 pipes


## v02

**Why:** v01 passed these 1,000 courses but failed 14 of 10,000 extra ones: it flapped just before leaving a pipe and could not fall fast enough into a much lower gap. h1 now detects 'close to the exit' and makes it flap early (14px below centre). h2 detects 'last 2 frames' and stops it flapping (33px).

- bias h1: -0.19 → -43
- weight distance → h1: -0.16 → 200
- weight heightDiff → h1: -0.14 → 0
- bias h2: 0.15 → -13
- weight distance → h2: -0.14 → 200
- weight heightDiff → h2: -0.08 → 0
- bias flap: 0 → -0.4
- weight h1 → flap: 0 → -0.33
- weight h2 → flap: 0 → 0.73

**Run 3** (2026-12-13 17:32 UTC, courses 0-999): 1000 / 1000 passed, average 100 pipes


**Run 4** (2026-12-13 17:33 UTC, courses 1000-1999): 1000 / 1000 passed, average 100 pipes


## v03

**Why:** Make it smaller, step 1. Removed h3, which was switched off, and every connection with weight 0. Should fly exactly like v02.

- − neuron h3 (tanh, bias -0.15)
- − connection distance → h3 (weight 0.1)
- − connection heightDiff → h3 (weight -0.32)
- − connection heightDiff → h1 (weight 0)
- − connection heightDiff → h2 (weight 0)
- − connection distance → h4 (weight 0)
- − connection h3 → flap (weight 0)

**Run 5** (2026-12-13 17:44 UTC, courses 0-999): 1000 / 1000 passed, average 100 pipes


## v04

**Why:** Make it smaller, step 2. Removed the distance input and all hidden neurons. To survive big drops without them, the trigger moved from 22px to 29px below the gap centre: v01 missed by up to 5.2px at the top and had 8.8px spare at the bottom, so a shift of 7px fits between.

- − input distance
- − neuron h1 (tanh, bias -43)
- − connection distance → h1 (weight 200)
- − neuron h2 (tanh, bias -13)
- − connection distance → h2 (weight 200)
- − neuron h4 (tanh, bias -2.2)
- − connection heightDiff → h4 (weight 10)
- bias flap: -0.4 → -0.29
- − connection h1 → flap (weight -0.33)
- − connection h2 → flap (weight 0.73)
- − connection h4 → flap (weight 1)
- + connection heightDiff → flap (weight 1)

**Run 6** (2026-12-13 17:44 UTC, courses 0-999): 1000 / 1000 passed, average 100 pipes


## v05

**Why:** v04 failed 1 of 10,000 extra courses, by 1.0px at the top, with 1.6px spare at the bottom. Moved the trigger 1.3px lower, between those two limits.

- bias flap: -0.29 → -0.303

**Run 7** (2026-12-13 17:44 UTC, courses 0-999): 1000 / 1000 passed, average 100 pipes


**Run 8** (2026-12-13 17:49 UTC, courses 2000-2999): 1000 / 1000 passed, average 100 pipes


## v06

**Why:** v05 failed 2 of 100,000 extra courses and has no room left to move (0.5px over at the top, 0.4px spare at the bottom). Still one neuron, but with distance connected again: the trigger slides from about 27px when a falling bird lands in the gap (distance 0.7) to 35.5px at the exit.

- + input distance
- bias flap: -0.303 → -0.355
- + connection distance → flap (weight 0.12)

**Run 9** (2026-12-13 17:49 UTC, courses 0-999): 1000 / 1000 passed, average 100 pipes


**Run 10** (2026-12-13 17:49 UTC, courses 2000-2999): 1000 / 1000 passed, average 100 pipes

