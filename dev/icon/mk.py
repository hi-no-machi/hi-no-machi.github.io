import cairosvg,math
from PIL import Image,ImageDraw,ImageFont
P=lambda pts,c:'<polygon points="%s" fill="%s" stroke="%s" stroke-width="1" stroke-linejoin="round"/>'%(' '.join('%.1f,%.1f'%p for p in pts),c,c)
def tr(s,x,y,k=1): return f'<g transform="translate({x} {y}) scale({k})">{s}</g>'
glow=lambda x,y,r,c='#ffb24a',o=.75:f'<radialGradient id="g{int(x)}{int(y)}{int(r)}"><stop offset="0" stop-color="{c}" stop-opacity="{o}"/><stop offset=".45" stop-color="{c}" stop-opacity="{o*.35}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient><circle cx="{x}" cy="{y}" r="{r}" fill="url(#g{int(x)}{int(y)}{int(r)})"/>'
bg=lambda a,b:f'<linearGradient id="bg" x2="0" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient><rect width="512" height="512" fill="url(#bg)"/>'
def flame(x,y,k):  # 原点＝炎の底の中央。面で割った炎
    s=P([(0,-300),(-52,-212),(-30,-120),(0,-150)],'#ff8a2b')+P([(0,-300),(34,-226),(72,-190),(30,-110),(0,-150)],'#f0611f')
    s+=P([(-52,-212),(-104,-130),(-118,-70),(-60,-60),(-30,-120)],'#ff9d3a')+P([(72,-190),(112,-120),(118,-66),(60,-58),(30,-110)],'#dd4a1c')
    s+=P([(-118,-70),(-88,-16),(-40,8),(-60,-60)],'#f77a26')+P([(118,-66),(88,-14),(40,8),(60,-58)],'#c43c1b')+P([(-60,-60),(-40,8),(40,8),(60,-58),(30,-110),(0,-150),(-30,-120)],'#ffb13d')
    s+=P([(0,-168),(-34,-104),(0,-84)],'#ffe08a')+P([(0,-168),(38,-100),(0,-84)],'#ffc955')+P([(-34,-104),(-54,-46),(-26,4),(0,8),(0,-84)],'#ffd76c')+P([(38,-100),(54,-44),(26,4),(0,8),(0,-84)],'#ffbf48')
    s+=P([(0,-76),(-24,-34),(0,4)],'#fffbe6')+P([(0,-76),(24,-34),(0,4)],'#fff0b8')
    return tr(s,x,y,k)
def stars(l): return ''.join(P([(x,y-r),(x+r*.6,y),(x,y+r),(x-r*.6,y)],'#ffe9b8') for x,y,r in l)
def house(x,y,w,h,r,wall,side,rf,rs,win='#ffd36b',d=.32,door=False):
    a=x+w*(1-d);b=x+w; m=(x+a)/2
    s=P([(x,y),(x,y-h),(m,y-h-r),(a,y-h),(a,y)],wall)+P([(a,y),(a,y-h),(b,y-h-8),(b,y-6)],side)
    s+=P([(m,y-h-r-10),(a+10,y-h+6),(b+8,y-h-4),(m+w*d,y-h-r-16)],rs)+P([(m,y-h-r-12),(x-12,y-h+8),(x-4,y-h+16),(m,y-h-r+8),(a+4,y-h+16),(a+12,y-h+8)],rf)
    q=w*.15; yy=y-h*.62; s+=P([(m-q,yy-q),(m+q,yy-q),(m+q,yy+q),(m-q,yy+q)],win)
    return s
A=bg('#4a2a4d','#1c1226')+glow(256,270,250)+flame(256,398,1.0)+P([(150,404),(256,384),(362,404),(330,436),(182,436)],'#6b5a72')+P([(182,436),(330,436),(300,456),(212,456)],'#463a52')
# B ランタン
def lantern(x,y,k):
    s='<path d="M-62,-262 C-62,-352 62,-352 62,-262" fill="none" stroke="#d9a24a" stroke-width="17"/>'
    s+=P([(-34,-276),(34,-276),(96,-216),(-96,-216)],'#e8b45c')+P([(34,-276),(96,-216),(28,-216),(8,-276)],'#b97a33')
    s+=P([(-84,-216),(84,-216),(104,-40),(-104,-40)],'#5a3a2e')+P([(-68,-206),(68,-206),(86,-50),(-86,-50)],'#ffd98a')+P([(0,-206),(68,-206),(86,-50),(0,-50)],'#ffc463')
    s+=flame(0,-54,.47)+P([(-104,-206),(-84,-216),(-84,-40),(-116,-40)],'#d9a24a')+P([(84,-216),(104,-206),(116,-40),(84,-40)],'#9b642c')
    s+=P([(-126,-42),(126,-42),(110,4),(-110,4)],'#e8b45c')+P([(20,-42),(126,-42),(110,4),(30,4)],'#b97a33')
    return tr(s,x,y,k)
