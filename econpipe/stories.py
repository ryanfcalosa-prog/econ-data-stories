"""Turns datasets into story candidates: scenes (chart specs) plus a list of
verified facts. The LLM later writes narration, but it may only use these facts.
Formats are deliberately varied. "ranking" is the only bar chart race, and it is always narrated:
the voice explains the overtakes, so it never ships as a music-only template video."""
from __future__ import annotations

import math
import random
from dataclasses import dataclass, field

import numpy as np
import pandas as pd

from .sources import Dataset

FORMATS = ("divergence", "then_vs_now", "country_profile", "relationship", "ranking")
POSITIVE_FMTS = {"usd", "years", "num", "per1000", "tonnes"}


# ------------------------------------------------------------------ formatting
def fmt_value(v: float, fmt: str) -> str:
    if v is None or (isinstance(v, float) and math.isnan(v)):
        return "n/a"
    a = abs(v)
    if fmt == "usd":
        return f"${v:,.0f}" if a >= 100 else f"${v:,.2f}"
    if fmt == "pct":
        return f"{v:.1f}%"
    if fmt == "years":
        return f"{v:.1f} years"
    if fmt == "per1000":
        return f"{v:.1f} per 1,000"
    if fmt == "tonnes":
        return f"{v:.1f} tonnes"
    if fmt == "ratio":
        return f"{v:.1f}x"
    return f"{v:,.0f}" if a >= 100 else f"{v:.2f}".rstrip("0").rstrip(".")


def display_number(v: float, fmt: str) -> float:
    """The number a viewer hears, after rounding, so the checker compares like with like."""
    if fmt == "usd":
        return round(v) if abs(v) >= 100 else round(v, 2)
    if fmt in ("pct", "years", "per1000", "tonnes", "ratio"):
        return round(v, 1)
    return round(v) if abs(v) >= 100 else round(v, 2)


@dataclass
class Story:
    format: str
    working_title: str
    indicators: list[str]
    countries: list[str]
    scenes: list[dict] = field(default_factory=list)
    facts: list[dict] = field(default_factory=list)
    credits: list[str] = field(default_factory=list)
    urls: list[str] = field(default_factory=list)
    score: float = 0.0
    synthetic: bool = False

    def add_fact(self, text: str, numbers: list[float], years: list[int] = ()) -> str:
        fid = f"F{len(self.facts) + 1}"
        self.facts.append({"id": fid, "text": text, "numbers": [float(n) for n in numbers],
                           "years": [int(y) for y in years]})
        return fid

    def add_scene(self, chart: dict, facts: list[str], brief: str) -> None:
        self.scenes.append({"id": f"s{len(self.scenes) + 1}", "chart": chart, "facts": facts, "brief": brief})

    def to_dict(self) -> dict:
        return self.__dict__.copy()


# ------------------------------------------------------------------ helpers
def _coverage_years(panel: pd.DataFrame, min_frac: float = 0.6) -> tuple[int, int]:
    counts = panel.notna().sum()
    good = counts[counts >= counts.max() * min_frac]
    return int(good.index.min()), int(good.index.max())


def _eligible(ds: Dataset, pop: pd.DataFrame, min_pop: float) -> pd.DataFrame:
    panel = ds.panel()
    big = pop[pop["pop"] >= min_pop].index
    return panel[panel.index.isin(big)]


# Everyday English names for viewers (World Bank style "Korea, Rep." sounds odd when read aloud).
COMMON_NAMES = {
    "KOR": "South Korea", "PRK": "North Korea", "VEN": "Venezuela", "IRN": "Iran", "EGY": "Egypt",
    "COD": "DR Congo", "COG": "Republic of the Congo", "LAO": "Laos", "YEM": "Yemen", "RUS": "Russia",
    "SYR": "Syria", "VNM": "Vietnam", "KGZ": "Kyrgyzstan", "SVK": "Slovakia", "HKG": "Hong Kong",
    "GMB": "The Gambia", "BHS": "The Bahamas", "CIV": "Côte d'Ivoire", "TUR": "Türkiye", "CZE": "Czechia",
    "MKD": "North Macedonia", "FSM": "Micronesia", "MAC": "Macao", "BOL": "Bolivia", "TZA": "Tanzania",
    "MDA": "Moldova", "PSE": "Palestinian territories", "USA": "United States", "GBR": "United Kingdom",
    "ARE": "United Arab Emirates", "CAF": "Central African Republic", "DOM": "Dominican Republic",
}


def clean_name(iso: str, raw: str) -> str:
    if iso in COMMON_NAMES:
        return COMMON_NAMES[iso]
    raw = str(raw)
    if ", " in raw:  # "Bahamas, The" / "Something, Rep." -> drop the suffix
        raw = raw.split(", ")[0]
    return raw


def _names(ds: Dataset) -> dict:
    raw = ds.df.drop_duplicates("iso3").set_index("iso3")["country"].to_dict()
    return {iso: clean_name(iso, n) for iso, n in raw.items()}


def _series(panel: pd.DataFrame, iso: str, y0: int, y1: int) -> list[list[float]]:
    row = panel.loc[iso]
    return [[int(y), float(v)] for y, v in row.items() if y0 <= y <= y1 and pd.notna(v)]


def _median_series(panel: pd.DataFrame, y0: int, y1: int) -> list[list[float]]:
    cols = [c for c in panel.columns if y0 <= c <= y1]
    med = panel[cols].median()
    return [[int(y), float(v)] for y, v in med.items() if pd.notna(v)]


