# Band Radar lokal + penghubung ke API publik Indodax. Jalankan: python jalankan_band_radar.py
import os, re, webbrowser, urllib.request, urllib.error
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

APP = os.path.join(os.path.dirname(os.path.abspath(__file__)), "band_radar_dengan_screener.html")

class H(BaseHTTPRequestHandler):
    def send(self, code, kind, body):
        self.send_response(code)
        self.send_header("Content-Type", kind)
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/":
            with open(APP, "rb") as f:
                html = f.read()
            tag = b'<meta charset="utf-8">'
            return self.send(200, "text/html; charset=utf-8",
                             html.replace(tag, tag + b"<script>window.IDX_PROXY=location.origin</script>", 1))
        if not re.fullmatch(r"/(api/summaries|tradingview/history_v2)", path):
            return self.send(404, "text/plain", b"not found")
        req = urllib.request.Request("https://indodax.com" + self.path,
                                     headers={"User-Agent": "BandRadar/1.0", "Accept": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=20) as r:
                self.send(r.status, "application/json", r.read())
        except urllib.error.HTTPError as e:
            self.send(e.code, "text/plain", e.read())
        except Exception as e:
            self.send(502, "text/plain", str(e).encode())

    def log_message(self, *a):
        pass

if not os.path.exists(APP):
    raise SystemExit("Taruh band_radar_dengan_screener.html di folder yang sama dengan skrip ini.")
server = ThreadingHTTPServer(("127.0.0.1", 8000), H)
print("Buka http://localhost:8000  (tutup jendela ini untuk berhenti)")
webbrowser.open("http://localhost:8000")
server.serve_forever()
