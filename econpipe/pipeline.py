"""End-to-end run: data -> story -> script -> checks -> voice -> video -> Shorts -> upload -> notify."""
from __future__ import annotations

import json
import random
from datetime import timedelta
from pathlib import Path

from . import checks, state as st_mod, telegram, writer
from .config import OUT_DIR, ROOT, settings
from .llm import LLMError, make_llm
from .stories import Story


class Abort(RuntimeError):
    pass


def log(msg: str) -> None:
    print(msg, flush=True)


# ------------------------------------------------------------------ data
def load_data(offline: bool):
    if offline:
        from . import fixtures
        return fixtures.build()
    from . import sources
    datasets = {}
    for src, spec, meta in sources.indicator_specs():
        key = f"{src}:{spec['id']}"
        try:
            datasets[key] = sources.FETCHERS[src](spec, meta)
            log(f"[data] {key}: {len(datasets[key].df)} rows")
        except Exception as exc:
            log(f"[data] skip {key}: {exc}")
    if len(datasets) < 5:
        raise Abort(f"Only {len(datasets)} datasets loaded; refusing to build a story from too little data")
    pop = sources.population()
    regions = sources.wb_countries().set_index("iso3")["region"]
    return datasets, pop, regions


# ------------------------------------------------------------------ choose
def candidate_pool(datasets, pop, regions, cfg, history, seed, limit: int = 10, quota_scale: int = 1,
                   weekly_pool: bool = False) -> list[Story]:
    """Stories that pass anti-repetition, spread across formats (no LLM involved).

    weekly_pool: stories are scripted now but published over the coming week, so the
    rules about the *next* video (format of the last video, weekly cap) do not apply;
    tools/validate_queue.py re-checks each item in publish order.
    """
    from .stories import all_candidates
    recent_countries = {c for h in history[-6:] for c in h.get("countries", [])}
    cands = all_candidates(datasets, pop, regions, cfg, seed, recent_countries)
    avoid = set(cfg.get("topics", {}).get("avoid_countries", []))
    ok = []
    for c in cands:
        hit = avoid.intersection(c.to_dict().get("countries", []))
        if hit:
            log(f"[topic] skip '{c.working_title}': sensitive country {sorted(hit)}")
            continue
        # Weekly pool: no cooldowns here. Items publish over the next days, and tools/validate_queue.py
        # checks each one as of its planned day.
        allowed, why = (True, "ok") if weekly_pool else checks.story_allowed(c.to_dict(), history, cfg["anti_repetition"])
        if allowed and len(c.scenes) >= 7:
            ok.append(c)
        else:
            log(f"[topic] reject '{c.working_title}': {why if not allowed else 'too few scenes'}")
    if not ok:
        raise Abort("No story candidate passed the anti-repetition rules")
    # Diversity before ranking, weighted toward the formats with built-in tension
    # (two countries diverging, two indicators compared); shuffled by seed.
    rng = random.Random(seed)
    rng.shuffle(ok)
    quota = cfg.get("topics", {}).get("format_quota", {})
    ok.sort(key=lambda c: -quota.get(c.format, 2))
    pool, per_fmt = [], {}
    for c in ok:
        if per_fmt.get(c.format, 0) < quota.get(c.format, 2) * quota_scale:
            pool.append(c)
            per_fmt[c.format] = per_fmt.get(c.format, 0) + 1
    return pool[:limit]