def _cagr(v0: float, v1: float, years: int) -> float | None:
    if v0 is None or v1 is None or v0 <= 0 or v1 <= 0 or years <= 0:
        return None
    return ((v1 / v0) ** (1 / years) - 1) * 100


def _value(panel, iso, year):
    try:
        v = panel.loc[iso, year]
        return None if pd.isna(v) else float(v)
    except KeyError:
        return None


def _base_chart(kind: str, ds: Dataset, title: str, **kw) -> dict:
    return {"type": kind, "title": title, "subtitle": f"{ds.title}, {ds.unit}", "fmt": ds.fmt,
            "source": ds.credit, **kw}


# ------------------------------------------------------------------ format: divergence
def divergence(ds: Dataset, pop, min_pop, related: list[Dataset], rng: random.Random, pref_start: int) -> Story | None:
    if ds.fmt not in POSITIVE_FMTS:
        return None
    panel = _eligible(ds, pop, min_pop)
    y0, y1 = _coverage_years(panel)
    y0 = max(y0, pref_start) if y1 - pref_start >= 20 else y0
    sub = panel[[y0, y1]].dropna()
    if len(sub) < 20:
        return None
    names = _names(ds)
    pairs = []
    isos = list(sub.index)
    for i, a in enumerate(isos):
        for b in isos[i + 1:]:
            a0, b0 = sub.loc[a, y0], sub.loc[b, y0]
            if a0 <= 0 or b0 <= 0 or abs(a0 - b0) / ((a0 + b0) / 2) > 0.12:
                continue
            a1, b1 = sub.loc[a, y1], sub.loc[b, y1]
            if a1 <= 0 or b1 <= 0:
                continue
            gap = abs(math.log(a1 / b1))
            pairs.append((gap, a, b))
    if not pairs:
        return None
    pairs.sort(reverse=True)
    gap, a, b = rng.choice(pairs[:12])
    if sub.loc[a, y1] < sub.loc[b, y1]:
        a, b = b, a  # a = the one that ended higher
    na, nb = names[a], names[b]
    f = ds.fmt
    st = Story("divergence", f"{na} and {nb}: same start, different paths ({ds.title})",
               [f"{ds.source}:{ds.id}"], [a, b], credits=[ds.credit], urls=[ds.url], score=gap)
    a0, b0, a1, b1 = (float(sub.loc[a, y0]), float(sub.loc[b, y0]), float(sub.loc[a, y1]), float(sub.loc[b, y1]))
    ratio = a1 / b1
    fa = st.add_fact(f"{ds.title} in {y0}: {na} {fmt_value(a0, f)}, {nb} {fmt_value(b0, f)}",
                     [display_number(a0, f), display_number(b0, f)], [y0])
    fb = st.add_fact(f"{ds.title} in {y1}: {na} {fmt_value(a1, f)}, {nb} {fmt_value(b1, f)}",
                     [display_number(a1, f), display_number(b1, f)], [y1])
    fr = st.add_fact(f"In {y1}, {na}'s value is {ratio:.1f} times {nb}'s", [round(ratio, 1)], [y1])
    st.add_scene({"type": "stat", "title": f"{ds.title}, {y0}", "source": ds.credit,
                  "items": [{"label": na, "value": fmt_value(a0, f)}, {"label": nb, "value": fmt_value(b0, f)}]},
                 [fa], "Hook: the two countries started almost level")
    st.add_scene({"type": "map", "title": f"{na} and {nb}", "subtitle": f"Same starting point in {y0}",
                  "source": ds.credit, "highlight": [a, b], "labels": {a: na, b: nb}},
                 [fa], "Where the two countries are on the map (geography only, no other claims)")
    mid = (y0 + y1) // 2
    for lo, hi, label in ((y0, mid, "first"), (mid, y1, "second")):
        va, vb = _value(panel, a, lo), _value(panel, b, lo)
        wa, wb = _value(panel, a, hi), _value(panel, b, hi)
        if None in (va, vb, wa, wb):
            continue
        ga, gb = _cagr(va, wa, hi - lo), _cagr(vb, wb, hi - lo)
        fid = st.add_fact(
            f"{lo}–{hi}: {na} went from {fmt_value(va, f)} to {fmt_value(wa, f)} (avg {ga:+.1f}%/yr); "
            f"{nb} from {fmt_value(vb, f)} to {fmt_value(wb, f)} (avg {gb:+.1f}%/yr)",
            [display_number(va, f), display_number(wa, f), round(ga, 1), display_number(vb, f),
             display_number(wb, f), round(gb, 1)], [lo, hi])
        st.add_scene(_base_chart("line", ds, f"The {label} half: {lo}–{hi}",
                                 series=[{"label": na, "points": _series(panel, a, lo, hi), "highlight": True},
                                         {"label": nb, "points": _series(panel, b, lo, hi), "highlight": True}]),
                     [fid], f"Zoom on {lo}–{hi}: when the gap opened")
    # Suspense order: start level -> first half -> second half -> full picture -> median -> rank -> verdict.
    st.add_scene(_base_chart("line", ds, f"{na} vs {nb}, {y0}–{y1}",
                             series=[{"label": na, "points": _series(panel, a, y0, y1), "highlight": True},
                                     {"label": nb, "points": _series(panel, b, y0, y1), "highlight": True}]),
                 [fa, fb], "The full paths side by side")
    med = _median_series(panel, y0, y1)
    m0, m1 = med[0][1], med[-1][1]
    fm = st.add_fact(f"Median of {len(sub)} countries with 5M+ people: {fmt_value(m0, f)} in {y0}, {fmt_value(m1, f)} in {y1}",
                     [display_number(m0, f), display_number(m1, f), len(sub)], [y0, y1])
    st.add_scene(_base_chart("line", ds, "Against the global middle",
                             series=[{"label": na, "points": _series(panel, a, y0, y1), "highlight": True},
                                     {"label": nb, "points": _series(panel, b, y0, y1), "highlight": True},
                                     {"label": "Median country", "points": med, "highlight": False, "dashed": True}]),
                 [fm], "Context: how both compare with the median country")
    ranks = panel.rank(ascending=False)
    ra = [[int(y), float(v)] for y, v in ranks.loc[a].items() if y0 <= y <= y1 and pd.notna(v)]
    rb = [[int(y), float(v)] for y, v in ranks.loc[b].items() if y0 <= y <= y1 and pd.notna(v)]
    if ra and rb:
        fk = st.add_fact(f"Rank among large countries (1 = highest): {na} #{int(ra[0][1])} in {ra[0][0]} -> #{int(ra[-1][1])} in {ra[-1][0]}; "
                         f"{nb} #{int(rb[0][1])} -> #{int(rb[-1][1])}",
                         [int(ra[0][1]), int(ra[-1][1]), int(rb[0][1]), int(rb[-1][1])], [ra[0][0], ra[-1][0]])
        st.add_scene({"type": "line", "title": "Rank among countries with 5M+ people", "subtitle": "1 = highest value",
                      "fmt": "rank", "invert_y": True, "source": ds.credit,
                      "series": [{"label": na, "points": ra, "highlight": True},
                                 {"label": nb, "points": rb, "highlight": True}]},
                     [fk], "Their position in the global ranking over time")
    for rel in related:
        rp = rel.panel()
        if a not in rp.index or b not in rp.index:
            continue
        ry0, ry1 = _coverage_years(rp)
        ry0 = max(ry0, y0)
        sa, sb = _series(rp, a, ry0, ry1), _series(rp, b, ry0, ry1)
        if len(sa) < 8 or len(sb) < 8:
            continue
        fid = st.add_fact(f"{rel.title} ({rel.unit}): {na} {fmt_value(sa[0][1], rel.fmt)} in {sa[0][0]} -> {fmt_value(sa[-1][1], rel.fmt)} in {sa[-1][0]}; "
                          f"{nb} {fmt_value(sb[0][1], rel.fmt)} in {sb[0][0]} -> {fmt_value(sb[-1][1], rel.fmt)} in {sb[-1][0]}",
                          [display_number(sa[0][1], rel.fmt), display_number(sa[-1][1], rel.fmt),
                           display_number(sb[0][1], rel.fmt), display_number(sb[-1][1], rel.fmt)],
                          [sa[0][0], sa[-1][0], sb[0][0], sb[-1][0]])
        st.add_scene(_base_chart("line", rel, f"Also: {rel.title}",
                                 series=[{"label": na, "points": sa, "highlight": True},
                                         {"label": nb, "points": sb, "highlight": True}]),
                     [fid], f"A related indicator, described only (no cause claimed): {rel.title}")
        st.indicators.append(f"{rel.source}:{rel.id}")
        st.credits.append(rel.credit)
        st.urls.append(rel.url)
        break  # one related indicator at most: more of them breaks the story
    st.add_scene({"type": "stat", "title": f"{ds.title}, {y1}", "source": ds.credit,
                  "items": [{"label": na, "value": fmt_value(a1, f)}, {"label": nb, "value": fmt_value(b1, f)},
                            {"label": "Ratio", "value": f"{ratio:.1f}x"}]},
                 [fb, fr], "The verdict: where they are now")
    ga, gb = _cagr(a0, a1, y1 - y0), _cagr(b0, b1, y1 - y0)
    fg = st.add_fact(f"Average yearly change {y0}–{y1}: {na} {ga:+.1f}%, {nb} {gb:+.1f}%", [round(ga, 1), round(gb, 1)], [y0, y1])
    st.add_scene({"type": "stat", "title": f"Average yearly change, {y0}–{y1}", "source": ds.credit,
                  "items": [{"label": na, "value": f"{ga:+.1f}%"}, {"label": nb, "value": f"{gb:+.1f}%"}]},
                 [fg, fr], "Recap: small yearly differences compound")
    return st


