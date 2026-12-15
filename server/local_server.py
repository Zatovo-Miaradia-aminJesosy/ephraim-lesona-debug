#!/usr/bin/env python3
"""
YFD · PRO — Mini serveur local optionnel (basé sur yt-dlp)
Permet d'utiliser l'interface web sur http://localhost:8787 pour extraire
réellement les vidéos/audios en local sans dépendre d'un serveur externe.

Prérequis : pip install yt-dlp
Lancement : python3 server/local_server.py
"""

import json
import subprocess
from http.server import BaseHTTPRequestHandler, HTTPServer

PORT = 8787


class ExtractorHandler(BaseHTTPRequestHandler):
    def _send_cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Accept")

    def do_OPTIONS(self):
        self.send_response(204)
        self._send_cors()
        self.end_headers()

    def do_POST(self):
        length = int(self.headers.get("Content-Length", 0))
        body = json.loads(self.rfile.read(length) or b"{}")
        url = body.get("url", "").strip()
        mode = body.get("downloadMode", "auto")
        quality = body.get("videoQuality", "1080")

        if not url:
            self._json(400, {"error": {"code": "URL manquante"}})
            return

        fmt = "bestaudio/best" if mode == "audio" else f"bestvideo[height<={quality}]+bestaudio/best"
        try:
            proc = subprocess.run(
                ["yt-dlp", "-g", "-f", fmt, "--no-playlist", url],
                capture_output=True,
                text=True,
                timeout=25,
                check=True,
            )
            direct_url = proc.stdout.strip().splitlines()[0]
            self._json(200, {"status": "tunnel", "url": direct_url})
        except FileNotFoundError:
            self._json(500, {"error": {"code": "yt-dlp n'est pas installé (pip install yt-dlp)."}})
        except Exception as exc:
            self._json(500, {"error": {"code": str(exc)}})

    def _json(self, status, payload):
        raw = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self._send_cors()
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)


if __name__ == "__main__":
    print(f"YFD · PRO Local API actif sur http://localhost:{PORT}")
    HTTPServer(("127.0.0.1", PORT), ExtractorHandler).serve_forever()
