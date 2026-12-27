# 公開する版を組み立てる： python3 dev/build.py <版番号>   （game/ と src/ から、リポジトリの一番上へ書き出す。config.js はそのまま残す）
import re,shutil,os,sys
F=os.path.dirname(os.path.abspath(__file__))+'/';G=F+'game/';O=os.environ.get('OUT',F+'..').rstrip('/')+'/';os.makedirs(O+'lib',exist_ok=True)
s=open(G+'index.html').read(); fs=re.findall(r'<script src="([a-z]+\.js)"></script>',s)
s=re.sub(r'<script src="[^"]+"></script>\n','',s); s=re.sub(r'<meta name="claude:search"[^>]*>\n','',s)
s=s.replace('<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">','<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover">\n<meta name="robots" content="noindex,nofollow">\n<meta name="referrer" content="no-referrer">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="灯の街">\n<meta name="theme-color" content="#2a1826">\n<meta property="og:title" content="灯の街">\n<meta property="og:description" content="忘れられた街に、もう一度、灯を。">\n<meta property="og:type" content="website">\n<meta property="og:image" content="https://hi-no-machi.github.io/icon-512.png">\n<link rel="apple-touch-icon" href="icon.png">\n<link rel="icon" href="icon.png">')
V=sys.argv[1] if len(sys.argv)>1 else sys.exit('版番号を付けてください。前より大きい数にします')
libs=['usage.js','lib/three.min.js','lib/firebase-app-compat.js','lib/firebase-auth-compat.js','lib/firebase-database-compat.js','config.js','fb.js']
s=s.replace('</body>',''.join(f'<script src="{x}?v={V}"></script>\n' for x in libs)+'<script>window.GAME_V = "'+V+'";window.GAME_FILES = '+str([f'{x}?v={V}' for x in fs]).replace("'",'"')+';</script>\n'+f'<script src="inapp.js?v={V}"></script>\n<script src="boot.js?v={V}"></script>\n</body>')
s=s.replace('</style>','.usg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0}.usg span{background:#0000001f;border-radius:10px;padding:8px 4px;text-align:center;font-size:12px;line-height:1.3}.usg b{display:block;font-size:16px;white-space:nowrap}.usg .ng b,.ng{color:#ffab8f}.usc small{display:block}</style>',1)
open(O+'index.html','w').write(s)
for x in fs: shutil.copy(G+x,O+x)
for x in ('fb.js','boot.js','usage.js','inapp.js'): shutil.copy(F+'src/'+x,O+x)
shutil.copy(F+'node_modules/three/build/three.min.js',O+'lib/three.min.js')
for x in ('app','auth','database'):
    t=open(F+f'node_modules/firebase/firebase-{x}-compat.js').read(); open(O+f'lib/firebase-{x}-compat.js','w').write(re.sub(r'\n//# sourceMappingURL=.*','',t))
if not os.path.exists(O+'config.js'): open(O+'config.js','w').write('window.FB_CONFIG = null; // Firebase の設定をここに入れる\n')
import json
from PIL import Image
I=Image.open(F+'icon/'+open(F+'icon.txt').read().strip()+'.png').convert('RGB')
for n,z in (('icon.png',180),('icon-192.png',192),('icon-512.png',512)): I.resize((z,z),3).save(O+n)
m=Image.new('RGB',(512,512),I.getpixel((8,8))); m.paste(I.resize((512,512),3)); m.save(O+'icon-mask.png')
json.dump({'id':'./','name':'灯の街','short_name':'灯の街','lang':'ja','start_url':'./','scope':'./','display':'standalone','background_color':'#1c1226','theme_color':'#2a1826','icons':[{'src':'icon-192.png','sizes':'192x192','type':'image/png'},{'src':'icon-512.png','sizes':'512x512','type':'image/png'},{'src':'icon-mask.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]},open(O+'app.webmanifest','w'),ensure_ascii=False)
print(len(fs),'files')
