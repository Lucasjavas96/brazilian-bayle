"""Fotos "só a peça" da vitrine: camiseta lisa de costas (desenhada aqui) com a estampa
da biblioteca por cima, em fundo de estúdio neutro.

Gera assets/shop/peca/<id>-<cor>.webp (860x1142) e a versão leve em assets/shop/sm/peca/ (600 px).
Rodar: py scripts/pecas.py
"""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageChops

ROOT = Path(__file__).resolve().parents[1]
LIB = ROOT / "assets/shop/estampas-costas/biblioteca-v2"
OUT = ROOT / "assets/shop/peca"
OUT_SM = ROOT / "assets/shop/sm/peca"
W, H, S = 860, 1142, 3  # S: superamostragem para bordas suaves
FUNDO = (226, 222, 214)
TECIDO = {"preta": (20, 20, 20), "off-white": (236, 230, 216), "cinza": (72, 72, 70), "branca": (248, 248, 246)}
CLARAS = ("off-white", "branca")

# estampa de cada peça por cor da camiseta: (preta, off-white[, grafite]); sem a 3ª, a grafite usa a da preta.
# Conferido contra as fotos da página de cada produto: a foto da peça mostra a mesma estampa que é vendida.
ESTAMPA = {
    "01-work-it": ("work-it-01-bceb7e7c3d", "work-it-02-f92246b632"),
    "02-make-djs-mix-again": ("make-djs-01-309c21a75a", "make-djs-02-e906a69d4f"),
    "04-546-im-yours": ("546-01-36b089ef81", "546-02-c5bc54aa9f"),
    "05-que-festa-boa": ("que-festa-01-e69de95637", "que-festa-02-f70a35c3a2"),
    "07-keep-following": ("keep-following-01-40ef685a3f", "keep-following-02-794aeb4ce6"),
    "08-grafite": ("grafite-01-5037a3b271", "grafite-02-10029601cb"),
    "09-nem-bateu": ("nem-bateu-01-bcb990c250", "nem-bateu-02-2a86ac33bc"),
    "12-thay8": ("see-u-01-707cbe58e8", "see-u-03-251edd4bac", "see-u-02-eb4791e471"),
    "13-papagaio-neon": ("techno-01-c8791a729b", "techno-01-c8791a729b"),
    "15-thay6": ("lost-01-c626966d3a", "lost-03-a16205da78", "lost-02-c8a1beac54"),
    "16-thay9": ("soul-01-bfb2ef05ae", "soul-01-bfb2ef05ae", "soul-01-bfb2ef05ae"),
    "17-thay1": ("nonverbal-02-04ff6667f9", "nonverbal-03-233c7e9772", "nonverbal-01-9fc51668c6"),
    "18-thay2": ("last-romantic-02-a4bcead3c0", "last-romantic-03-7fe5c2d3a3", "last-romantic-01-5cb34d6e4f"),
    "19-pica-pantera": ("pica-pantera-01-2c3b1bd422", "pica-pantera-02-70441812dc"),
    "22-vintage-clube-john": ("vintage-john-01-ae6637c8f1", "vintage-john-02-4e6831d4de", "vintage-john-02-4e6831d4de"),
    "20-cropped-sorry": ("cropped-sorry-01-839bab0076", "cropped-sorry-02-06744b30e0"),
    "21-cropped-techno": ("cropped-techno-01-7da0a89914", "cropped-techno-01-7da0a89914"),
    "23-cropped-afterparty": ("cropped-princess-01-aa8f812c71", "cropped-princess-02-3dc523d209"),
}


def silhueta(cropped):
    """Contorno da camiseta de costas, ombro caído; cropped é mais curta e estreita."""
    hem = 800 if cropped else 1010
    l, r = (200, 660) if cropped else (175, 685)
    return [(345, 200), (515, 200), (r - 8, 238), (r + 150, 500), (r + 62, 585), (r - 2, 500),
            (r + 4, hem), (l - 4, hem), (l + 2, 500), (l - 62, 585), (l - 150, 500), (l + 8, 238)], hem, l, r


