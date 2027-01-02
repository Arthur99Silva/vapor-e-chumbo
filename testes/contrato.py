# Contrato das armas, em todas: pivôs na cena com o modelo do Blender carregado, mira alinhada, recarga completa com volta exata ao repouso. Sai com erro se algo falhar.
#   python3 contrato.py            as 15 e as fichas de blender/receitas, que não estão no jogo          python3 contrato.py rifle mola      só estas
import recargas as R, glob
from base import *

TOL = dict(
    mira=0.15, base=1e-3, olho=0.001, repouso=1e-6, mao=0.0015
)  # graus com respiração; graus só com a camada base; metros do olho ao pivô; repouso; metros da mão ao ponto que ela segura
# registra só nesta página a ficha de uma arma que não está no jogo, com os números de combate da Mk. IV
FORA = """t=>{let id;new Function('ficha',t.replace(/^import .*$/gm,''))((i,f)=>{id=i;D.ficha(i,f)});D.W[id]={...D.W.rifle,nome:id};D.PRIM.push(id);D.MIRAS_DE[id]=['ferro','colimador'];return id}"""
JS = """async([w,TOL,fora])=>{const S=D.SEC.includes(w)?1:0,P=D.P,vm=D.vm,F=D.ARSENAL[w],W=D.W[w],E=[],O={},erro=(...a)=>E.push(a.join(' ')),V=D.V3; await arma({w,m:'x'}); if(!S){P.cls.m='ferro';D.view(w,'ferro')} passo(60); const v=vm.cur,r=vm.root;
 // 1. pivôs: na ficha, na cena e com a malha certa pendurada
 const falta=D.faltaPivo(F.pivos); if(falta.length)erro('ficha sem',falta); const G=D.MODELO[w]&&D.MODELO[w].g; if(!G&&!fora)erro('modelo do Blender não carregou');
 const nos={};v.r.traverse(o=>{if(o.name.startsWith('pivot_')){if(nos[o.name])erro('pivô repetido',o.name);nos[o.name]=o}}); for(const k of D.PIVOS)if(!nos['pivot_'+k])erro('cena sem pivot_'+k); O.pivos=Object.keys(nos).length;
 for(const n in D.PECAS){const[g,k]=D.PECAS[n],m=v.partes[g]; if(!fora&&!!v.d.geo[g]!==!!(G&&G[g]))erro('peça',g,'só existe em um dos modelos'); if(!m)continue; if(m.parent!==nos['pivot_'+k])erro('malha',g,'fora de pivot_'+k); if(G&&m.geometry!==G[g])erro('malha',g,'não é a do Blender')}
 // as regras não leem a ficha: o que as duas dizem do ciclo e da recarga tem que bater
 if(!fora){if(!!F.ciclo!==!!W.ciclo)erro('ciclo: a ficha e W discordam');const abre=!!(v.tri.k||v.tri.c);if(abre!==!!W.abre)erro('abre: a trilha de recarga e W discordam')}
 // 2. mira: o olho no pivô, e a linha até a massa no eixo da câmera; com cada mira que a arma aceita. A respiração só conta na de ferro: nas lentes o retículo está no infinito
 const graus=(no,z)=>{const p=V(0,0,z).applyMatrix4(no.matrixWorld);return Math.atan2(Math.hypot(p.x,p.y),-p.z)*180/Math.PI}; O.mira=0;O.base=0;
 for(const mi of S?['ferro']:D.MIRAS_DE[w]){if(!S){P.cls.m=mi;D.view(w,mi)} const u=vm.cur,no=u.piv.iron_sight; D.mouse.r=1; passo(100); if(P.ads!==1)erro('não chegou a mirar com',mi); let frente=-.01; if(mi==='ferro'){const g=F.maquina?0:v.d.geo.iron;g.computeBoundingBox();frente=g.boundingBox.min.z+.007-F.pivos.iron_sight.em[2]}
  if(mi==='ferro')for(let i=0;i<90;i++){passo(1);O.mira=Math.max(O.mira,graus(no,0),graus(no,frente))} vm.mudas=new Set(Object.keys(D.CAMADAS).filter(k=>k!=='base')); passo(1); O.base=Math.max(O.base,graus(no,0),graus(no,frente)); const d=-V(0,0,0).applyMatrix4(no.matrixWorld).z,q=mi==='ferro'?F.pivos.iron_sight.recuo:u.er; if(Math.abs(d-q)>TOL.olho)erro('olho a',d.toFixed(4),'do pivô com',mi,'e não',q); vm.mudas=null; D.mouse.r=0; passo(60)}
 if(O.mira>TOL.mira)erro('mira torta:',O.mira.toFixed(3)+'°'); if(O.base>TOL.base)erro('camada base fora do eixo:',O.base.toFixed(4)+'°'); if(!S){P.cls.m='ferro';D.view(w,'ferro')}
 // 3. recarga: vazia e, se couber, no meio do pente
 const N=v.piv,moveis=['mag','bolt','trigger','hinge','breech','hammer','coil'].filter(k=>N[k]&&!(k==='coil'&&F.pivos.coil.livre)),foto=()=>{const o={};for(const k of moveis)o[k]=[...N[k].position.toArray(),...N[k].quaternion.toArray(),k==='mag'?+N[k].visible:0];for(const[k,m]of[['mão direita',v.md],['mão esquerda',v.me]])o[k]=[...m.position.toArray(),...m.quaternion.toArray()];return o};
 const ruim=()=>{let n=0;v.r.traverse(o=>{for(const x of o.matrixWorld.elements)if(!Number.isFinite(x))n++});for(const x of r.matrixWorld.elements)if(!Number.isFinite(x))n++;return n}; O.nan=0;O.sobra=0;O.mao=0;O.seg=0;O.fases=[];
 const giro0=moveis.includes('coil')?N.coil.rotation.z:0;
 for(const resto of W.pente>1?[0,Math.floor(W.pente/2)]:[0]){
  P.arm[S].mag=W.pente;P.arm[S].res=W.res;passo(150);const a=foto();P.arm[S].mag=resto;passo(1);const vistos=new Set(),T0=v.tri;let n=0,esp=0,ant=-1,rf=-1;D.recarrega();if(P.rl<=0){erro('não recarrega com',resto);continue}
  while(P.rl>0&&n<1800){const T=T0.um?T0[['ini','laco','fim'][P.rf]]:T0,t=P.rl*P.rv; if(P.rf!==rf){ant=-1;rf=P.rf} for(const[f,q]of T.fases){if(q<=P.rv+1e-9&&t>=q-1.01*P.rv/60/P.rt)vistos.add(f)} passo(1);n++;O.nan+=ruim();
   if(P.rl>0){const T2=T0.um?T0[['ini','laco','fim'][P.rf]]:T0,t2=P.rl*P.rv;for(const[K,m]of[[T2.r,v.md],[T2.l,v.me]]){let i=0;while(i<K.length-2&&t2>K[i+1][0])i++;const A=K[i],B=K[i+1];if(A[1]===B[1]&&(A[1]===1||A[1]===2)&&!A[2]&&!A[3]&&!A[4]&&!B[2]&&!B[3]&&!B[4]&&!(m.mem&&m.mem.b>0)){const k=A[1]===1?'mag':'bolt',p=V(...F.pivos[k].pega).applyMatrix4(N[k].matrix);O.mao=Math.max(O.mao,p.distanceTo(m.position));O.seg++}}}}
  if(n>=1800){erro('recarga travou com',resto);P.rl=0;continue} const quer=(T0.um?[...T0.ini.fases,...T0.laco.fases,...T0.fim.fases.filter(f=>resto===0||f[0]!=='arma')]:T0.fases.filter(f=>f[1]<=P.rv+1e-9)).map(f=>f[0]),nao=quer.filter(f=>!vistos.has(f)); if(nao.length)erro('com',resto,'não passou por',nao); if(resto===0)O.fases=quer; if(P.arm[S].mag!==W.pente)erro('pente ficou com',P.arm[S].mag);
  passo(180);const b=foto();for(const k in a)for(let i=0;i<a[k].length;i++){let e=Math.abs(a[k][i]-b[k][i]);if(i>2&&i<7)e=Math.min(e,Math.abs(a[k][i]+b[k][i]));if(e>O.sobra){O.sobra=e;O.onde=k}}}
 const Tf=v.tri.um?[v.tri.ini,v.tri.laco,v.tri.fim]:[v.tri];for(const T of Tf)for(let i=1;i<T.fases.length;i++)if(T.fases[i][1]<=T.fases[i-1][1])erro('fases fora de ordem:',T.fases[i][0]);
 const U=Tf[Tf.length-1],fim=q=>q[q.length-1],zero=(n,q,j=7)=>{for(let i=1;i<j;i++)if(Math.abs(q[i]||0)>1e-9)return erro('trilha',n,'termina fora do repouso:',q.slice(1).join(' '))}; zero('g',fim(U.g));if(U.k)zero('k',fim(U.k));if(U.c)zero('c',fim(U.c));if(F.mec!=='caes')zero('b',fim(U.b));if(!F.pivos.mag.avulso)zero('m',fim(U.m));for(const[n,q,an]of[['r',fim(U.r),0],['l',fim(U.l),F.pivos.hand_L.ancora]])if(q[1]!==an||q[2]||q[3]||q[4])erro('mão',n,'termina fora do repouso:',q.join(' '));
 if(O.nan)erro(O.nan,'números inválidos nas matrizes');if(O.sobra>TOL.repouso)erro('não voltou ao repouso:',O.onde,O.sobra.toFixed(6));if(O.seg<10)erro('a mão quase não segura o pente nem o ferrolho');if(O.mao>TOL.mao)erro('mão a',(O.mao*1000).toFixed(1),'mm da peça que segura');
 // 4. tiro, corrida, pulo, inspeção e troca: nada de número inválido, e a soma das camadas é a pose
 let z=0;const k=D.keys;for(let i=0;i<300;i++){D.mouse.l=i<70?1:0;k.KeyW=i>40&&i<160?1:0;k.ShiftLeft=i>90&&i<150?1:0;if(i===110)k._j=1;if(i===180)k._f=1;if(i===260)D.trocar(1-S);D.mouse.dx=i%40===0?60:0;passo(1);if(i<260)z+=ruim()}k.KeyW=k.ShiftLeft=0;if(z)erro(z,'números inválidos em ação');
 return [E,O]}"""


async def main(ids):
    make()
    mal = 0
    async with async_playwright() as pw:
        b, p = await page(pw, 360, 220)
        await p.evaluate(R.PREP)
        T = await p.evaluate("()=>[...D.PRIM,...D.SEC]")
        if not ids and len(T) != 15:
            print('esperava 15 armas, há', len(T))
            mal += 1
        soltas = (
            [await p.evaluate(FORA, open(f).read()) for f in sorted(glob.glob(RAIZ + '/blender/receitas/*.ts'))]
            if not ids
            else []
        )
        for w in (ids or T) + soltas:
            E, o = await p.evaluate(JS, [w, TOL, w in soltas])
            mal += bool(E)
            print(
                f"{'FALHA' if E else 'ok':5s} {w:10s} {o['pivos']:2d} pivôs  mira {o['mira']:.3f}°  recarga {' > '.join(o['fases'])}  sobra {o['sobra']:.7f}  mão {o['mao'] * 1000:.2f} mm",
                flush=True,
            )
            for e in E:
                print('  ✗', e)
        await b.close()
    print('contrato cumprido' if not mal else f'{mal} com falha')
    sys.exit(mal > 0)


if __name__ == '__main__':
    asyncio.run(main(sys.argv[1:]))