# ------------------------------------------------------------------ format: then vs now
def then_vs_now(ds: Dataset, pop, min_pop, regions: pd.Series, rng: random.Random, pref_start: int) -> Story | None:
    panel = _eligible(ds, pop, min_pop)
    y0, y1 = _coverage_years(panel)
    y0 = max(y0, pref_start) if y1 - pref_start >= 15 else y0
    sub = panel[[y0, y1]].dropna()
    if len(sub) < 30:
        return None
    names = _names(ds)
    f = ds.fmt
    st = Story("then_vs_now", f"How the world changed: {ds.title}, {y0} vs {y1}",
               [f"{ds.source}:{ds.id}"], [], credits=[ds.credit], urls=[ds.url])
    m0, m1 = float(sub[y0].median()), float(sub[y1].median())
    dm = m1 - m0
    fm = st.add_fact(f"Median across {len(sub)} countries (5M+ people): {fmt_value(m0, f)} in {y0}, {fmt_value(m1, f)} in {y1} "
                     f"(change {dm:+.1f}{' points' if f == 'pct' else ''})",
                     [display_number(m0, f), display_number(m1, f), len(sub), round(dm, 1)], [y0, y1])
    st.add_scene({"type": "stat", "title": f"The median country: {ds.title}", "source": ds.credit,
                  "items": [{"label": str(y0), "value": fmt_value(m0, f)}, {"label": str(y1), "value": fmt_value(m1, f)}]},
                 [fm], "Hook: the typical country then and now")
    cols = [c for c in panel.columns if y0 <= c <= y1]
    q = panel[cols].quantile([0.1, 0.5, 0.9])
    band = {"low": [[int(y), float(v)] for y, v in q.loc[0.1].items() if pd.notna(v)],
            "high": [[int(y), float(v)] for y, v in q.loc[0.9].items() if pd.notna(v)]}
    p10a, p90a, p10b, p90b = (float(q.loc[0.1, y0]), float(q.loc[0.9, y0]), float(q.loc[0.1, y1]), float(q.loc[0.9, y1]))
    fb = st.add_fact(f"Middle 80% of countries: {fmt_value(p10a, f)}–{fmt_value(p90a, f)} in {y0}; {fmt_value(p10b, f)}–{fmt_value(p90b, f)} in {y1}",
                     [display_number(x, f) for x in (p10a, p90a, p10b, p90b)], [y0, y1])
    st.add_scene(_base_chart("line", ds, f"The spread of countries, {y0}–{y1}", band=band,
                             series=[{"label": "Median", "points": _median_series(panel, y0, y1), "highlight": True}]),
                 [fm, fb], "The median path and the band holding the middle 80% of countries")
    st.add_scene(_base_chart("dotstrip", ds, f"Every country, {y0} and {y1}",
                             groups=[{"label": str(y0), "values": [float(v) for v in sub[y0]]},
                                     {"label": str(y1), "values": [float(v) for v in sub[y1]]}]),
                 [fb], "Each dot is a country: how the whole distribution moved")
    st.add_scene({"type": "map", "title": f"{ds.title}, {y1}", "subtitle": ds.unit, "source": ds.credit,
                  "fmt": f, "values": {iso: float(v) for iso, v in sub[y1].items()}},
                 [fb], f"The world map coloured by {y1} values (darker = lower, brighter = higher)")
    if f in POSITIVE_FMTS and (sub > 0).all().all():
        change = (sub[y1] / sub[y0] - 1) * 100
        unit_word = "%"
    else:
        change = sub[y1] - sub[y0]
        unit_word = " points"
    order = change.sort_values()
    for label, picks in (("Biggest increases", order.index[-6:][::-1]), ("Smallest changes or declines", order.index[:6])):
        txt = "; ".join(f"{names[i]} {fmt_value(sub.loc[i, y0], f)} -> {fmt_value(sub.loc[i, y1], f)} ({change[i]:+.1f}{unit_word})"
                        for i in picks)
        nums = []
        for i in picks:
            nums += [display_number(sub.loc[i, y0], f), display_number(sub.loc[i, y1], f), round(float(change[i]), 1)]
        fid = st.add_fact(f"{label} {y0}–{y1}: {txt}", nums, [y0, y1])
        st.add_scene(_base_chart("slope", ds, f"{label}, {y0} → {y1}", years=[y0, y1],
                                 lines=[{"label": names[i], "from": float(sub.loc[i, y0]), "to": float(sub.loc[i, y1])} for i in picks]),
                     [fid], label)
        st.countries += list(picks[:2])
    reg = regions.reindex(panel.index).dropna()
    rseries = []
    rfacts = []
    for rname, members in reg.groupby(reg).groups.items():
        rp = panel.loc[list(members), cols]
        if rp[y0].notna().sum() < 3:
            continue
        med = rp.median()
        pts = [[int(y), float(v)] for y, v in med.items() if pd.notna(v)]
        rseries.append({"label": rname, "points": pts, "highlight": True})
        rfacts.append((rname, pts[0][1], pts[-1][1]))
    if len(rseries) >= 3:
        txt = "; ".join(f"{r}: {fmt_value(a, f)} -> {fmt_value(b, f)}" for r, a, b in rfacts)
        nums = [display_number(x, f) for _, a, b in rfacts for x in (a, b)]
        fid = st.add_fact(f"Median by World Bank region, {y0} -> {y1}: {txt}", nums, [y0, y1])
        st.add_scene(_base_chart("line", ds, "Region by region (median country)", series=rseries[:7]),
                     [fid], "Regional medians over time")
    for iso in (order.index[-1], order.index[0]):
        s = _series(panel, iso, y0, y1)
        fid = st.add_fact(f"{names[iso]}: {fmt_value(s[0][1], f)} in {s[0][0]}, {fmt_value(s[-1][1], f)} in {s[-1][0]}",
                          [display_number(s[0][1], f), display_number(s[-1][1], f)], [s[0][0], s[-1][0]])
        st.add_scene(_base_chart("line", ds, f"Spotlight: {names[iso]}",
                                 series=[{"label": names[iso], "points": s, "highlight": True},
                                         {"label": "Median country", "points": _median_series(panel, y0, y1), "highlight": False, "dashed": True}]),
                     [fid], f"Spotlight on {names[iso]} against the median")
    up, down = int((change > 0).sum()), int((change < 0).sum())
    fu = st.add_fact(f"Of {len(sub)} countries, {up} rose and {down} fell between {y0} and {y1}", [len(sub), up, down], [y0, y1])
    st.add_scene({"type": "stat", "title": f"{y0} → {y1}, all {len(sub)} countries", "source": ds.credit,
                  "items": [{"label": "Went up", "value": str(up)}, {"label": "Went down", "value": str(down)}]},
                 [fu], "Recap: how many moved up and down")
    st.score = float(abs(m1 - m0) / (abs(m0) + 1e-9))
    return st


