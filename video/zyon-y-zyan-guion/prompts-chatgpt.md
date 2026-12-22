# Prompts para ChatGPT: Zyon y Zyan, Cap. 6 y Cap. 7

Adjunta a ChatGPT la voz (`cap06-voz.mp3` / `cap07-voz.mp3`) y los subtítulos (`cap06-subtitulos.srt` / `cap07-subtitulos.srt`) de cada capítulo.

## Cap. 6

```text
Nuevo capítulo de la serie «Zyon y Zyan» (WebGuard Company): Cap. 6, «Tu web habla demasiado».

Mismo set, personajes, luces, cámaras y render que en los Cap. 3, 4 y 5: taller oscuro, mesa de madera, herramientas colgadas, lámparas verdes y bokeh verde. Zyon es la esfera verde brillante con ojos negros y Zyan el cubo redondeado azul con ojos blancos. Reutiliza el mismo .blend o script base.

Formato: 720x1280, 24 fps, 540 fotogramas (22,5 s). La voz en off es el archivo adjunto cap06-voz.mp3: empieza en el segundo 0 y no la cambies. Te adjunto también cap06-subtitulos.srt con los tiempos exactos.

BUCLE PERFECTO: el último fotograma tiene que ser idéntico al primero. El vídeo empieza y termina en el mismo plano con el título, y la última frase («Porque a lo mejor…») enlaza con el título del principio.

RITMO: que cambie algo cada 1,5–2 s (plano, objeto nuevo, pantalla o luz). Luz roja cuando hay peligro y verde cuando se arregla. Carteles y pantallas en español. Sin emojis.

GUION (segundos):
- 0,0–1,7 «Tu web habla demasiado.» Plano inicial: Zyon y Zyan delante del portátil, del que sale un bocadillo de cómic con «Server: Apache/2.4.49». Título arriba: «TU WEB» en blanco / «HABLA DEMASIADO» en verde.
- 1,7–4,6 «Cualquiera puede preguntarle a tu servidor qué programa usa,» Primer plano de la pantalla: una terminal escribe «curl -I tienda.example». Zyon se asoma.
- 4,6–7,9 «y muchas webs contestan con el nombre y la versión exacta.» Aparecen las líneas de respuesta. «Server: Apache/2.4.49» se ilumina en ámbar y salta fuera de la pantalla como bocadillo 3D.
- 7,9–11,4 «Para un atacante, es como colgar en la puerta el modelo de tu cerradura.» Una puerta con un candado dorado y una etiqueta colgando «v2.4.49». Entra el malo (bola gris oscura con gorro y ojos rojos) con una lupa y lee la etiqueta.
- 11,4–14,6 «Si esa versión tiene fallos conocidos, ya sabe qué probar.» Luz roja. Aparece una pantalla «FALLO CONOCIDO · CVE-2021-41773 · GRAVEDAD ALTA». Zyan se asusta y salta (squash & stretch).
- 14,6–18,1 «Pídele a tu proveedor que oculte la versión y que la mantenga actualizada.» Luz verde. Zyon tapa la etiqueta con una pegatina verde con un check y el malo se va.
- 18,1–20,8 «¿No sabes si la tuya lo hace? Comenta WEB.» Plano de los dos. Aparece un bocadillo verde con «WEB» y saltan en «Comenta» y en «WEB».
- 20,8–22,5 «Porque a lo mejor…» Vuelve exactamente al plano inicial (mismo encuadre y posiciones) con el título.

SUBTÍTULOS como en los anteriores: blanco en negrita, palabras clave en verde, en el tercio inferior, 2–3 palabras cada vez y sincronizados con el .srt. Etiqueta pequeña «Cap. 6» arriba a la izquierda, oculta mientras se ve el título. El título se ve al principio (0–1,7 s) y al final (desde 21,9 s).
Palabras en verde: servidor, programa, versión, exacta, atacante, cerradura, fallos, probar, proveedor, actualizada, WEB.

ENTREGA: el script de Blender (o los cambios sobre el .blend) para renderizar el MP4 final con la voz.
```

