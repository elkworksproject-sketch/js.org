# Tu bro te dice — Episodio 2: "Bro. Contesta."

Vídeo vertical 1080×1920, ~51 s. Escenas 3D low-poly hechas con código (Remotion + three.js).

## Guion (voz: Gabriel Blanco, eleven_v4, ×1.12)

> Sales de la ducha. Catorce llamadas perdidas de tu bro. Y un mensaje: «Bro. Contesta.» Con punto.
> Eso es más grave que un burofax. Batería al tres por ciento. Le llamas. Comunica.
> Comunica más que una centralita en rebajas. Se ha muerto alguien. O peor: se ha enterado.
> Le dejas un audio de cuatro minutos. Como tu abuela en Nochebuena. Y lo confiesas todo.
> Que su Netflix lo usas tú, y por eso le salen telenovelas turcas.
> Que su madre te paga la gasolina porque le dijiste que él ha dejado de fumar.
> Y que su planta no se murió sola. La regabas con Aquarius.
> Doble check azul. Escribiendo... Más lento que tu tío con un dedo.
> Y llega: «¿Croqueta lleva tilde?» Es para una reseña de las croquetas de tu madre.
> Respiras. Como un pez devuelto al agua. Y entonces: «Bro. He escuchado el audio.»

Coste de voz: 792 créditos.

## Estructura

- `src/bro/Toys.tsx` — muñecos (`Person` con `who` you/bro/tio/inmate, expresiones y poses) y objetos.
- `src/bro/Scenes3D.tsx` — escenas 3D con cámara animada.
- `src/bro/PhoneUI.tsx` — móvil sujetado con dos manos: pantalla de bloqueo, chat de WhatsApp, batería, llamada.
- `src/bro/Subs.tsx` — subtítulos en mayúsculas/cursiva con la palabra activa en rojo.
- `src/bro/Bro2.tsx` — montaje (lista de planos con tiempos).
- `src/bro2_lines.json` — tiempos por palabra (faster-whisper small alineado con el guion).
- `script/` — guion, transcripción, alineado, mezcla de audio (SFX y música sintetizados).

## Pasos

```bash
npm install
ffmpeg -i voz_raw.mp3 -filter:a atempo=1.12 -ar 44100 public/voz2.wav
python3 script/transcribe.py public/voz2.wav script/whisper_words.json
python3 script/align.py
python3 script/mix.py public/voz2.wav public/bro2_mix.wav
npx remotion render src/index.ts Bro2 out/bro2_raw.mp4 --gl=swangle --browser-executable=<chromium headless>
ffmpeg -i out/bro2_raw.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k out/bro2.mp4
```
