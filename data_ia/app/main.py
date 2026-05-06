"""
Entry point du service Data/IA.
Expose un endpoint HTTP minimal pour le trigger manuel depuis l'admin.
"""

from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import os

from app.ingestion.pipeline import run_pipeline


class Handler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        print(f"[HTTP] {args[0]} {args[1]} {args[2]}")

    def do_GET(self):
        if self.path == "/health":
            self._respond(200, {"status": "ok"})
        else:
            self._respond(404, {"error": "not found"})

    def do_POST(self):
        if self.path == "/ingest":
            try:
                result = run_pipeline()
                self._respond(200, result)
            except Exception as e:
                self._respond(500, {"error": str(e)})
        else:
            self._respond(404, {"error": "not found"})

    def _respond(self, code: int, data: dict):
        body = json.dumps(data).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    port = int(os.getenv("DATA_SERVICE_PORT", 8001))
    print(f"[data_ia] Service démarré sur le port {port}")
    HTTPServer(("0.0.0.0", port), Handler).serve_forever()