def choose_stories(llm, datasets, pop, regions, cfg, history, seed) -> list[Story]:
    """Candidate stories, best first."""
    pool = candidate_pool(datasets, pop, regions, cfg, history, seed)
    summary = [{"index": i, "format": c.format, "working_title": c.working_title,
                "facts_preview": [f["text"] for f in c.facts[:3]]} for i, c in enumerate(pool)]
    ranking = llm.json(writer.rank_topics_prompt(summary, [h["title"] for h in history[-30:]]), writer.SYSTEM, temperature=0.3)
    if isinstance(ranking, list):  # Gemini sometimes returns the bare list instead of {"ranking": [...]}
        ranking = {"ranking": ranking}
    min_surprise = cfg.get("topics", {}).get("min_surprise", 0)
    ranked = [r for r in ranking.get("ranking", []) if isinstance(r.get("index"), int) and 0 <= r["index"] < len(pool)]
    for r in ranked:
        log(f"[topic] surprise {r.get('surprise')}: '{pool[r['index']].working_title}'")
    good = [r for r in ranked if (r.get("surprise") or 0) >= min_surprise]
    order, seen = [], set()
    for r in good + ranked:
        if r["index"] not in seen:
            seen.add(r["index"])
            order.append(pool[r["index"]])
            if len(order) == 1:
                log(f"[topic] first choice '{pool[r['index']].working_title}' ({r.get('reason', '')[:120]})")
    order += [c for i, c in enumerate(pool) if i not in seen]
    return order


# ------------------------------------------------------------------ script + checks
def full_text(script: dict) -> str:
    return " ".join([script.get("intro", "")] + [s["narration"] for s in script["scenes"]] + [script.get("outro", "")])


def write_checked_script(llm, story: Story, cfg: dict, history: list[dict], offline: bool,
                         first_draft: dict | None = None, claude_reviewed: bool = False) -> dict:
    """claude_reviewed: the queued draft was fact-checked by the weekly Claude session (item["claude_review"]),
    so it skips the Gemini review; the code checks (numbers, policy, length, repetition) still apply."""
    target = cfg["video"]["target_words"]
    openers = [h.get("opener", "") for h in history[-12:] if h.get("opener")]
    sd = story.to_dict()
    prompt = writer.script_prompt(sd, target, openers)
    feedback = ""
    for attempt in range(3):
        if attempt == 0 and first_draft:
            log("[script] attempt 1: using the queued Claude script")
            script = {k: v for k, v in first_draft.items() if k in ("title", "intro", "scenes", "outro")}
        else:
            log(f"[script] attempt {attempt + 1}: asking Gemini for ~{target} words")
            script = llm.json(prompt + feedback, writer.SYSTEM)
        ids = {s["id"] for s in story.scenes}
        got = {s.get("id") for s in script.get("scenes", [])}
        problems = []
        if ids - got:
            problems.append(f"missing scenes {sorted(ids - got)}")
        text = full_text(script)
        words = len(text.split())
        lo, hi = checks.word_range(cfg["video"])
        if not offline and not (lo <= words <= hi):
            problems.append(f"length {words} words, need {lo}-{hi}")
        bad_nums = checks.numbers_check(text, story.facts)
        if bad_nums:
            problems.append(f"numbers not in facts: {bad_nums[:12]}")
        pol = checks.policy_check(text + " " + script.get("title", ""))
        if pol:
            problems.append(f"policy: {pol}")
        sim = checks.title_too_similar(script.get("title", ""), history, cfg["anti_repetition"])
        if sim:
            problems.append(f"title too similar to past title '{sim}'")
        ov = checks.script_overlap(text, history, cfg["anti_repetition"])
        if ov > cfg["anti_repetition"]["script_overlap_max"]:
            problems.append(f"script reuses {ov:.0%} of recent phrasing")
        if not problems and attempt == 0 and first_draft and claude_reviewed:
            log(f"[script] {words} words passed code checks; fact-checked by Claude, no Gemini review needed")
            script["_words"] = words
            return script
        if not problems:
            log(f"[script] {words} words passed code checks; running Gemini review")
            try:
                review = llm.json(writer.review_prompt(text, story.facts), writer.SYSTEM, temperature=0.0)
            except LLMError as exc:
                if not (attempt == 0 and first_draft):
                    raise
                # Claude's queued scripts already passed tools/validate_queue.py; the Gemini review is a
                # second opinion, so a quota outage must not stop the upload.
                log(f"[script] Gemini review unavailable ({str(exc)[:80]}); queued script passed code checks, using it")
                review = {}
            if review.get("investment_advice"):
                problems.append("reviewer: investment advice")
            if review.get("political_stance"):
                problems.append("reviewer: political stance")
            problems += [f"unsupported: {c}" for c in review.get("unsupported_claims", [])[:8]]
            problems += [f"causal: {c}" for c in review.get("causal_claims", [])[:5]]
        if not problems:
            script["_words"] = words
            return script
        log(f"[script] attempt {attempt + 1} rejected: {problems}")
        feedback = ("\n\nYOUR PREVIOUS DRAFT WAS REJECTED. Fix these problems and rewrite everything:\n- "
                    + "\n- ".join(problems))
    raise Abort("Script failed checks 3 times; nothing rendered")


