# 招待QRを作る： cd dev/tools && WORLD=<街の合言葉> python3 qr.py
import os,segno,cv2,subprocess
from PIL import Image,ImageDraw,ImageFont
U='https://hi-no-machi.github.io/#w='+os.environ['WORLD']
segno.make(U,error='m').save('/tmp/q.png',scale=18,border=2,dark='#1c1226',light='#ffffff')
q=Image.open('/tmp/q.png').convert('RGB'); W=1000; im=Image.new('RGB',(W,1330),'#16264a'); d=ImageDraw.Draw(im)
f=subprocess.check_output("fc-list :lang=ja file | grep -iE 'bold|noto|cjk' | head -1",shell=True,text=True).split(':')[0]
ic=Image.open('../icon/B.png').convert('RGB').resize((190,190),3); m=Image.new('L',(190,190),0); ImageDraw.Draw(m).rounded_rectangle((0,0,189,189),42,fill=255); im.paste(ic,(120,60),m)
d.text((345,75),'灯の街',font=ImageFont.truetype(f,96),fill='#ffe0a0'); d.text((349,195),'カメラで読みとると、街に入れます',font=ImageFont.truetype(f,34),fill='#ffffff')
q=q.resize((760,760),3); d.rounded_rectangle((90,300,910,1120),36,fill='#fff'); im.paste(q,(120,330))
d.text((W/2,1190),'名前は、本名ではなくあだ名がおすすめ',font=ImageFont.truetype(f,34),fill='#ffe0a0',anchor='mm'); d.text((W/2,1250),'ほかの人には転送しないでください',font=ImageFont.truetype(f,34),fill='#fff',anchor='mm')
im.save('灯の街_招待QR.png'); print(cv2.QRCodeDetector().detectAndDecode(cv2.imread('灯の街_招待QR.png'))[0]==U,len(U))
