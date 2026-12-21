#!/usr/bin/env python3
"""Crea l'anteprima per claude.ai: il cruscotto vero più i due file di simulazione.

Uso: python3 anteprima/build.py  ->  scrive anteprima/dist/ (index.html, demo-before.js, demo-after.js)
"""
import pathlib, shutil

here = pathlib.Path(__file__).resolve().parent
src = (here.parent / "index.html").read_text()
out = here / "dist"
out.mkdir(exist_ok=True)

def swap(s, a, b):
    assert s.count(a) == 1, a
    return s.replace(a, b)

html = swap(src, "<title>Cruscotto</title>",
    "<title>Cruscotto – anteprima</title>\n"
    '<meta name="claude:search" content="Anteprima di un cruscotto da auto per telefono in orizzontale, con dati simulati. '
    "Mostra una mappa scura con il percorso, la velocità, le indicazioni svolta per svolta e il riquadro musica. "
    'Un menu a pallino apre le schede Mappa, Naviga e Musica. Simile a CarPlay o Android Auto.">')
html = swap(html, '<link rel="apple-touch-icon" href="icon.png">\n<link rel="manifest" href="manifest.webmanifest">\n', "")
html = swap(html, "<script>\nconst $ = id", '<script src="demo-before.js"></script>\n<script>\nconst $ = id')
html = swap(html, "</body>", '<script src="demo-after.js"></script>\n</body>')
(out / "index.html").write_text(html)
for f in ("demo-before.js", "demo-after.js"):
    shutil.copy(here / f, out / f)
print("ok:", out)
