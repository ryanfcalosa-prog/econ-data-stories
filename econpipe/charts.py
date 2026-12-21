"""Matplotlib renderer. Every frame carries the data source in its footer.
draw(spec, progress) returns an RGB uint8 frame; progress 0..1 animates the reveal."""
from __future__ import annotations

import re
import textwrap

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
from matplotlib.ticker import FuncFormatter  # noqa: E402

# Inter comes from the fonts-inter apt package in the workflow; DejaVu is the fallback.
plt.rcParams["font.family"] = ["Inter", "DejaVu Sans"]

BG = "#0f1626"
FG = "#e8edf5"
MUTED = "#7a8599"
GRID = "#25304a"
THEMES = {
    "dark": {"bg": "#0f1626", "fg": "#e8edf5", "muted": "#7a8599", "grid": "#25304a", "cap_bg": "#000000"},
    "cream": {"bg": "#f4efe6", "fg": "#14213d", "muted": "#7d7364", "grid": "#e2d9c8", "cap_bg": "#14213d"},
}
CREAM_PALETTE = ["#e4572e", "#1d4e89", "#2a9d8f", "#c9a227", "#7b2cbf", "#6c757d", "#bc4749"]
PALETTES = [
    ["#4cc9f0", "#ffd166", "#f72585", "#06d6a0", "#a78bfa", "#f4a261", "#90be6d"],
    ["#ffb703", "#8ecae6", "#fb8500", "#2a9d8f", "#e76f51", "#c77dff", "#b5e48c"],
    ["#56cfe1", "#ff7b9c", "#ffe066", "#80ed99", "#bdb2ff", "#ffadad", "#9bf6ff"],
]


# One stable colour per country in ranking charts (readable on both the dark and the cream theme).
BAR_COLORS = ["#e4572e", "#1d4e89", "#2a9d8f", "#c9a227", "#7b2cbf", "#3a86ff", "#bc4749", "#588157",
              "#f4a261", "#6d597a", "#0081a7", "#d62828", "#5e548e", "#e76f51", "#457b9d", "#8d6e63"]


SHORT_NAMES = {"United Arab Emirates": "UAE", "United Kingdom": "UK", "Central African Republic": "Central Africa",
               "Dominican Republic": "Dominican Rep.", "Republic of the Congo": "Congo", "Bosnia and Herzegovina": "Bosnia"}


def short_name(label: str, limit: int = 16) -> str:
    return SHORT_NAMES.get(label, label) if len(label) > limit else label


def bar_color(key: str) -> str:
    import zlib
    return BAR_COLORS[zlib.crc32(key.encode()) % len(BAR_COLORS)]


def ease(p: float) -> float:
    p = min(max(p, 0.0), 1.0)
    return p * p * (3 - 2 * p)  # smoothstep: gentle start and finish, works for long line reveals


_WORLD = None


def _world() -> dict:
    global _WORLD
    if _WORLD is None:
        import json
        from pathlib import Path
        _WORLD = json.loads((Path(__file__).parent / "data" / "world110m.json").read_text())
    return _WORLD


def tick_formatter(fmt: str):
    def f(v, _):
        if fmt == "usd":
            return f"${v / 1000:,.0f}k" if abs(v) >= 1000 else f"${v:,.0f}"
        if fmt == "pct":
            return f"{v:.0f}%"
        if fmt == "rank":
            return f"#{v:.0f}"
        if abs(v) >= 1000:
            return f"{v:,.0f}"
        return f"{v:g}"
    return FuncFormatter(f)


def short_value(v: float, fmt: str) -> str:
    if fmt == "usd":
        return f"${v:,.0f}"
    if fmt == "pct":
        return f"{v:.1f}%"
    if fmt == "rank":
        return f"#{v:.0f}"
    if fmt in ("years", "per1000", "tonnes"):
        return f"{v:.1f}"
    return f"{v:,.0f}" if abs(v) >= 100 else f"{v:.2f}"


