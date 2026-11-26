# Fotos de estúdio das camisas (Kling)

Fotos de produto com **2 modelos fixos** (um homem e uma mulher) em estúdio, de costas, com a camisa em movimento. Pedido do Gab em 26/11/2026 para as estampas novas 08 a 26 de `estampas-costas/`.

## Como gerar

1. No Kling (kling.ai), use **Imagem a partir de referências** com o modelo **Kling Image 4.0** (`kling-image-v4_0`), proporção **3:4**, resolução **2K**, 1 imagem. Custa 4 créditos por foto.
2. **Imagem 1** = a estampa da camisa (PNG em `estampas-costas/<pasta>/`). Se der problema com o fundo transparente, ponha a estampa sobre um fundo da cor da camisa antes de subir.
3. **Imagem 2** = a foto do modelo em `modelos-referencia/` (`modelo-homem.jpg` ou `modelo-mulher.jpg`). É isso que mantém o mesmo rosto, cabelo, calça e estúdio em todas.
4. Cole o prompt da estampa (tabela abaixo ou `prompts.json`). No texto, `图片1` é a Imagem 1 e `图片2` é a Imagem 2.
5. Salve o resultado em `geradas/` com o nome da estampa.

Regra de cor: estampa branca vai em camisa **preta**; estampa preta e as verdes vão em camisa **off-white** (exceto a 08, verde neon, que vai na preta).

## Status

| Estampa | Modelo | Camisa | Status |
|---|---|---|---|
| 08-posso-dancar-so-mais-essa | homem | preta | feita |
| 09-vintage-clube-john | homem | preta | falta |
| 10-the-last-romantic | mulher | off-white | falta |
| 11-afterparty-princess-verde | mulher | off-white | falta |
| 12-afterparty-princess-branco | homem | preta | falta |
| 13-afterparty-princess-preto | homem | off-white | falta |
| 14-sorry-im-nonverbal-right-now | mulher | off-white | falta |
| 15-sorry-im-nonverbal-right-now-branco | homem | preta | falta |
| 16-sorry-im-nonverbal-right-now-preto | mulher | off-white | falta |
| 17-sorry-i-only-date-djs-verde | mulher | off-white | falta |
| 18-sorry-i-only-date-djs-branco | mulher | preta | falta |
| 19-sorry-i-only-date-djs-preto | homem | off-white | falta |
| 20-girls-just-wanna-have-techno-verde | mulher | off-white | falta |
| 21-girls-just-wanna-have-techno-branco | mulher | preta | feita (é a foto de referência da modelo) |
| 22-girls-just-wanna-have-techno-preto | homem | off-white | falta |
| 23-posso-dancar-so-mais-essa-branco | homem | preta | feita (é a foto de referência do modelo) |
| 24-posso-dancar-so-mais-essa-preto | mulher | off-white | falta |
| 25-the-last-romantic-branco | homem | preta | falta |
| 26-the-last-romantic-preto | mulher | off-white | falta |

## Prompts

Todos seguem o mesmo molde; só mudam o modelo, a pose, a cor da camisa e a cor da tinta.

### 08-posso-dancar-so-mais-essa

Imagem 1: `estampas-costas/08-posso-dancar-so-mais-essa/08-posso-dancar-so-mais-essa.png` · Imagem 2: `modelos-referencia/modelo-homem.jpg`

```
Real fashion e-commerce studio photograph, same studio, seamless warm light-grey paper backdrop, lighting and camera as 图片2, no lighting equipment in frame. The model is exactly the same man as in 图片2 (same face, curly hair, skin tone, body, same light-blue jeans and white sneakers). Back to the camera, mid-stride walking away with one arm swinging forward: the black heavyweight oversized boxy cotton t-shirt is in real motion, hem and sleeves flaring and swinging, realistic fabric ripples, slight motion blur only at the hem. On the back of the shirt EXACTLY the print from 图片1 (bright green ink with small yellow signature), large and centered on the upper back, every letter and drawing identical, real print texture following the fabric. Full body head to shoes, vertical. Real skin texture, true-to-life colors, crisp focus on the print. No other text, no watermark.
```

