"""One-time YouTube sign-in for Molipedia, done entirely from Ryan's phone. Standard library only.

    python upload/yt_setup.py [--host 100.68.207.9] [--port 8797]

Prints a private link (Tailscale only). On the phone:
  1. pick the OAuth client JSON downloaded from Google Cloud ("Desktop app" client),
  2. tap "Sign in with Google", choose the Molipedia channel, allow,
  3. the browser then fails to open a 127.0.0.1 page: that is expected. Copy that page's address,
     come back to the setup tab and paste it.
The refresh token is saved to ~/shorts-lab/.secrets/youtube-molipedia.json (chmod 600) ONLY if the token
belongs to Molipedia; otherwise it is thrown away. Nothing is printed, logged or sent anywhere else.
The server stops after success or after 30 minutes.
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import html
import json
import os
import secrets
import sys
import threading
import time
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import molipedia_upload as mu  # noqa: E402

SCOPES = "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.force-ssl"
AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
REDIRECT = "http://127.0.0.1:8798/"   # nothing listens there on the phone; Ryan copies the address instead

S = {"client": None, "verifier": None, "state": None, "done": False}

PAGE = """<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>Molipedia YouTube setup</title>
<style>body{{font:17px system-ui;margin:20px;max-width:560px}}h1{{font-size:22px}}.b{{display:block;
padding:14px;margin:12px 0;border-radius:10px;background:#e4572e;color:#fff;text-align:center;
text-decoration:none;font-weight:700;border:0;width:100%;font-size:17px}}input,textarea{{width:100%;
font-size:16px;box-sizing:border-box}}.ok{{color:#127a3c}}.err{{color:#b00020}}small{{color:#555}}</style>
<h1>Molipedia: izin unggah YouTube</h1>{body}"""


def pkce():
    v = secrets.token_urlsafe(64)
    c = base64.urlsafe_b64encode(hashlib.sha256(v.encode()).digest()).rstrip(b"=").decode()
    return v, c


def step1(msg=""):
    return f"""{msg}<p><b>Langkah 1.</b> Pilih file JSON klien OAuth (Desktop app) yang tadi diunduh.</p>
<form method=post enctype=multipart/form-data action="client"><input type=file name=f>
<p><small>Kalau file tidak bisa dipilih: buka file JSON itu, salin seluruh isinya, tempel di sini.</small></p>
<textarea name=t rows=4 placeholder='{"installed":{"client_id":...}}'></textarea>
<button class=b>Lanjut</button></form>"""


def new_attempt():
    """One PKCE verifier + state per client upload, so reloading the tab never invalidates a pasted address."""
    v, c = pkce()
    S["verifier"], S["challenge"], S["state"] = v, c, secrets.token_urlsafe(16)


def step2(msg=""):
    c = S["challenge"]
    q = urllib.parse.urlencode({"client_id": S["client"]["client_id"], "redirect_uri": REDIRECT,
                                "response_type": "code", "scope": SCOPES, "access_type": "offline",
                                "prompt": "consent", "state": S["state"], "code_challenge": c,
                                "code_challenge_method": "S256"})
    return f"""{msg}<p><b>Langkah 2.</b> Masuk dengan akun <b>ryanoke22</b>, lalu pilih channel <b>Molipedia</b>.
Bila muncul "Google belum memverifikasi aplikasi ini": ketuk <i>Lanjutan</i> lalu <i>Buka ...</i>, kemudian Izinkan.</p>
<a class=b href="{AUTH_URL}?{html.escape(q)}" target=_blank>Masuk Google</a>
<p><b>Langkah 3.</b> Setelah izin, halaman baru akan <i>gagal dibuka</i> (alamatnya 127.0.0.1). Itu normal.
Salin alamat halaman itu, kembali ke tab ini, tempel di sini:</p>
<form method=post action="code"><textarea name=u rows=4 placeholder="http://127.0.0.1:8798/?state=...&code=..."></textarea>
<button class=b>Selesai</button></form>"""


def exchange(code: str) -> dict:
    c = S["client"]
    body = urllib.parse.urlencode({"code": code, "client_id": c["client_id"], "client_secret": c["client_secret"],
                                   "redirect_uri": REDIRECT, "grant_type": "authorization_code",
                                   "code_verifier": S["verifier"]}).encode()
    with urllib.request.urlopen(urllib.request.Request(mu.TOKEN_URL, data=body), timeout=60) as r:
        return json.load(r)


def save(creds: dict):
    mu.SECRETS.parent.mkdir(parents=True, exist_ok=True)
    os.chmod(mu.SECRETS.parent, 0o700)
    fd = os.open(mu.SECRETS, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w") as f:
        json.dump(creds, f)


def parse_multipart_json(body: bytes, ctype: str) -> dict:
    """The uploaded file if it holds JSON, else the pasted text field."""
    boundary = ctype.split("boundary=")[1].strip('"').encode()
    for part in body.split(b"--" + boundary):
        if b"\r\n\r\n" not in part:
            continue
        head, data = part.split(b"\r\n\r\n", 1)
        data = data.rsplit(b"\r\n", 1)[0].strip()
        if data.startswith(b"{"):
            return json.loads(data.decode("utf-8-sig"))
    raise ValueError("no json")


def make_handler(path_token: str):
    base = f"/{path_token}/"

    class H(BaseHTTPRequestHandler):
        def log_message(self, *a):  # never log URLs (they carry the code)
            pass

        def send(self, body: str, code=200):
            data = PAGE.format(body=body).encode()
            self.send_response(code)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def do_GET(self):
            if not self.path.startswith(base):
                return self.send("Not found", 404)
            if S["done"]:
                return self.send("<p class=ok>Sudah selesai.</p>")
            self.send(step2() if S["client"] else step1())

        def do_POST(self):
            if not self.path.startswith(base) or S["done"]:
                return self.send("Not found", 404)
            n = int(self.headers.get("Content-Length", 0))
            if n > 100_000:
                return self.send("Too large", 413)
            body = self.rfile.read(n)
            action = self.path[len(base):]
            if action == "client":
                try:
                    d = parse_multipart_json(body, self.headers.get("Content-Type", ""))
                    inst = d.get("installed") or {}
                    S["client"] = {"client_id": inst["client_id"], "client_secret": inst["client_secret"]}
                    new_attempt()
                except Exception:
                    return self.send(step1("<p class=err>File itu bukan JSON klien <b>Desktop app</b>. "
                                           "Coba lagi.</p>"))
                return self.send(step2())
            if action == "code":
                u = urllib.parse.parse_qs(body.decode())["u"][0].strip() if body else ""
                q = urllib.parse.parse_qs(urllib.parse.urlsplit(u).query)
                if q.get("state", [""])[0] != S["state"] or "code" not in q:
                    return self.send(step2("<p class=err>Alamat tidak cocok. Ketuk Masuk Google lagi, "
                                           "lalu salin alamat yang baru.</p>"))
                try:
                    tok = exchange(q["code"][0])
                    creds = {**S["client"], "refresh_token": tok["refresh_token"]}
                    ch = mu.guard(mu.YouTube(creds))
                except mu.GuardError as e:
                    return self.send(step2(f"<p class=err>Token ini BUKAN untuk Molipedia, jadi dibuang. "
                                           f"Ulangi dan pilih channel Molipedia.<br><small>{html.escape(str(e))}"
                                           f"</small></p>"))
                except Exception as e:
                    return self.send(step2(f"<p class=err>Gagal: {html.escape(str(e)[:200])}</p>"))
                save({**creds, "channel_id": ch["id"], "saved_at": time.strftime("%Y-%m-%d %H:%M:%S")})
                S["done"] = True
                threading.Timer(2, self.server.shutdown).start()
                return self.send(f"<p class=ok><b>Berhasil.</b> Spark sekarang bisa mengunggah ke "
                                 f"<b>{html.escape(ch['title'])}</b> ({ch['id']}). Tab ini boleh ditutup.</p>")
            self.send("Not found", 404)
    return H


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--host", default="100.68.207.9", help="bind address (Tailscale IP by default)")
    ap.add_argument("--port", type=int, default=8797)
    ap.add_argument("--minutes", type=int, default=30)
    ap.add_argument("--token", default="", help="fixed link path (default: random)")
    a = ap.parse_args()
    tok = a.token or secrets.token_urlsafe(9)
    srv = ThreadingHTTPServer((a.host, a.port), make_handler(tok))
    threading.Timer(a.minutes * 60, srv.shutdown).start()
    print(f"Open on the phone (Tailscale on): http://{a.host}:{a.port}/{tok}/", flush=True)
    srv.serve_forever()
    print("saved" if S["done"] else "stopped without saving", flush=True)
    os._exit(0)


if __name__ == "__main__":
    main()
