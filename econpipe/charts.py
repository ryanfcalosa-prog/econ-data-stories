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
PALETTES = [
    ["#4cc9f0", "#ffd166", "#f72585", "#06d6a0", "#a78bfa", "#f4a261", "#90be6d"],
    ["#ffb703", "#8ecae6", "#fb8500", "#2a9d8f", "#e76f51", "#c77dff", "#b5e48c"],
    ["#56cfe1", "#ff7b9c", "#ffe066", "#80ed99", "#bdb2ff", "#ffadad", "#9bf6ff"],
]


def ease(p: float) -> float:
    p = min(max(p, 0.0), 1.0)
    return 1 - (1 - p) ** 3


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
    def __init__(self, width: int, height: int, brand: str, palette_index: int = 0):
        self.w, self.h = width, height
        self.portrait = height > width
        self.brand = brand
        self.colors = PALETTES[palette_index % len(PALETTES)]
        self.dpi = 100
        self.fig = plt.figure(figsize=(width / self.dpi, height / self.dpi), dpi=self.dpi, facecolor=BG)
        self.s = width / 1920 if not self.portrait else 0.95  # font scale

    # ---------------------------------------------------------------- frame shell
    def _frame(self, spec: dict, caption: str | None):
        fig = self.fig
        fig.clf()
        fig.patch.set_facecolor(BG)
        s = self.s
        title_y = 0.93 if not self.portrait else 0.90
        wrap = 48 if not self.portrait else 26
        title = "\n".join(textwrap.wrap(spec.get("title", ""), wrap)[:2])
        fig.text(0.06, title_y, title, color=FG, fontsize=40 * s, fontweight="bold", va="top")
        if spec.get("subtitle"):
            sub_y = title_y - (0.075 if not self.portrait else 0.075) * (1 + title.count("\n") * 0.9)
            fig.text(0.06, sub_y, spec["subtitle"], color=MUTED, fontsize=22 * s, va="top")
        fig.text(0.94, 0.965 if not self.portrait else 0.97, self.brand, color=MUTED, fontsize=18 * s,
                 ha="right", va="top", fontweight="bold")
        src = spec.get("source", "")
        src_lines = textwrap.wrap(src, 120 if not self.portrait else 52)
        fig.text(0.06, 0.03 if not self.portrait else 0.035, "\n".join(src_lines[:3]), color=MUTED,
                 fontsize=15 * s, va="bottom")
        if caption:
            cy = 0.22 if self.portrait else 0.16
            fig.text(0.5, cy, "\n".join(textwrap.wrap(caption, 22 if self.portrait else 60)), color="white",
                     fontsize=(46 if self.portrait else 30) * s, fontweight="bold", ha="center", va="center",
                     bbox=dict(boxstyle="round,pad=0.4", fc="#000000", ec="none", alpha=0.55))

    def _axes(self, label_chars: int = 0):
        rect = [0.08, 0.13, 0.80, 0.63] if not self.portrait else [0.14, 0.36, 0.76, 0.38]
        if label_chars > 14:  # leave room on the right for long end labels
            shrink = min(0.20 if not self.portrait else 0.22, (label_chars - 14) * (0.0085 if not self.portrait else 0.016))
            rect[2] -= shrink
        ax = self.fig.add_axes(rect)
        ax.set_facecolor(BG)
        for side in ("top", "right"):
            ax.spines[side].set_visible(False)
        for side in ("left", "bottom"):
            ax.spines[side].set_color(GRID)
        ax.tick_params(colors=MUTED, labelsize=18 * self.s)
        ax.grid(True, color=GRID, linewidth=1, alpha=0.8)
        ax.set_axisbelow(True)
        return ax

    def _to_array(self) -> np.ndarray:
        self.fig.canvas.draw()
        buf = np.asarray(self.fig.canvas.buffer_rgba())
        return buf[:, :, :3].copy()

    # ---------------------------------------------------------------- chart kinds
    def draw(self, spec: dict, progress: float = 1.0, caption: str | None = None, overlay: str | None = None) -> np.ndarray:
        p = ease(progress)
        self._frame(spec, caption)
        kind = spec["type"]
        getattr(self, f"_{kind}")(spec, p)
        if overlay:
            self.fig.text(0.5, 0.5, overlay, color="white", fontsize=110 * self.s, fontweight="bold",
                          ha="center", va="center", bbox=dict(boxstyle="round,pad=0.3", fc="#000000", ec="none", alpha=0.6))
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
                color, lw = MUTED, 3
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
                ax.plot([med, med], [gi - 0.32, gi + 0.32], color=FG, linewidth=4)
                ax.annotate(f"median {short_value(med, fmt)}", (med, gi + 0.34), color=FG, fontsize=17 * self.s,
                            ha="center", va="bottom")
        ax.set_yticks(range(len(spec["groups"])))
        ax.set_yticklabels([g["label"] for g in spec["groups"]], fontsize=24 * self.s, color=FG)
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
        ax.set_xlabel(spec.get("x_label", ""), color=MUTED, fontsize=18 * self.s)
        ax.set_ylabel(spec.get("y_label", ""), color=MUTED, fontsize=18 * self.s)
        hl = set(spec.get("labels", []))
        base = MUTED if hl else self.colors[0]
        ax.scatter(x, y, s=120, color=base, alpha=0.7 * p, edgecolor="none")
        if hl and p > 0.5:
            for i, q in enumerate(pts):
                if q["label"] in hl:
                    c = self.colors[(list(hl).index(q["label"]) + 1) % len(self.colors)]
                    ax.scatter([q["x"]], [q["y"]], s=260, color=c, zorder=5)
                    ax.annotate(q["label"], (q["x"], q["y"]), xytext=(10, 8), textcoords="offset points",
                                color=c, fontsize=20 * self.s, fontweight="bold")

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
            self.fig.text(cx, cy - (0.11 if not self.portrait else 0.06), it["label"], color=FG,
                          fontsize=28 * self.s, ha="center", va="center")

    def _title(self, spec, p):
        self.fig.text(0.5, 0.42, "\n".join(textwrap.wrap(spec.get("headline", ""), 34 if not self.portrait else 18)),
                      color=FG, fontsize=60 * self.s, fontweight="bold", ha="center", va="center", alpha=p)

    def _credits(self, spec, p):
        lines = spec.get("lines", [])
        for i, line in enumerate(lines[:8]):
            self.fig.text(0.08, 0.72 - i * 0.07, "• " + line, color=FG if i else self.colors[0],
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