### 09-vintage-clube-john

Imagem 1: `estampas-costas/09-vintage-clube-john/09-vintage-clube-john.png` · Imagem 2: `modelos-referencia/modelo-homem.jpg`

```
Real fashion e-commerce studio photograph, same studio, seamless warm light-grey paper backdrop, lighting and camera as 图片2, no lighting equipment in frame. The model is exactly the same man as in 图片2 (same face, curly hair, skin tone, body, same light-blue jeans and white sneakers). Back to the camera, twisting his torso in a quick turn: the black heavyweight oversized boxy cotton t-shirt is in real motion, hem and sleeves flaring and swinging, realistic fabric ripples, slight motion blur only at the hem. On the back of the shirt EXACTLY the print from 图片1 (full color photo print with metallic lettering), large and centered on the upper back, every letter and drawing identical, real print texture following the fabric. Full body head to shoes, vertical. Real skin texture, true-to-life colors, crisp focus on the print. No other text, no watermark.
```

### 10-the-last-romantic

Imagem 1: `estampas-costas/10-the-last-romantic/10-the-last-romantic.png` · Imagem 2: `modelos-referencia/modelo-mulher.jpg`

```
Real fashion e-commerce studio photograph, same studio, seamless warm light-grey paper backdrop, lighting and camera as 图片2, no lighting equipment in frame. The model is exactly the same woman as in 图片2 (same long dark wavy hair, skin tone, body, same black baggy jeans and black sneakers). Back to the camera, mid-spin with hair flying: an OFF-WHITE cream heavyweight oversized boxy cotton t-shirt is in real motion, hem and sleeves flaring and swinging, realistic fabric ripples, slight motion blur only at the hem. On the back of the shirt EXACTLY the print from 图片1 (dark bottle-green ink with small yellow signature), large and centered on the upper back, every letter and drawing identical, real print texture following the fabric. Full body head to shoes, vertical. Real skin texture, true-to-life colors, crisp focus on the print. No other text, no watermark.
```

### 11-afterparty-princess-verde

Imagem 1: `estampas-costas/11-afterparty-princess-verde/11-afterparty-princess-verde.png` · Imagem 2: `modelos-referencia/modelo-mulher.jpg`

```
Real fashion e-commerce studio photograph, same studio, seamless warm light-grey paper backdrop, lighting and camera as 图片2, no lighting equipment in frame. The model is exactly the same woman as in 图片2 (same long dark wavy hair, skin tone, body, same black baggy jeans and black sneakers). Back to the camera, caught in a small jump in the air: an OFF-WHITE cream heavyweight oversized boxy cotton t-shirt is in real motion, hem and sleeves flaring and swinging, realistic fabric ripples, slight motion blur only at the hem. On the back of the shirt EXACTLY the print from 图片1 (green ink circular badge with yellow script), large and centered on the upper back, every letter and drawing identical, real print texture following the fabric. Full body head to shoes, vertical. Real skin texture, true-to-life colors, crisp focus on the print. No other text, no watermark.
```

### 12-afterparty-princess-branco

Imagem 1: `estampas-costas/12-afterparty-princess-branco/12-afterparty-princess-branco.png` · Imagem 2: `modelos-referencia/modelo-homem.jpg`

```
Real fashion e-commerce studio photograph, same studio, seamless warm light-grey paper backdrop, lighting and camera as 图片2, no lighting equipment in frame. The model is exactly the same man as in 图片2 (same face, curly hair, skin tone, body, same light-blue jeans and white sneakers). Back to the camera, walking away with a bounce: the black heavyweight oversized boxy cotton t-shirt is in real motion, hem and sleeves flaring and swinging, realistic fabric ripples, slight motion blur only at the hem. On the back of the shirt EXACTLY the print from 图片1 (white ink circular badge with yellow script), large and centered on the upper back, every letter and drawing identical, real print texture following the fabric. Full body head to shoes, vertical. Real skin texture, true-to-life colors, crisp focus on the print. No other text, no watermark.
```

### 13-afterparty-princess-preto

Imagem 1: `estampas-costas/13-afterparty-princess-preto/13-afterparty-princess-preto.png` · Imagem 2: `modelos-referencia/modelo-homem.jpg`

