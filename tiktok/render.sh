#!/bin/bash
# Renderiza todos los fotogramas y luego monta el vídeo final
cd /home/user/js.org/tiktok
xvfb-run -a -s "-screen 0 1280x1024x24" blender -b -P escena.py -- /home/user/js.org/tiktok/frames/f_ 0.6 12 > build.log 2>&1
xvfb-run -a -s "-screen 0 1280x1024x24" blender -b funeraria_ep1.blend -a > render.log 2>&1
ffmpeg -hide_banner -loglevel error -y -framerate 24 -i frames/f_%04d.jpg -i mezcla.m4a \
  -vf "scale=1080:1920:flags=lanczos,noise=alls=6:allf=t,subtitles=subs.ass" \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a copy -shortest -movflags +faststart \
  funeraria_low_cost_ep1.mp4 > montaje.log 2>&1
echo FIN > estado.txt
