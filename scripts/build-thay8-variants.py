from PIL import Image
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STUDIO = ROOT / "assets/shop/estudio-hotprint"
SOURCE = "see-u-on-the-dance-floor-oversized-homem-{}.webp"

def recolor(source_color: str, output_name: str, ink: str):
    image = Image.open(STUDIO / SOURCE.format(source_color)).convert("RGB")
    px = image.load()
    for y in range(image.height):
        for x in range(image.width):
            r, g, b = px[x, y]
            # Recolor only the saturated green ink of the approved artwork.
            if g > 48 and g > r * 1.20 and g > b * 1.12:
                saturation = min(1.0, max(0.0, (g - max(r, b)) / 120))
                if ink == "white":
                    value = int(206 + 24 * saturation)
                else:
                    value = int(13 + 20 * saturation)
                px[x, y] = (value, value, value)
    image.save(STUDIO / output_name, "WEBP", quality=94, method=6)

recolor("preta", "see-u-on-the-dance-floor-preta-estampa-branca.webp", "white")
recolor("off-white", "see-u-on-the-dance-floor-off-white-estampa-preta.webp", "black")
recolor("cinza", "see-u-on-the-dance-floor-grafite-estampa-branca.webp", "white")
