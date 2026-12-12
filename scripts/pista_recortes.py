"""Recortes da /pista: tira o fundo de estúdio das fotos de modelo (rembg, modelo isnet).

Gera assets/pista/<id>-<cor>.webp (com transparência) e src/data/pista-fotos.json, com o
enquadramento de cada recorte. Rodar: py scripts/pista_recortes.py
"""
import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from rembg import new_session, remove

ROOT = Path(__file__).resolve().parents[1]
SHOP = ROOT / "assets/shop"
OUT = ROOT / "assets/pista"
ALTURA = 1060
# fotos que precisam de outra fonte: a "centralizada" corta a pessoa na cintura
TROCA = {"07-keep-following-preta": "estudio-hotprint/keep-following-oversized-homem-preta"}


def fonte(p: dict, cor: str) -> Path | None:
    chave = f"{p['id']}-{cor}"
    if chave in TROCA:
        return SHOP / f"{TROCA[chave]}.webp"
    if propria := p.get("fotos", {}).get(cor):
        return SHOP / f"{propria}.webp"
    quem = "mulher" if p["tipo"] == "cropped" else "homem"
    est = SHOP / f"estudio-hotprint/{p['foto']}-{p['tipo']}-{quem}-{cor}.webp"
    return est if est.exists() else None


def limpar(alpha: np.ndarray) -> np.ndarray:
    """Fica só com a pessoa e fecha furos que o recorte abre dentro da estampa."""
    solido = (alpha > 110).astype(np.uint8)
    n, rot, stats, _ = cv2.connectedComponentsWithStats(solido, connectivity=8)
    pessoa = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    solido = (rot == pessoa).astype(np.uint8)
    perto = cv2.dilate(solido, np.ones((9, 9), np.uint8))
    alpha = np.where(perto > 0, alpha, 0).astype(np.uint8)
    contornos, hier = cv2.findContours(solido, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
    for i, c in enumerate(contornos):
        x, y, w, h = cv2.boundingRect(c)
        if hier[0][i][3] >= 0 and y + h < alpha.shape[0] * 0.62:
            cv2.drawContours(alpha, [c], -1, 255, -1)
    alpha = cv2.erode(alpha, np.ones((3, 3), np.uint8))
    return cv2.GaussianBlur(alpha, (3, 3), 0)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    sessao = new_session("isnet-general-use")
    produtos = json.loads((ROOT / "src/data/vitrine.json").read_text(encoding="utf-8"))["produtos"]
    dados = {}
    for p in produtos:
        cores = ["preta", "off-white"] if p["tipo"] == "cropped" else ["preta", "off-white", "cinza"]
        for cor in cores:
            src = fonte(p, cor)
            if not src:
                print("sem foto", p["id"], cor)
                continue
            img = Image.open(src).convert("RGB")
            alpha = limpar(np.array(remove(img, session=sessao, only_mask=True)))
            ys, xs = np.where(alpha > 60)
            x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
            rgba = img.copy()
            rgba.putalpha(Image.fromarray(alpha))
            rgba = rgba.crop((x0, y0, x1, y1))
            k = ALTURA / rgba.height
            rgba = rgba.resize((round(rgba.width * k), ALTURA), Image.LANCZOS)
            # centro do tronco: onde a estampa fica, e não o centro do braço esticado
            faixa = np.array(rgba.getchannel("A"))[int(ALTURA * 0.50):int(ALTURA * 0.56)]
            cols = np.where(faixa.max(axis=0) > 128)[0]
            nome = f"{p['id']}-{cor}"
            rgba.save(OUT / f"{nome}.webp", quality=82, method=6, alpha_quality=88)
            dados[nome] = {"w": rgba.width, "h": ALTURA, "cx": round(float(cols.mean()) / rgba.width, 4)}
    (ROOT / "src/data/pista-fotos.json").write_text(json.dumps(dados, indent=1) + "\n", encoding="utf-8")
    print(len(dados), "recortes,", round(sum(f.stat().st_size for f in OUT.glob("*.webp")) / 1024), "KB")


if __name__ == "__main__":
    main()
