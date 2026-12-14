"""Clipe de dança -> pessoa animada e sem fundo para a /pista.

Entrada: mp4 de corpo inteiro, câmera parada e fundo liso. Gera assets/pista/danca/<id>-<cor>.webp
e o enquadramento em src/data/pista-danca.json.
Por enquanto só para camiseta preta (ver camiseta()).
Rodar: py scripts/pista_danca.py <id>-<cor> <clipe.mp4>
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from rembg import new_session, remove

ROOT = Path(__file__).resolve().parents[1]
DADOS = ROOT / "src/data/pista-danca.json"
QPS = 12
ALTURA = 800
FUNDO_PERTO = 34  # distância de cor até o fundo para um vão contar como vão (braço na cabeça)


def quadros(clipe: Path) -> list[np.ndarray]:
    cap = cv2.VideoCapture(str(clipe))
    fps = cap.get(cv2.CAP_PROP_FPS)
    if not cap.isOpened() or fps <= 0:
        raise SystemExit(f"não consegui abrir o clipe: {clipe}")
    todos = []
    while (lido := cap.read())[0]:
        todos.append(cv2.cvtColor(lido[1], cv2.COLOR_BGR2RGB))
    total = round(len(todos) / fps * QPS)
    return [todos[min(len(todos) - 1, round(i * fps / QPS))] for i in range(total)]


def camiseta(img: np.ndarray) -> np.ndarray:
    """Área da camiseta preta com a estampa dentro, para a limpeza por cor não comer as letras."""
    escuro = (img.max(axis=2) < 70).astype(np.uint8)
    _, rot = cv2.connectedComponents(escuro, connectivity=8)
    # só conta a metade de cima: com calça preta, a maior mancha escura podia ser a calça
    conta = np.bincount(rot[: len(rot) // 2].ravel())
    conta[0] = 0
    peca = (rot == int(np.argmax(conta))).astype(np.uint8)
    contornos, hier = cv2.findContours(peca, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
    cheia = cv2.drawContours(np.zeros_like(peca), [c for c, h in zip(contornos, hier[0]) if h[3] < 0], -1, 1, -1)
    miolo = cv2.erode(cheia, np.ones((13, 13), np.uint8))
    for i, c in enumerate(contornos):
        if hier[0][i][3] < 0:
            continue
        furo = cv2.drawContours(np.zeros_like(peca), [c], -1, 1, -1)
        # furo encostado na borda é o vão entre o braço e o corpo, não a estampa
        if miolo[furo > 0].all():
            peca |= furo
    return peca


def recorte(img: np.ndarray, sessao) -> np.ndarray:
    """Máscara só da pessoa: fecha furo aberto na estampa, mas mantém o vão entre braço e corpo."""
    alpha = np.array(remove(Image.fromarray(img), session=sessao, only_mask=True))
    fundo = np.median(img[:40].reshape(-1, 3), axis=0)
    solido = (alpha > 110).astype(np.uint8)
    _, rot, stats, _ = cv2.connectedComponentsWithStats(solido, connectivity=8)
    solido = (rot == 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    alpha = np.where(cv2.dilate(solido, np.ones((9, 9), np.uint8)) > 0, alpha, 0).astype(np.uint8)
    contornos, hier = cv2.findContours(solido, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
    for i, c in enumerate(contornos):
        if hier[0][i][3] < 0:
            continue
        furo = np.zeros_like(solido)
        cv2.drawContours(furo, [c], -1, 1, -1)
        cor = np.median(img[(furo > 0) & (solido == 0)], axis=0)
        if np.linalg.norm(cor - fundo) > FUNDO_PERTO:
            cv2.drawContours(alpha, [c], -1, 255, -1)
    # da cintura para cima, o fundo que sobra entre os dedos sai pela cor
    ys = np.where(solido.any(axis=1))[0]
    meio = ys[0] + int((ys[-1] - ys[0]) * .4)
    dist = np.linalg.norm(img[:meio].astype(np.float32) - fundo, axis=2)
    chave = np.clip((dist - 18) / 24, 0, 1)
    peca = camiseta(img)
    # letra perto da borda (pessoa de lado) não vira furo cheio em camiseta(): aqui vale a máscara da pessoa
    perto_peca = cv2.morphologyEx(peca, cv2.MORPH_CLOSE, np.ones((21, 21), np.uint8))
    chave[(perto_peca[:meio] > 0) & (alpha[:meio] > 200)] = 1
    chave[peca[:meio] > 0] = 1
    alpha[:meio] = (alpha[:meio] * chave).astype(np.uint8)
    # mão borrada pelo movimento: o que é bem diferente do fundo e encosta na pessoa fica opaco
    # (vai até a altura das mãos; mais embaixo a sombra do chão entraria junto)
    maos = ys[0] + int((ys[-1] - ys[0]) * .65)
    dist = np.linalg.norm(img[:maos].astype(np.float32) - fundo, axis=2)
    _, rot = cv2.connectedComponents((dist > 45).astype(np.uint8), connectivity=8)
    ligados = np.unique(rot[alpha[:maos] > 128])
    perto = np.isin(rot, ligados[ligados > 0])
    firme = np.clip((dist - 45) / 30, 0, 1) * 255 * perto
    alpha[:maos] = np.maximum(alpha[:maos], firme.astype(np.uint8))
    # letra clara da estampa não pode ficar transparente
    alpha[cv2.erode(peca, np.ones((7, 7), np.uint8)) > 0] = 255
    return cv2.GaussianBlur(cv2.erode(alpha, np.ones((3, 3), np.uint8)), (3, 3), 0)


def main(nome: str, clipe: Path) -> None:
    sessao = new_session("isnet-general-use")
    imgs = quadros(clipe)
    masc = [recorte(q, sessao) for q in imgs]
    ys, xs = np.where(np.max(masc, axis=0) > 60)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    w = round((x1 - x0) * ALTURA / (y1 - y0))
    saida = []
    for q, a in zip(imgs, masc):
        rgba = Image.fromarray(np.dstack([q, a])[y0:y1, x0:x1], "RGBA")
        saida.append(rgba.resize((w, ALTURA), Image.LANCZOS))
    # centro do tronco, na média do clipe
    centros = []
    for q in saida:
        faixa = np.array(q.getchannel("A"))[int(ALTURA * .5):int(ALTURA * .56)]
        centros.append(np.where(faixa.max(axis=0) > 128)[0].mean() / w)
    destino = ROOT / f"assets/pista/danca/{nome}.webp"
    destino.parent.mkdir(parents=True, exist_ok=True)
    saida[0].save(destino, save_all=True, append_images=saida[1:], duration=round(1000 / QPS), loop=0, quality=60, alpha_quality=75, method=5)
    dados = json.loads(DADOS.read_text(encoding="utf-8")) if DADOS.exists() else {}
    dados[nome] = {"w": w, "h": ALTURA, "cx": round(float(np.mean(centros)), 4)}
    DADOS.write_text(json.dumps(dados, indent=1, sort_keys=True) + "\n", encoding="utf-8")
    print(nome, dados[nome], len(saida), "quadros,", destino.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    main(sys.argv[1], Path(sys.argv[2]))