def checked_shorts(llm, story: Story, count: int, history, queued: list[dict] | None = None) -> list[dict]:
    res = {"shorts": queued} if queued else llm.json(writer.shorts_prompt(story.to_dict(), count, 125), writer.SYSTEM)
    scenes = {s["id"]: s for s in story.scenes}
    out = []
    for sh in res.get("shorts", []):
        sc = scenes.get(sh.get("scene_id"))
        if not sc:
            continue
        txt = sh.get("narration", "")
        if checks.numbers_check(txt, story.facts) or checks.policy_check(txt) or len(txt.split()) > 150:
            log(f"[shorts] dropped {sh.get('scene_id')}: failed checks")
            continue
        out.append({**sh, "chart": sc["chart"]})
    return out[:count]


def thumb_stats(story: Story) -> list[dict] | None:
    """Two contrasting numbers for the thumbnail: the verdict for two-country stories, else the first stat."""
    stats = [sc["chart"] for sc in story.scenes if sc["chart"]["type"] == "stat" and len(sc["chart"]["items"]) >= 2]
    if not stats:
        return None
    pick = next((c for c in stats if any(it["label"] == "Ratio" for it in c["items"])), stats[0])
    year = pick.get("title", "").rsplit(", ", 1)[-1]
    suffix = f", {year}" if year.isdigit() else ""
    return [{"value": it["value"], "label": f"{it['label']}{suffix}"} for it in pick["items"] if it["label"] != "Ratio"][:2]


# ------------------------------------------------------------------ description
def chapters(segments: list[dict], starts: list[float]) -> str:
    lines = []
    for seg, t in zip(segments, starts):
        m, s = divmod(int(t), 60)
        lines.append(f"{m}:{s:02} {seg['chapter']}")
    return "\n".join(lines)


def description(meta: dict, story: Story, cfg: dict, chap: str) -> str:
    srcs = "\n".join(f"- {c.replace('Source: ', '')}\n  {u}" for c, u in dict(zip(story.credits, story.urls)).items())
    return (f"{meta['description'].strip()}\n\nChapters\n{chap}\n\nData sources\n{srcs}\n\n"
            f"{cfg['channel']['disclaimer'].strip()}")


# ------------------------------------------------------------------ main run
def prescheduled_today(state: dict, dry_run: bool) -> dict | None:
    """A finished video uploaded ahead (private + publishAt) owns today's slot: queue/scheduled/YYYY-MM-DD.json
    ({video_id, title, publish_at[, format, indicators, countries]}, UTC date). Record it once in history so
    cooldowns, the weekly cap and the already-ran guard count it, and make nothing else (25 Dec 2026)."""
    today = checks.utcnow().strftime("%Y-%m-%d")
    p = ROOT / "queue" / "scheduled" / f"{today}.json"
    if not p.exists():
        return None
    try:
        pre = json.loads(p.read_text(encoding="utf-8"))
    except Exception as exc:
        log(f"[queue] {p.name} unreadable, ignoring it: {exc}")
        return None
    log(f"[queue] today is prescheduled: {pre.get('title')} ({pre.get('video_id')}, {pre.get('publish_at')})")
    if not dry_run and not any(h.get("video_id") == pre.get("video_id") for h in state["history"]):
        state["history"].append({"created_at": checks.utcnow().isoformat(), "title": pre.get("title", ""),
                                 "format": pre.get("format", "motion"), "indicators": pre.get("indicators", []),
                                 "countries": pre.get("countries", []), "opener": "", "ngram_hashes": [],
                                 "video_id": pre.get("video_id"), "prescheduled": True})
        st_mod.save(state)
    return {"status": "prescheduled", "video_id": pre.get("video_id")}


