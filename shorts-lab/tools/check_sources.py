"""Check that every source URL / DOI in a spec actually exists (run on a machine with internet).

usage: python tools/check_sources.py SPEC.json
exit code 1 when any source is dead or made up; results in SPEC.sources.json.
Also fetches the source's title/abstract and scores how many of the claim's key words it contains
(relevance); a real but unrelated paper scores near 0.
"""
import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

UA = {"User-Agent": "shorts-lab-source-check/1.1"}
STOP = set("""about after again also among based because become before being between both could does during each every
from have here into just like made make many more most much must only other over same should since some such than that their
there these they this those through under until very were what when where which while with would your people researchers
study studies found shows showed report reported reports scientists""".split())


def fetch(url, accept=None):
    h = dict(UA)
    if accept:
        h["Accept"] = accept
    req = urllib.request.Request(url, headers=h, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status, r.read(3_000_000).decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, ""
    except Exception as e:  # noqa: BLE001
        # some reputable sites (e.g. HyperPhysics) have a broken https certificate but serve http fine
        if url.startswith("https://") and ("CERTIFICATE" in str(e).upper() or "SSL" in str(e).upper()):
            return fetch("http://" + url[len("https://"):], accept)
        return 0, ""


def status(url):
    return fetch(url)[0]


def strip_html(html):
    html = re.sub(r"(?is)<(script|style)[^>]*>.*?</\1>", " ", html)
    # drop nav/header/footer chrome only when it is small: some page builders (Elementor) wrap the whole article in <header>
    html = re.sub(r"(?is)<(nav|header|footer)[^>]*>.*?</\1>", lambda m: " " if len(m.group(0)) < 20000 else m.group(0), html)
    txt = re.sub(r"(?s)<[^>]+>", " ", html)
    txt = re.sub(r"&[a-z#0-9]+;", " ", txt)
    return re.sub(r"\s+", " ", txt).strip()


def words(text):
    return {w for w in re.findall(r"[a-z]{5,}", (text or "").lower()) if w not in STOP}


def relevance(claim_text, title, text):
    """Share of the claim's key words that appear in what the source says about itself."""
    kw = words(claim_text)
    if not kw:
        return 1.0
    def match(w, pool):
        return w in pool or any(h.startswith(w[:6]) for h in pool if len(w) >= 6)
    have = words(title + " " + text)
    full = len({w for w in kw if match(w, have)}) / len(kw)
    # short titles with no abstract (e.g. Nature news items): does the title's topic appear in the claim?
    tw = words(title)
    by_title = len({w for w in tw if match(w, kw)}) / max(1, min(len(tw), 3)) if tw else 0
    return round(max(full, by_title), 2)


def check(claim):
    """Does the source exist, what is it about, and does that match the claim?"""
    url = (claim.get("url") or "").strip()
    ctext = claim.get("claim", "")
    m = re.search(r"10\.\d{4,9}/[^\s?#]+", url)
    pm = re.search(r"pubmed\.ncbi\.nlm\.nih\.gov/(\d+)", url) or re.search(r"ncbi\.nlm\.nih\.gov/pmc/articles/(PMC\d+)", url)
    wk = re.search(r"https?://en\.(?:m\.)?wikipedia\.org/wiki/([^#?]+)", url)
    title, text, code, r = "", "", 0, {}
    if m:
        doi = m.group(0).rstrip(".)")
        code, body = fetch("https://api.crossref.org/works/" + doi)
        r = {"doi": doi}
        if code == 200:
            try:
                msg = json.loads(body)["message"]
                title = " ".join(msg.get("title") or [])
                text = strip_html(msg.get("abstract") or "") + " " + " ".join(msg.get("container-title") or [])
                r["year"] = ((msg.get("issued") or {}).get("date-parts") or [[None]])[0][0]
            except Exception:  # noqa: BLE001
                pass
    elif pm:
        pid = pm.group(1)
        db = "pmc" if pid.startswith("PMC") else "pubmed"
        code, body = fetch(f"https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db={db}&id={pid.replace('PMC', '')}&retmode=json")
        r = {"url": url, "pmid": pid}
        if code == 200:
            try:
                res = json.loads(body)["result"]
                doc = res[res["uids"][0]]
                title = doc.get("title", "")
                r["year"] = (doc.get("epubdate") or doc.get("pubdate") or "")[:4]
                r["journal"] = doc.get("fulljournalname") or doc.get("source")
            except Exception:  # noqa: BLE001
                code = 404   # an id that does not resolve is as good as a dead link
            _, ab = fetch(f"https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db={db}&id={pid.replace('PMC', '')}&rettype=abstract&retmode=text")
            text = re.sub(r"\s+", " ", ab)[:3000]
    elif wk:
        code, body = fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + wk.group(1))
        r = {"url": url}
        if code == 200:
            try:
                js = json.loads(body)
                title, text = js.get("title", ""), js.get("extract", "")
                if js.get("type") == "disambiguation":
                    r.update({"ok": False, "http": code, "title": title, "note": "Wikipedia disambiguation page, not an article"})
                    return r
            except Exception:  # noqa: BLE001
                pass
            _, body2 = fetch(url)
            text += " " + strip_html(body2)[:400000]
    elif re.search(r"\.pdf($|\?)", url, re.I):
        r = {"url": url}
        req = urllib.request.Request(url, headers=UA)
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                code, raw = resp.status, resp.read(20_000_000)
        except urllib.error.HTTPError as e:
            code, raw = e.code, b""
        except Exception:  # noqa: BLE001
            code, raw = 0, b""
        if raw:
            import shutil
            import subprocess
            import tempfile
            if shutil.which("pdftotext"):
                with tempfile.NamedTemporaryFile(suffix=".pdf") as f:
                    f.write(raw)
                    f.flush()
                    text = subprocess.run(["pdftotext", "-l", "20", f.name, "-"], capture_output=True, text=True).stdout
            else:
                try:
                    from pypdf import PdfReader
                    import io
                    text = " ".join((pg.extract_text() or "") for pg in PdfReader(io.BytesIO(raw)).pages[:20])
                except Exception:  # noqa: BLE001
                    text = ""
            text = re.sub(r"\s+", " ", text)
            title = text[:120]
    elif url.startswith("http"):
        code, body = fetch(url)
        r = {"url": url}
        t = re.search(r"(?is)<title[^>]*>(.*?)</title>", body)
        title = strip_html(t.group(1)) if t else ""
        text = strip_html(body)[:400000]
    else:
        return {"ok": False, "http": None, "note": "no url given"}
    r.update({"ok": 200 <= code < 400, "http": code, "title": title[:200]})
    if wk and code == 404:
        # Muse often guesses page names: offer the closest real titles
        c2, b2 = fetch("https://en.wikipedia.org/w/api.php?action=opensearch&limit=3&namespace=0&format=json&search="
                       + urllib.parse.quote(urllib.parse.unquote(wk.group(1)).replace("_", " ")))
        try:
            r["suggest"] = [u for u in json.loads(b2)[3]][:3] if c2 == 200 else []
        except Exception:  # noqa: BLE001
            pass
    if code == 403:
        r["review"] = True   # bot wall on a (maybe) real page: a human must open it
    if r["ok"] and (title or text):
        r["relevance"] = relevance(ctext, title, text)
        if len(text) > 3000:
            # a readable page must actually contain most of the claim's key words, not just share the title's topic
            r["relevance"] = min(r["relevance"], round(relevance(ctext, "", text) * 0.5 / 0.5, 2)) if relevance(ctext, "", text) < 0.5 else r["relevance"]
        r["snippet"] = text[:600]
        r["evidence"] = evidence(ctext, title + ". " + text)
        miss = missing_numbers(ctext, title + " " + text)
        if miss and len(text) > 300:   # only judge pages we could actually read
            r["numbers_missing"] = miss
    return r


