"""Minimal static file server for local preview.
Adds "Cache-Control: no-store" so edits show up on reload (python -m http.server lets the browser cache scripts),
and HTTP Range support so the reference video can seek: the compare modes drive the original with
video.currentTime, which browsers refuse on a server that answers without 206 Partial Content.

Usage:  python tools/serve.py [port]        (default 8777, serves the project root on 127.0.0.1)
"""
import http.server, os, re, sys

RANGE = re.compile(r'bytes=(\d*)-(\d*)$')


class Handler(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'      # keep-alive: the video element issues many range requests

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, max-age=0')
        self.send_header('Accept-Ranges', 'bytes')
        super().end_headers()

    def send_head(self):
        self._range_left = None
        rng = self.headers.get('Range')
        path = self.translate_path(self.path)
        if not rng or not os.path.isfile(path):
            return super().send_head()
        m = RANGE.match(rng.strip())
        if not m or (not m.group(1) and not m.group(2)):
            return super().send_head()
        try:
            size = os.path.getsize(path)
            if m.group(1):
                start = int(m.group(1))
                end = int(m.group(2)) if m.group(2) else size - 1
            else:
                start = max(0, size - int(m.group(2)))
                end = size - 1
        except ValueError:
            return super().send_head()
        end = min(end, size - 1)
        if start >= size or start > end:
            self.send_response(416)
            self.send_header('Content-Range', 'bytes */%d' % size)
            self.send_header('Content-Length', '0')
            self.end_headers()
            return None
        f = open(path, 'rb')
        try:
            f.seek(start)
            self.send_response(206)
            self.send_header('Content-Type', self.guess_type(path))
            self.send_header('Content-Range', 'bytes %d-%d/%d' % (start, end, size))
            self.send_header('Content-Length', str(end - start + 1))
            self.end_headers()
        except Exception:
            f.close()
            raise
        self._range_left = end - start + 1
        return f

    def copyfile(self, source, outputfile):
        left = getattr(self, '_range_left', None)
        try:
            if left is None:
                return super().copyfile(source, outputfile)
            self._range_left = None
            while left > 0:
                buf = source.read(min(1 << 16, left))
                if not buf:
                    break
                outputfile.write(buf)
                left -= len(buf)
        except (BrokenPipeError, ConnectionResetError):
            pass          # the video element aborts range requests when it seeks elsewhere

    def log_message(self, fmt, *args):
        pass


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8777
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    os.chdir(root)
    with http.server.ThreadingHTTPServer(('127.0.0.1', port), Handler) as httpd:
        print('serving %s at http://127.0.0.1:%d/' % (root, port), flush=True)
        httpd.serve_forever()