# ------------------------------------------------------------------ format: country profile
def country_profile(datasets: list[Dataset], pop, min_pop, rng: random.Random, pref_start: int,
                    avoid: set[str]) -> Story | None:
    big = pop[pop["pop"] >= 20_000_000].index
    coverage = {}
    for ds in datasets:
        p = ds.panel()
        for iso in p.index.intersection(big):
            if p.loc[iso].notna().sum() >= 15:
                coverage[iso] = coverage.get(iso, 0) + 1
    choices = [i for i, c in coverage.items() if c >= 6 and i not in avoid]
    if not choices:
        return None
    iso = rng.choice(choices)
    name = _names(datasets[0]).get(iso, iso)
    st = Story("country_profile", f"{name} in data: how it changed since {pref_start}", [], [iso])
    picked = [d for d in datasets if iso in d.panel().index and d.panel().loc[iso].notna().sum() >= 15]
    rng.shuffle(picked)
    for ds in picked[:8]:
        p = _eligible(ds, pop, min_pop)
        if iso not in p.index:
            continue
        y0, y1 = _coverage_years(p)
        y0 = max(y0, pref_start) if y1 - pref_start >= 15 else y0
        s = _series(p, iso, y0, y1)
        if len(s) < 10:
            continue
        med = _median_series(p, y0, y1)
        f = ds.fmt
        rank = p[y1].rank(ascending=False).get(iso) if y1 in p.columns else None
        n = int(p[y1].notna().sum()) if y1 in p.columns else 0
        txt = (f"{ds.title} ({ds.unit}): {name} {fmt_value(s[0][1], f)} in {s[0][0]} -> {fmt_value(s[-1][1], f)} in {s[-1][0]}; "
               f"median country {fmt_value(med[0][1], f)} -> {fmt_value(med[-1][1], f)}")
        nums = [display_number(s[0][1], f), display_number(s[-1][1], f), display_number(med[0][1], f), display_number(med[-1][1], f)]
        if rank is not None and not pd.isna(rank):
            txt += f"; rank #{int(rank)} of {n} large countries in {y1} (1 = highest)"
            nums += [int(rank), n]
        fid = st.add_fact(txt, nums, [s[0][0], s[-1][0], y1])
        st.add_scene(_base_chart("line", ds, f"{name}: {ds.title}",
                                 series=[{"label": name, "points": s, "highlight": True},
                                         {"label": "Median country", "points": med, "highlight": False, "dashed": True}]),
                     [fid], f"{ds.title}: {name} vs the median country")
        st.indicators.append(f"{ds.source}:{ds.id}")
        st.credits.append(ds.credit)
        st.urls.append(ds.url)
    if len(st.scenes) < 6:
        return None
    popv = float(pop.loc[iso, "pop"])
    fp = st.add_fact(f"{name} population (latest): {popv / 1e6:.1f} million", [round(popv / 1e6, 1)])
    st.scenes.insert(0, {"id": "s0", "chart": {"type": "stat", "title": name, "source": st.credits[0],
                                               "items": [{"label": "Population", "value": f"{popv / 1e6:.1f}M"},
                                                         {"label": "Indicators", "value": str(len(st.scenes))}]},
                         "facts": [fp], "brief": f"Hook: introduce {name} and what we'll look at"})
    st.scenes.insert(1, {"id": "m", "chart": {"type": "map", "title": name, "subtitle": "Where it is", "source": st.credits[0],
                                              "highlight": [iso], "labels": {iso: name}},
                         "facts": [fp], "brief": f"{name} on the world map (geography only, no other claims)"})
    for i, sc in enumerate(st.scenes):
        sc["id"] = f"s{i + 1}"
    st.score = len(st.scenes)
    return st


