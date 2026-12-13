# Task

Tune a small neural network, by hand, so that it plays Flappy Bird.

**Goal:** pass all 100,000 games. A game is passed when the bird gets through 100 pipes.

You are the optimizer. There is no training code. You decide each change by reasoning about the results so far.

## How to work

1. Send a complete network with the `run_network` tool, with a short reason for the change.
2. It plays 100,000 games, which takes a few seconds. The network does not change during a run. The same 100,000 games are used every time.
3. Read the results, decide what to change, and run again.

You have 50 runs. Stop when all 100,000 games pass or the runs are used up, then give a short summary: your best network, what you changed and what you learned.

Work on your own until then. Do not ask the user for help or hints.

Before each run, say in one or two plain sentences what you are changing and why.

## What you get back

- Games passed
- Average pipes per game
- How many birds crashed into each of: top pipe, bottom pipe, floor

The game's code and physics are not available to you, and neither are exact numbers such as sizes and speeds.

## The network

It runs once per frame. The bird flaps when the output of the neuron `flap` is above 0.

Inputs (scaled numbers, scale not given):

- `distance`: horizontal distance until the closest gap is fully behind the bird. It shrinks to 0, then jumps to the next gap.
- `heightDiff`: height difference between the middle of the bird and the middle of the closest gap. Positive means the bird is below the middle.
- `speed`: vertical speed of the bird. Positive means falling, negative means rising.
- `nextDrop`: height difference between the closest gap and the one after it. Positive means the one after is lower.

Each neuron computes `act(bias + sum of weight × source)`.

You may change weights, biases, activations (`linear`, `relu`, `tanh`, `sigmoid`), connections, the number of neurons and layers, and which of the inputs are used. A neuron may read any input and any neuron listed before it. The last neuron must be `flap`.

## Starting network (p1.0)

Small arbitrary weights. Result: 0 of 100,000 passed, 0 pipes on average, all 100,000 birds crashed into the floor.

```json
{
  "inputs": ["distance","heightDiff","speed","nextDrop"],
  "neurons": [
    {"id":"h1","act":"tanh","bias":0,"in":{"distance":0.36,"heightDiff":0.26,"speed":0.41,"nextDrop":-0.4}},
    {"id":"h2","act":"tanh","bias":0.01,"in":{"distance":0.41,"heightDiff":-0.32,"speed":0.49,"nextDrop":0.32}},
    {"id":"h3","act":"tanh","bias":-0.26,"in":{"distance":0.44,"heightDiff":-0.46,"speed":-0.47,"nextDrop":-0.18}},
    {"id":"h4","act":"tanh","bias":-0.27,"in":{"distance":0.11,"heightDiff":-0.22,"speed":0.13,"nextDrop":-0.09}},
    {"id":"flap","act":"linear","bias":-0.47,"in":{"h1":0.37,"h2":-0.36,"h3":-0.33,"h4":0.49}}
  ]
}
```