def spread(fracs: list[float], gap: float) -> list[float]:
    """Push label positions (axes fraction, 0..1) apart so they never overlap."""
    order = sorted(range(len(fracs)), key=lambda i: fracs[i])
    out = list(fracs)
    for k in range(1, len(order)):
        a, b = order[k - 1], order[k]
        if out[b] - out[a] < gap:
            out[b] = out[a] + gap
    overflow = max(0.0, max(out, default=0) - 1.02)
    if overflow:
        out = [v - overflow for v in out]
    return out


def _frac(ax, y: float) -> float:
    lo, hi = ax.get_ylim()
    if ax.get_yscale() == "log":
        import math
        lo, hi, y = math.log10(lo), math.log10(hi), math.log10(max(y, 1e-12))
    return (y - lo) / (hi - lo) if hi != lo else 0.5


class Renderer:
    def __init__(self, width: int, height: int, brand: str, palette_index: int = 0, theme: str = "dark"):
        self.w, self.h = width, height
        self.portrait = height > width
        self.brand = brand
        self.palette_index = palette_index
        self.dpi = 100
        self.fig = plt.figure(figsize=(width / self.dpi, height / self.dpi), dpi=self.dpi)
        self.s = width / 1920 if not self.portrait else 0.95  # font scale
        self.set_theme(theme)

    def set_theme(self, theme: str) -> None:
        t = THEMES.get(theme, THEMES["dark"])
        self.theme = theme
        self.bg, self.fg, self.muted, self.grid, self.cap_bg = t["bg"], t["fg"], t["muted"], t["grid"], t["cap_bg"]
        self.colors = CREAM_PALETTE if theme == "cream" else PALETTES[self.palette_index % len(PALETTES)]

    # ---------------------------------------------------------------- frame shell
    def _frame(self, spec: dict, caption: str | None):
        fig = self.fig
        fig.clf()
        fig.patch.set_facecolor(self.bg)
        s = self.s
        title_y = 0.93 if not self.portrait else 0.90
        wrap = 48 if not self.portrait else 26
        title = "\n".join(textwrap.wrap(spec.get("title", ""), wrap)[:2])
        fig.text(0.06, title_y, title, color=self.fg, fontsize=40 * s, fontweight="bold", va="top")
        if spec.get("subtitle"):
            sub_y = title_y - (0.075 if not self.portrait else 0.075) * (1 + title.count("\n") * 0.9)
            fig.text(0.06, sub_y, spec["subtitle"], color=self.muted, fontsize=22 * s, va="top")
        fig.text(0.94, 0.965 if not self.portrait else 0.97, self.brand, color=self.muted, fontsize=18 * s,
                 ha="right", va="top", fontweight="bold")
        src = spec.get("source", "")
        src_lines = textwrap.wrap(src, 120 if not self.portrait else 52)
        fig.text(0.06, 0.03 if not self.portrait else 0.035, "\n".join(src_lines[:3]), color=self.muted,
                 fontsize=15 * s, va="bottom")
        if caption:
            cy = 0.22 if self.portrait else 0.16
            fig.text(0.5, cy, "\n".join(textwrap.wrap(caption, 22 if self.portrait else 60)), color="white",
                     fontsize=(46 if self.portrait else 30) * s, fontweight="bold", ha="center", va="center",
                     bbox=dict(boxstyle="round,pad=0.4", fc=self.cap_bg, ec="none", alpha=0.6))

    def _axes(self, label_chars: int = 0):
        rect = [0.08, 0.13, 0.80, 0.63] if not self.portrait else [0.13, 0.33, 0.76, 0.45]
        if label_chars > 14:  # leave room on the right for long end labels
            shrink = min(0.20 if not self.portrait else 0.22, (label_chars - 14) * (0.0085 if not self.portrait else 0.016))
            rect[2] -= shrink
        ax = self.fig.add_axes(rect)
        ax.set_facecolor(self.bg)
        for side in ("top", "right"):
            ax.spines[side].set_visible(False)
        for side in ("left", "bottom"):
            ax.spines[side].set_color(self.grid)
        ax.tick_params(colors=self.muted, labelsize=18 * self.s)
        ax.grid(True, color=self.grid, linewidth=1, alpha=0.8)
        ax.set_axisbelow(True)
        return ax

    def _to_array(self) -> np.ndarray:
        self.fig.canvas.draw()
        buf = np.asarray(self.fig.canvas.buffer_rgba())
        return buf[:, :, :3].copy()

    # ---------------------------------------------------------------- chart kinds
    def draw(self, spec: dict, progress: float = 1.0, caption: str | None = None, overlay: str | None = None) -> np.ndarray:
        kind = spec["type"]
        p = min(max(progress, 0.0), 1.0) if kind == "race" else ease(progress)  # years tick at a steady pace
        self._frame(spec, caption)
        getattr(self, f"_{kind}")(spec, p)
        if overlay:  # hook text (Shorts): wrapped, big, on a solid accent box
            wrapped = "\n".join(textwrap.wrap(overlay, 16 if self.portrait else 28))
            self.fig.text(0.5, 0.56 if self.portrait else 0.5, wrapped, color="white",
                          fontsize=(84 if self.portrait else 90) * self.s, fontweight="bold", ha="center", va="center",
                          linespacing=1.05,
                          bbox=dict(boxstyle="round,pad=0.45", fc=self.colors[0] if self.theme == "cream" else "#e4572e",
                                    ec="none", alpha=0.96))
        return self._to_array()

    def _line(self, spec, p):
        ax = self._axes(max(len(s["label"]) + 9 for s in spec["series"]))
        fmt = spec.get("fmt", "num")
        xs = [pt[0] for s in spec["series"] for pt in s["points"]]
        ys = [pt[1] for s in spec["series"] for pt in s["points"]]
        if spec.get("band"):
            ys += [pt[1] for pt in spec["band"]["low"]] + [pt[1] for pt in spec["band"]["high"]]
        x0, x1 = min(xs), max(xs)
        cut = x0 + (x1 - x0) * p
        lo, hi = min(ys), max(ys)
        pad = (hi - lo) * 0.08 or 1
        ax.set_xlim(x0, x1 + (x1 - x0) * 0.03)
        ax.set_ylim(lo - pad, hi + pad)
        if spec.get("invert_y"):
            ax.invert_yaxis()
        ax.yaxis.set_major_formatter(tick_formatter(fmt))
        ax.xaxis.set_major_formatter(FuncFormatter(lambda v, _: f"{v:.0f}"))
        if spec.get("band"):
            lowp = [pt for pt in spec["band"]["low"] if pt[0] <= cut]
            highp = [pt for pt in spec["band"]["high"] if pt[0] <= cut]
            if len(lowp) > 1 and len(lowp) == len(highp):
                ax.fill_between([q[0] for q in lowp], [q[1] for q in lowp], [q[1] for q in highp],
                                color=self.colors[0], alpha=0.15, linewidth=0, label="Middle 80% of countries")
        ci = 0
        tips = []
        for s in spec["series"]:
            pts = [pt for pt in s["points"] if pt[0] <= cut]
            nxt = [pt for pt in s["points"] if pt[0] > cut]
            if pts and nxt:  # interpolate the tip so the line glides
                (ax_, ay), (bx, by) = pts[-1], nxt[0]
                t = (cut - ax_) / (bx - ax_) if bx != ax_ else 0
                pts = pts + [[cut, ay + (by - ay) * t]]
            if len(pts) < 1:
                continue
            if s.get("highlight", True):
                color = self.colors[ci % len(self.colors)]
                ci += 1
                lw = 5 if not self.portrait else 6
            else:
                color, lw = self.muted, 3
            ax.plot([q[0] for q in pts], [q[1] for q in pts], color=color, linewidth=lw,
                    linestyle="--" if s.get("dashed") else "-", solid_capstyle="round")
            tx, ty = pts[-1]
            ax.scatter([tx], [ty], s=90 * self.s * 4, color=color, zorder=5)
            tips.append((tx, ty, color, f"{s['label']}  {short_value(ty, fmt)}"))
        self._labels(ax, tips)

    def _labels(self, ax, tips):
        if not tips:
            return
        inv = ax.yaxis_inverted()
        fr = [(1 - _frac(ax, ty)) if inv else _frac(ax, ty) for _, ty, _, _ in tips]
        gap = 0.075 if not self.portrait else 0.06
        placed = spread(fr, gap)
        for (tx, ty, color, text), yf in zip(tips, placed):
            yf = (1 - yf) if inv else yf
            ax.annotate(" " * 3 + text, (tx, ty), xytext=(tx, yf), textcoords=("data", "axes fraction"),
                        color=color, fontsize=19 * self.s, fontweight="bold", va="center",
                        ha="left", annotation_clip=False)

    def _slope(self, spec, p):
        ax = self._axes(max(len(l["label"]) + 9 for l in spec["lines"]) - 10)
        fmt = spec.get("fmt", "num")
        y0, y1 = spec["years"]
        vals = [l["from"] for l in spec["lines"]] + [l["to"] for l in spec["lines"]]
        lo, hi = min(vals), max(vals)
        pad = (hi - lo) * 0.08 or 1
        ax.set_xlim(-0.35, 1.6)
        if fmt == "usd" and lo > 0 and hi / lo > 20:
            ax.set_yscale("log")
            ax.set_ylim(lo / 1.3, hi * 1.3)
        else:
            ax.set_ylim(lo - pad, hi + pad)
        ax.set_xticks([0, 1])
        ax.set_xticklabels([str(y0), str(y1)])
        ax.yaxis.set_major_formatter(tick_formatter(fmt))
        ax.grid(axis="x", visible=False)
        tips = []
        for i, l in enumerate(spec["lines"]):
            c = self.colors[i % len(self.colors)]
            end = l["from"] + (l["to"] - l["from"]) * p
            ax.plot([0, p], [l["from"], end], color=c, linewidth=5, solid_capstyle="round")
            ax.scatter([0, p], [l["from"], end], s=110, color=c, zorder=5)
            if p > 0.6:
                tips.append((p, end, c, f"{l['label']}  {short_value(l['to'], fmt)}"))
        self._labels(ax, tips)

    def _dotstrip(self, spec, p):
        ax = self._axes()
        fmt = spec.get("fmt", "num")
        rng = np.random.default_rng(7)
        allv = [v for g in spec["groups"] for v in g["values"]]
        logx = fmt == "usd" and min(allv) > 0
        if logx:
            ax.set_xscale("log")
        ax.xaxis.set_major_formatter(tick_formatter(fmt))
        for gi, g in enumerate(spec["groups"]):
            v = np.array(g["values"])
            jitter = rng.uniform(-0.18, 0.18, len(v))
            alpha = min(1.0, max(0.0, p * 2 - gi * 0.6))
            ax.scatter(v, gi + jitter, s=140, color=self.colors[gi], alpha=0.75 * alpha, edgecolor="none")
            med = float(np.median(v))
            if alpha > 0.5:
                ax.plot([med, med], [gi - 0.32, gi + 0.32], color=self.fg, linewidth=4)
                ax.annotate(f"median {short_value(med, fmt)}", (med, gi + 0.34), color=self.fg, fontsize=17 * self.s,
                            ha="center", va="bottom")
        ax.set_yticks(range(len(spec["groups"])))
        ax.set_yticklabels([g["label"] for g in spec["groups"]], fontsize=24 * self.s, color=self.fg)
        ax.set_ylim(-0.6, len(spec["groups"]) - 0.3)

    def _scatter(self, spec, p):
        ax = self._axes()
        pts = spec["points"]
        x = np.array([q["x"] for q in pts])
        y = np.array([q["y"] for q in pts])
        if spec.get("log_x") and (x > 0).all():
            ax.set_xscale("log")
        ax.xaxis.set_major_formatter(tick_formatter(spec.get("fmt_x", "num")))
        ax.yaxis.set_major_formatter(tick_formatter(spec.get("fmt", "num")))
        ax.set_xlabel(spec.get("x_label", ""), color=self.muted, fontsize=18 * self.s)
        ax.set_ylabel(spec.get("y_label", ""), color=self.muted, fontsize=18 * self.s)
        hl = set(spec.get("labels", []))
        base = self.muted if hl else self.colors[0]
        ax.scatter(x, y, s=120, color=base, alpha=0.7 * p, edgecolor="none")
        if hl and p > 0.5:
            for i, q in enumerate(pts):
                if q["label"] in hl:
                    c = self.colors[(list(hl).index(q["label"]) + 1) % len(self.colors)]
                    ax.scatter([q["x"]], [q["y"]], s=260, color=c, zorder=5)
                    ax.annotate(q["label"], (q["x"], q["y"]), xytext=(10, 8), textcoords="offset points",
                                color=c, fontsize=20 * self.s, fontweight="bold")

    def _map(self, spec, p):
        """World map. spec: {"highlight": [iso, ...]} colours those countries, or {"values": {iso: v}}
        makes a choropleth with a small legend. Countries appear progressively with p."""
        from matplotlib.collections import PolyCollection
        world = _world()
        rect = [0.03, 0.10, 0.94, 0.72] if not self.portrait else [0.02, 0.36, 0.96, 0.36]
        ax = self.fig.add_axes(rect)
        ax.set_facecolor(self.bg)
        ax.set_axis_off()
        ax.set_xlim(-170, 190)
        ax.set_ylim(-58, 84)
        ax.set_aspect("equal" if not self.portrait else "auto")
        hl = spec.get("highlight", [])
        vals = spec.get("values", {})
        base = self.grid
        polys, colors = [], []
        if vals:
            import matplotlib.colors as mcolors
            lo, hi = min(vals.values()), max(vals.values())
            cmap = mcolors.LinearSegmentedColormap.from_list("m", [self.muted, self.colors[0]])
        for iso, rings in world.items():
            if vals and iso in vals:
                frac = (vals[iso] - lo) / (hi - lo) if hi > lo else 1.0
                c = cmap(min(1.0, frac) * min(1.0, p * 1.3))
            elif iso in hl:
                k = hl.index(iso)
                c = self.colors[k % len(self.colors)] if p > 0.15 * (k + 1) else base
            else:
                c = base
            for ring in rings:
                polys.append(ring)
                colors.append(c)
        ax.add_collection(PolyCollection(polys, facecolors=colors, edgecolors=self.bg, linewidths=0.6))
        if hl and p > 0.4:
            for k, iso in enumerate(hl):
                if iso in world:
                    ring = max(world[iso], key=len)
                    cx = sum(q[0] for q in ring) / len(ring)
                    cy = sum(q[1] for q in ring) / len(ring)
                    label = spec.get("labels", {}).get(iso, iso)
                    ax.annotate(label, (cx, cy), xytext=(0, 26 * self.s), textcoords="offset points", ha="center",
                                color=self.colors[k % len(self.colors)], fontsize=26 * self.s, fontweight="bold",
                                bbox=dict(boxstyle="round,pad=0.25", fc=self.bg, ec="none", alpha=0.8))
        if vals:
            fmt = spec.get("fmt", "num")
            self.fig.text(0.06, 0.085 if not self.portrait else 0.33, f"{short_value(lo, fmt)}", color=self.muted,
                          fontsize=18 * self.s, va="center")
            self.fig.text(0.22, 0.085 if not self.portrait else 0.33, f"{short_value(hi, fmt)}", color=self.colors[0],
                          fontsize=18 * self.s, va="center", fontweight="bold")
            bar = self.fig.add_axes([0.10, 0.075 if not self.portrait else 0.325, 0.11, 0.02])
            bar.imshow(np.linspace(0, 1, 50)[None, :], aspect="auto", cmap=cmap)
            bar.set_axis_off()

    def _stat(self, spec, p):
        items = spec["items"]
        n = len(items)
        for i, it in enumerate(items):
            if self.portrait:
                cx, cy = 0.5, 0.68 - i * (0.36 / max(1, n - 1) if n > 1 else 0)
            else:
                cx, cy = (i + 0.5) / n, 0.50
            c = self.colors[i % len(self.colors)]
            self.fig.text(cx, cy, count_up(it["value"], p), color=c, fontsize=(88 if n <= 2 else 72) * self.s,
                          fontweight="bold", ha="center", va="center")
            self.fig.text(cx, cy - (0.11 if not self.portrait else 0.06), it["label"], color=self.fg,
                          fontsize=28 * self.s, ha="center", va="center")

    # ---------------------------------------------------------------- ranking charts
    def _bar_axes(self, n: int):
        rect = [0.24, 0.13, 0.66, 0.64] if not self.portrait else [0.38, 0.33, 0.52, 0.40]
        ax = self.fig.add_axes(rect)
        ax.set_facecolor(self.bg)
        ax.set_axis_off()
        ax.set_ylim(n + 0.5, 0.4)
        return ax

    def _draw_bars(self, ax, rows: list[tuple[float, str, float, str]], xmax: float, fmt: str, n: int):
        """rows: (position 1..n, label, value, colour key). Name left of the axis, value at the bar end."""
        s = self.s
        fs = (22 if not self.portrait else 25) * s * (12 / max(n, 12)) ** 0.5
        import matplotlib.transforms as mtransforms
        rank_tr = mtransforms.blended_transform_factory(self.fig.transFigure, ax.transData)
        ax.set_xlim(0, xmax * 1.22)
        for pos, label, val, key in rows:
            if pos > n + 0.6:
                continue
            c = bar_color(key)
            ax.barh(pos, max(val, 0), height=0.78, color=c, edgecolor="none")
            ax.text(-xmax * 0.02, pos, label[:22], color=self.fg, fontsize=fs, fontweight="bold", ha="right", va="center",
                    clip_on=False)
            ax.text(max(val, 0) + xmax * 0.015, pos, short_value(val, fmt), color=self.fg, fontsize=fs * 0.95,
                    ha="left", va="center")
            r = int(round(pos))
            if abs(pos - r) < 0.08:
                ax.text(0.04, pos, f"{r}", color=self.muted, fontsize=fs * 0.9, ha="center", va="center",
                        clip_on=False, transform=rank_tr)

    def _year_mark(self, year: str):
        x, y = (0.92, 0.17) if not self.portrait else (0.92, 0.272)
        self.fig.text(x, y, year, color=self.muted, fontsize=(120 if not self.portrait else 100) * self.s,
                      fontweight="bold", ha="right", va="bottom", alpha=0.55)

    def _bars(self, spec, p):
        """Static leaderboard: items sorted high to low; bars grow one after another."""
        items = spec["items"][:10] if self.portrait else spec["items"]
        n = len(items)
        ax = self._bar_axes(n)
        xmax = max(it["value"] for it in items) or 1
        rows = []
        for k, it in enumerate(items):
            grow = min(1.0, max(0.0, p * 1.6 - (n - 1 - k) * 0.6 / n))  # the bottom of the table appears first
            rows.append((k + 1, it["label"], it["value"] * grow, it["label"]))
        self._draw_bars(ax, rows, xmax, spec.get("fmt", "num"), n)
        if spec.get("year"):
            self._year_mark(str(spec["year"]))

    def _race(self, spec, p):
        """Bar chart race between spec["years"]; bars glide between yearly ranks."""
        import math
        y0, y1 = spec["years"]
        n = spec.get("top", 12)
        if self.portrait:
            n = min(n, 10)
        t = y0 + (y1 - y0) * p
        ya = min(int(math.floor(t)), y1 - 1) if y1 > y0 else y0
        frac = t - ya
        q = min(max((frac - 0.3) / 0.4, 0.0), 1.0)  # swap places in the middle of the year, sit still otherwise
        sm = q * q * (3 - 2 * q)

        def val_at(pts, x):
            if not pts or x < pts[0][0] or x > pts[-1][0]:
                return None
            for (xa, va), (xb, vb) in zip(pts, pts[1:]):
                if xa <= x <= xb:
                    return va + (vb - va) * ((x - xa) / (xb - xa) if xb != xa else 0)
            return pts[-1][1] if x == pts[-1][0] else None

        def ranks(x):
            vals = [(val_at(sr["points"], x), sr["label"]) for sr in spec["series"]]
            vals = sorted([v for v in vals if v[0] is not None], key=lambda v: -v[0])
            return {lab: k + 1 for k, (_, lab) in enumerate(vals)}

        ra, rb = ranks(ya), ranks(min(ya + 1, y1))
        rows = []
        for sr in spec["series"]:
            v = val_at(sr["points"], t)
            if v is None:
                continue
            pa, pb = ra.get(sr["label"], n + 2), rb.get(sr["label"], n + 2)
            pos = pa + (pb - pa) * sm
            if pos <= n + 0.6:
                rows.append((pos, sr["label"], v, sr.get("key", sr["label"])))
        ax = self._bar_axes(n)
        xmax = max((r[2] for r in rows), default=1) or 1
        self._draw_bars(ax, rows, xmax, spec.get("fmt", "num"), n)
        self._year_mark(str(int(round(t)) if p < 1 else y1))

    def _title(self, spec, p):
        self.fig.text(0.5, 0.42, "\n".join(textwrap.wrap(spec.get("headline", ""), 34 if not self.portrait else 18)),
                      color=self.fg, fontsize=60 * self.s, fontweight="bold", ha="center", va="center", alpha=p)

    def _credits(self, spec, p):
        lines = spec.get("lines", [])
        for i, line in enumerate(lines[:8]):
            self.fig.text(0.08, 0.72 - i * 0.07, "• " + line, color=self.fg if i else self.colors[0],
                          fontsize=22 * self.s, va="center", alpha=min(1, p * 1.5))


