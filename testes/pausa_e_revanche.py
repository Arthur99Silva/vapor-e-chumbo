from base import *; import time
async def main():
    make()
    async with async_playwright() as pw:
        b,p=await page(pw,640,360)
        print(await p.evaluate("(()=>{let r={};D.scene.traverse(o=>{if(o.isMesh){const g=o.geometry,n=(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);r.t=(r.t||0)+n;r.n=(r.n||0)+1;if(n>20000)r[(o.material.map?'map':'')+n]=1}});return r})()"))
        await p.click('#jogar'); await p.wait_for_timeout(2500)
        st="(()=>({e:D.G.estado,t:+D.G.t.toFixed(2),lock:!!document.pointerLockElement,pos:D.P.pos.toArray().map(x=>+x.toFixed(1)),yaw:+D.P.yaw.toFixed(2),mag:D.P.arm[D.P.cur].mag,cur:D.P.cur,q:D.q.n,cr:D.P.cr}))()"
        print(await p.evaluate(st)); await p.keyboard.down('KeyW'); await p.wait_for_timeout(2500); await p.keyboard.up('KeyW'); print('W',await p.evaluate(st))
        await p.mouse.move(300,180); await p.mouse.move(380,190); await p.mouse.down(); await p.wait_for_timeout(1500); await p.mouse.up(); print('tiro',await p.evaluate(st))
        await p.keyboard.press('Digit2'); await p.wait_for_timeout(900); await p.keyboard.press('KeyC'); await p.wait_for_timeout(700); print('2,C',await p.evaluate(st))
        await p.keyboard.press('KeyG'); await p.wait_for_timeout(1500); print('gran',await p.evaluate("D.P.gr")); await p.keyboard.press('KeyV'); await p.wait_for_timeout(900)
        await p.evaluate("document.exitPointerLock()"); await p.wait_for_timeout(500); print('pausa',await p.evaluate(st), await p.is_visible('#pausa'))
        await p.wait_for_timeout(1500); await p.click('#b-volta'); await p.wait_for_timeout(1200); print('volta',await p.evaluate(st))
        await p.evaluate("()=>{D.G.pts[0]=49;const v=D.A[8];v.alive=true;v.prot=0;D.hurt(v,999,D.P,'rifle',{})}"); await p.wait_for_function("D.G.estado==='fim'",timeout=60000); await p.set_viewport_size({'width':1100,'height':700}); await p.wait_for_timeout(1500); await p.screenshot(path='s_r.png')
        await p.click('#b-dnv'); await p.wait_for_timeout(1500); print('de novo',await p.evaluate(st)); await p.evaluate("document.exitPointerLock()"); await p.wait_for_timeout(400); await p.click('#b-sair'); await p.wait_for_timeout(1500); await p.screenshot(path='s_s.png'); await p.click('#tab-partida'); await p.set_viewport_size({'width':700,'height':860}); await p.wait_for_timeout(2000); await p.screenshot(path='s_u.png'); await b.close()
        b,p=await page(pw,400,780,has_touch=True,is_mobile=True); await p.wait_for_timeout(1500); await p.screenshot(path='s_v.png'); await b.close()
        b,p=await page(pw,800,380,has_touch=True,is_mobile=True); await p.evaluate("matchMedia('(pointer:coarse)').matches+' '+matchMedia('(any-pointer:fine)').matches").__class__; await p.tap('#jogar'); await p.wait_for_timeout(5000); print('toque',await p.evaluate(st)); await p.screenshot(path='s_w.png'); await b.close()
asyncio.run(main())
