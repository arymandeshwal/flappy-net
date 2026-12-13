# Log

Written automatically after every run. Do not edit.

| Version | Run | Courses | Passed | Average pipes |
|---|---|---|---|---|
| v1.0 | 1 | 0-999 | 356 / 1000 | 60.45 |
| v1.1 | 2 | 0-999 | 600 / 1000 | 61.55 |
| v1.2 | 3 | 0-999 | 927 / 1000 | 95.42 |
| v1.3 | 4 | 0-999 | 999 / 1000 | 99.97 |
| v1.4 | 5 | 0-999 | 1000 / 1000 | 100 |

## v1.0

**Why:** First version. One neuron, from the physics: there are 38px of room below the gap centre, so flap at the last safe moment, when the next position would be more than 37px too low.

- + input heightDiff
- + input speed
- + neuron flap (linear, bias -0.365)
- + connection heightDiff → flap (weight 1)
- + connection speed → flap (weight 0.1)

**Run 1** (2026-12-13 22:08 UTC, courses 0-999): 356 / 1000 passed, average 60.45 pipes

- 567 × top pipe, front edge (gap was lower than the last)
- 77 × top pipe, front edge (gap at similar height)

## v1.1

**Why:** Every v1.0 crash was a late flap before a lower gap. The last flap must come at least 11 frames before the exit. Added five ReLU neurons: noDrop switches the rest off unless the next gap is much lower, early flaps as soon as there is room in the first part of the pipe, sink keeps the bird low on approach.

- + input distance
- + input nextDrop
- + neuron noDrop (relu, bias 0.4)
- + connection nextDrop → noDrop (weight -1)
- + neuron before (relu, bias -0.87)
- + connection distance → before (weight 1)
- + neuron leaving (relu, bias 0.44)
- + connection distance → leaving (weight -1)
- + neuron early (relu, bias 0.29)
- + connection speed → early (weight -0.1)
- + connection before → early (weight -20)
- + connection leaving → early (weight -20)
- + connection noDrop → early (weight -20)
- + neuron sink (relu, bias 0)
- + connection before → sink (weight 2)
- + connection noDrop → sink (weight -20)
- + connection early → flap (weight 1)
- + connection sink → flap (weight -1)

**Run 2** (2026-12-13 22:08 UTC, courses 0-999): 600 / 1000 passed, average 61.55 pipes

- 363 × floor
- 19 × top pipe, front edge (gap was lower than the last)
- 18 × top pipe, front edge (gap at similar height)

## v1.2

**Why:** v1.1 dived into the floor before the first pipe, which starts much further away than the others and made sink huge. Added 'far' to switch sink off at that distance.

- + neuron far (relu, bias -1.44)
- + connection distance → far (weight 1)
- + connection far → sink (weight -20)

**Run 3** (2026-12-13 22:09 UTC, courses 0-999): 927 / 1000 passed, average 95.42 pipes

- 45 × top pipe, front edge (gap was lower than the last)
- 28 × top pipe, front edge (gap at similar height)

## v1.3

**Why:** v1.2 flapped early at distance 0.87, so the flap wore off right at the exit and forced another one. early now starts at 0.81. sink's bias moves by the same amount so that it behaves as before.

- bias before: -0.87 → -0.81
- bias sink: 0 → -0.12

**Run 4** (2026-12-13 22:09 UTC, courses 0-999): 999 / 1000 passed, average 99.97 pipes

- 1 × bottom pipe, front edge (gap was higher than the last)

## v1.4

**Why:** All remaining v1.3 crashes were into the bottom pipe when the next gap was about 137px or more higher: 15 flaps climb only 135px. Added 'rise' so the bird flies slightly higher when a very high gap is next.

- + neuron rise (relu, bias -1.25)
- + connection nextDrop → rise (weight -1)
- + connection rise → flap (weight 1)

**Run 5** (2026-12-13 22:10 UTC, courses 0-999): 1000 / 1000 passed, average 100 pipes

