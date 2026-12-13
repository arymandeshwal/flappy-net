# Log

Written automatically after every run. Do not edit.

| Version | Run | Courses | Passed | Average pipes |
|---|---|---|---|---|
| p1.0 | 1 | 2000000-2099999 | 0 / 100000 | 0 |

## p1.0

**Why:** Starting point: small arbitrary weights

- + input distance
- + input heightDiff
- + input speed
- + input nextDrop
- + neuron h1 (tanh, bias 0)
- + connection distance → h1 (weight 0.36)
- + connection heightDiff → h1 (weight 0.26)
- + connection speed → h1 (weight 0.41)
- + connection nextDrop → h1 (weight -0.4)
- + neuron h2 (tanh, bias 0.01)
- + connection distance → h2 (weight 0.41)
- + connection heightDiff → h2 (weight -0.32)
- + connection speed → h2 (weight 0.49)
- + connection nextDrop → h2 (weight 0.32)
- + neuron h3 (tanh, bias -0.26)
- + connection distance → h3 (weight 0.44)
- + connection heightDiff → h3 (weight -0.46)
- + connection speed → h3 (weight -0.47)
- + connection nextDrop → h3 (weight -0.18)
- + neuron h4 (tanh, bias -0.27)
- + connection distance → h4 (weight 0.11)
- + connection heightDiff → h4 (weight -0.22)
- + connection speed → h4 (weight 0.13)
- + connection nextDrop → h4 (weight -0.09)
- + neuron flap (linear, bias -0.47)
- + connection h1 → flap (weight 0.37)
- + connection h2 → flap (weight -0.36)
- + connection h3 → flap (weight -0.33)
- + connection h4 → flap (weight 0.49)

**Run 1** (2026-12-13 22:20 UTC, courses 2000000-2099999): 0 / 100000 passed, average 0 pipes

- 100000 × floor
