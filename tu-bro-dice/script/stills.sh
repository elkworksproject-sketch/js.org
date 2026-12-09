#!/bin/bash
# usage: stills.sh frame1 frame2 ... -> out/sheet.png
B=$(ls /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | head -1)
rm -f out/st_*.png
for f in "$@"; do npx remotion still src/index.ts Bro2 out/st_$f.png --frame=$f --gl=swangle --browser-executable=$B --scale=0.3 --log=error >/dev/null 2>&1 & done; wait
python3 -c "
import sys
from PIL import Image
fs=sys.argv[1:]; ims=[Image.open(f'out/st_{f}.png') for f in fs]
w,h=ims[0].size; cols=6; rows=(len(ims)+cols-1)//cols
c=Image.new('RGB',(w*cols,h*rows),'white')
for i,im in enumerate(ims): c.paste(im,((i%cols)*w,(i//cols)*h))
c.save('out/sheet.png')" "$@"
