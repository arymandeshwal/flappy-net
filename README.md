# Flappy Net

**Can Claude tune a neural network by hand?** No training, no gradient descent, no search scripts. Claude plays the games, reads how the birds crashed, edits the weights and tries again.

It can. On an easy version of the game, the final network is **one neuron with three numbers**. On a harder one, where a straight-line rule fails, two Claude sessions each built a different **8-neuron network**, one of them without seeing the game's code. All three played **10 million games without a crash**.

**Read the story and try the live demo: [I asked Claude to build a neural network by hand. Then I hid the code.](https://www.arymandeshwal.dev/articles/flappy-net/)**

![1,000 games running live next to the network that plays them](docs/live.gif)

```
flap if  heightDiff + 0.12 × distance > 0.355
```

`heightDiff` is how far the bird is below the middle of the gap. `distance` is how far it is from clearing the pipe. Both are in pixels ÷ 100.

## Experiment 1: the easy game

Two Claude sessions (both Opus 5.5) started from the same random-looking 17-number network. One could see everything. The other could not see the game's code or physics.

| | With physics | Without physics |
|---|---|---|
| **Sees after each run** | Everything, including near misses in pixels | Games passed, average pipes, crash types |
| **Edits to the final network** | 6 | 12 |
| **Final network** | 1 neuron, 3 numbers | 1 neuron, 3 numbers |
| **Crashes in 10 million new games** | **0** | **9** |

A game is passed at 100 pipes. Both sessions arrived at the same design on their own: fly a little higher on the way in, and lower near the exit.

## What we learned

- **Crash types are enough to steer by.** "All top pipe" means flap lower. "All bottom pipe" means flap higher.
- **Claude recovered from its own mistake.** The blind session connected `distance` the wrong way round, saw 32,274 crashes, and reversed it.
- **Small tests mislead.** One network passed 100,000 games in a row, then failed 68 of the next million.
- **Seeing the physics helped with the last few crashes.** Near misses show how much room is left. Crash counts don't.

<details>
<summary><b>Every version, scored on the same 1 million games</b></summary>

**With physics**

| Version | Change | Numbers | Crashes |
|---|---|---|---|
| v00 | Small arbitrary weights | 17 | All |
| v01 | Flap 22px below the gap's middle | 17 | 1,003 |
| v02 | Avoid flapping just before the exit | 17 | 0 |
| v03 | Remove the parts that did nothing | 10 | 0 |
| v04 | One neuron, height only | 2 | 68 |
| v05 | Trigger slightly lower | 2 | 19 |
| **v06** | Add distance back as one connection | **3** | **0** |

**Without physics**

| Version | Flap when `heightDiff` is above | Numbers | Crashes |
|---|---|---|---|
| p00 | Same start as v00 | 17 | All |
| p01 | 0 | 2 | All |
| p02 | 0.1 | 2 | All |
| p03 | 0.2 | 2 | 1,523 |
| p04 | 0.22 | 2 | 1,003 |
| p05 | 0.25 | 2 | 395 |
| p06 | 0.29 | 2 | 68 |
| p07 | 0.32 | 2 | 16,872 |
| p08 | 0.30 | 2 | 29 |
| p09 | 0.308 | 2 | 311 |
| p10 | 0.30 + 0.03 × distance | 3 | 32,274 |
| p11 | 0.31 − 0.03 × distance | 3 | 21 |
| **p12** | 0.325 − 0.07 × distance | **3** | **0** |

v00, p00, p01 and p02 were only played on 1,000 games and failed all of them. p07 to p12 were tuned on these same 1 million games, so the 10-million-game test above is the fair comparison.

</details>

## Experiment 2: a game that needs a network

One neuron is only a straight-line rule, so the first result could have been an if-else. The harder game follows the original Flappy Bird more closely: there is half as much time between pipes, so the bird has to prepare for the next gap while it is still inside the current pipe.

| | Best straight line found | With physics (v1.4) | Without physics (p1.58) |
|---|---|---|---|
| **100,000 new games passed** | 36% | 100% | 100% |
| **Crashes in 10 million new games** | not run | **0** | **0** |
| **Every activation made linear** | | 0% passed | 0% passed |
| **Neurons, numbers** | 1, 5 | 8, 25 | 8, 23 |
| **Versions written** | | 5 | 58 |

The two designs are different. v1.4 picks the right moment to flap inside each pipe. p1.58 follows an imaginary climb line to the entrance, makes one last flap and coasts through.

The blind session was stuck near 51% for a long time, then dropped its design and started over. Two runs later it passed everything.

**It was not fully blind.** It never saw the code, but it recognised the game's physics as those of common Flappy Bird clones and planned with them. It also got one correction along the way: the task had not said that the first gap starts further away than the others. That message included how far apart the other gaps are, the only measurement it was ever given.

<details>
<summary><b>How each session got there</b></summary>

| With physics | Change | Passed out of 1,000 |
|---|---|---|
| v1.0 | One neuron: flap at the last safe moment | 356 |
| v1.1 | Five ReLU neurons that time the flap before a lower gap | 600 |
| v1.2 | Stop the bird diving before the first pipe | 927 |
| v1.3 | Two biases changed | 999 |
| **v1.4** | Fly slightly higher before a very high gap | **1,000** |

| Without physics | Change | Passed out of 100,000 |
|---|---|---|
| p1.0 | Small arbitrary weights | 0 |
| p1.10 | Height only | 6,390 |
| p1.12 | Hold back flaps before a lower gap | 9,800 |
| p1.44 | Add a little speed | 39,627 |
| p1.50 | Fine-tuning | 51,348 |
| p1.57 | New design: the climb line | 52,128 |
| **p1.58** | Start climbing early before a much higher gap | **100,000** |

</details>

## Run it

You need [Node.js](https://nodejs.org) (tested with v24). There is nothing to install.

```
npm start
```

| Open | To |
|---|---|
| http://localhost:8123 | Watch any version play 1,000 games |
| http://localhost:8123/play | Play it yourself |

| Command | What it does |
|---|---|
| `npm run play -- "reason"` | Play 1,000 games with `experiments/with-physics/network.json` and log the result |
| `npm run play -- hard "reason"` | The same for the harder game |
| `npm run stress -- v06 v1.4 million` | Test saved versions on 1 million games |
| `npm run trace -- p03 17` | Show the last moments of one game, frame by frame |
| `npm run beatable` | Check that the courses can be beaten at all |
| `npm test` | Run the tests |

To tune it yourself, edit `network.json` and run `play`. Every changed weight, connection and neuron is logged automatically.

## How the blind session was kept blind

Each blind session had a single tool: send a network, get a few lines back. It had no files, no terminal and no internet, and the game ran out of its sight. The exact instructions and start command are in [easy game](experiments/without-physics/session) and [harder game](experiments/hard-without-physics/session).

## Project structure

```
src/          game, network, logging
scripts/      the commands above, and the blind session's tool
viewer/       live page and playable game
experiments/  every network, change and run from both sessions
test/         tests
```

Full logs: [with physics](experiments/with-physics/logs/LOG.md) · [without physics](experiments/without-physics/logs/LOG.md) · [harder game, with physics](experiments/hard-with-physics/logs/LOG.md) · [harder game, without physics](experiments/hard-without-physics/logs/LOG.md)

## Keep in mind

- This is **one attempt each**, on a simple game.
- In experiment 1, the comparison is not only about physics. The session that could see everything had also tuned a network for an earlier version of the game, and could see exactly where birds crashed.
- With physics, Claude had solved an early version of the harder game once before.
- In experiment 1, the blind session was three separate sessions. Each was given the earlier results and a larger number of games.
- Claude already knows roughly how Flappy Bird works.

## Related work

Having a language model write network weights directly is now called [weight-space programming](https://rikiyat.github.io/blog/weight-space-programming/). Researchers have used it on much larger networks, including [robot policies](https://arxiv.org/abs/2612.14417) and [a tractor](https://arxiv.org/abs/2611.21958).

## Credits

The easy game's sizes and physics, and all artwork, come from [FlappyLearning](https://github.com/xviniette/FlappyLearning) by Vincent Bazia (MIT, [license](viewer/img/LICENSE.txt)). The harder game's sizes and physics follow [FlapPyBird](https://github.com/sourabhv/FlapPyBird) (MIT).

## License

[MIT](LICENSE) for this project's code. The artwork has [its own notice](viewer/img/LICENSE.txt).
