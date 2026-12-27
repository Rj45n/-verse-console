"""Relais local pour la démo et les tests : la petite partie de ntfy que la console utilise. N'écoute que sur ce PC."""
import json, re, secrets, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


def demarrer(port=0):
    messages, cond = [], threading.Condition()

    class Relais(BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def do_POST(self):
            corps = self.rfile.read(int(self.headers.get("Content-Length") or 0))
            code = serveur.refus or (413 if len(corps) > 4096 else 200)
            m = {"id": secrets.token_hex(6), "time": int(time.time() + serveur.avance), "event": "message", "topic": self.path[1:], "message": corps.decode()}
            if code == 200:
                with cond:
                    messages.append(m)
                    cond.notify_all()
            b = json.dumps(m).encode()
            self.send_response(code)
            self.send_header("Content-Length", str(len(b)))
            self.end_headers()
            self.wfile.write(b)

        def do_GET(self):
            sujet, depuis = re.fullmatch(r"/(\w+)/json\?since=(\w+)", self.path).groups()
            n = next((i + 1 for i, m in enumerate(messages) if m["id"] == depuis), 0)
            self.send_response(200)
            self.end_headers()
            ecrire = lambda m: (self.wfile.write(json.dumps(m).encode() + b"\n"), self.wfile.flush())
            coupure = serveur.coupures
            try:
                ecrire({"id": "x", "time": int(time.time() + serveur.avance), "event": "open", "topic": sujet})
                while serveur.coupures == coupure:
                    with cond:
                        cond.wait_for(lambda: len(messages) > n, timeout=.5)
                        lot, n = messages[n:], len(messages)
                    for m in lot:
                        if m["topic"] == sujet:
                            ecrire(m)
            except OSError:
                pass

    class Serveur(ThreadingHTTPServer):
        daemon_threads = True

        def handle_error(self, *a):
            pass

    serveur = Serveur(("127.0.0.1", port), Relais)
    serveur.refus, serveur.avance, serveur.coupures, serveur.messages = 0, 0, 0, messages
    threading.Thread(target=serveur.serve_forever, daemon=True).start()
    return serveur, f"http://127.0.0.1:{serveur.server_address[1]}"
