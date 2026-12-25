# Weekly Claude session (Sunday 08:00 WIB)

GitHub Actions renders and uploads. The Sunday Claude session does the thinking and writing.
Work in priority order; stop cleanly if the session runs out.

## 0. Health check
- List last week's workflow runs (`gh api repos/<owner>/econ-data-stories/actions/runs?per_page=30`).
- For any failed `produce` run, read the job log, fix the cause, push a fix.

## 1. Scripts for the week (queue/ready/)
- Since 21 Dec 2026 a long video goes out **every day** (produce runs daily 08:17 WIB).
- First count `queue/ready/*.json`. If 7 or more items are already waiting, skip this step
  (only add new items that pass `tools/validate_queue.py` after the existing ones) and go to step 2.
  **25 Dec 2026 (Ryan):** the 27 Dec-7 Jan scripts were set aside for new, more interesting topics in the
  motion style. They now sit in `queue/reserve/` and run only on a day when `queue/ready/` has nothing usable.
  Do not move them back; new items go in `queue/ready/`. Items with a `motion` key skip the cooldown/format
  rules in the daily run (only the weekly cap applies), so their order is the order you give them.
  Finished videos uploaded ahead (private + publishAt) get `queue/scheduled/YYYY-MM-DD.json`
  (`{video_id, title, publish_at}`, UTC date): the daily run then makes nothing that day and records it in history.
- Input: `queue/candidates/latest.json` (refreshed Saturday 23:00 UTC by the `candidates` workflow).
  Each candidate is a story with `facts` computed in code. **Only these facts may be used.**
- Top the queue up to 7 stories (one per day, Sun-Sat), plus 1 spare if the candidates allow.
  Prefer surprise + audience value (money/living standards; countries US/UK/CA/AU/EU viewers care about).
  Never two of the same `format` in a row; no country or first indicator reused across the week
  (cooldowns: first indicator 18 days, country 10 days; rankings are exempt from the country cooldown;
  `validate_queue.py` checks each item as of its planned day). If the candidates cannot fill 7, write what passes
  and say so in the report: the produce run falls back to Gemini for the missing days.
- Write `queue/ready/<YYYYMMDD>_<n>_<slug>.json`, numbered in publish order:

```json
{
  "author": "claude",
  "story": { ...the candidate object, unchanged... },
  "script": {"title": "<=70 chars, question or contrast, never 'Why'",
             "intro": "40-70 words", "scenes": [{"id": "s1", "narration": "..."}],
             "outro": "40-70 words"},
  "meta": {"description": "2 short paragraphs, <=3 hashtags", "tags": ["8-12 lowercase"],
           "thumbnail_text": "2-4 WORDS", "comment": "one neutral question for the first comment"},
  "shorts": [{"scene_id": "s3", "hook": "<=40 chars, question/contrast, no numbers", "title": "...", "narration": "<=125 words"}]
}
```
- House rules = `SYSTEM` in `econpipe/writer.py` (descriptive only, no advice, no politics,
  numbers only from facts, no computed differences/ratios, year spans allowed in words).
- Total script length must be within `video.min_words`-`video.max_words` (1200-1400, see `config/channel.yaml`),
  2 shorts per story (since 23 Dec 2026), each from a different scene with a different angle. Shorter scripts rendered under 8 minutes and were not uploaded (21 Dec 2026).
- Do the Claude fact check (see guardrails below) and add `claude_review` to each item.
- Run `python tools/validate_queue.py` until every item is OK, then commit + push to main.
  The produce run still re-checks; if an item fails it falls back to Gemini.

## 1c. Motion style (from 26 Dec 2026)
Every queued item should also get a `"motion"` block (see docs/MOTION.md): one story with sourced causes,
about 8 minutes, visuals changing every 4-6 s, with `motion.review` after you have checked every number and
cause. Keep the classic `script` valid too: it is the fallback. Run `python tools/validate_queue.py`.

## 2. Translations (published/<video_id>/)
- Every upload saves `meta.json` and `long.en.srt` there.
- For each video without `loc/UPLOADED`, write for each language in
  `upload.localize_languages` (es, pt, hi, de, id, fr, ja, ar). Produce no longer uploads
  Gemini subtitles (21 Dec 2026), so these are the only translations a video gets:
  - `loc/<lang>.srt`: same cue numbers and timings as `long.en.srt`, text translated.
  - `loc/<lang>.json`: `{"title": "...", "description": "..."}` (keep timestamps, URLs, hashtags).
