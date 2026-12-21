"""Prompts. The model never sees raw data: only pre-computed facts, so every
number it can say has already been calculated in code."""
from __future__ import annotations

import json

SYSTEM = """You write narration for a YouTube channel that tells stories with public economic and social statistics.
House rules, never break them:
1. DESCRIPTIVE ONLY. Describe what the numbers show. Do not explain causes as fact. You may say a change
   "coincided with" or "happened alongside" something only if that something is in the facts.
2. NO INVESTMENT OR FINANCIAL ADVICE. Never suggest buying, selling, investing, or what a viewer should do with money.
   No predictions about markets, currencies, or asset prices.
3. NO POLITICAL POSITION. Do not praise or blame governments, parties, leaders, or ideologies. Do not name politicians.
4. NUMBERS: use ONLY numbers that appear in the provided facts, written the same way (you may round to fewer
   decimals or say "about"). Years must come from the facts. Never invent a number, percentage, rank or date.
   Do NOT calculate new numbers yourself (no differences, sums, ratios or averages). If a change is not
   already given as a number in the facts, describe it in words ("roughly doubled", "rose sharply") instead.
   One exception: you may say how many years lie between two years that both appear in the facts
   ("over those thirty-five years"), written in words.
5. ONLY THE FACTS GIVEN. Do not add outside knowledge: no explanations of why a measure behaves as it does
   (for example why a rate can exceed 100 percent), no geography, no history, no claims about what the
   data "includes" or "counts", and no statements about years or values that are not in the facts
   (no "steadily", "throughout", "highest ever" unless the facts say so). When unsure, leave the sentence out.
   A short, plain script that stays inside the facts is better than a rich one that adds context.
5b. Respectful, neutral wording about every country. No national stereotypes.
6. Plain spoken English for the ear: short sentences, no lists, no markdown, no emojis, no stage directions.
7. Original phrasing each time. Avoid stock YouTube phrases such as "smash that like button", "in today's video",
   "let's dive in", "buckle up", "you won't believe".
Return valid JSON only."""


def _wrap(task: str, payload: dict, instructions: str) -> str:
    return f"TASK: {task}\n{instructions}\nINPUT_JSON:{json.dumps(payload, ensure_ascii=False)}"


def rank_topics_prompt(cands: list[dict], recent_titles: list[str]) -> str:
    return _wrap("rank_topics", {"candidates": cands, "recent_titles": recent_titles},
                 "Rank the candidate stories by how interesting and clear they would be for a general, global "
                 "English-speaking audience curious about how the world is changing. The most important test is "
                 "SURPRISE: would a typical viewer guess the answer before watching? Stories whose outcome everyone "
                 "can predict (e.g. 'internet use went up everywhere') rank low; stories with an unexpected winner, a "
                 "reversal, two countries that started equal and ended far apart, or a pattern that breaks a common "
                 "assumption rank high. Give each a surprise score from 1 (obvious) to 10 (most viewers would guess "
                 "wrong). Second test, AUDIENCE VALUE: the channel needs watch time from viewers in the US, UK, Canada, "
                 "Australia and Western Europe, so prefer stories about money and living standards (income, wages, "
                 "prices, debt, jobs, life expectancy) and stories that include countries those viewers care about "
                 "(United States, United Kingdom, Canada, Australia, Germany, Japan, China, India, South Korea). "
                 "Penalise candidates close to recent_titles. Reply as "
                 "{\"ranking\":[{\"index\":int,\"surprise\":int,\"reason\":str}]} best first.")