NUM_IN = re.compile(r"[-+]?\d[\d,]*(?:\.\d+)?")


def count_up(value: str, p: float) -> str:
    m = NUM_IN.search(value)
    if not m or p >= 0.999:
        return value
    tok = m.group(0)
    target = float(tok.replace(",", ""))
    decimals = len(tok.split(".")[1]) if "." in tok else 0
    cur = target * p
    sign = "+" if tok.startswith("+") and cur >= 0 else ""
    txt = f"{sign}{cur:,.{decimals}f}" if "," in tok or abs(target) >= 1000 else f"{sign}{cur:.{decimals}f}"
    return value[: m.start()] + txt + value[m.end():]


# ---------------------------------------------------------------- thumbnail (brand style: cream editorial)
CREAM, NAVY, RED = "#f4efe6", "#14213d", "#e4572e"
THUMB_COLORS = [RED, "#1d4e89", "#2a9d8f", "#c9a227", "#7b2cbf", "#6c757d"]


def _fit_text(fig, text: str, x: float, y: float, max_w: float, max_h: float, color: str, max_size: int = 150):
    """Largest font size (wrapping to <=3 lines) whose box fits max_w x max_h (figure fractions)."""
    words = text.split()
    renderer = fig.canvas.get_renderer()
    best = None
    for size in range(max_size, 30, -6):
        for lines in (1, 2, 3):
            per = max(1, int(np.ceil(len(words) / lines)))
            wrapped = "\n".join(" ".join(words[i:i + per]) for i in range(0, len(words), per))
            t = fig.text(x, y, wrapped, fontsize=size, fontweight="black", color=color, va="top", ha="left",
                         linespacing=0.95)
            bb = t.get_window_extent(renderer=renderer).transformed(fig.transFigure.inverted())
            if bb.width <= max_w and bb.height <= max_h:
                best = t
                break
            t.remove()
        if best:
            return best
    return fig.text(x, y, text, fontsize=30, fontweight="black", color=color, va="top", ha="left")


