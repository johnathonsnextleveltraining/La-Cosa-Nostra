import json,re,glob,collections as C
T='/tmp/claude-tool-results/469856bc-2e42-575f-b435-e964498b4a90/'
def load(f):
    s=json.load(open(glob.glob(T+f+'*')[0]))['result']; i=s.index('[{'); return json.loads(s[i:s.rindex('}]')+2])[0]
nt=lambda s:re.sub(r'[^a-z0-9]','',s.lower())
f=lambda x:float(x) if x not in('',None) else None
cbb=[];nba=[]
def mk(p): return dict(d=p[0],h=nt(p[1]),a=nt(p[2]),hs=f(p[3]),as_=f(p[4]),sp=f(p[5]),tot=f(p[6]),n=p[7]=='1',hc=p[8],ac=p[9])
for r in load('toolu_01RMj')['d'].split('^'): cbb.append(mk(r.split('~')))
L=load('toolu_01KtP')
for r in L['nba'].split('^'): nba.append(mk(r.split('~')))
live=[]
for r in L['live'].split('^'):
    p=r.split('~'); g=mk(p); g['sport']=p[10]; g['h1']=f(p[11]); g['a1']=f(p[12]); g['eid']=p[13]; live.append(g); (cbb if p[10]=='CBB' else nba).append(g)
sea=lambda d:int(d[:4])-(int(d[5:7])<7)
R=C.defaultdict(list)
SMALL={'25','5','49','9'}
ALT={nt(x) for x in ['Montana State Bobcats','Weber State Wildcats','Idaho State Bengals','Northern Colorado Bears','Northern Arizona Lumberjacks','Denver Pioneers','Southern Utah Thunderbirds','Utah Valley Wolverines','Air Force Falcons','Wyoming Cowboys','New Mexico Lobos','Colorado Buffaloes','Colorado State Rams','Utah State Aggies','BYU Cougars','Utah Utes','Montana Grizzlies']}
def run(G,nbaflag):
    for S in sorted({sea(g['d']) for g in G}):
        hist=C.defaultdict(list); rec=C.defaultdict(list)
        gs=sorted([g for g in G if sea(g['d'])==S],key=lambda g:g['d'])
        days=C.defaultdict(list)
        for g in gs: days[g['d']].append(g)
        for d in sorted(days):
            for g in days[d]:
                sp=g['sp']
                if sp is None: continue
                m=g['hs']-g['as_']+sp; pts=g['hs']+g['as_']
                def put(k,home): v=m if home else -m; R[k].append((d,S,(v>0)-(v<0)))
                def ou(k,over):
                    if g['tot'] is None: return
                    v=pts-g['tot']; v=v if over else -v; R[k].append((d,S,(v>0)-(v<0)))
                cv=lambda t,n:len(hist[t])>=n and all(x>0 for x in hist[t][-n:])
                if nbaflag:
                    if sp>0 and not g['n'] and cv(g['a'],2): put('tiger',False); put('tiger-nba',False)
                    continue
                favh=sp<0
                if sp!=0:
                    dog=g['a'] if favh else g['h']; fav=g['h'] if favh else g['a']
                    if g['n'] and cv(dog,2): put('tiger',not favh); put('tiger-neu',not favh)
                    ab=rec[g['a']]
                    if not g['n'] and sp>0 and cv(g['a'],3) and len(ab)>=4 and sum(ab)/len(ab)>.5: put('tiger',False); put('tiger-rf',False)
                    if abs(sp)>=10 and cv(fav,2): put('eleph',not favh)
                w=rec[g['h']]
                if not g['n'] and sp<0 and len(w)>=3 and all(w[-3:]) and (len(w)==3 or not w[-4]): put('trap (bet fav)',True); put('trap (fade fav)',False)
                if g['n']: continue
                hc,ac,t=g['hc'],g['ac'],g['tot']
                if g['h'] in ALT and g['a'] not in ALT and sp<0: put('alt',True)
                if ac in SMALL and hc!=ac and -20<=sp<=-10.5 and t is not None and t>=140: put('bigdog',False)
                if '13' in(hc,ac) and t is not None and t<150: ou('maac',False); ou('maac-U',False)
                if hc=='13' and sp<0: put('maac',False); put('maac-road',False)
                if '6' in(hc,ac) and hc!=ac: ou('bso',True)
                if g['h']=='oklahomastatecowboys': ou('toks',True)
            for g in days[d]:
                mm=g['hs']-g['as_']; rec[g['h']].append(mm>0); rec[g['a']].append(mm<0)
                if g['sp'] is not None: hist[g['h']].append(mm+g['sp']); hist[g['a']].append(-mm-g['sp'])
run(cbb,0); run(nba,1)
# ice pick, 1st half, this season
for sp in('CBB','NBA'):
    G=sorted([g for g in live if g['sport']==sp],key=lambda g:(g['d'],g['eid']))
    for d in sorted({g['d'] for g in G}):
        H=C.defaultdict(list);cf={}
        for g in G:
            if g['d']>=d or g['sp'] is None or g['h1'] is None or g['a1'] is None: continue
            m=g['h1']-g['a1']+g['sp']*.5; H[g['h']].append(m);H[g['a']].append(-m);cf[g['h']]=g['hc'];cf[g['a']]=g['ac']
        T_=[]
        for t,v in H.items():
            v=v[::-1][:10]
            if len(v)<6 or (sp=='CBB' and cf[t] in('2','4','7','8','23')): continue
            w=sum(x>0 for x in v);l=sum(x<0 for x in v)
            sl=next((i for i,x in enumerate(v) if x>=0),len(v)); sw=next((i for i,x in enumerate(v) if x<=0),len(v))
            T_.append((t,w/max(w+l,1),sum(v)/len(v),sl,sw))
        ov={x[0] for x in sorted([x for x in T_ if x[3]<3],key=lambda x:(-x[1],-x[2]))[:10]}
        fr={x[0] for x in sorted([x for x in T_ if x[4]<3],key=lambda x:(x[1],x[2]))[:10]}
        for g in G:
            if g['d']!=d or g['n'] or g['sp'] is None or g['h1'] is None or g['a'] not in fr or g['h'] in fr: continue
            m=g['h1']-g['a1']+g['sp']*.5
            R['ice '+sp+' home 1H (original)'].append((d,2026,(m>0)-(m<0)))
            if sp=='NBA': R['ice NBA road 1H (flip)'].append((d,2026,(m<0)-(m>0)))
def s(a): w=sum(x[2]>0 for x in a);l=sum(x[2]<0 for x in a); return f"{w}-{l} {100*w/max(w+l,1):.1f}% ${round(w*181.82-l*200)}"
K={'tiger':'2026-12-14','eleph':'2026-12-14','alt':'2026-12-15','bso':'2026-12-15','toks':'2026-12-15','maac':'2026-12-29','bigdog':'2026-12-13'}
for k,a in sorted(R.items()):
    print(k,'| ALL',s(a),'| PAST3',s([x for x in a if x[1]<2026]),'|',' / '.join(str(S)[2:]+': '+s([x for x in a if x[1]==S]) for S in(2023,2024,2025,2026)),'| last14',s([x for x in a if x[0]>='2026-12-18']),'| since death',s([x for x in a if x[0]>=K.get(k.split('-')[0],'2026-12-13')]))
print(len(cbb),len(nba),sum(g['h'] in ALT for g in cbb))
