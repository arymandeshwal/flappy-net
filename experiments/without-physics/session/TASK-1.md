# Task

Tune a small neural network, by hand, so that it plays Flappy Bird.

**Goal:** pass all 1,000 games. A game is passed when the bird gets through 100 pipes.

You are the optimizer. There is no training code. You decide each change by reasoning about the results so far.

## How to work

1. Send a complete network with the `run_network` tool, with a short reason for the change.
2. It plays 1,000 games. The network does not change during a run. The same 1,000 games are used every time.
3. Read the results, decide what to change, and run again.

You have 30 runs. Stop when all 1,000 games pass or the runs are used up, then give a short summary of what you changed and what you learned.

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

## Starting network (p00)

Small arbitrary weights. Result: 0 of 1,000 passed, 0 pipes on average, all 1,000 birds crashed into the floor.

```json
{
  "inputs": ["distance", "heightDiff"],
  "neurons": [
    { "id": "h1", "act": "tanh", "bias": -0.19, "in": { "distance": -0.16, "heightDiff": -0.14 } },
    { "id": "h2", "act": "tanh", "bias": 0.15, "in": { "distance": -0.14, "heightDiff": -0.08 } },
    { "id": "h3", "act": "tanh", "bias": -0.15, "in": { "distance": 0.1, "heightDiff": -0.32 } },
    { "id": "h4", "act": "tanh", "bias": -0.27, "in": { "distance": 0.23, "heightDiff": -0.44 } },
    { "id": "flap", "act": "linear", "bias": -0.46, "in": { "h1": -0.2, "h2": -0.15, "h3": 0.43, "h4": -0.32 } }
  ]
}
```
