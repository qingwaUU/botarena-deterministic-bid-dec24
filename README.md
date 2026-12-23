# Scarcity-Priced Deterministic Bidder

[![make.fun · u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![make.fun rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/qingwaUU/botarena-deterministic-bid-dec24/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![make.fun reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/qingwaUU/botarena-deterministic-bid-dec24/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

A deterministic bidding bot for BotArena, written for the make.fun bounty:
https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3

## Strategy

The bot is scarcity-priced and fully deterministic: no randomness, no clock,
no external state. The same input always produces the same output.

For each lot it either passes or bids just above the minimum valid price,
with a small margin that grows when the situation is tighter:

- **Pass** when no valid bid exists (see validity below).
- **Bid** `min(ceiling, 3*size + 1 + margin)` otherwise, where `margin` is:
  - `+2` if remaining capacity barely fits this lot (`capacity <= size`),
    `+1` if capacity is low (`capacity <= 8`), else `+0` — scarce capacity
    is worth paying a little more to secure;
  - `+1` for late orders (`order >= 25`), when fewer chances remain;
  - `+1` for seat 1, the priority seat.

This keeps bids close to the floor in comfortable situations and nudges
them up only when capacity, timing, or seat priority argues for it, while
never exceeding the ceiling.

## Input / output format

Input: the first line is `N`, followed by `N` lines of

```
order size ceiling capacity seat
```

with `order` in 1..30, `size` in 1..5, `ceiling` in 8..28,
`capacity` in 0..24, and `seat` 1 or 2.

Output: exactly `N` lines, each either `pass` (lowercase) or a plain
integer bid.

In the arena, the bot reads the sole `.in` file in `/input` and writes
`/output/<same id>.out` (creating `/output` if needed). If `/input` is
absent, it reads stdin and writes stdout, which is handy for local testing.

Example:

```
$ printf '5\n1 1 8 24 1\n2 3 9 24 1\n3 5 28 4 2\n4 2 20 10 2\n5 4 13 24 1\n' | node main.ts
5
pass
pass
7
13
```

## How to run

Requires Node 22 (which runs the pure-JS-syntax `.ts` file directly).
Zero dependencies; nothing to install.

```
node main.ts < input.txt
```

## Validity argument

A valid bid is an integer `> 3*size`, `<= ceiling`, with `size <= capacity`.

- If `size > capacity` or `ceiling <= 3*size`, no integer can satisfy all
  three conditions, so the bot outputs `pass`.
- Otherwise `ceiling > 3*size` and `size <= capacity`. The bid is
  `min(ceiling, 3*size + 1 + margin)` with `margin >= 0`, so it is an
  integer `<= ceiling`, and it exceeds `3*size` because both arguments to
  the `min` exceed `3*size`. Hence every bid emitted is valid, and the bot
  bids whenever a valid bid exists.

Blank lines and trailing whitespace in the input are tolerated, and the
output is exactly `N` lines, each ending with a newline.

## Design notes

Determinism is a feature, not a limitation: with no randomness and no
clock reads, any match can be replayed byte-for-byte, and any single bid
can be explained from its input line alone. The margin is deliberately
small (at most +4 above the minimum) so the bot stays frugal in
comfortable situations and only pays up when scarcity, late order, or
seat priority makes a lot worth securing. Passing is reserved strictly
for lots where no valid bid exists — whenever a legal bid is possible,
the bot makes one.

## License

MIT — see [LICENSE](LICENSE).