def run(offline: bool = False, dry_run: bool = False, seed: int | None = None) -> dict:
    cfg = settings()
    state = st_mod.load()
    if state.get("paused"):
        log("[run] paused via Telegram (/resume to continue)")
        return {"status": "paused"}
    import os
    pre = prescheduled_today(state, dry_run)
    if pre:
        return pre
    if os.environ.get("GITHUB_EVENT_NAME") == "schedule" and not dry_run and any(
            h.get("created_at", "")[:10] == checks.utcnow().strftime("%Y-%m-%d") for h in state["history"]):
        log("[run] a video was already made today; backup schedule does nothing")
        return {"status": "already_ran_today"}
    if checks.too_many_weekly(state["history"], cfg["anti_repetition"]):
        log("[run] weekly cap reached")
        return {"status": "weekly_cap"}
    seed = seed if seed is not None else state.get("runs", 0) * 7919 + 17
    llm = make_llm(cfg, offline)
    run_dir = OUT_DIR / f"run_{checks.utcnow():%Y%m%d_%H%M%S}"
    work = run_dir / "work"
    work.mkdir(parents=True, exist_ok=True)

    datasets, pop, regions = load_data(offline)
    from . import queue as q
    item = None if offline else q.next_ready(state["history"], cfg)
    # A new (ready/) video may still be in the making: scheduled runs before the cutoff wait for it
    # instead of spending the day on a reserve item; the last backup run uses the reserve (25 Dec 2026).
    cutoff = cfg.get("queue", {}).get("reserve_after_utc_hour", 0)
    if item and item.get("_folder") == "reserve" and os.environ.get("GITHUB_EVENT_NAME") == "schedule" \
            and not dry_run and checks.utcnow().hour < cutoff:
        log(f"[queue] only reserve items left; waiting for a new video until {cutoff:02d}:00 UTC")
        return {"status": "waiting_for_new"}
    script, story, queued_shorts, queued_meta, motion_story = None, None, None, {}, None
    if item:
        story = Story(**item["story"])
        log(f"[queue] using queued story '{story.working_title}' ({item['_path'].name})")
        try:
            script = write_checked_script(llm, story, cfg, state["history"], offline, first_draft=item["script"],
                                          claude_reviewed=checks.claude_review_ok(item))
            queued_shorts, queued_meta = item.get("shorts"), item.get("meta", {})
            motion_story = item.get("motion")
            if motion_story and (motion_story.get("review") or {}).get("verdict") != "pass":
                log("[motion] motion block has no passing Claude review; using the classic renderer")
                motion_story = None
        except Abort as exc:
            log(f"[queue] queued story failed checks, falling back to Gemini topics: {exc}")
            if not dry_run:
                q.mark_used(item, failed=True)
            item["_failed"] = True
            script, motion_story = None, None
    stories = [] if script else choose_stories(llm, datasets, pop, regions, cfg, state["history"], seed)
    for story in stories[:3]:  # if the script for one story keeps failing checks, try the next story
        log(f"[topic] writing '{story.working_title}'")
        try:
            script = write_checked_script(llm, story, cfg, state["history"], offline)
            break
        except Abort as exc:
            log(f"[topic] gave up on '{story.working_title}': {exc}")
    if script is None:
        raise Abort("Scripts for the top 3 stories all failed checks; nothing rendered")
    story.synthetic = offline or any("SYNTHETIC" in c for c in story.credits)
    (run_dir / "story.json").write_text(json.dumps(story.to_dict(), indent=1, default=str))
    if queued_meta.get("description") and queued_meta.get("tags"):
        meta = {**queued_meta, "title": script["title"]}
    else:
        meta = llm.json(writer.metadata_prompt(script["title"], full_text(script), story.credits), writer.SYSTEM, temperature=0.4)
    if checks.policy_check(meta.get("title", "") + " " + meta.get("description", "")):
        meta["description"] = ""
    meta["title"] = script["title"] if len(meta.get("title", "")) > 70 or not meta.get("title") else meta["title"]
    if motion_story and motion_story.get("meta"):  # the motion version tells its own story: its own title/description
        meta.update({k: v for k, v in motion_story["meta"].items() if v})
    (run_dir / "script.json").write_text(json.dumps({"script": script, "meta": meta}, indent=1))

    brand = cfg["channel"]["name"]
    palette = state.get("runs", 0) % 3
    data_line = "Data: " + " · ".join(dict.fromkeys(c.split("(")[0].replace("Source: ", "").strip() for c in story.credits))
    narr = {s["id"]: s["narration"] for s in script["scenes"]}
    segments = [{"chart": {"type": "title", "title": "", "headline": script["title"], "source": data_line},
                 "narration": script["intro"], "chapter": "Intro"}]
    for sc in story.scenes:
        segments.append({"chart": sc["chart"], "narration": narr.get(sc["id"], ""), "chapter": sc["chart"].get("title", "")[:60]})
    credit_lines = ["Sources"] + [c.replace("Source: ", "") for c in dict.fromkeys(story.credits)] + \
                   ["Narration: AI voice (Kokoro). Figures: computed from the sources above."]
    segments.append({"chart": {"type": "credits", "title": "Sources", "lines": credit_lines, "source": data_line},
                     "narration": script["outro"], "chapter": "Sources and recap"})

    from .tts import Narrator, SilentNarrator
    model_ok = (ROOT / cfg["voice"]["kokoro_model"]).exists()
    narrator = Narrator(cfg["voice"]) if model_ok else SilentNarrator()
    if not model_ok:
        if not offline:
            raise Abort("Kokoro model files missing (run tools/fetch_models.sh)")
        log("[tts] model files missing: offline run uses silence")

    from . import video
    long_path = run_dir / "long.mp4"
    info = None
    if motion_story and model_ok:
        from . import motion
        try:
            info = motion.render(motion_story, long_path, cfg["voice"], work / "motion", seed=state.get("runs", 0), log=log)
            chap = info["chapters"]
            srcs = "\n".join(f"- {x}" for x in motion_story.get("sources", [])) or \
                "\n".join(f"- {c.replace('Source: ', '')}" for c in dict.fromkeys(story.credits))
            desc = (f"{meta['description'].strip()}\n\nChapters\n{chap}\n\nSources\n{srcs}\n\n"
                    f"{cfg['channel']['disclaimer'].strip()}")
            result_style = "motion"
        except Exception as exc:  # never leave a day empty: fall back to the chart renderer
            log(f"[motion] render failed, falling back to the classic renderer: {exc}")
            info = None
    if info is None:
        result_style = "classic"
        info = video.build_long(segments, narrator, brand, palette, cfg["video"], work, long_path, log)
        starts, t = [], 0.0
        # rebuild starts from rendered scene files for exact chapter times
        for i in range(len(segments)):
            starts.append(t)
            t += video.ffprobe_duration(work / f"scene_{i:02}.mp4")
        chap = chapters(segments, starts)
        desc = description(meta, story, cfg, chap)
    minutes = info["duration"] / 60
    log(f"[video] long video {minutes:.1f} min ({result_style})")
    if story.format == "ranking":  # the final table, like the top of a league table
        thumb_scene = [s for s in story.scenes if s["chart"]["type"] == "bars"][-1]
    else:
        thumb_scene = next((s for s in story.scenes if s["chart"]["type"] == "line"), story.scenes[0])
    video.thumbnail(thumb_scene["chart"], meta.get("thumbnail_text", "")[:28], brand, palette, run_dir / "thumb.png",
                    thumb_stats(story))

    shorts = []
    for i, sh in enumerate(checked_shorts(llm, story, cfg["video"]["shorts_per_video"], state["history"], queued_shorts)):
        p = run_dir / f"short_{i + 1}.mp4"
        d = video.build_short(sh["chart"], sh["narration"], narrator, brand, palette, cfg["video"], work, p,
                              hook=sh.get("hook") or sh.get("title"))
        shorts.append({**sh, "path": str(p), "duration": d})
        log(f"[shorts] {p.name} {d:.1f}s")

    result = {"status": "rendered", "title": meta["title"], "minutes": round(minutes, 2), "run_dir": str(run_dir),
              "shorts": [s["path"] for s in shorts], "synthetic": story.synthetic, "style": result_style}
    (run_dir / "description.txt").write_text(desc, encoding="utf-8")

    translations = {}
    langs = cfg["upload"].get("translate_languages", [])
    if langs and not offline and not dry_run:  # dry runs save the 20-requests/day Gemini quota
        from .translate import translate_all
        translations = translate_all(llm, langs, meta["title"], desc, Path(info["srt"]), run_dir)
        result["translations"] = sorted(translations)

    vmin, vmax = cfg["video"]["min_minutes"], cfg["video"]["max_minutes"]
    if result_style == "motion":  # one tight story; better short than padded
        vmin = cfg["video"].get("motion_min_minutes", vmin)
    length_ok = vmin - 0.5 <= minutes <= vmax + 0.5
    can_upload = cfg["upload"]["enabled"] and not dry_run and not story.synthetic and length_ok
    if not length_ok:
        log(f"[upload] skipped: {minutes:.1f} min is outside {vmin}-{vmax} min")
    spoken = " ".join(sc["narration"] for sc in motion_story["scenes"]) if result_style == "motion" else \
        script["intro"] + " " + full_text(script)
    publish_at = checks.next_publish_time(cfg["schedule"]["veto_window_hours"], cfg["schedule"]["publish_hour_utc"])
    entry = {"created_at": checks.utcnow().isoformat(), "title": meta["title"], "format": story.format,
             "indicators": story.indicators, "countries": story.countries,
             "opener": " ".join(spoken.split()[:6]),
             "ngram_hashes": sorted(checks.gram_hashes(spoken, cfg["anti_repetition"]["script_ngram"]))}
    if can_upload:
        from . import youtube
        yt = youtube.client()
        now_mode = cfg["upload"].get("publish_now", False)
        privacy = "public" if now_mode else "private"
        vid = youtube.upload(yt, long_path, meta["title"], desc, meta.get("tags", []),
                             "" if now_mode else publish_at.isoformat().replace("+00:00", "Z"), cfg["upload"],
                             cfg["channel"]["default_category_id"], privacy=privacy)
        log(f"[upload] long video {vid} " + ("public now" if now_mode else f"scheduled {publish_at.isoformat()}"))
        if cfg["upload"]["upload_captions"]:
            try:
                youtube.add_captions(yt, vid, Path(info["srt"]))
            except Exception as exc:
                log(f"[upload] captions failed: {exc}")
            from .translate import LANG_NAMES
            for lang, tr in translations.items():
                try:
                    youtube.add_captions(yt, vid, tr["srt"], lang, LANG_NAMES[lang])
                except Exception as exc:
                    log(f"[upload] {lang} captions failed: {exc}")
        if translations:
            try:
                youtube.set_localizations(yt, vid, meta["title"], desc, meta.get("tags", []),
                                          cfg["channel"]["default_category_id"], translations)
            except Exception as exc:
                log(f"[upload] localized titles failed: {exc}")
        if meta.get("comment"):
            try:
                youtube.add_comment(yt, vid, meta["comment"])
            except Exception as exc:
                log(f"[upload] comment failed: {exc}")
        q.record_published(vid, meta["title"], desc, meta.get("tags", []), Path(info["srt"]))
        try:
            youtube.set_thumbnail(yt, vid, run_dir / "thumb.png")
        except Exception as exc:  # needs a phone-verified channel
            log(f"[upload] thumbnail failed: {exc}")
        state["pending"].append({"video_id": vid, "kind": "long", "title": meta["title"], "publish_at": publish_at.isoformat()})
        entry["video_id"] = vid
        sched = cfg["schedule"]
        # Shorts are always spread out (never all live at once), even when the long video goes public now.
        base = checks.utcnow() + timedelta(hours=sched.get("shorts_first_delay_hours", 12)) if now_mode else \
            publish_at + timedelta(hours=sched["shorts_spacing_hours"])
        for i, sh in enumerate(shorts):
            when = base + timedelta(hours=sched["shorts_spacing_hours"] * i)
            sdesc = (f"{sh['title']}\nFull video: https://youtu.be/{vid}\n\n"
                     f"{segments[0]['chart']['source']}\n{cfg['channel']['disclaimer'].strip()}\n#Shorts")
            try:
                sid = youtube.upload(yt, Path(sh["path"]), f"{sh['title'][:90]} #Shorts", sdesc, meta.get("tags", []),
                                     when.isoformat(timespec="seconds").replace("+00:00", "Z"), cfg["upload"],
                                     cfg["channel"]["default_category_id"], privacy="private")
            except Exception as exc:  # e.g. uploadLimitExceeded: the long video is up, so still save state
                log(f"[upload] short {i + 1} failed, skipping the rest (file kept in the run artifact): {exc}")
                break
            state["pending"].append({"video_id": sid, "kind": "short", "title": sh["title"], "publish_at": when.isoformat(),
                                     "parent": vid})
            log(f"[upload] short {sid} scheduled {when.isoformat(timespec='minutes')}")
        result["status"] = "scheduled"
        result["video_id"] = vid
        telegram.send_photo(run_dir / "thumb.png",
                            f"Scheduled: {meta['title']}\nGoes live {publish_at:%Y-%m-%d %H:%M} UTC ({len(shorts)} Shorts after)\n"
                            f"Preview (signed in): https://youtu.be/{vid}\nVeto: /veto {vid}   (all: /veto all)")
    else:
        telegram.send(f"Rendered but NOT uploaded ({'dry run' if dry_run else 'synthetic' if story.synthetic else 'length/upload off'}): "
                      f"{meta['title']} ({minutes:.1f} min). Files are in the workflow artifacts.")
    if item and script is not None and not item.get("_failed") and not dry_run and can_upload:
        q.mark_used(item)
    if not dry_run and not story.synthetic and entry.get("video_id"):  # only uploaded videos count for cooldowns
        state["history"].append(entry)
        state["runs"] = state.get("runs", 0) + 1
        st_mod.save(state)
    (run_dir / "result.json").write_text(json.dumps(result, indent=1))
    return result