- Pushing `published/*/loc/*.json` triggers the `localize` workflow, which uploads them.
  YouTube quota: ~3,650 units per video (8 languages) out of 10,000 a day, so one run takes at most
  `upload.localize_max_videos_per_run` (2) videos, oldest first; a daily cron (15:37 WIB) does the rest.
  Pushing many videos at once is fine; they go out over the following days.

## 1b. Ranking-format trial (20 Dec 2026 - 3 Jan 2027, approved by Ryan)
- New format `ranking`: a narrated bar chart race ("Countries with the Highest X (1990-2024)"),
  inspired by the Prix Data channel but with real data and a voice. Scenes: number one at the start,
  starting top 12, the race in three eras (`race` charts), final top 12 (`bars`), climbers, dropouts,
  map, number one vs median, recap.
- During the trial, **2 of each week's queued scripts are `ranking`** (never two in a row).
  Title = search phrase with the measure and years from the facts, not a riddle.
  Race scenes: narrate the overtakes in the order the facts give them (the years tick by on screen).
- Shorts: always include the final `bars` scene (leaderboard Short; first sentence names number one,
  title like "Countries with the Highest Life Expectancy in 2023").
- Measure: `git fetch origin stats-data && python tools/format_report.py --since 2026-12-20`
  (median views after 48h per format, long and Shorts). On 3 Jan compare ranking vs the others and
  set `topics.format_quota` and this section accordingly; tell Ryan the result.

## 2b. Channel stats (for reviews)
- The `stats` workflow snapshots the channel every 3 h to the `stats-data` branch
  (`channel_history.csv`, `videos.csv`, `runs.csv`, `video_history.csv`, `latest.json`).
  Use it for weekly reviews (views per format, Shorts vs long). There is no dashboard (Ryan removed it 22 Dec).

## Later stages (planned)
3. Weekly stats review + report. 4. Alternate titles for weak videos. 5. Topic backlog.
7. One pipeline improvement per week (dry-run before merge).

## Style notes (from the 19 Dec review)
- Suspense: scenes are ordered so the result comes late; never reveal end values or the ratio early.
- Momentum: no repeated numbers back to back, varied openings, a pull line into the next scene.
- Use everyday country names (the stories already clean them: "Venezuela", "South Korea").
- thumbnail_text: 2-4 punchy words, contrast or question, no numbers (numbers are drawn separately).

## Topic and script guardrails (added 19 Dec 2026)
- Never pick a candidate that involves a country in `topics.avoid_countries` (config/channel.yaml): wars and occupations pull the comments into politics.
- Prefer divergence and relationship candidates; use country_profile only when no other candidate is strong.
- No filler sentences ("every record tells part of a larger story", "public numbers give us an objective picture"). Every sentence either sets up a question or delivers a number.
- **Claude fact check (required since 22 Dec 2026, Ryan).** Claude's scripts are checked by Claude, not Gemini:
  the daily run has no Claude, so the check happens here, before an item enters queue/ready. For every item:
  1. Go through the script sentence by sentence (intro, every scene, outro, and every Short) against `story.facts`.
  2. Each sentence must either restate a fact (rounding allowed; years between two fact years allowed), describe
     the chart in plain direction words that match the facts (rose, fell, crossed, ended above the median line), or
     contain no factual claim at all. Rewrite or delete anything else, using the list of rejected patterns below.
  3. No causes stated as fact, no advice, no political position, no geography read off the map.
  4. Then add to the item: `"claude_review": {"verdict": "pass", "checked_at": "<ISO time>",
     "sentences_checked": <N>, "notes": "<what you changed>"}`. `validate_queue.py` fails items without it.
  The produce run then skips the Gemini review for that item (code checks still run). Items without
  `claude_review` (and Gemini-written scripts) still go to the Gemini reviewer.
- Patterns the reviewer has rejected before, so the Claude check must remove them too: definitions or explanations
  not in the facts ("that is the gross rate, which..."), computed ratios ("one in seven", "roughly quadrupled",
  "dozens of places"), and geography read off the map ("bright areas cluster in Europe"). Also rejected (22 Dec): superlatives or rankings the facts do not state ("the biggest regional
  climb", "the only region where it fell", "the lowest median in both years", "the highest of 61 countries"),
  thresholds like "more than fifty points", fractions like "one fifth", and "unusual compared with our other charts".
  The order of a "Biggest increases" fact may be named ("the biggest increase"), nothing else.
