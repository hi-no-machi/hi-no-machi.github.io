from PIL import Image,ImageDraw,ImageFont
import os
O='灯の街_モンスター'; F='/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'
def mk(src,out,cols=8,c=300):
    fs=sorted(os.listdir(src)); rows=-(-len(fs)//cols); im=Image.new('RGB',(cols*c+60,rows*(c+44)+150),(247,239,224)); d=ImageDraw.Draw(im)
    d.text((36,34),f'灯の街　モンスター図鑑（{len(fs)}種類）',font=ImageFont.truetype(F,56,index=0),fill=(74,46,50)); f=ImageFont.truetype(F,24,index=0)
    for i,n in enumerate(fs):
        x=30+i%cols*c; y=130+i//cols*(c+44); d.rounded_rectangle((x+6,y+6,x+c-6,y+c+36),22,fill=(255,251,242)); p=Image.open(f'{src}/{n}').convert('RGBA').resize((c-36,c-36),Image.LANCZOS); im.paste(p,(x+18,y+14),p)
        t=n[3:-4]; d.text((x+c/2,y+c+4),t,font=f,fill=(74,46,50),anchor='mm')
    im.save(out)
mk(O+'/画像',O+'/一覧.png')
