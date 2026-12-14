# Flappy Net

**Can Claude build a neural network by hand?** No training, no gradient descent. Claude plays the games, looks at the crashes, and edits the network itself: the neurons, the connections and every weight.

It can. Two Claude sessions (Opus 5.5) each built an **8-neuron network** that played **10 million games of Flappy Bird without a crash**. One of them never saw the game's code.

### [Read the article and try the live demo →](https://www.arymandeshwal.dev/articles/flappy-net/)

![1,000 games running live, with one of them enlarged and the network that flies it](docs/live.gif)

## Results

A game is passed at 100 pipes.

| | One linear neuron | With the code | Without the code |
|---|---|---|---|
| **Network** | best one found | v1.4 | p1.58 |
| **Passed, 100,000 new games** | 36% | 100% | 100% |
| **Crashes, 10 million new games** | | **0** | **0** |
| **Every neuron made linear** | | 0% passed | 0% passed |
| **Size** | 1 neuron | 8 neurons, 25 numbers | 8 neurons, 23 numbers |
| **Games per run while building** | | 1,000, plus a few bigger tests | 100,000 |

## Two networks, two ideas

### With the code

It flaps a second time on the way into a pipe, so it is already falling when it leaves. The single neuron (dashed) flaps too late and hits the next pipe.

<img src="docs/flight-with-code.png" width="560" alt="Two flights through the same pipes: the baseline crashes, Claude's network drops into the low gap">

<details><summary>The network</summary>

![Four inputs, seven ReLU neurons and one output](docs/network-with-code.png)

</details>

### Without the code

It drops until it meets an imaginary line, flaps its way up along it, and coasts through the pipe. The dashed line is exactly where the network's weights put it.

<img src="docs/flight-without-code.png" width="560" alt="The bird follows a straight line up to each gap">

<details><summary>The network</summary>

![Four inputs, five sigmoid and two ReLU neurons, and one output](docs/network-without-code.png)

</details>

Solid lines push the next neuron up, dashed lines hold it down.

## Run it

You need [Node.js](https://nodejs.org) (tested with v24). There is nothing to install.

```
npm start
```

Then open http://localhost:8123 to watch any version, or http://localhost:8123/play to play the easy game yourself.

| Command | What it does |
|---|---|
| `npm run play -- hard "reason"` | Play 1,000 games with `experiments/hard-with-physics/network.json` and log the result |
| `npm run stress -- v1.4 p1.58 million` | Test saved versions on 1 million games |
| `npm run trace -- p1.50 17` | Show the last moments of one game, frame by frame |
| `npm test` | Run the tests |

**Try it yourself:** edit `network.json` and run `play`. Every changed weight, connection and neuron is logged automatically.

## How the second Claude was kept from seeing the code

It had one tool: send a network, get back games passed, average pipes and what the birds crashed into. It had no files, no terminal and no internet. Its exact instructions are in [`session`](experiments/hard-without-physics/session).

## Keep in mind

- This was **one attempt each**.
- The second Claude was **not fully blind**. It recognised the physics from common Flappy Bird clones. It was also told one thing along the way: that the first pipe starts further away, and how far apart the others are.
- The first Claude had already solved this game once, with a slightly bigger network.

## Where things are

```
experiments/  every network, change and run
  hard-with-physics/      with the code, v1.0 to v1.4
  hard-without-physics/   without the code, p1.0 to p1.58
  with-physics/           an earlier, easier game, v00 to v06
  without-physics/        the same easier game, p00 to p12
src/          game, network, logging
scripts/      the commands above, and the second Claude's tool
viewer/       live page and playable game
test/         tests
```

Full logs: [with the code](experiments/hard-with-physics/logs/LOG.md) · [without the code](experiments/hard-without-physics/logs/LOG.md)

<details><summary>The earlier, easier game</summary>

The pipes are further apart, and a single neuron is enough: `flap if heightDiff + 0.12 × distance > 0.355`. That network (v06) also played 10 million games without a crash. The Claude without the code reached the same design (p12) and crashed 9 times in 10 million. Since one neuron is only a straight-line rule, the harder game followed.

Logs: [with the code](experiments/with-physics/logs/LOG.md) · [without the code](experiments/without-physics/logs/LOG.md)

</details>

## Related work

Having a language model write network weights directly is called [weight-space programming](https://rikiyat.github.io/blog/weight-space-programming/). Researchers use it on much larger networks.

## Credits and license

Artwork, and the easier game's physics: [FlappyLearning](https://github.com/xviniette/FlappyLearning) by Vincent Bazia (MIT, [notice](viewer/img/LICENSE.txt)). The harder game's physics follow [FlapPyBird](https://github.com/sourabhv/FlapPyBird) (MIT). This project's code is [MIT](LICENSE) licensed.
