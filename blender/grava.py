# Anota em armas.json tudo o que as fichas (src/armas/fichas/) desenham com a Forja: peças, medidas, materiais e pivôs.
# É daqui que o Blender parte. Não precisa de build: lê os módulos de src/.
#   python3 grava.py                               as 15 armas e as miras, em armas.json
#   python3 grava.py pecas pedido.json saida.json  só os componentes pedidos, para quem monta fora das fichas (pecas.py)
import os, sys

AQUI = os.path.dirname(os.path.abspath(__file__)) + '/'
sys.path.insert(0, os.path.dirname(AQUI[:-1]) + '/testes')
ARGS = [os.path.abspath(x) for x in sys.argv[2:]] if sys.argv[1:2] == ['pecas'] else []
from base import *
from collections import Counter

# faz cada primitiva do Painter anotar a chamada de fora, com o material já trocado pelo acabamento
GANCHO = """()=>{const P=D.Painter.prototype,N=['perfil','zigrina','box','rb','cyl','sph','dome','tor','cap','lathe','tube','gear','limb','paraf','mola','voluta','fila','dial'];let dent=0,id=0;const al=s=>{const A=D.ALIAS;if(A&&A[s])s=A[s];return s},R=[];
 const sty={perfil:2,zigrina:-1,box:3,rb:3,cyl:3,sph:1,dome:1,tor:2,cap:2,lathe:1,tube:2,gear:3,limb:4,paraf:5,mola:4,voluta:2,fila:4,dial:-1};
 const rec=(o,q)=>{if(!o.__r)o.__r=[];o.__r.push(q)};
 for(const n of N){const f=P[n];P[n]=function(...a){if(dent)return f.apply(this,a);if((n==='gear'||n==='voluta')&&!D.ENFEITE)return this;dent++;const k=sty[n],b=a.slice();if(n==='perfil'||n==='zigrina')b[0]=D.tracado(a[0],6).map(q=>q.map(x=>+x.toFixed(6)));if(k>=0&&b[k]!==undefined)b[k]=al(b[k]);if(n==='paraf'&&b[5]===undefined)b[5]=al('steel');rec(this,{op:n,a:b.map(v=>v===undefined?null:v),m:this.m.toArray().map(x=>+x.toFixed(6)),f:this.fm?1:0,al:n==='dial'?[al('brass'),al('enamel')]:0});const r=f.apply(this,a);dent--;return r}}
 const f=P.add;P.add=function(g,s,...a){if(!dent){const h=g.index?g:g,p=[...g.attributes.position.array].map(x=>+x.toFixed(6)),ix=g.index?[...g.index.array]:null;rec(this,{op:'raw',t:g.type,s:al(s),v:p,i:ix,a,m:this.m.toArray()})}return f.call(this,g,s,...a)};
 const j=P.junta;P.junta=function(...a){rec(this,{op:'junta'});return j.apply(this,a)};
 if(D.Forja.prototype.malha){const f=D.Forja.prototype.malha;D.Forja.prototype.malha=function(...a){dent++;const r=f.apply(this,a);dent--;return r}}}"""  # a malha leve de uma base importada não é anotada: o Blender tem a original
TUDO = """()=>{const out={arma:{},mira:{},gran:{}};
 for(const id in D.ARSENAL){const F={},d=D.montaGun(id,F),f=d.f,o={};for(const n in D.PECAS)if(F[n]&&F[n].__r){o[D.PECAS[n][0]]=F[n].__r}out.arma[id]={p:o,piv:d.piv,nome:f.gravado||null,brilho:f.brilho||null,base:f.base||0,maquina:f.maquina||0}}
 for(const m in D.OPTICA){const q=D.comAlias(D.AL_MIRA,true,()=>D.OPTICA[m]());out.mira[m]={p:q.p.__r,eixo:q.eixo,vidro:q.vidro,r:q.r,w:q.w,hh:q.hh}}
 out.sty=D.STY;return out}"""
PEDIDO = """q=>{const al=D.ACABAMENTO[q.acabamento||'aco'],o={};D.comAlias(al,!!q.gravura,()=>{for(const k in q.pecas){const f=new D.Forja();for(const[n,...a]of q.pecas[k]){if(!f[n])throw Error('a Forja não tem '+n);f[n](...a)}o[k]=f.__r||[]}});return {pecas:o,alias:al}}"""


async def main():
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, 320, 200)
        await p.evaluate(GANCHO)
        if ARGS:
            json.dump(await p.evaluate(PEDIDO, json.load(open(ARGS[0]))), open(ARGS[1], 'w'))
            return await b.close()
        R = await p.evaluate(TUDO)
        json.dump(R, open(AQUI + 'armas.json', 'w'))
        await b.close()
    for id, d in R['arma'].items():
        print(id, {k: len(v) for k, v in d['p'].items()}, dict(Counter(r['op'] for q in d['p'].values() for r in q)))
    for id, d in R['mira'].items():
        print(id, dict(Counter(r['op'] for r in d['p'])))


asyncio.run(main())