```
Real fashion e-commerce studio photograph, same studio, seamless warm light-grey paper backdrop, lighting and camera as 图片2, no lighting equipment in frame. The model is exactly the same man as in 图片2 (same face, curly hair, skin tone, body, same light-blue jeans and white sneakers). Back to the camera, turning away mid-step: an OFF-WHITE cream heavyweight oversized boxy cotton t-shirt is in real motion, hem and sleeves flaring and swinging, realistic fabric ripples, slight motion blur only at the hem. On the back of the shirt EXACTLY the print from 图片1 (black ink circular badge with yellow script), large and centered on the upper back, every letter and drawing identical, real print texture following the fabric. Full body head to shoes, vertical. Real skin texture, true-to-life colors, crisp focus on the print. No other text, no watermark.
```

### 14-sorry-im-nonverbal-right-now

Imagem 1: `estampas-costas/14-sorry-im-nonverbal-right-now/14-sorry-im-nonverbal-right-now.png` · Imagem 2: `modelos-referencia/modelo-mulher.jpg`

```
Real fashion e-commerce studio photograph, same studio, seamless warm light-grey paper backdrop, lighting and camera as 图片2, no lighting equipment in frame. The model is exactly the same woman as in 图片2 (same long dark wavy hair, skin tone, body, same black baggy jeans and black sneakers). Back to the camera, dancing with arms up: an OFF-WHITE cream heavyweight oversized boxy cotton t-shirt is in real motion, hem and sleeves flaring and swinging, realistic fabric ripples, slight motion blur only at the hem. On the back of the shirt EXACTLY the print from 图片1 (dark green ink with yellow signature), large and centered on the upper back, every letter and drawing identical, real print texture following the fabric. Full body head to shoes, vertical. Real skin texture, true-to-life colors, crisp focus on the print. No other text, no watermark.
```

### 15-sorry-im-nonverbal-right-now-branco

Imagem 1: `estampas-costas/15-sorry-im-nonverbal-right-now-branco/15-sorry-im-nonverbal-right-now-branco.png` · Imagem 2: `modelos-referencia/modelo-homem.jpg`

```
Real fashion e-commerce studio photograph, same studio, seamless warm light-grey paper backdrop, lighting and camera as 图片2, no lighting equipment in frame. The model is exactly the same man as in 图片2 (same face, curly hair, skin tone, body, same light-blue jeans and white sneakers). Back to the camera, dancing, shoulders moving: the black heavyweight oversized boxy cotton t-shirt is in real motion, hem and sleeves flaring and swinging, realistic fabric ripples, slight motion blur only at the hem. On the back of the shirt EXACTLY the print from 图片1 (white ink with yellow signature), large and centered on the upper back, every letter and drawing identical, real print texture following the fabric. Full body head to shoes, vertical. Real skin texture, true-to-life colors, crisp focus on the print. No other text, no watermark.
```

### 16-sorry-im-nonverbal-right-now-preto

Imagem 1: `estampas-costas/16-sorry-im-nonverbal-right-now-preto/16-sorry-im-nonverbal-right-now-preto.png` · Imagem 2: `modelos-referencia/modelo-mulher.jpg`

```
Real fashion e-commerce studio photograph, same studio, seamless warm light-grey paper backdrop, lighting and camera as 图片2, no lighting equipment in frame. The model is exactly the same woman as in 图片2 (same long dark wavy hair, skin tone, body, same black baggy jeans and black sneakers). Back to the camera, spinning with hair flying: an OFF-WHITE cream heavyweight oversized boxy cotton t-shirt is in real motion, hem and sleeves flaring and swinging, realistic fabric ripples, slight motion blur only at the hem. On the back of the shirt EXACTLY the print from 图片1 (black ink with yellow signature), large and centered on the upper back, every letter and drawing identical, real print texture following the fabric. Full body head to shoes, vertical. Real skin texture, true-to-life colors, crisp focus on the print. No other text, no watermark.
```

### 17-sorry-i-only-date-djs-verde

