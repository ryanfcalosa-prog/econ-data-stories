from econpipe import checks
from econpipe.charts import count_up, spread

FACTS = [
    {"id": "F1", "text": "GDP per person in 1990: Vietnam $1,234, Kenya $1,190", "numbers": [1234, 1190], "years": [1990]},
    {"id": "F2", "text": "In 2023, Vietnam's value is 2.4 times Kenya's", "numbers": [2.4], "years": [2023]},
    {"id": "F3", "text": "Urban share 34.6% in 2023", "numbers": [34.6], "years": [2023]},
]
CFG = {"indicator_cooldown_days": 28, "country_cooldown_days": 14, "format_no_repeat_last": 1,
       "title_similarity_max": 0.62, "script_ngram": 8, "script_overlap_max": 0.04, "max_long_videos_per_week": 3}


def test_numbers_pass_with_rounding():
    text = "In 1990 Vietnam stood at $1,234, about 1,200 dollars. By 2023 it was 2.4 times Kenya, with 35% urban."
    assert checks.numbers_check(text, FACTS) == []


def test_numbers_flag_invented():
    bad = checks.numbers_check("Exports reached 61.2% in 2023 and 4,900 dollars in 1985.", FACTS)
    assert any("61.2" in b for b in bad)
    assert any("1985" in b for b in bad)


def test_policy_flags_advice_and_politics():
    assert checks.policy_check("You should invest in emerging markets now")
    assert checks.policy_check("This was thanks to the government's brilliant policies")
    assert checks.policy_check("Smash that like button")
    assert checks.policy_check("Life expectancy rose from 61 to 73 years.") == []


def test_story_cooldown_and_format_rotation():
    now = checks.utcnow().isoformat()
    hist = [{"created_at": now, "indicators": ["worldbank:NY.GDP.PCAP.KD"], "countries": ["VNM"], "format": "divergence",
             "title": "Vietnam and Kenya: same start"}]
    story = {"indicators": ["worldbank:NY.GDP.PCAP.KD"], "countries": ["BRA"], "format": "then_vs_now"}
    assert checks.story_allowed(story, hist, CFG)[0] is False
    story = {"indicators": ["imf:LUR"], "countries": ["BRA"], "format": "divergence"}
    assert checks.story_allowed(story, hist, CFG)[0] is False
    story = {"indicators": ["imf:LUR"], "countries": ["BRA"], "format": "relationship"}
    assert checks.story_allowed(story, hist, CFG)[0] is True


def test_title_similarity_and_overlap():
    hist = [{"title": "Vietnam and Kenya: same start, different paths",
             "ngram_hashes": sorted(checks.gram_hashes("one two three four five six seven eight nine ten", 8))}]
    assert checks.title_too_similar("Vietnam and Kenya: same start, different path", hist, CFG)
    assert not checks.title_too_similar("How the world's fertility rate halved", hist, CFG)
    assert checks.script_overlap("one two three four five six seven eight nine ten", hist, CFG) == 1.0


def test_label_spread_and_countup():
    out = spread([0.5, 0.51, 0.52], 0.07)
    assert all(b - a >= 0.069 for a, b in zip(sorted(out), sorted(out)[1:]))
    assert count_up("$4,567", 0.5) == "$2,284"
    assert count_up("+2.3%", 1.0) == "+2.3%"


def test_claude_review_ok():
    from econpipe.checks import claude_review_ok
    assert not claude_review_ok({})
    assert not claude_review_ok({"claude_review": {"verdict": "fail", "checked_at": "x", "sentences_checked": 3}})
    assert claude_review_ok({"claude_review": {"verdict": "pass", "checked_at": "2026-12-22T05:00:00Z",
                                               "sentences_checked": 3}})
