# poses: correr, disparada, agachar, recarregar, arremessar, morrer (4 jeitos)
from base import *
from PIL import Image
SET="""(o)=>{const P=D.P,b=D.A[o.t?8:2]; for(const a of D.A)if(!a.isP){a.pos.set(36,0,22);a.alive=true;if(a!==b){a.man.reset();a.man.step(.01)}} b.alive=true;b.cls={...b.cls,hat:o.h};b.wid=o.w;D.camera.position.set(-34.6,1.5,4.8);b.pos.set(-31,0,4.8);b.man.dress();b.vel.set(0,0,0);b.yaw=o.yaw;b.man.fy=b.yaw;b.man.ph=o.ph||0;b.rl=0;b.arr=0;b.cr=!!o.cr;b.sprint=!!o.sp;b.ground=true;b.hp=100;b.man.arr=0; const f=[-Math.sin(b.yaw),-Math.cos(b.yaw)];
 if(o.v)b.vel.set(f[0]*o.v,0,f[1]*o.v); const N=o.n||20; for(let i=0;i<N;i++){b.pos.set(-31,0,4.8);if(o.rl)b.rl=o.rl;if(o.arr)b.arr=o.arr;b.man.step(1/60);D.ambiente(1/60,D.G.t);D.G.t+=1/60;}
 if(o.die!==undefined){b.alive=false;b.vel.set(0,0,0);const R=Math.random;const d={x:o.dx??1,y:0,z:o.dz??.2};Math.random=()=>(o.die+.1)/3;b.man.die(d,o.big);Math.random=R;for(let i=0;i<o.t2*60;i++){b.man.step(1/60);D.G.t+=1/60}}
 if(b.man.tag)b.man.tag.visible=false; D.camera.lookAt(-31,.85,4.8);D.camera.fov=o.f||44;D.camera.updateProjectionMatrix(); D.desenha(); return 1}"""
async def main(C,out,cols=4,wh=(560,640)):
    make()
    async with async_playwright() as pw:
        b,p=await page(pw,*wh); await p.evaluate("()=>{window.requestAnimationFrame=()=>0; D.comeca(); D.G.estado='jogo'; document.getElementById('hud').style.visibility='hidden'; D.vm.root.traverse(o=>o.layers.disableAll())}")
        n=len(C); im=Image.new('RGB',(wh[0]*cols,wh[1]*-(-n//cols)))
        for i,o in enumerate(C): await p.evaluate(SET,o); await p.screenshot(path='tmp.png'); im.paste(Image.open('tmp.png').convert('RGB'),((i%cols)*wh[0],(i//cols)*wh[1]))
        im.save(out); await b.close()
if __name__=='__main__':
    Y=1.5708; L=Y+1.35
    C=[dict(t=0,h='pith',w='rifle',yaw=L,v=4.4,ph=.6),dict(t=1,h='aviator',w='smg',yaw=L,v=4.4,ph=2.2),dict(t=1,h='bowler',w='gatling',yaw=Y+.6,v=6,sp=1,ph=1),dict(t=0,h='welder',w='bacamarte',yaw=Y+.7,cr=1),
       dict(t=1,h='top',w='agulha',yaw=Y+.5,rl=.45),dict(t=0,h='galva',w='arco',yaw=Y-.6,arr=.3,n=8),dict(t=1,h='pith',w='pregos',yaw=Y+3.6),dict(t=0,h='aviator',w='vespa',yaw=Y+2.6),
       dict(t=1,h='pith',w='rifle',yaw=Y,die=0,t2=.35),dict(t=1,h='top',w='agulha',yaw=Y,die=1,t2=.7),dict(t=0,h='bowler',w='lewis',yaw=Y,die=2,t2=1.2),dict(t=1,h='welder',w='bomba',yaw=Y+.5,die=0,big=1,t2=.3,dz=1,dx=.2),
       dict(t=1,h='aviator',w='smg',yaw=Y,die=0,t2=1.5,dz=1,dx=.1),dict(t=0,h='top',w='agulha',yaw=Y+1,die=1,t2=1.6,dz=-1,dx=.1),dict(t=1,h='galva',w='arco',yaw=Y,die=0,big=1,t2=1.6,dz=.6,dx=.3),dict(t=0,h='pith',w='rifle',yaw=Y+2,die=2,t2=1.6,dx=.3,dz=1)]
    asyncio.run(main(C,'pose.png'))