# ------------------------------------------------------------------ format: relationship
def relationship(dx: Dataset, dy: Dataset, pop, min_pop, rng: random.Random) -> Story | None:
    px, py = _eligible(dx, pop, min_pop), _eligible(dy, pop, min_pop)
    common_years = sorted(set(px.columns) & set(py.columns))
    if not common_years:
        return None
    latest = None
    for y in reversed(common_years):
        joined = pd.concat([px[y], py[y]], axis=1, keys=["x", "y"]).dropna()
        if len(joined) >= 40:
            latest = y
            break
    if latest is None:
        return None
    early = next((y for y in common_years if y <= latest - 20 and
                  len(pd.concat([px[y], py[y]], axis=1).dropna()) >= 30), None)
    names = _names(dx)
    j = pd.concat([px[latest], py[latest]], axis=1, keys=["x", "y"]).dropna()
    logx = dx.fmt == "usd"
    xv = np.log10(j["x"].clip(lower=1e-9)) if logx else j["x"]
    rho = float(j["x"].rank().corr(j["y"].rank()))
    coef = np.polyfit(xv, j["y"], 1)
    resid = j["y"] - np.polyval(coef, xv)
    hi = list(resid.sort_values().index[-3:][::-1])
    lo = list(resid.sort_values().index[:3])
    st = Story("relationship", f"{dx.title} vs {dy.title}: what the data shows",
               [f"{dx.source}:{dx.id}", f"{dy.source}:{dy.id}"], hi[:1] + lo[:1],
               credits=[dx.credit, dy.credit], urls=[dx.url, dy.url], score=abs(rho))
    fr = st.add_fact(f"Rank correlation between {dx.title} and {dy.title} across {len(j)} countries in {latest}: {rho:.2f} "
                     f"(describes association only, not cause)", [round(rho, 2), len(j)], [latest])
    credit = f"{dx.credit}  |  {dy.credit}"
    pts = [{"label": names.get(i, i), "x": float(j.loc[i, 'x']), "y": float(j.loc[i, 'y'])} for i in j.index]
    st.add_scene({"type": "scatter", "title": f"{dx.title} vs {dy.title}, {latest}", "x_label": f"{dx.title} ({dx.unit})",
                  "y_label": f"{dy.title} ({dy.unit})", "fmt_x": dx.fmt, "fmt": dy.fmt, "log_x": logx,
                  "points": pts, "labels": [], "source": credit}, [fr], "Hook: every country on one chart")
    for label, group in (("Above the trend", hi), ("Below the trend", lo)):
        txt = "; ".join(f"{names.get(i, i)}: {fmt_value(j.loc[i, 'x'], dx.fmt)} / {fmt_value(j.loc[i, 'y'], dy.fmt)}" for i in group)
        nums = [display_number(j.loc[i, c], fm) for i in group for c, fm in (("x", dx.fmt), ("y", dy.fmt))]
        fid = st.add_fact(f"{label} in {latest} ({dx.title} / {dy.title}): {txt}", nums, [latest])
        st.add_scene({"type": "scatter", "title": f"{label}, {latest}", "x_label": f"{dx.title} ({dx.unit})",
                      "y_label": f"{dy.title} ({dy.unit})", "fmt_x": dx.fmt, "fmt": dy.fmt, "log_x": logx,
                      "points": pts, "labels": [names.get(i, i) for i in group], "source": credit},
                     [fid], f"Countries {label.lower()}: described, not explained")
    if early:
        je = pd.concat([px[early], py[early]], axis=1, keys=["x", "y"]).dropna()
        rho_e = float(je["x"].rank().corr(je["y"].rank()))
        fe = st.add_fact(f"The same rank correlation in {early} across {len(je)} countries: {rho_e:.2f}", [round(rho_e, 2), len(je)], [early])
        st.add_scene({"type": "scatter", "title": f"The same chart in {early}", "x_label": f"{dx.title} ({dx.unit})",
                      "y_label": f"{dy.title} ({dy.unit})", "fmt_x": dx.fmt, "fmt": dy.fmt, "log_x": logx,
                      "points": [{"label": names.get(i, i), "x": float(je.loc[i, 'x']), "y": float(je.loc[i, 'y'])} for i in je.index],
                      "labels": [], "source": credit}, [fe], f"Rewind to {early}")
    for iso in hi[:2] + lo[:2]:
        for ds, p in ((dy, py),):
            y0, y1 = _coverage_years(p)
            s = _series(p, iso, y0, y1)
            if len(s) < 10:
                continue
            med = _median_series(p, y0, y1)
            fid = st.add_fact(f"{names.get(iso, iso)} {ds.title}: {fmt_value(s[0][1], ds.fmt)} in {s[0][0]} -> {fmt_value(s[-1][1], ds.fmt)} in {s[-1][0]}",
                              [display_number(s[0][1], ds.fmt), display_number(s[-1][1], ds.fmt)], [s[0][0], s[-1][0]])
            st.add_scene(_base_chart("line", ds, f"{names.get(iso, iso)} over time",
                                     series=[{"label": names.get(iso, iso), "points": s, "highlight": True},
                                             {"label": "Median country", "points": med, "highlight": False, "dashed": True}]),
                         [fid], f"How {names.get(iso, iso)} got there")
    st.add_scene({"type": "stat", "title": "What the chart says, and what it doesn't", "source": credit,
                  "items": [{"label": f"Rank correlation {latest}", "value": f"{rho:.2f}"},
                            {"label": "Countries", "value": str(len(j))}]},
                 [fr], "Recap: association is not causation; exceptions matter")
    return st