Imagem 1: `estampas-costas/17-sorry-i-only-date-djs-verde/17-sorry-i-only-date-djs-verde.png` · Imagem 2: `modelos-referencia/modelo-mulher.jpg`

```
Real fashion e-commerce studio photograph, same studio, seamless warm light-grey paper backdrop, lighting and camera as 图片2, no lighting equipment in frame. The model is exactly the same woman as in 图片2 (same long dark wavy hair, skin tone, body, same black baggy jeans and black sneakers). Back to the camera, walking away with a hip sway: an OFF-WHITE cream heavyweight oversized boxy cotton t-shirt is in real motion, hem and sleeves flaring and swinging, realistic fabric ripples, slight motion blur only at the hem. On the back of the shirt EXACTLY the print from 图片1 (green and cream ink), large and centered on the upper back, every letter and drawing identical, real print texture following the fabric. Full body head to shoes, vertical. Real skin texture, true-to-life colors, crisp focus on the print. No other text, no watermark.
```

### 18-sorry-i-only-date-djs-branco

Imagem 1: `estampas-costas/18-sorry-i-only-date-djs-branco/18-sorry-i-only-date-djs-branco.png` · Imagem 2: `modelos-referencia/modelo-mulher.jpg`

```
Real fashion e-commerce studio photograph, same studio, seamless warm light-grey paper backdrop, lighting and camera as 图片2, no lighting equipment in frame. The model is exactly the same woman as in 图片2 (same long dark wavy hair, skin tone, body, same black baggy jeans and black sneakers). Back to the camera, mid-spin with hair flying: the black heavyweight oversized boxy cotton t-shirt is in real motion, hem and sleeves flaring and swinging, realistic fabric ripples, slight motion blur only at the hem. On the back of the shirt EXACTLY the print from 图片1 (white ink), large and centered on the upper back, every letter and drawing identical, real print texture following the fabric. Full body head to shoes, vertical. Real skin texture, true-to-life colors, crisp focus on the print. No other text, no watermark.
```

### 19-sorry-i-only-date-djs-preto

Imagem 1: `estampas-costas/19-sorry-i-only-date-djs-preto/19-sorry-i-only-date-djs-preto.png` · Imagem 2: `modelos-referencia/modelo-homem.jpg`

```
Real fashion e-commerce studio photograph, same studio, seamless warm light-grey paper backdrop, lighting and camera as 图片2, no lighting equipment in frame. The model is exactly the same man as in 图片2 (same face, curly hair, skin tone, body, same light-blue jeans and white sneakers). Back to the camera, walking away mid-stride: an OFF-WHITE cream heavyweight oversized boxy cotton t-shirt is in real motion, hem and sleeves flaring and swinging, realistic fabric ripples, slight motion blur only at the hem. On the back of the shirt EXACTLY the print from 图片1 (black ink), large and centered on the upper back, every letter and drawing identical, real print texture following the fabric. Full body head to shoes, vertical. Real skin texture, true-to-life colors, crisp focus on the print. No other text, no watermark.
```

### 20-girls-just-wanna-have-techno-verde

Imagem 1: `estampas-costas/20-girls-just-wanna-have-techno-verde/20-girls-just-wanna-have-techno-verde.png` · Imagem 2: `modelos-referencia/modelo-mulher.jpg`

```
Real fashion e-commerce studio photograph, same studio, seamless warm light-grey paper backdrop, lighting and camera as 图片2, no lighting equipment in frame. The model is exactly the same woman as in 图片2 (same long dark wavy hair, skin tone, body, same black baggy jeans and black sneakers). Back to the camera, dancing with one arm up: an OFF-WHITE cream heavyweight oversized boxy cotton t-shirt is in real motion, hem and sleeves flaring and swinging, realistic fabric ripples, slight motion blur only at the hem. On the back of the shirt EXACTLY the print from 图片1 (green ink), large and centered on the upper back, every letter and drawing identical, real print texture following the fabric. Full body head to shoes, vertical. Real skin texture, true-to-life colors, crisp focus on the print. No other text, no watermark.
```

### 21-girls-just-wanna-have-techno-branco

