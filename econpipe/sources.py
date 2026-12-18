"""Public data fetchers. Every fetcher returns a Dataset with a tidy frame
(iso3, country, year, value) plus the attribution shown on screen."""
from __future__ import annotations

import io
import json
import time
from dataclasses import dataclass, field

import pandas as pd
import requests

from .config import CACHE_DIR, catalog

UA = {"User-Agent": "Mozilla/5.0 (compatible; econ-data-stories/1.0)", "Accept": "application/json, text/csv, */*"}
TIMEOUT = 90


@dataclass
class Dataset:
    source: str          # worldbank | imf | owid | oecd | synthetic
    id: str
    title: str
    unit: str
    fmt: str
    source_label: str
    license: str
    url: str
    df: pd.DataFrame = field(repr=False)

    @property
    def credit(self) -> str:
        return f"Source: {self.source_label} ({self.id}) · {self.license}"

    def panel(self) -> pd.DataFrame:
        """Wide frame: rows iso3, columns year."""
        return self.df.pivot_table(index="iso3", columns="year", values="value", aggfunc="last")


def _get(url: str, **kw) -> requests.Response:
    last = None
    for attempt in range(3):
        try:
            r = requests.get(url, headers=UA, timeout=TIMEOUT, **kw)
            if r.status_code == 200:
                return r
            last = RuntimeError(f"{r.status_code} for {url}")
        except requests.RequestException as exc:  # network hiccup on the runner
            last = exc
        time.sleep(2 ** attempt)
    raise RuntimeError(f"Fetch failed: {url}: {last}")


def _cached(key: str, fn):
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    path = CACHE_DIR / (key.replace("/", "_").replace(",", "_").replace("@", "_")[:150] + ".pkl")
    if path.exists() and time.time() - path.stat().st_mtime < 6 * 86400:
        return pd.read_pickle(path)
    df = fn()
    df.to_pickle(path)
    return df


# ---------------------------------------------------------------- World Bank
_WB_COUNTRIES: pd.DataFrame | None = None


def wb_countries() -> pd.DataFrame:
    """Real countries only (aggregates such as 'World' or 'High income' removed)."""
    global _WB_COUNTRIES
    if _WB_COUNTRIES is None:
        def fetch():
            r = _get("https://api.worldbank.org/v2/country?format=json&per_page=400")
            rows = r.json()[1]
            return pd.DataFrame([
                {"iso3": c["id"], "country": c["name"], "region": c["region"]["value"],
                 "income": c["incomeLevel"]["value"]}
                for c in rows if c["region"]["id"] != "NA"
            ])
        _WB_COUNTRIES = _cached("wb_countries", fetch)
    return _WB_COUNTRIES


def fetch_worldbank(spec: dict, meta: dict) -> Dataset:
    code = spec["id"]
    url = f"https://api.worldbank.org/v2/country/all/indicator/{code}?format=json&per_page=20000&date=1960:2030"

    def fetch():
        payload = _get(url).json()
        if len(payload) < 2 or payload[1] is None:
            raise RuntimeError(f"World Bank returned no rows for {code}")
        rows = [
            {"iso3": r["countryiso3code"], "country": r["country"]["value"],
             "year": int(r["date"]), "value": r["value"]}
            for r in payload[1] if r["value"] is not None and r["countryiso3code"]
        ]
        return pd.DataFrame(rows)

    df = _cached(f"wb_{code}", fetch)
    real = set(wb_countries()["iso3"])
    df = df[df["iso3"].isin(real)].reset_index(drop=True)
    return Dataset("worldbank", code, spec["title"], spec["unit"], spec["fmt"], meta["source_label"],
                   meta["license"], f"https://data.worldbank.org/indicator/{code}", df)


# ---------------------------------------------------------------- IMF
def fetch_imf(spec: dict, meta: dict) -> Dataset:
    code = spec["id"]

    def fetch():
        data = _get(f"https://www.imf.org/external/datamapper/api/v1/{code}").json()
        values = data["values"][code]
        rows = [{"iso3": iso, "year": int(y), "value": float(v)}
                for iso, series in values.items() for y, v in series.items() if v is not None]
        return pd.DataFrame(rows)

    df = _cached(f"imf_{code}", fetch)
    names = wb_countries().set_index("iso3")["country"]
    df = df[df["iso3"].isin(names.index)].copy()
    df["country"] = df["iso3"].map(names)
    # IMF mixes projections into the same series; keep only past years.
    df = df[df["year"] <= pd.Timestamp.utcnow().year - 1]
    return Dataset("imf", code, spec["title"], spec["unit"], spec["fmt"], meta["source_label"],
                   meta["license"], f"https://www.imf.org/external/datamapper/{code}", df.reset_index(drop=True))