def camiseta(cor: str, cropped: bool):
    pts, hem, l, r = silhueta(cropped)
    big = lambda p: [(x * S, y * S) for x, y in p]
    mask = Image.new("L", (W * S, H * S), 0)
    ImageDraw.Draw(mask).polygon(big(pts), fill=255)
    mask = mask.resize((W, H), Image.LANCZOS)

    tecido = TECIDO["branca" if cropped and cor == "off-white" else cor]
    base = Image.new("RGB", (W, H), tecido)
    # sombra suave nas bordas e dobras: escurece de fora para dentro
    edge = mask.filter(ImageFilter.GaussianBlur(55))
    shade = ImageChops.subtract(mask, edge).point(lambda v: min(255, int(v * 1.3)))
    dark = Image.new("RGB", (W, H), tuple(max(0, c - (12 if cor == "preta" else 20)) for c in tecido))
    base = Image.composite(dark, base, shade)
    # costuras: ombro caído, barra da manga e barra do corpo
    d = ImageDraw.Draw(base)
    seam = tuple(max(0, c - 28) for c in tecido) if cor in CLARAS else tuple(min(255, c + 22) for c in tecido)
    d.line([(l + 10, 250), (l + 2, 498)], fill=seam, width=2)
    d.line([(r - 10, 250), (r - 2, 498)], fill=seam, width=2)
    d.line([(l - 138, 512), (l - 66, 570)], fill=seam, width=2)
    d.line([(r + 138, 512), (r + 66, 570)], fill=seam, width=2)
    d.line([(l + 2, hem - 26), (r - 2, hem - 26)], fill=seam, width=2)
    # gola de costas: faixa curta de ribana
    d.arc([343, 184, 517, 224], 0, 180, fill=seam, width=7)

    out = Image.new("RGB", (W, H), FUNDO)
    shadow = mask.filter(ImageFilter.GaussianBlur(22)).point(lambda v: v * 0.22)
    out.paste((150, 146, 138), (14, 22), shadow)
    out.paste(base, (0, 0), mask)
    return out, (l, r, hem)


def estampa(img, arquivo, l, r, hem, cropped):
    art = Image.open(LIB / f"{arquivo}.webp").convert("RGBA")
    box_w = int((r - l) * (0.66 if cropped else 0.62))
    box_h = int((hem - 290) * (0.80 if cropped else 0.62))
    k = min(box_w / art.width, box_h / art.height)
    art = art.resize((max(1, int(art.width * k)), max(1, int(art.height * k))), Image.LANCZOS)
    img.paste(art, ((W - art.width) // 2, 300), art)
    return img


def main():
    tipos = {p["id"]: p["tipo"] for p in json.loads((ROOT / "src/data/vitrine.json").read_text(encoding="utf-8"))["produtos"]}
    OUT.mkdir(parents=True, exist_ok=True)
    OUT_SM.mkdir(parents=True, exist_ok=True)
    for pid, arqs in ESTAMPA.items():
        escura, clara = arqs[0], arqs[1]
        grafite = arqs[2] if len(arqs) > 2 else escura
        cropped = tipos[pid] == "cropped"
        # cropped: a "off-white" da loja é a cropped branca
        cores = (("preta", escura), ("off-white", clara)) if cropped else (("preta", escura), ("off-white", clara), ("cinza", grafite))
        for cor, arquivo in cores:
            img, (l, r, hem) = camiseta(cor, cropped)
            img = estampa(img, arquivo, l, r, hem, cropped)
            img.save(OUT / f"{pid}-{cor}.webp", quality=84, method=6)
            img.resize((600, round(600 * H / W)), Image.LANCZOS).save(OUT_SM / f"{pid}-{cor}.webp", quality=80, method=6)
    print(f"{len(list(OUT.glob('*.webp')))} fotos em {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