Imagem 1: `estampas-costas/21-girls-just-wanna-have-techno-branco/21-girls-just-wanna-have-techno-branco.png` · Imagem 2: `modelos-referencia/modelo-mulher.jpg`

```
Real fashion e-commerce studio photograph, same studio, seamless warm light-grey paper backdrop, lighting and camera as 图片2, no lighting equipment in frame. The model is exactly the same woman as in 图片2 (same long dark wavy hair, skin tone, body, same black baggy jeans and black sneakers). Back to the camera, mid-spin, hair flying, arms slightly out: the black heavyweight oversized boxy cotton t-shirt is in real motion, hem and sleeves flaring and swinging, realistic fabric ripples, slight motion blur only at the hem. On the back of the shirt EXACTLY the print from 图片1 (white ink), large and centered on the upper back, every letter and drawing identical, real print texture following the fabric. Full body head to shoes, vertical. Real skin texture, true-to-life colors, crisp focus on the print. No other text, no watermark.
```

### 22-girls-just-wanna-have-techno-preto

Imagem 1: `estampas-costas/22-girls-just-wanna-have-techno-preto/22-girls-just-wanna-have-techno-preto.png` · Imagem 2: `modelos-referencia/modelo-homem.jpg`

```
Real fashion e-commerce studio photograph, same studio, seamless warm light-grey paper backdrop, lighting and camera as 图片2, no lighting equipment in frame. The model is exactly the same man as in 图片2 (same face, curly hair, skin tone, body, same light-blue jeans and white sneakers). Back to the camera, turning away with a quick twist: an OFF-WHITE cream heavyweight oversized boxy cotton t-shirt is in real motion, hem and sleeves flaring and swinging, realistic fabric ripples, slight motion blur only at the hem. On the back of the shirt EXACTLY the print from 图片1 (black ink), large and centered on the upper back, every letter and drawing identical, real print texture following the fabric. Full body head to shoes, vertical. Real skin texture, true-to-life colors, crisp focus on the print. No other text, no watermark.
```

### 23-posso-dancar-so-mais-essa-branco

Imagem 1: `estampas-costas/23-posso-dancar-so-mais-essa-branco/23-posso-dancar-so-mais-essa-branco.png` · Imagem 2: `modelos-referencia/modelo-homem.jpg`

```
Real fashion e-commerce studio photograph, same studio, seamless warm light-grey paper backdrop, lighting and camera as 图片2, no lighting equipment in frame. The model is exactly the same man as in 图片2 (same face, curly hair, skin tone, body, same light-blue jeans and white sneakers). Back to the camera, walking away and turning, one arm swinging: the black heavyweight oversized boxy cotton t-shirt is in real motion, hem and sleeves flaring and swinging, realistic fabric ripples, slight motion blur only at the hem. On the back of the shirt EXACTLY the print from 图片1 (white ink with the small yellow Brazilian Bayle signature), large and centered on the upper back, every letter and drawing identical, real print texture following the fabric. Full body head to shoes, vertical. Real skin texture, true-to-life colors, crisp focus on the print. No other text, no watermark.
```

### 24-posso-dancar-so-mais-essa-preto

Imagem 1: `estampas-costas/24-posso-dancar-so-mais-essa-preto/24-posso-dancar-so-mais-essa-preto.png` · Imagem 2: `modelos-referencia/modelo-mulher.jpg`

```
Real fashion e-commerce studio photograph, same studio, seamless warm light-grey paper backdrop, lighting and camera as 图片2, no lighting equipment in frame. The model is exactly the same woman as in 图片2 (same long dark wavy hair, skin tone, body, same black baggy jeans and black sneakers). Back to the camera, caught in a small jump in the air: an OFF-WHITE cream heavyweight oversized boxy cotton t-shirt is in real motion, hem and sleeves flaring and swinging, realistic fabric ripples, slight motion blur only at the hem. On the back of the shirt EXACTLY the print from 图片1 (black ink with yellow signature), large and centered on the upper back, every letter and drawing identical, real print texture following the fabric. Full body head to shoes, vertical. Real skin texture, true-to-life colors, crisp focus on the print. No other text, no watermark.
```

### 25-the-last-romantic-branco