def thumbnail_image(chart: dict, text: str, brand: str, stats: list[dict] | None = None,
                    width: int = 1280, height: int = 720) -> np.ndarray:
    fig = plt.figure(figsize=(width / 100, height / 100), dpi=100, facecolor=CREAM)
    fig.patch.set_facecolor(CREAM)
    # red accent bar + brand
    fig.add_artist(plt.Rectangle((0, 0.955), 1, 0.045, transform=fig.transFigure, color=NAVY))
    fig.text(0.035, 0.977, brand.upper(), color=CREAM, fontsize=17, fontweight="bold", va="center")
    # chart on the right, no clutter
    ax = fig.add_axes([0.50, 0.12, 0.46, 0.76])
    ax.set_facecolor(CREAM)
    for side in ("top", "right", "left"):
        ax.spines[side].set_visible(False)
    ax.spines["bottom"].set_color("#b8ad9a")
    ax.tick_params(colors="#7d7364", labelsize=15, left=False, labelleft=False)
    ax.grid(axis="y", color="#e2d9c8", linewidth=1.5)
    ax.margins(x=0.06, y=0.12)
    kind = chart.get("type")
    if kind == "line":
        for i, sr in enumerate([s for s in chart["series"] if s.get("highlight", True)][:4]):
            xs, ys = [p[0] for p in sr["points"]], [p[1] for p in sr["points"]]
            c = THUMB_COLORS[i % len(THUMB_COLORS)]
            ax.plot(xs, ys, color=c, linewidth=9, solid_capstyle="round")
            ax.scatter([xs[-1]], [ys[-1]], s=420, color=c, zorder=5, edgecolor=CREAM, linewidth=3)
        if chart.get("invert_y"):
            ax.invert_yaxis()
        ax.xaxis.set_major_formatter(FuncFormatter(lambda v, _: f"{v:.0f}"))
        ax.locator_params(axis="x", nbins=3)
    elif kind == "slope":
        y0, y1 = chart["years"]
        for i, l in enumerate(chart["lines"][:4]):
            c = THUMB_COLORS[i % len(THUMB_COLORS)]
            ax.plot([0, 1], [l["from"], l["to"]], color=c, linewidth=9, solid_capstyle="round")
            ax.scatter([0, 1], [l["from"], l["to"]], s=380, color=c, zorder=5, edgecolor=CREAM, linewidth=3)
        ax.set_xticks([0, 1])
        ax.set_xticklabels([str(y0), str(y1)])
    elif kind in ("bars", "race"):
        items = chart.get("items") or []
        if not items and kind == "race":
            y1 = chart["years"][1]
            last = [(sr["points"][-1][1], sr["label"]) for sr in chart["series"] if sr["points"] and sr["points"][-1][0] == y1]
            items = [{"label": lab, "value": v} for v, lab in sorted(last, reverse=True)]
        items = items[:6]
        ax.set_position([0.70, 0.10, 0.27, 0.78])
        ax.set_axis_off()
        top = max(it["value"] for it in items) or 1
        for k, it in enumerate(items):
            c = THUMB_COLORS[k % len(THUMB_COLORS)] if k < 3 else "#b8ad9a"
            ax.barh(k, it["value"], height=0.72, color=c)
            ax.text(-top * 0.04, k, f"{k + 1}. {short_name(it['label'])}"[:20], color=NAVY, fontsize=19, fontweight="bold",
                    ha="right", va="center")
        ax.set_ylim(len(items) - 0.4, -0.6)
        ax.set_xlim(0, top * 1.05)
    else:
        ax.set_visible(False)
    # headline on the left, sized to fit
    _fit_text(fig, text.upper(), 0.04, 0.88, 0.44, 0.40 if stats else 0.70, NAVY)
    # contrast numbers under the headline
    if stats:
        for i, it in enumerate(stats[:2]):
            y = 0.40 - i * 0.20
            c = THUMB_COLORS[i % len(THUMB_COLORS)]
            fig.text(0.04, y, it["value"], color=c, fontsize=58, fontweight="black", va="center")
            fig.text(0.04, y - 0.085, it["label"], color=NAVY, fontsize=22, fontweight="bold", va="center")
    fig.canvas.draw()
    img = np.asarray(fig.canvas.buffer_rgba())[:, :, :3].copy()
    plt.close(fig)
    return img
