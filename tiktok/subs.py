# Genera subtítulos ASS estilo TikTok (2-3 palabras por golpe)
L = "leo"; N = "narr"
segs = [
 (L,0.0,1.94,"Hoy enterré al muerto equivocado."),
 (L,2.49,4.99,"Y la familia me dejó cinco estrellas en Google."),
 (N,5.3,6.68,"Funeraria Low Cost."),(N,7.24,8.0,"Capítulo uno:"),(N,8.49,9.65,"el muerto equivocado."),
 (L,10.35,12.77,"Primer día de prácticas. Dos ataúdes."),
 (L,13.13,15.79,"Don Ernesto, noventa y dos años, un santo."),
 (L,16.23,18.35,"Y Ramón, que le debía dinero a medio barrio."),
 (L,18.69,19.24,"Y yo..."),(L,19.64,20.72,"cambié las etiquetas."),
 (L,21.24,23.95,"En el funeral de Ernesto, todos lloraban sobre Ramón."),
 (L,24.42,25.13,"El cura dijo:"),(L,25.53,27.06,"«Nunca le hizo daño a nadie»."),
 (L,27.49,28.83,"Y desde el fondo alguien gritó:"),(L,29.13,30.77,"«¡Me debe seiscientos euros!»"),
 (L,31.22,33.34,"Al velatorio de Ramón solo fue su casero."),
 (L,33.80,35.28,"Miró al pobre Ernesto y dijo:"),(L,35.75,36.99,"«Por fin te veo quieto»."),
 (L,37.51,39.32,"Se lo conté a mi jefe, temblando."),
 (L,39.78,40.82,"Me dijo que tranquilo..."),(L,41.24,42.39,"que eso pasa muchísimo."),
 (N,43.18,44.62,"Lo que Leo no sabía..."),(N,45.13,47.83,"es que su jefe lo dijo mirando el cementerio entero."),
 (N,48.52,49.19,"Parte dos,"),(N,49.68,50.34,"mañana."),
]
KEY = {"equivocado","estrellas","Google.","etiquetas.","seiscientos","euros!»","quieto».","muchísimo.","cementerio","entero.","santo.","barrio.","Ramón.","Ramón","Ernesto","Ernesto,","casero.","nadie».","LOW","Low","Cost."}
def ts(t):
    h=int(t//3600); m=int(t%3600//60); s=t%60
    return f"{h}:{m:02d}:{s:05.2f}"
head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: leo,Inter ExtraBold,92,&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,-1,0,0,0,100,100,0,0,1,7,4,2,60,60,560,1
Style: narr,DejaVu Serif,78,&H0060D8FF,&H0060D8FF,&H00101010,&H96000000,-1,-1,0,0,100,100,0,0,1,6,4,2,60,60,560,1
Style: tag,Inter ExtraBold,40,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,2,0,3,10,0,8,60,60,190,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
ev=[]
for who,t0,t1,txt in segs:
    words = txt.split()
    if who == L: words=[w.upper() for w in words]
    chunks=[]; cur=[]
    for w in words:
        cur.append(w)
        if len(cur)==3 or (len(" ".join(cur))>14 and len(cur)>=2): chunks.append(cur); cur=[]
    if cur: chunks.append(cur)
    tot=sum(len(" ".join(c)) for c in chunks); t=t0
    for c in chunks:
        d=(t1-t0)*len(" ".join(c))/tot; e=t+d
        if c is chunks[-1]: e=t1+0.25
        out=[]
        for w in c:
            plain=w.strip("«»¡!,.:¿?")
            if any(plain.lower()==k.strip("«»¡!,.:").lower() for k in KEY):
                out.append(r"{\c&H0030D0FF&}"+w+r"{\r}" if who==L else r"{\c&H004040FF&}"+w+r"{\r}")
            else: out.append(w)
        anim=r"{\fscx80\fscy80\t(0,90,\fscx108\fscy108)\t(90,160,\fscx100\fscy100)}"
        ev.append(f"Dialogue: 0,{ts(t)},{ts(e)},{who},,0,0,0,,{anim}{' '.join(out)}")
        t=e if e<t1 else t1
# etiqueta de serie arriba
ev.append(r"Dialogue: 1,0:00:00.00,0:00:51.20,tag,,0,0,0,,{\3c&H1010C8&}FUNERARIA LOW COST · EP. 1")
open("subs.ass","w").write(head+"\n".join(ev)+"\n")
print(len(ev),"eventos")