# ------------------------------------------------------------------ format: ranking (narrated bar chart race)
RACE_TOP = 12
# Volatile yearly rates make a race flicker, and some rankings read as grim league tables.
RACE_SKIP = {"NGDP_RPCH", "PCPIPCH", "BCA_NGDPD", "LUR", "SH.DYN.MORT", "share-of-population-in-extreme-poverty"}
RACE_FMTS = {"usd", "years", "pct", "num", "tonnes"}


def _ranks_by_year(filled: pd.DataFrame) -> dict[int, list[str]]:
    """Year -> isos sorted from highest to lowest value (countries with no value that year left out)."""
    out = {}
    for y in filled.columns:
        col = filled[y].dropna()
        out[int(y)] = list(col.sort_values(ascending=False, kind="mergesort").index)
    return out


def _leaderboard(order: list[str], filled: pd.DataFrame, year: int, names: dict, n: int) -> list[dict]:
    return [{"label": names.get(i, i), "value": float(filled.loc[i, year])} for i in order[:n]]


def ranking(ds: Dataset, pop, min_pop, rng: random.Random, pref_start: int) -> Story | None:
    if ds.fmt not in RACE_FMTS or ds.id in RACE_SKIP:
        return None
    panel = _eligible(ds, pop, min_pop)
    y0, y1 = _coverage_years(panel)
    if y1 - y0 < 20:
        return None
    cols = [c for c in panel.columns if y0 <= c <= y1]
    # Fill short gaps between two real values only (never extrapolate past a country's first/last value).
    filled = panel[cols].interpolate(axis=1, limit=3, limit_area="inside")
    if filled[y0].notna().sum() < 30 or filled[y1].notna().sum() < 30:
        return None
    names = _names(ds)
    f = ds.fmt
    n = RACE_TOP
    order = _ranks_by_year(filled)
    group = f"countries with {min_pop / 1e6:.0f}M+ people"

    leaders = [(y, order[y][0]) for y in sorted(order) if order[y]]
    changes = [(y, cur, prev) for (y, cur), (_, prev) in zip(leaders[1:], leaders[:-1]) if cur != prev]
    distinct_leaders = list(dict.fromkeys(i for _, i in leaders))
    top_sets = [set(order[y][:n]) for y in sorted(order)]
    always = set.intersection(*top_sets) if top_sets else set()
    churn = len(set.union(*top_sets)) - n if top_sets else 0

    a0, a1 = order[y0][0], order[y1][0]
    title_word = "Highest"
    st = Story("ranking", f"Countries with the {title_word} {ds.title} ({y0}–{y1})",
               [f"{ds.source}:{ds.id}"], list(dict.fromkeys([a1, a0])), credits=[ds.credit], urls=[ds.url])
    st.score = float(len(changes) * 2 + churn)

    def top_txt(year: int, k: int) -> tuple[str, list[float]]:
        board = order[year][:k]
        txt = ", ".join(f"{r + 1}. {names.get(i, i)} {fmt_value(filled.loc[i, year], f)}" for r, i in enumerate(board))
        return txt, [display_number(float(filled.loc[i, year]), f) for i in board]

    # 1. hook: the leader at the start (the end result stays hidden until scene 6)
    v_a0 = float(filled.loc[a0, y0])
    fh = st.add_fact(f"Among {group}, the highest {ds.title} in {y0} was {names.get(a0, a0)} at {fmt_value(v_a0, f)}",
                     [display_number(v_a0, f)], [y0])
    st.add_scene({"type": "stat", "title": f"Number one in {y0}", "source": ds.credit,
                  "items": [{"label": names.get(a0, a0), "value": fmt_value(v_a0, f)}]},
                 [fh], f"Hook: who was number one in {y0}, and will they still be on top at the end?")
    # 2. the starting grid
    txt, nums = top_txt(y0, n)
    fs = st.add_fact(f"Top {n} {group} by {ds.title} in {y0}: {txt}", nums, [y0])
    sub = f"{ds.title}, {ds.unit} · {group}"
    st.add_scene({"type": "bars", "title": f"The starting line: top {n} in {y0}", "subtitle": sub, "fmt": f,
                  "source": ds.credit, "year": y0, "items": _leaderboard(order[y0], filled, y0, names, n)},
                 [fs], "The full top of the table at the start")
    # 3-5. the race in three eras
    keep = set()
    for y in order:
        keep.update(order[y][:n + 3])
    series = [{"label": names.get(i, i), "key": i,
               "points": [[int(y), float(v)] for y, v in filled.loc[i].items() if pd.notna(v)]} for i in sorted(keep)]
    e1 = y0 + (y1 - y0) // 3
    e2 = y0 + 2 * (y1 - y0) // 3
    for lo, hi in ((y0, e1), (e1, e2), (e2, y1)):
        lead = order[hi][0]
        newcomers = [i for i in order[hi][:n] if i not in order[lo][:n]]
        flips = [(y, c, p) for y, c, p in changes if lo < y <= hi]
        parts = [f"{lo}–{hi}: number one in {hi} was {names.get(lead, lead)} ({fmt_value(filled.loc[lead, hi], f)})"]
        nums = [display_number(float(filled.loc[lead, hi]), f)]
        yrs = [lo, hi]
        if flips:
            flips = flips if len(flips) <= 6 else flips[:3] + flips[-3:]  # keep the last overtakes: they set up the finish
            parts.append("; changes at the top: " + ", ".join(
                f"{names.get(c, c)} passed {names.get(p, p)} in {y}" for y, c, p in flips))
            yrs += [y for y, _, _ in flips]
        else:
            parts.append(f"; no change at number one between {lo} and {hi}")
        if newcomers:
            parts.append(f"; new in the top {n} by {hi}: " + ", ".join(
                f"{names.get(i, i)} (#{order[hi].index(i) + 1})" for i in newcomers[:4]))
            nums += [order[hi].index(i) + 1 for i in newcomers[:4]]
        fid = st.add_fact("".join(parts), nums, yrs)
        st.add_scene({"type": "race", "title": f"The race, {lo}–{hi}", "subtitle": sub, "fmt": f,
                      "source": ds.credit, "years": [lo, hi], "top": n, "series": series},
                     [fid], f"Bars race from {lo} to {hi}: narrate who moves up and who passes whom")
    # 6. the finish
    txt, nums = top_txt(y1, n)
    fe = st.add_fact(f"Top {n} {group} by {ds.title} in {y1}: {txt}", nums, [y1])
    st.add_scene({"type": "bars", "title": f"The top {n} in {y1}", "subtitle": sub, "fmt": f, "source": ds.credit,
                  "year": y1, "items": _leaderboard(order[y1], filled, y1, names, n)},
                 [fe], "The payoff: the final table")
    # 7. biggest climbers among countries present at both ends
    both = [i for i in order[y1] if i in order[y0]]
    pos0 = {i: order[y0].index(i) + 1 for i in both}
    pos1 = {i: order[y1].index(i) + 1 for i in both}
    climb = sorted(both, key=lambda i: pos1[i] - pos0[i])[:5]
    if climb and pos0[climb[0]] > pos1[climb[0]]:
        ftxt = "; ".join(f"{names.get(i, i)} #{pos0[i]} in {y0} -> #{pos1[i]} in {y1} "
                         f"({fmt_value(filled.loc[i, y0], f)} -> {fmt_value(filled.loc[i, y1], f)})" for i in climb)
        nums = [x for i in climb for x in (pos0[i], pos1[i], display_number(float(filled.loc[i, y0]), f),
                                           display_number(float(filled.loc[i, y1]), f))]
        fc = st.add_fact(f"Biggest climbers in the ranking of {len(both)} {group}, {y0} -> {y1}: {ftxt}", nums, [y0, y1])
        st.add_scene(_base_chart("slope", ds, f"Biggest climbers, {y0} → {y1}", years=[y0, y1],
                                 lines=[{"label": names.get(i, i), "from": float(filled.loc[i, y0]),
                                         "to": float(filled.loc[i, y1])} for i in climb]),
                     [fc], "The countries that climbed the most places")
    # 8. who left the top table
    gone = [i for i in order[y0][:n] if i not in order[y1][:n] and i in pos1]
    if gone:
        ftxt = "; ".join(f"{names.get(i, i)} #{pos0[i]} in {y0} -> #{pos1[i]} in {y1}" for i in gone[:5])
        fg = st.add_fact(f"In the top {n} in {y0} but not in {y1}: {ftxt}",
                         [x for i in gone[:5] for x in (pos0[i], pos1[i])], [y0, y1])
        st.add_scene(_base_chart("slope", ds, f"Out of the top {n}", years=[y0, y1],
                                 lines=[{"label": names.get(i, i), "from": float(filled.loc[i, y0]),
                                         "to": float(filled.loc[i, y1])} for i in gone[:5]]),
                     [fg], f"Countries that were in the top {n} at the start and dropped out (described, not explained)")
    # 9. the whole world, not just the top
    vals = filled[y1].dropna()
    st.add_scene({"type": "map", "title": f"{ds.title}, {y1}", "subtitle": ds.unit, "source": ds.credit, "fmt": f,
                  "values": {i: float(v) for i, v in vals.items()}},
                 [fe], f"Beyond the top {n}: every country on the map in {y1}")
    # 10. number one vs the middle
    med = float(vals.median())
    v_a1 = float(filled.loc[a1, y1])
    items = [{"label": f"#1 {names.get(a1, a1)}", "value": fmt_value(v_a1, f)},
             {"label": "Median country", "value": fmt_value(med, f)}]
    nums = [display_number(v_a1, f), display_number(med, f), len(vals)]
    txt = (f"In {y1}, number one {names.get(a1, a1)} had {fmt_value(v_a1, f)}; the median of {len(vals)} {group} "
           f"had {fmt_value(med, f)}")
    if med > 0 and f != "pct":
        ratio = v_a1 / med
        txt += f"; number one is {ratio:.1f} times the median"
        nums.append(round(ratio, 1))
        items.append({"label": "Ratio", "value": f"{ratio:.1f}x"})
    fm = st.add_fact(txt, nums, [y1])
    st.add_scene({"type": "stat", "title": f"Number one vs the middle, {y1}", "source": ds.credit, "items": items},
                 [fm], "Context: how far the top is from the typical country")
    # 11. recap
    fr = st.add_fact(f"{y0}–{y1}: {len(distinct_leaders)} different countries held number one; "
                     f"{len(always)} countries stayed in the top {n} in every year",
                     [len(distinct_leaders), len(always)], [y0, y1])
    st.add_scene({"type": "stat", "title": f"{y0}–{y1} in two numbers", "source": ds.credit,
                  "items": [{"label": "Different number ones", "value": str(len(distinct_leaders))},
                            {"label": f"Always in the top {n}", "value": str(len(always))}]},
                 [fr, fe], "Recap: how stable the top of the table was")
    return st