def script_prompt(story: dict, target_words: int, avoid_openers: list[str]) -> str:
    per = max(80, target_words // max(1, len(story["scenes"])))
    payload = {
        "working_title": story["working_title"],
        "format": story["format"],
        "facts": story["facts"],
        "scenes": [{"id": s["id"], "brief": s["brief"], "facts": s["facts"], "chart_title": s["chart"].get("title")}
                   for s in story["scenes"]],
        "avoid_openers": avoid_openers,
    }
    return _wrap("write_script", payload,
                 f"Write the full narration. Total about {target_words} words. Each scene about {per} words and must "
                 "talk about what its chart shows, using its listed facts (you may also reuse earlier facts). "
                 "Scenes are in suspense order: never mention a figure, ratio or end result before the scene whose "
                 "facts first contain it, so the payoff lands late. Keep momentum: each scene adds something new, "
                 "never restate the same number twice in a row, vary sentence openings, and end most scenes with a "
                 "short line that pulls the viewer into the next one. "
                 "The intro (40-70 words) opens with a question or a contrast the viewer cannot answer yet (for example "
                 "two countries that started level, or a surprising leader), built only from the facts, and promises "
                 "the answer later in the video; do not start it with any phrase in "
                 "avoid_openers. The outro (40-70 words) recaps, reminds viewers the sources are on screen and in the "
                 "description, and invites comments on what dataset to explore next. Title: max 70 characters, honest, "
                 "and framed as a question or a contrast that creates curiosity (e.g. 'Same Start, Different Paths: "
                 "A vs B', 'Which Region Gained the Most Years of Life?'). Never 'Why...' (the data shows what happened, "
                 "not why) and no clickbait claims the data does not support. If format is 'ranking', the title is a "
                 "search phrase people type, not a riddle: 'Countries with the Highest <measure> (<first year>-<last "
                 "year>)' or 'Richest Countries by GDP per Person (1990-2024)', using the measure and the years in the "
                 "facts; in the race scenes, narrate the overtakes in order as the years tick by. Reply as {\"title\":str,\"intro\":str,"
                 "\"scenes\":[{\"id\":str,\"narration\":str}],\"outro\":str}.")


def shorts_prompt(story: dict, count: int, max_words: int) -> str:
    facts = {f["id"]: f["text"] for f in story["facts"]}
    scenes = [{"id": s["id"], "brief": s["brief"], "chart_title": s["chart"].get("title"), "chart_type": s["chart"]["type"],
               "fact_texts": [facts[f] for f in s["facts"]]} for s in story["scenes"]
              if s["chart"]["type"] in ("line", "slope", "scatter", "dotstrip", "race", "bars")]
    return _wrap("write_shorts", {"scenes": scenes, "count": count},
                 f"Pick the {count} scenes that work best as standalone vertical Shorts and write a narration of at most "
                 f"{max_words} words each. Open with the single most surprising fact in the first sentence. If any scene "
                 "has chart_type 'bars' (a top-of-the-table leaderboard), always include the last one: its title is a "
                 "search phrase such as 'Countries with the Highest Life Expectancy in 2023' and its first sentence "
                 "names number one. End with "
                 "a neutral line pointing to the full video. hook: max 40 characters shown big on screen for the first "
                 "2 seconds, a question or contrast that makes people stay (e.g. 'Same start. Who won?'), no numbers. "
                 "title: max 70 characters for YouTube. Same house rules. Reply as "
                 "{\"shorts\":[{\"scene_id\":str,\"hook\":str,\"title\":str,\"narration\":str}]}.")


def review_prompt(narration: str, facts: list[dict]) -> str:
    return _wrap("review", {"narration": narration, "facts": facts},
                 "You are a strict fact checker and policy reviewer. Compare the narration with the facts. List every "
                 "claim that is not supported by the facts (numbers, years, rankings, comparisons, causes). Flag "
                 "investment or financial advice, any political position (praise/blame of governments, parties, "
                 "leaders, ideologies), and causal claims stated as fact. Do NOT flag: the number of years between two "
                 "years that both appear in the facts; rounding of a fact's number; or plain words that match the "
                 "direction the facts show (rose, fell, pulled ahead, the gap widened between the first and last year). "
                 "Do flag any other number, difference, rank change or ratio not written in the facts. Reply as {\"unsupported_claims\":[str],"
                 "\"investment_advice\":bool,\"political_stance\":bool,\"causal_claims\":[str],\"notes\":str}.")


def metadata_prompt(title: str, narration: str, credits: list[str]) -> str:
    return _wrap("metadata", {"title": title, "narration": narration[:6000], "credits": credits},
                 "Write YouTube metadata. description: 2 short paragraphs summarising what the video shows (no "
                 "advice, no politics, no hashtags spam; at most 3 hashtags at the end). tags: 8-12 lowercase "
                 "tags. thumbnail_text: 2-4 punchy words that create a contrast or a question (e.g. 'SAME START, DIFFERENT PATHS', "
                 "'WHO PULLED AHEAD?'), factual, no numbers (the numbers are drawn separately). Keep the given title unless it exceeds 70 "
                 "characters. comment: one short, friendly, neutral question to post as the first comment that invites "
                 "viewers to share which country or dataset surprised them or what to explore next (no politics). "
                 "Reply as {\"title\":str,\"description\":str,\"tags\":[str],\"thumbnail_text\":str,\"comment\":str}.")
