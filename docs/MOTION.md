# Motion style (econpipe/motion.py)

Since 25 Dec 2026 (Ryan: "Median World ganti semua"), every long video is meant to be rendered in the
motion style: one story, a visual beat every 4-6 s, causes explained with sources. The classic
chart renderer stays as the fallback.

## How it plugs in
A `queue/ready/*.json` item may carry a `"motion"` block next to `story`, `script`, `meta` and `shorts`:

```json
"motion": {
  "meta": {"title": "...", "description": "...", "tags": ["..."]},
  "sources": ["CSO Ireland, Annual National Accounts 2024", "..."],
  "review": {"verdict": "pass", "checked_at": "2026-12-26T10:00:00Z", "sources": ["https://..."]},
  "series": {"KEY": {"2008": 1.0, "2009": 2.0}},
  "scenes": [ {"type": "big_number", "chapter": "The number", "narration": "...", ...}, ..., {"type": "end", ...} ]
}
```

- `run()` uses it only when `review.verdict == "pass"`; otherwise, or if the motion render throws, the
  classic renderer makes the video from `story` + `script` (keep those valid: they are the fallback).
- Length gate for motion videos: `video.motion_min_minutes` (5). Aim for ~8 min (~1,150 words) when the
  story has real material; never pad.
- Shorts are still made by the classic renderer from `shorts`.
- `python tools/validate_queue.py` checks cues, template types, map ISO codes, the review and length.
- Preview locally: `python -m econpipe.motion story.json out.mp4 --stills /tmp/stills` (stills skip video encoding).

## Scene templates
Every scene: `type`, `narration`, optional `chapter` (top-right label, also YouTube chapters), `source`
(bottom line). Any `*_cue` (and `cue` on rows/items/events/cards) is an exact phrase from the narration:
the element appears when the narrator says it.

| type | what it shows | main params |
|---|---|---|
| big_number | counting number, optional map pulse | kicker, value, prefix, suffix, decimals, caption, pill, color, map (ISO3), value_cue, pill_cue |
| before_after | old value struck, new value counts up | before_label/value, after_label/value, after_prefix, caption, after_note, strike, intro |
| bars | horizontal bars growing on cue (2-4 rows) | title, subtitle, max, rows[{label,value,color,fmt,cue}], callout |
| statement | big serif line typed, icon, underline | text, sub, icon, stamp |
| cards | 2-3 cards with icons | title, items[{icon,title,sub,cue}] |
| quote | quotation typed (light or `dark`) | kicker, quote, size |
| map_flow | items fly into a country on a map | map, flyer (coin/doc/plane/box), origin (towers/card), origin_label, cards[] |
| flow | money flows in, then out | map, in_label, out_label, card_label, card_value |
| timeline | events pop on a line | events[{year,label,cue,hot}] |
| line | line chart draws itself | series_key, title, subtitle, highlight [y0,y1], end_label, callout |
| end | logo, line, follow button | line, button |

Icons: box, coin, doc, plane, tower, magnifier, route, chart_up, ruler, scale.
Colors: navy, red, grey, green, orange. Example: tools/style_sample/ireland_full.json (5:39).

## Writing rules
- One question per video, answered with causes ("why"), not a list of rankings.
- Every number and cause needs a source you have read; list them in `sources` and `review.sources`.
- Change the picture every 4-6 s: keep scenes to 1-2 sentences, use cues inside longer scenes.
- Music varies per run (seed = run count).