# ------------------------------------------------------------------ veto loop
def veto_poll() -> dict:
    cfg = settings()
    state = st_mod.load()
    cmds, state["tg_offset"] = telegram.poll(state.get("tg_offset", 0))
    now = checks.utcnow()
    from datetime import datetime
    state["pending"] = [p for p in state["pending"] if datetime.fromisoformat(p["publish_at"]) > now]
    done = []
    yt = None
    for c in cmds:
        parts = c.split()
        cmd = parts[0].split("@")[0].lower()
        if cmd == "/pause":
            state["paused"] = True
            telegram.send("Paused. No new videos until /resume.")
        elif cmd == "/resume":
            state["paused"] = False
            telegram.send("Resumed.")
        elif cmd == "/status":
            lines = [f"{p['kind']} {p['video_id']} -> {p['publish_at'][:16]} UTC: {p['title'][:60]}" for p in state["pending"]]
            telegram.send(("Paused. " if state["paused"] else "") + ("Pending:\n" + "\n".join(lines) if lines else "Nothing pending."))
        elif cmd == "/veto" and len(parts) > 1:
            from . import youtube
            yt = yt or youtube.client()
            target = parts[1]
            hits = [p for p in state["pending"] if target == "all" or p["video_id"] == target or p.get("parent") == target]
            for p in hits:
                try:
                    youtube.cancel_schedule(yt, p["video_id"], cfg["upload"]["made_for_kids"])
                    done.append(p["video_id"])
                except Exception as exc:
                    telegram.send(f"Veto failed for {p['video_id']}: {exc}")
            state["pending"] = [p for p in state["pending"] if p["video_id"] not in done]
            telegram.send(f"Vetoed {len(done)} video(s); they stay private." if done else f"No pending video matches {target}.")
    st_mod.save(state)
    return {"commands": cmds, "vetoed": done}


