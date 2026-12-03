"""Serve the Expo web export locally with a browser-route SPA fallback."""
import argparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path, PurePosixPath
from urllib.parse import unquote, urlsplit

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--port', type=int, default=8756)
parser.add_argument('--dist', type=Path, default=Path('apps/mobile/dist'))
args = parser.parse_args()
dist = args.dist.resolve()
if not (dist / 'index.html').is_file():
    parser.error(f'{dist}/index.html is missing; run npm run build first')


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *request, **kwargs):
        super().__init__(*request, directory=str(dist), **kwargs)

    def list_directory(self, path):
        self.send_error(404)
        return None

    def send_head(self):
        path = urlsplit(self.path).path
        if not Path(self.translate_path(path)).is_file() and not PurePosixPath(unquote(path)).suffix:
            self.path = '/index.html'
        return super().send_head()


with ThreadingHTTPServer(('127.0.0.1', args.port), Handler) as server:
    print(f'http://127.0.0.1:{server.server_port}', flush=True)
    server.serve_forever()