## Cap. 7

```text
Nuevo capítulo de la serie «Zyon y Zyan» (WebGuard Company): Cap. 7, «Tu web no tiene portero».

Mismo set, personajes, luces, cámaras y render que en los Cap. 3, 4 y 5: taller oscuro, mesa de madera, herramientas colgadas, lámparas verdes y bokeh verde. Zyon es la esfera verde brillante con ojos negros y Zyan el cubo redondeado azul con ojos blancos. Reutiliza el mismo .blend o script base.

Formato: 720x1280, 24 fps, 540 fotogramas (22,5 s). La voz en off es el archivo adjunto cap07-voz.mp3: empieza en el segundo 0 y no la cambies. Te adjunto también cap07-subtitulos.srt con los tiempos exactos.

BUCLE PERFECTO: el último fotograma tiene que ser idéntico al primero. El vídeo empieza y termina en el mismo plano con el título, y la última frase («Porque igual…») enlaza con el título del principio.

RITMO: que cambie algo cada 1,5–2 s (plano, objeto nuevo, pantalla o luz). Luz roja cuando hay peligro y verde cuando se arregla. Carteles y pantallas en español (los nombres de las cabeceras van tal cual, en inglés). Sin emojis.

GUION (segundos):
- 0,0–2,0 «Tu web no tiene portero.» Plano inicial: una fachada pequeña tipo discoteca con el letrero «www» y la puerta abierta con luz cálida. El cordón rojo de terciopelo está caído y el sitio del portero, vacío. Bolitas de colores (visitantes) entran sin control y Zyon y Zyan miran. Título arriba: «TU WEB NO TIENE» en blanco / «PORTERO» en verde.
- 2,0–5,7 «Las cabeceras de seguridad son las normas que tu web le da al navegador:» Junto a la puerta, una pizarra de normas con tres líneas y una X roja en cada una: «Content-Security-Policy», «X-Frame-Options», «Strict-Transport-Security».
- 5,7–6,8 «qué puede cargar,» Se ilumina «Content-Security-Policy». Un visitante intenta colar una caja sospechosa «script».
- 6,8–8,7 «si otra página puede meterla dentro,» Se ilumina «X-Frame-Options». Un marco de cuadro dorado intenta encerrar la fachada.
- 8,7–11,1 «y que vaya siempre por HTTPS.» Se ilumina «Strict-Transport-Security» y aparece un candado verde con «HTTPS».
- 11,1–14,8 «Si faltan, el navegador no tiene normas y deja pasar casi todo.» Luz roja. Entran en tropel muchos visitantes y, entre ellos, el malo (bola gris oscura con gorro y ojos rojos). Zyon y Zyan se asustan.
- 14,8–17,4 «Tu programador o tu proveedor puede añadirlas.» Luz verde. Zyan se pone gafas de sol y hace de portero, se engancha el cordón y las X de la pizarra pasan a checks verdes. Llega el malo, Zyan lo bloquea y el malo rebota y se va.
- 17,4–20,6 «¿Quieres saber si la tuya las tiene? Escríbenos por privado.» Plano de los dos (Zyan con gafas). Aparece un cartel o bocadillo «Escríbenos por privado» y saltan.
- 20,6–22,5 «Porque igual…» Vuelve exactamente al plano inicial (sin portero, cordón caído y X rojas en la pizarra) con el título.

SUBTÍTULOS como en los anteriores: blanco en negrita, palabras clave en verde, en el tercio inferior, 2–3 palabras cada vez y sincronizados con el .srt. Etiqueta pequeña «Cap. 7» arriba a la izquierda, oculta mientras se ve el título. El título se ve al principio (0–1,8 s) y al final (desde 21,7 s).
Palabras en verde: cabeceras, seguridad, normas, navegador, cargar, dentro, HTTPS, faltan, todo, programador, proveedor, añadirlas, privado.

ENTREGA: el script de Blender (o los cambios sobre el .blend) para renderizar el MP4 final con la voz.
```
