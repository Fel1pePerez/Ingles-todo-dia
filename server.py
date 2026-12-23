from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path

pasta = Path(__file__).parent
print("Abra http://localhost:8000")
ThreadingHTTPServer(("", 8000), partial(SimpleHTTPRequestHandler, directory=pasta)).serve_forever()
