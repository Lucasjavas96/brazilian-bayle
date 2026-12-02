"""Gera a versão leve (600 px de largura) das fotos usadas na vitrine da loja.

Uso: python scripts/fotos-pequenas.py  (depois de `node _local/build.js`)
Lê dist/loja.html e dist/loja-feminina.html, acha as fotos em /assets/shop/sm/... que
ainda não existem e cria a partir da original em /assets/shop/... Precisa do Pillow.
O build usa a versão leve quando ela existe; sem ela, cai na foto original.
"""
import os, re, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LARGURA = 600

def originais():
    vistos = set()
    for pagina in ("loja.html", "loja-feminina.html"):
        html = open(os.path.join(ROOT, "dist", pagina), encoding="utf-8").read()
        for url in re.findall(r'/assets/shop/[^"\s)]+?\.webp', html):
            if "/assets/shop/sm/" in url:
                continue
            vistos.add(os.path.normpath(url).replace(os.sep, "/"))
    return sorted(vistos)

def main():
    feitos = 0
    for url in originais():
        origem = os.path.join(ROOT, url.lstrip("/"))
        destino = os.path.join(ROOT, url.replace("/assets/shop/", "assets/shop/sm/", 1).lstrip("/"))
        if not os.path.exists(origem) or os.path.exists(destino):
            continue
        im = Image.open(origem)
        if im.width <= LARGURA:
            continue
        os.makedirs(os.path.dirname(destino), exist_ok=True)
        altura = round(im.height * LARGURA / im.width)
        im.resize((LARGURA, altura), Image.LANCZOS).save(destino, "WEBP", quality=80, method=6)
        feitos += 1
        print(f"{destino}  {os.path.getsize(destino) // 1024} KB")
    print(f"{feitos} fotos leves criadas.")

if __name__ == "__main__":
    sys.exit(main())