B=bg('#24406a','#0f1a33')+stars([(92,110,12),(424,150,10),(396,84,7),(80,262,7),(436,300,8)])+glow(256,300,260,'#ffc25a',.8)+lantern(256,418,1.0)
# C 街と大きな炎
hill=P([(0,512),(0,408),(130,384),(256,394),(390,380),(512,404),(512,512)],'#2a2140')
C=bg('#7a3f5c','#2a1a3c')+glow(256,250,300,'#ffb04a',.95)+flame(256,372,.98)+hill+house(56,436,128,78,54,'#8a5a72','#4f3553','#c9574a','#8b3540')+house(318,438,140,92,58,'#6a5a86','#3e3460','#4a7a8c','#2f5266')+house(190,470,132,66,50,'#a8745c','#6a4450','#e08a45','#a85a35')+P([(0,512),(0,462),(120,452),(256,474),(400,456),(512,464),(512,512)],'#1a1430')
# D 洞窟の口
def ring(R,c1,c2,n=9,y0=440,dx=0):
    pts=[(256-R*math.cos(math.pi*i/n)*(1+.05*((i*7)%3-1)),y0-120-R*1.02*math.sin(math.pi*i/n)*(1+.04*((i*5)%3-1))) for i in range(n+1)]
    return [(pts[0][0],y0)]+pts+[(pts[-1][0],y0)]
o,i=ring(226,0,0),ring(142,0,0); cols=['#5f7d7a','#6f918a','#88ab9c','#9cc0aa','#a5c9b0','#93b7a6','#7a9c94','#5f807f','#4c6a6e','#3f5a61','#374f58']
D=bg('#33566a','#16283a')+P(i,'#1b1030')+glow(256,330,190,'#ff9d3a',.95)+''.join(P([o[k],o[k+1],i[k+1],i[k]],cols[k]) for k in range(len(o)-1))+''.join(P([(256-w,y),(256+w,y),(256+w+14,y+24),(256-w-14,y+24)],c) for w,y,c in((78,392,'#8c6a5c'),(104,416,'#a8826a'),(132,440,'#c49a78')))+flame(256,394,.62)+P([(0,512),(0,456),(512,456),(512,512)],'#2f4f45')+P([(0,456),(100,440),(140,466),(372,466),(420,440),(512,456)],'#4f7f5c')
# E 小さな旅人
E=bg('#f0a65a','#b8504a')+glow(170,268,250,'#fff0b0',.9)
tv=P([(256,86),(150,150),(132,262),(176,330),(256,346)],'#4f8a86')+P([(256,86),(362,150),(380,262),(336,330),(256,346)],'#35666c')+P([(256,92),(238,56),(196,44),(214,78)],'#8cc7a8')+P([(256,92),(238,56),(284,34),(290,66)],'#6aa79c')
tv+=P([(186,176),(256,150),(326,176),(334,252),(304,304),(208,304),(178,252)],'#ffe0bd')+P([(256,150),(326,176),(334,252),(304,304),(256,304)],'#f7cda4')
tv+=''.join(f'<ellipse cx="{x}" cy="238" rx="13" ry="18" fill="#3a2430"/><circle cx="{x-4}" cy="231" r="5" fill="#fff"/>' for x in(218,294))+'<path d="M242,270 q14,12 28,0" fill="none" stroke="#a2503f" stroke-width="6" stroke-linecap="round"/><ellipse cx="196" cy="266" rx="13" ry="8" fill="#f59a86" opacity=".7"/><ellipse cx="316" cy="266" rx="13" ry="8" fill="#ee8a78" opacity=".7"/>'
tv+=P([(256,336),(186,330),(136,512),(256,512)],'#c9543f')+P([(256,336),(326,330),(376,512),(256,512)],'#97382f')+P([(186,326),(326,326),(306,360),(206,360)],'#f2c261')
E+=tr(tv,40,22,.98)+tr(lantern(0,0,1),128,470,.56)
# F 灯の結晶
F=bg('#1d2f4c','#101428')+glow(256,256,260,'#ffb84f',.7)+P([(256,62),(412,196),(256,196)],'#7fd0c6')+P([(256,62),(100,196),(256,196)],'#a9e6d6')+P([(100,196),(256,196),(256,450)],'#5fb3b4')+P([(412,196),(256,196),(256,450)],'#3b8596')+P([(100,196),(256,62),(256,96),(140,200)],'#d6fbec')+f'<g opacity=".97">{glow(256,262,150,"#fff0b0",.95)}{flame(256,346,.62)}</g>'
N=[('A','みんなの炎',A),('B','ランタン',B),('C','炎と街',C),('D','洞窟の灯',D),('E','小さな旅人',E),('F','灯の結晶',F)]
for k,n,s in N: cairosvg.svg2png(bytestring=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">{s}</svg>'.encode(),write_to=f'{k}.png',output_width=1024,output_height=1024)
import glob,subprocess
f=subprocess.check_output("fc-list :lang=ja file | grep -iE 'bold|noto|cjk' | head -1",shell=True,text=True).split(':')[0]; ft=lambda z:ImageFont.truetype(f,z)
def rnd(im,z,r):
    im=im.convert('RGB').resize((z*4,z*4),3); m=Image.new('L',(z*4,z*4),0); ImageDraw.Draw(m).rounded_rectangle((0,0,z*4-1,z*4-1),int(z*4*r),fill=255); im.putalpha(m); return im.resize((z,z),3)
W=Image.new('RGB',(1200,1190),'#f3efe8'); d=ImageDraw.Draw(W)
for j,(k,n,s) in enumerate(N):
    x,y=40+j%3*385,40+j//3*565; im=Image.open(f'{k}.png'); a=rnd(im,350,.22); W.paste(a,(x,y),a); d.text((x+4,y+366),f'{k}  {n}',font=ft(32),fill='#3a2c34')
    b=rnd(im,84,.22); W.paste(b,(x+4,y+420),b); c=rnd(im,84,.5); W.paste(c,(x+112,y+420),c); e=rnd(im,48,.22); W.paste(e,(x+222,y+438),e)
W.save('灯の街_アイコン案.png')