def make_candidates(n: int = 24, scale: int = 3) -> str:
    """For the weekly Claude session: real data -> stories with computed facts, saved to queue/candidates."""
    from . import queue as q
    cfg = settings()
    state = st_mod.load()
    datasets, pop, regions = load_data(False)
    seed = int(checks.utcnow().strftime("%Y%m%d"))
    pool, seen = [], set()
    for s in (seed, seed + 1, seed + 2):  # different seeds pick different country pairs and highlights
        for c in candidate_pool(datasets, pop, regions, cfg, state["history"], s, limit=n, quota_scale=scale, weekly_pool=True):
            if c.working_title not in seen:
                seen.add(c.working_title)
                pool.append(c)
    path = q.write_candidates(pool)
    return f"{len(pool)} candidates -> {path.relative_to(ROOT)}"


def _published_at(loc_dir: Path) -> str:
    try:
        return json.loads((loc_dir.parent / "meta.json").read_text(encoding="utf-8")).get("published_at", "")
    except (OSError, ValueError):
        return ""


def localize() -> list[str]:
    """Upload Claude's translations in published/<id>/loc/ (subtitles + titles).

    Each subtitle that uploads gets a <lang>.done marker; UPLOADED is written only when none failed,
    so a quota error is retried on the next run instead of being lost."""
    from . import queue as q, youtube
    from .translate import LANG_NAMES
    cfg = settings()
    done = []
    todo = [d for d in q.PUBLISHED.glob("*/loc") if any(d.glob("*.json")) and not (d / "UPLOADED").exists()]
    if not todo:
        return ["nothing to upload"]
    todo.sort(key=_published_at)  # oldest video first
    cap = int(cfg["upload"].get("localize_max_videos_per_run", 2))
    if len(todo) > cap:  # stay inside the 10,000-unit daily quota; the daily cron takes the rest
        done.append(f"{len(todo) - cap} video(s) left for the next run (limit {cap} per run)")
        todo = todo[:cap]
    yt = youtube.client()
    for loc_dir in todo:
        vid = loc_dir.parent.name
        loc = {}
        failed = False
        mf = loc_dir.parent / "meta.json"
        loc_titles = (json.loads(mf.read_text(encoding="utf-8")).get("loc_titles") or {}) if mf.exists() else {}
        for jf in sorted(loc_dir.glob("*.json")):
            lang = jf.stem
            tr = json.loads(jf.read_text(encoding="utf-8"))
            srt = loc_dir / f"{lang}.srt"
            mark = loc_dir / f"{lang}.done"
            if srt.exists() and not mark.exists():
                try:
                    youtube.replace_captions(yt, vid, srt, lang, LANG_NAMES.get(lang, lang))
                    mark.write_text(checks.utcnow().isoformat())
                    done.append(f"{vid} {lang} subtitles")
                except Exception as exc:
                    failed = True
                    done.append(f"{vid} {lang} subtitles FAILED: {exc}")
                    if "quotaExceeded" in str(exc):  # failed calls cost quota too: stop until the reset
                        done.append("quota exceeded: stopping, the next run retries the rest")
                        return done
            if tr.get("title") and tr.get("description"):
                # a video retitled after publishing keeps its newer translated titles (published/<id>/meta.json loc_titles)
                tr["title"] = loc_titles.get(lang) or tr["title"]
                loc[lang] = tr
        if loc:
            cur = youtube.get_snippet(yt, vid)
            sn = cur.get("snippet", {})
            merged = {**cur.get("localizations", {}), **{k: {"title": v["title"][:100], "description": v["description"][:4900]}
                                                          for k, v in loc.items()}}
            yt.videos().update(part="snippet,localizations", body={
                "id": vid,
                "snippet": {"title": sn.get("title", ""), "description": sn.get("description", ""),
                            "tags": sn.get("tags", []), "categoryId": sn.get("categoryId", cfg["channel"]["default_category_id"]),
                            "defaultLanguage": "en", "defaultAudioLanguage": "en"},
                "localizations": merged}).execute()
            done.append(f"{vid} titles: {', '.join(sorted(loc))}")
        if failed:  # keep the folder open; a later run retries only the missing languages
            continue
        (loc_dir / "UPLOADED").write_text(checks.utcnow().isoformat())
    return done
