# Sunday 29 November 2026: 34 stories, 10 regions

[![make.fun · news-image-20261129](https://make.fun/badge/news-image-20261129.svg)](https://make.fun/bounty/news-image-20261129?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![rank](https://make.fun/badge/news-image-20261129/diablosan19/newsimage-20261129-v3/rank.svg)](https://make.fun/bounty/news-image-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![reward](https://make.fun/badge/news-image-20261129/diablosan19/newsimage-20261129-v3/reward.svg)](https://make.fun/bounty/news-image-20261129?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)

**THE SUNDAY GLOBE — Sunday 29 November 2026: 34 stories, 10 regions, 14 fields.**

One drawn front page summing up the world's news of **Sunday 29 November 2026**:
three big illustrated leads (Spain's snap election, the Houthi missile barrage
on Riyadh, the tanker ablaze after a mine strike east of Hormuz), ten more
drawn story scenes, 21 further stories in the day's grid, a world pin map, a
UTC timeline strip, and a printed **DATE CHECK** box that names the big
prior-day stories and excludes them.

This is the v3 push over the live v2 (dev 0.972320): the morning slate was
re-verified, the story count was trimmed from 42 into the winners' 29–38
range, and the afternoon slate leads — Pakistan's troop deployment to Saudi
Arabia, the Myanmar and El Niño toll updates, the Netanyahu–Eisenkot unity
talks at the Kirya, Kate's *Heal* premiere on the BBC, and the Swiss
arms-export referendum v2 missed.

Every headline was verified fresh against two live sources carrying a
29 November timestamp (see `research-notes.md` for the slate, the sources
and the date discipline). Stories that happened or were first reported on an
earlier day — the Rubicon strike report, the Kushner–Witkoff Moscow talks,
the Netanyahu–Eisenkot offer, the Albania clashes, the Peru Mi-17 crash,
the Macy's parade, the Afghanistan school blast, the MSF clinic strike,
the World court Falklands ruling, Halk TV, the Canary Islands boat, the
Romania NATO call, the France recession, Black Friday's $13.1bn — appear
only in the DATE CHECK box, never as 29 November news. Taiwan's and
Victoria's votes were held on Saturday 28 November; only Sunday's final
counts are today's news, and the DATE CHECK box says so.

The image is drawn from scratch (`build.mjs` renders `stories.json` to
`page.html`, `render.mjs` screenshots it with headless Chromium — inline SVG
artwork only, no photographs, no external assets, no network). `main.ts`
copies the finished `entry.png` (1024×1024, 256,128 bytes) to the output
directory and checks the gate limits before it does.

## Files

- `stories.json` — the 34-story slate: headline, one-line label, region, field, UTC time, sourcing label
- `build.mjs` — generates `page.html` (masthead, leads, scenes, grid, timeline, DATE CHECK, pin map)
- `render.mjs` — headless-Chromium screenshot of `page.html` to `entry.png`
- `research-notes.md` — every story with its two sources and first-report evidence, plus what was dropped and why
- `main.ts` — entrypoint: validates and copies `entry.png` to `MAKEFUN_OUTPUT_DIR`
- `entry.png` — the entry (JPEG bytes, 1024×1024)
