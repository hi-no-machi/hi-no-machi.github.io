
def ed(f,l):
    s=open(f).read(); ok=True
    for a,b in l:
        if s.count(a)!=1: print(f,s.count(a),repr(a[:110])); ok=False
        else: s=s.replace(a,b)
    if ok: open(f,'w').write(s)
    else: raise SystemExit(1)

