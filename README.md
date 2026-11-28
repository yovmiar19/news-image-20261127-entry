# Friday 27 November 2026 — World News in One Image

[![news-image-20261127](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/yovmiar19/news-image-20261127-entry/rank.svg)](https://make.fun/bounty/news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/yovmiar19/news-image-20261127-entry/reward.svg)](https://make.fun/bounty/news-image-20261127)

A single 1024×1024 image summing up Friday 27 November 2026's world news:
Gulf under fire, Europe deadlocked, America snowed in.

## What's in the image

- **Top band** — the date in large type (Friday 27 November 2026), the headline,
  and the strapline "What the world woke up to — and what's happening today, Fri 27 Nov".
- **Happening today** — the three genuine Friday 27 Nov events: Black Friday sales
  begin, F1 Qatar GP Friday practice (FP1 16:30, FP2 20:00 Doha), and Tokyo CPI
  (+2.8% headline, core +2.9%, a December BOJ hike in play).
- **8 lead tiles** (2 rows of 4, each with a date tag): the Kuwait drone attack
  paired with the Houthi hit on Aramco's Jazan refinery ("Gulf under fire");
  Russia's overnight 155-drone barrage with NATO jets scrambled in Estonia
  (27 Nov); the EU budget summit collapse; the Thanksgiving nor'easter
  (925,000+ without power, Macy's 100th parade postponed — a first for weather);
  Congo Ebola passing 12,000 cases (12,021 cases, 5,904 deaths); the EU picking
  Hernandez de Cos to lead the ECB; Gaza (8–10 killed despite the ceasefire,
  toll 74,772); and the Bogor gold-mine flood (13 dead, 13 trapped).
- **4 regional columns** — Middle East & Africa, Europe, Asia-Pacific, Americas
  (14 more stories, including the NZ final count: Luxon's coalition 65 of 130,
  one short of a majority).
- **Bottom ticker** — markets, tech and sport: Brent near $97, Chinese stocks'
  biggest daily rise in ~2 years, China industrial profits +20.1%, S&P putting
  Nvidia's AA rating on CreditWatch Negative, Europa League, the World Chess
  Championship, and OpenAI's GPT-6.2 metering bug.

32 stories in total. Sources: Reuters, AP, BBC, Kyiv Post, NBS.

## How it is built

The layout is hand-built HTML/CSS in `template.html` (local system fonts only,
CSS-drawn icons, no emoji, no webfonts) and rendered to `entry.png` at build
time with headless Chromium — see `render.mjs`. `main.ts` is a deterministic
copier: it copies the committed `entry.png` to the output directory using
Node 22 stdlib only, with no network and no subprocesses, so both grade-time
runs write identical bytes.

## Run

```sh
node render.mjs        # build time only: re-render entry.png from template.html
MAKEFUN_OUTPUT_DIR=/tmp/news-check node main.ts   # grade-time entry point
```

## License

MIT — see `LICENSE`.
