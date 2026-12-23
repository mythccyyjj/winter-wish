from PIL import Image,ImageFont,ImageDraw
import base64
import numpy as np
chars='承序员阿杰'
font=ImageFont.truetype('C:/Windows/Fonts/STXINGKA.TTF',218)
layout=Image.new('L',(240*5,245))
spans=bytearray()
for i,char in enumerate(chars):
    tile=Image.new('L',(320,350))
    ImageDraw.Draw(tile).text((30,20),char,fill=255,font=font)
    bbox=tile.getbbox()
    tile=tile.crop(bbox)
    print(char,bbox,tile.size)
    tile.thumbnail((230,222),Image.Resampling.LANCZOS)
    x,y=(240-tile.width)//2,(245-tile.height)//2
    layout.paste(tile,(i*240+x,y))
    for row in range(tile.height):
        pixels=np.asarray(tile)[row]>116
        switches=np.diff(np.concatenate(([0],pixels.astype(int),[0])))
        for left,right in zip(*[np.where(switches==k)[0] for k in [1,-1]]):
            spans.extend((i,y+row,x+left,x+right))
layout.save('letter-proof.png')
code=base64.b64encode(spans).decode()
open('signature.js','w').write("const goldInk='"+code+"';")
