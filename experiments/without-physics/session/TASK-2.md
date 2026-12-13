# Task

Improve a small neural network, by hand, so that it plays Flappy Bird more reliably.

**Goal:** pass all 100,000 games. A game is passed when the bird gets through 100 pipes.

You are the optimizer. There is no training code. You decide each change by reasoning about the results so far.

## How to work

1. Send a complete network with the `run_network` tool, with a short reason for the change.
2. It plays 100,000 games, which can take up to two minutes. The network does not change during a run. The same 100,000 games are used every time.
3. Read the results, decide what to change, and run again.

You have 30 runs. Stop when all 100,000 games pass or the runs are used up, then give a short summary: your best network, what you changed and what you learned.

Work on your own until then. Do not ask the user for help or hints.

Before each run, say in one or two plain sentences what you are changing and why.

## What you get back

- Games passed
- Average pipes per game
- How many birds crashed into each of: top pipe, bottom pipe, floor, ceiling

The game's code and physics are not available to you, and neither are exact numbers such as sizes and speeds.

## The network

It runs once per frame. The bird flaps when the output of the neuron `flap` is above 0.

Inputs (scaled numbers, scale not given):

- `distance`: horizontal distance until the closest gap is fully behind the bird. It shrinks to 0, then jumps to the next gap.
- `heightDiff`: height difference between the middle of the bird and the middle of the closest gap. Positive means the bird is below the middle.

Each neuron computes `act(bias + sum of weight × source)`.

You may change weights, biases, activations (`linear`, `relu`, `tanh`, `sigmoid`), connections, the number of neurons and layers, and which of the two inputs are used. A neuron may read any input and any neuron listed before it. The last neuron must be `flap`.

## Results so far

An earlier session with the same information as you made these, using 1,000 games per run:

| Network | Flap when | Passed | Average pipes | Crashes |
|---|---|---|---|---|
| p00 | arbitrary weights | 0 of 1,000 | 0 | 1,000 floor |
| p01 | `heightDiff > 0` | 0 of 1,000 | 0 | 1,000 top pipe |
| p02 | `heightDiff > 0.1` | 0 of 1,000 | 1.78 | 1,000 top pipe |
| p03 | `heightDiff > 0.2` | 1,000 of 1,000 | 100 | none |

p03 has now played the 100,000 games. This is your starting point:

- Games passed: 99843 of 100000
- Average pipes per game: 99.91
- Crashes: top pipe 157, bottom pipe 0, floor 0, ceiling 0

```json
{
  "inputs": ["distance", "heightDiff"],
  "neurons": [
    { "id": "flap", "act": "linear", "bias": -0.2, "in": { "heightDiff": 1 } }
  ]
}
```
