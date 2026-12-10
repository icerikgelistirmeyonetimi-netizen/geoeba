"""EBA CDN'i gibi davranan yerel deneme sunucusu: out/ klasörünü /icerik/eba-matematik/ altında sunar.

İçerik türleri CDN'de ölçülenle aynıdır (10 Aralık 2026, curl -I https://cdn.eba.gov.tr/icerik/eba-matematik/...):
.js application/javascript, .mjs application/octet-stream (tarayıcı bunu modül olarak yüklemez). .wasm türü
ölçülemedi (dosya CDN'de yoktu); en kötü durumu denemek için application/octet-stream verilir.

Kullanım (geoeba klasöründe):  python scripts/cdn-benzeri-sunucu.py [port] [klasör]
Sonra: http://localhost:5191/icerik/eba-matematik/  (launch.json: "eba-cdn-benzeri")
"""
import http.server
import os
import sys

ONEK = '/icerik/eba-matematik'
TURLER = {
    '.js': 'application/javascript',
    '.mjs': 'application/octet-stream',
    '.wasm': 'application/octet-stream',
    '.onnx': 'application/octet-stream',
    '.json': 'application/json',
    '.html': 'text/html',
    '.css': 'text/css',
    '.txt': 'text/plain',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
    '.png': 'image/png',
    '.woff2': 'font/woff2',
    '.glb': 'model/gltf-binary',
}


class Isleyici(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        yol = path.split('?', 1)[0].split('#', 1)[0]
        if yol == ONEK or yol.startswith(ONEK + '/'):
            return super().translate_path(path[len(ONEK):] or '/')
        return super().translate_path('/__onek_disinda__')

    def guess_type(self, path):
        return TURLER.get(os.path.splitext(path)[1].lower()) or super().guess_type(path)

    def end_headers(self):
        # Yeni derlemeyi denerken tarayıcı eski worker.js'i önbellekten almasın
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5191
    klasor = os.path.abspath(sys.argv[2] if len(sys.argv) > 2 else 'out')
    isleyici = lambda *a, **k: Isleyici(*a, directory=klasor, **k)
    print(f'{klasor} -> http://localhost:{port}{ONEK}/', flush=True)
    http.server.ThreadingHTTPServer(('127.0.0.1', port), isleyici).serve_forever()