Imagem 1: `estampas-costas/25-the-last-romantic-branco/25-the-last-romantic-branco.png` · Imagem 2: `modelos-referencia/modelo-homem.jpg`

```
Real fashion e-commerce studio photograph, same studio, seamless warm light-grey paper backdrop, lighting and camera as 图片2, no lighting equipment in frame. The model is exactly the same man as in 图片2 (same face, curly hair, skin tone, body, same light-blue jeans and white sneakers). Back to the camera, mid-stride walking away: the black heavyweight oversized boxy cotton t-shirt is in real motion, hem and sleeves flaring and swinging, realistic fabric ripples, slight motion blur only at the hem. On the back of the shirt EXACTLY the print from 图片1 (white ink with yellow signature), large and centered on the upper back, every letter and drawing identical, real print texture following the fabric. Full body head to shoes, vertical. Real skin texture, true-to-life colors, crisp focus on the print. No other text, no watermark.
```

### 26-the-last-romantic-preto

Imagem 1: `estampas-costas/26-the-last-romantic-preto/26-the-last-romantic-preto.png` · Imagem 2: `modelos-referencia/modelo-mulher.jpg`

```
Real fashion e-commerce studio photograph, same studio, seamless warm light-grey paper backdrop, lighting and camera as 图片2, no lighting equipment in frame. The model is exactly the same woman as in 图片2 (same long dark wavy hair, skin tone, body, same black baggy jeans and black sneakers). Back to the camera, turning away mid-step, hair moving: an OFF-WHITE cream heavyweight oversized boxy cotton t-shirt is in real motion, hem and sleeves flaring and swinging, realistic fabric ripples, slight motion blur only at the hem. On the back of the shirt EXACTLY the print from 图片1 (black ink with yellow signature), large and centered on the upper back, every letter and drawing identical, real print texture following the fabric. Full body head to shoes, vertical. Real skin texture, true-to-life colors, crisp focus on the print. No other text, no watermark.
```

## Prompts usados para criar os 2 modelos

Usados só uma vez, só com a estampa como Imagem 1. Os resultados viraram as fotos de `modelos-referencia/`.

**Homem** (estampa 23):

```
Real fashion e-commerce studio photograph, shot on a Canon EOS R5 with an 85mm lens, seamless warm light-grey paper backdrop filling the whole frame, no lighting equipment visible, large softbox key light from the left, soft natural shadow on the floor. A 27-year-old Brazilian man, medium-brown skin, short dark curly hair with a low fade, light stubble, slim athletic build, loose light-blue straight jeans and white sneakers. He is caught mid-movement walking away and turning, back to the camera, one arm swinging: the black heavyweight oversized boxy cotton t-shirt is in real motion, hem and sleeves flaring and swinging, realistic fabric ripples and folds, slight motion blur only at the hem. On the back of the shirt EXACTLY the print from 图片1, white ink with the small yellow 'Brazilian Bayle' signature, large and centered on the upper back, every letter and the parrot drawing identical, real print texture following the moving fabric. Full body from head to shoes, vertical. Real skin texture, natural hands, true-to-life colors, crisp focus on the print, editorial streetwear lookbook. No other text, no watermark.
```

**Mulher** (estampa 21):

```
Real fashion e-commerce studio photograph, shot on a Canon EOS R5 with an 85mm lens, seamless warm light-grey paper backdrop filling the whole frame, no lighting equipment visible, large softbox key light from the left, soft natural shadow on the floor. A 25-year-old Brazilian woman, light-brown skin, long dark wavy hair loose, natural makeup, slim build, loose black baggy jeans and black sneakers. She is caught mid-spin, back to the camera, hair flying, arms slightly out: the black heavyweight oversized boxy cotton t-shirt is in real motion, hem and sleeves flaring and swinging, realistic fabric ripples and folds, slight motion blur only at the hem and hair ends. On the back of the shirt EXACTLY the print from 图片1, white ink, large and centered on the upper back, every letter and drawing identical, real print texture following the moving fabric. Full body from head to shoes, vertical. Real skin texture, natural hands, true-to-life colors, crisp focus on the print, editorial streetwear lookbook. No other text, no watermark.
```