def nums(text):
    out = []
    for m in re.finditer(r"(?<![\w.])(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)(?![\w])", text or ""):
        try:
            out.append(float(m.group(1).replace(",", "")))
        except ValueError:
            pass
    return out


def missing_numbers(claim_text, page):
    """Numbers in the claim that the page never states (a rounded value within 5% counts as stated)."""
    have = nums(page)
    miss = []
    for n in nums(claim_text):
        if n <= 10 and n == int(n):
            continue   # small counting numbers ("two", "3 steps") are not checked
        # also accept the same figure in another unit scale (% vs g/kg vs per mille, m vs km...)
        if not any(abs(n - h * f) <= 0.05 * max(abs(h * f), 1e-9) for h in have for f in (1, 10, 100, 1000, 0.1, 0.01, 0.001)):
            miss.append(n)
    return miss


def evidence(claim_text, page, limit=2500):
    """The page's sentences that share numbers or key words with the claim, best first."""
    kw = words(claim_text)
    ns = {f"{n:g}" for n in nums(claim_text)}
    scored = []
    for sent in re.split(r"(?<=[.!?])\s+", page):
        if len(sent) < 20 or len(sent) > 600:
            continue
        sw = words(sent)
        score = len(kw & sw) + 3 * len(ns & {f"{n:g}" for n in nums(sent)})
        if score:
            scored.append((score, sent))
    scored.sort(key=lambda x: -x[0])
    out, total = [], 0
    for _, sent in scored:
        if total + len(sent) > limit:
            break
        out.append(sent)
        total += len(sent)
    return " ... ".join(out)


def main():
    path = sys.argv[1]
    spec = json.load(open(path))
    out, bad = [], 0
    for c in spec.get("claims", []):
        r = {"scene": c.get("scene"), "source": c.get("source"), **check(c)}
        weak = r["ok"] and r.get("relevance") is not None and r["relevance"] < 0.25
        bad += (not r["ok"] and not r.get("review")) or weak
        out.append(r)
        print(("UNRELATED " if weak else "OK  " if r["ok"] else "BAD ") + json.dumps(r))
    json.dump(out, open(path.replace(".json", ".sources.json"), "w"), indent=1)
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