def all_candidates(datasets: dict[str, Dataset], pop, regions, settings: dict, seed: int, avoid_countries: set[str]) -> list[Story]:
    rng = random.Random(seed)
    min_pop = settings["data"]["min_population"]
    pref = settings["data"]["start_year_preference"]
    keys = list(datasets)
    out: list[Story] = []
    for key in keys:
        ds = datasets[key]
        rel = [datasets[k] for k in rng.sample(keys, min(len(keys), 6)) if k != key and datasets[k].source == ds.source]
        for fn in (lambda: divergence(ds, pop, min_pop, rel, rng, pref), lambda: then_vs_now(ds, pop, min_pop, regions, rng, pref),
                   lambda: ranking(ds, pop, min_pop, rng, pref)):
            try:
                st = fn()
            except Exception as exc:  # one bad series must not kill the run
                print(f"[stories] skip {key}: {exc}")
                st = None
            if st:
                out.append(st)
    try:
        cp = country_profile(list(datasets.values()), pop, min_pop, rng, pref, avoid_countries)
        if cp:
            out.append(cp)
    except Exception as exc:
        print(f"[stories] country_profile failed: {exc}")
    pairs = [(a, b) for a in keys for b in keys if a != b]
    for a, b in rng.sample(pairs, min(len(pairs), 6)):
        try:
            st = relationship(datasets[a], datasets[b], pop, min_pop, rng)
            if st and abs(st.score) > 0.3:
                out.append(st)
        except Exception as exc:
            print(f"[stories] relationship {a}/{b} failed: {exc}")
    return out
