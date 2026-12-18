"""SYNTHETIC data for offline dry runs only. Stories built from it are flagged
synthetic and the uploader refuses them."""
from __future__ import annotations

import numpy as np
import pandas as pd

from .sources import Dataset

LABEL = "SYNTHETIC TEST DATA - not real"
REGIONS = ["East Asia & Pacific", "Europe & Central Asia", "Latin America & Caribbean",
           "Middle East & North Africa", "South Asia", "Sub-Saharan Africa", "North America"]


def build(seed: int = 3):
    rng = np.random.default_rng(seed)
    n = 70
    isos = [f"X{chr(65 + i // 26)}{chr(65 + i % 26)}" for i in range(n)]
    names = [f"Testland {i + 1}" for i in range(n)]
    regions = pd.Series([REGIONS[i % len(REGIONS)] for i in range(n)], index=isos)
    pop = pd.DataFrame({"pop": rng.uniform(4e6, 2e8, n)}, index=isos)
    years = np.arange(1990, 2024)
    growth = rng.normal(0.02, 0.02, n)
    base = rng.lognormal(8, 1.1, n)

    def make(id_, title, unit, fmt, fn):
        rows = []
        for i, iso in enumerate(isos):
            for j, y in enumerate(years):
                rows.append({"iso3": iso, "country": names[i], "year": int(y), "value": float(fn(i, j))})
        return Dataset("synthetic", id_, title, unit, fmt, LABEL, "test only", "https://example.invalid", pd.DataFrame(rows))

    noise = rng.normal(0, 0.01, (n, len(years)))
    ds = {
        "synthetic:gdp": make("SYN.GDP", "GDP per person", "constant US$", "usd",
                              lambda i, j: base[i] * np.exp(growth[i] * j + noise[i, j])),
        "synthetic:life": make("SYN.LIFE", "Life expectancy at birth", "years", "years",
                               lambda i, j: 55 + 15 * (1 - np.exp(-base[i] / 9000)) + 0.18 * j + noise[i, j] * 20),
        "synthetic:urban": make("SYN.URB", "Urban population share", "% of population", "pct",
                                lambda i, j: min(95, 20 + (i % 50) + 0.4 * j)),
        "synthetic:internet": make("SYN.NET", "Internet users", "% of population", "pct",
                                   lambda i, j: min(98, max(0, (j - 6) * (1.5 + (i % 9) * 0.4)))),
        "synthetic:exports": make("SYN.EXP", "Exports", "% of GDP", "pct",
                                  lambda i, j: 15 + (i % 30) + 6 * np.sin(j / 5 + i)),
        "synthetic:fert": make("SYN.FERT", "Fertility rate", "births per woman", "num",
                               lambda i, j: max(1.0, 6.5 - (i % 40) * 0.1 - 0.06 * j)),
    }
    return ds, pop, regions
