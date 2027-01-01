import os,sys; AQUI=os.path.dirname(os.path.abspath(__file__))+'/'; sys.path.insert(0,os.path.dirname(AQUI[:-1])+'/testes')
from base import *
JS="""()=>{const P=D.Painter.prototype,N=['perfil','zigrina','box','rb','cyl','sph','dome','tor','cap','lathe','tube','gear','limb','paraf','mola','voluta','fila','dial'];let dent=0,id=0;const al=s=>{const A=D.getAl();if(A&&A[s])s=A[s];return s},R=[];
 const sty={perfil:2,zigrina:-1,box:3,rb:3,cyl:3,sph:1,dome:1,tor:2,cap:2,lathe:1,tube:2,gear:3,limb:4,paraf:5,mola:4,voluta:2,fila:4,dial:-1};
 const rec=(o,q)=>{if(!o.__r)o.__r=[];o.__r.push(q)};
 for(const n of N){const f=P[n];P[n]=function(...a){if(dent)return f.apply(this,a);if((n==='gear'||n==='voluta')&&!D.getEn()||n==='dial'&&!D.getMo())return this;dent++;const k=sty[n],b=a.slice();if(n==='perfil'||n==='zigrina')b[0]=D.tracado(a[0],6).map(q=>q.map(x=>+x.toFixed(6)));if(k>=0&&b[k]!==undefined)b[k]=al(b[k]);if(n==='paraf'&&b[5]===undefined)b[5]=al('steel');rec(this,{op:n,a:b.map(v=>v===undefined?null:v),m:this.m.toArray().map(x=>+x.toFixed(6)),f:this.fm?1:0,al:n==='dial'?[al('brass'),al('enamel')]:0});const r=f.apply(this,a);dent--;return r}}
 const f=P.add;P.add=function(g,s,...a){if(!dent){const h=g.index?g:g,p=[...g.attributes.position.array].map(x=>+x.toFixed(6)),ix=g.index?[...g.index.array]:null;rec(this,{op:'raw',t:g.type,s:al(s),v:p,i:ix,a,m:this.m.toArray()})}return f.call(this,g,s,...a)};
 const j=P.junta;P.junta=function(...a){rec(this,{op:'junta'});return j.apply(this,a)};
 const out={arma:{},mira:{},gran:{}};
 for(const id in D.GUN){const d=D.montaGun(id);const o={};for(const k in D.PECAS)if(d[k]&&d[k].__r)o[D.PECAS[k]]=d[k].__r;out.arma[id]={p:o,H:d.H||null,gp:d.gp,bp:d.bp,gt:d.gt||null,fp:d.fp||null,hp:d.hp||null,muz:d.muz,dial:d.dial||null}}
 for(const m in D.OPTICA){const q=D.comAlias(D.AL_MIRA,true,()=>D.OPTICA[m]());out.mira[m]={p:q.p.__r,eixo:q.eixo,vidro:q.vidro,r:q.r,w:q.w,hh:q.hh}}
 out.sty=D.STY;return out}"""
async def main():
    make()
    async with async_playwright() as pw:
        b,p=await page(pw,320,200); R=await p.evaluate(JS); json.dump(R,open(AQUI+'armas.json','w')); await b.close()
        from collections import Counter
        for id,d in R['arma'].items(): c=Counter(r['op'] for q in d['p'].values() for r in q); print(id,{k:len(v) for k,v in d['p'].items()},dict(c))
        for id,d in R['mira'].items(): print(id,Counter(r['op'] for r in d['p']))
        print(Counter(r['t'] for d in R['arma'].values() for q in d['p'].values() for r in q if r['op']=='raw')); print(Counter(str(r.get('s') or (r['a'][{'perfil':2,'box':3,'rb':3,'cyl':3,'sph':1,'dome':1,'tor':2,'cap':2,'lathe':1,'tube':2,'gear':3,'limb':4,'paraf':5,'mola':4,'voluta':2,'fila':4}.get(r['op'],0)] if r['op'] not in('dial','junta','zigrina') else '')) for d in R['arma'].values() for q in d['p'].values() for r in q))
asyncio.run(main())