# ---------------------------------------------------------------- Our World in Data
def fetch_owid(spec: dict, meta: dict) -> Dataset:
    slug = spec["id"]
    url = f"https://ourworldindata.org/grapher/{slug}.csv?v=1&csvType=full&useColumnShortNames=true"

    def fetch():
        raw = pd.read_csv(io.StringIO(_get(url).text))
        value_col = [c for c in raw.columns if c not in ("entity", "code", "year", "Entity", "Code", "Year")][0]
        raw = raw.rename(columns={"entity": "country", "Entity": "country", "code": "iso3", "Code": "iso3",
                                  "Year": "year", value_col: "value"})
        raw = raw.dropna(subset=["iso3", "value"])
        raw = raw[~raw["iso3"].astype(str).str.startswith("OWID")]
        return raw[["iso3", "country", "year", "value"]]

    df = _cached(f"owid_{slug}", fetch)
    return Dataset("owid", slug, spec["title"], spec["unit"], spec["fmt"], meta["source_label"],
                   meta["license"], f"https://ourworldindata.org/grapher/{slug}", df)


# ---------------------------------------------------------------- OECD (SDMX)
def fetch_oecd(spec: dict, meta: dict) -> Dataset:
    key = spec["id"]
    url = f"https://sdmx.oecd.org/public/rest/data/{key}?dimensionAtObservation=AllDimensions&format=csvfilewithlabels"

    def fetch():
        raw = pd.read_csv(io.StringIO(_get(url).text))
        out = raw.rename(columns={"REF_AREA": "iso3", "Reference area": "country",
                                  "TIME_PERIOD": "year", "OBS_VALUE": "value"})
        out = out.dropna(subset=["value"])
        out["year"] = out["year"].astype(str).str[:4].astype(int)
        return out[["iso3", "country", "year", "value"]]

    df = _cached(f"oecd_{key}", fetch)
    return Dataset("oecd", key.split("/")[0], spec["title"], spec["unit"], spec["fmt"], meta["source_label"],
                   meta["license"], "https://data-explorer.oecd.org/", df)


FETCHERS = {"worldbank": fetch_worldbank, "imf": fetch_imf, "owid": fetch_owid, "oecd": fetch_oecd}


def indicator_specs() -> list[tuple[str, dict, dict]]:
    cat = catalog()
    out = []
    for source, block in cat.items():
        meta = {k: v for k, v in block.items() if k != "indicators"}
        for spec in block["indicators"]:
            if spec.get("enabled", True):
                out.append((source, spec, meta))
    return out


def load(source: str, indicator_id: str) -> Dataset:
    for src, spec, meta in indicator_specs():
        if src == source and spec["id"] == indicator_id:
            return FETCHERS[src](spec, meta)
    raise KeyError(f"{source}:{indicator_id} not in catalog")


def population() -> pd.DataFrame:
    """Latest population per country, used to skip micro-states."""
    spec = {"id": "SP.POP.TOTL", "title": "Population", "unit": "people", "fmt": "num"}
    meta = {"source_label": "World Bank, World Development Indicators", "license": "CC BY 4.0"}
    ds = fetch_worldbank(spec, meta)
    latest = ds.df.sort_values("year").groupby("iso3").last()
    return latest[["value"]].rename(columns={"value": "pop"})


def probe(source: str | None = None) -> list[str]:
    report = []
    for src, spec, meta in indicator_specs() + [
        (s, {**sp, "enabled": True}, m) for s, sp, m in _disabled_specs()
    ]:
        if source and src != source:
            continue
        try:
            ds = FETCHERS[src](spec, meta)
            years = (ds.df["year"].min(), ds.df["year"].max())
            report.append(f"OK   {src}:{spec['id']} rows={len(ds.df)} countries={ds.df.iso3.nunique()} years={years}")
        except Exception as exc:  # report and keep going
            report.append(f"FAIL {src}:{spec['id']} -> {exc}")
    return report


def _disabled_specs():
    cat = catalog()
    for source, block in cat.items():
        meta = {k: v for k, v in block.items() if k != "indicators"}
        for spec in block["indicators"]:
            if not spec.get("enabled", True):
                yield source, spec, meta


def dumps(obj) -> str:
    return json.dumps(obj, ensure_ascii=False, indent=2, default=str)
