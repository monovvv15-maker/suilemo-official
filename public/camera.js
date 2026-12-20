
(function(){
 const root=document.getElementById('suilemo-duality-v10');
 if(!root)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const canvas=root.querySelector('.sd-f-canvas');
 const ctx=canvas.getContext('2d');
 const motion=root.querySelector('.sd-motion-toggle');
 const camera=root.querySelector('.sd-camera-canvas'),cameraCtx=camera.getContext('2d');
 const darkHero=root.querySelector('.sd-b-hero');
 let CW=1,CH=1,CD=1;
 let playing=!reduce.matches, frame=0, phase=.55, last=0, side=root.dataset.entryRoute==='dark'?'back':'front', transition=null;
 const front=root.querySelector('[data-side="front"]'),back=root.querySelector('[data-side="back"]');
 const word=root.querySelector('.sd-transition-word');
 const hero=root.querySelector('.sd-f-hero'),darkPage=root.querySelector('#sd-back'),status=root.querySelector('.sd-status');
 const reverseBtns=[...root.querySelectorAll('.sd-reverse')],returnBtns=[...root.querySelectorAll('.sd-return')];
 const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
 const ease=n=>n*n*(3-2*n);

 const phi=(1+Math.sqrt(5))/2;
 const pts=[];
 for(const a of [-1,1])for(const b of [-phi,phi])pts.push([0,a,b],[a,b,0],[b,0,a]);
 const edges=[];
 for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){const d=pts[i].reduce((s,x,k)=>s+(x-pts[j][k])**2,0);if(Math.abs(d-4)<.001)edges.push([i,j]);}
 let W=1,H=1;
 function resize(){
   const b=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
   W=Math.max(1,b.width);H=Math.max(1,b.height);
   canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
   if(ctx){ctx.setTransform(dpr,0,0,dpr,0,0);if(!transition&&side==='front')draw(phase);}
 }
 function proj(p,t,offsetX,offsetY,size){
   const a=t*.62,b=.45+Math.sin(t*.3)*.28;
   let x=p[0]*Math.cos(a)+p[2]*Math.sin(a),z=-p[0]*Math.sin(a)+p[2]*Math.cos(a);
   let y=p[1]*Math.cos(b)-z*Math.sin(b);z=p[1]*Math.sin(b)+z*Math.cos(b);
   let f=6/(6-z);
   return {x:offsetX+x*size*f,y:offsetY+y*size*f,z,f};
 }

// GLASS
 function glassBall(x,y,r,color,alpha){
   ctx.save();ctx.translate(x,y);ctx.scale(r,r);ctx.globalAlpha=alpha;
   const tint=ctx.createRadialGradient(-.33,-.48,.02,0,0,1);
   for(const [pos,col] of [[0,'#ffffff'],[.24,color+'80'],[.57,color+'ce'],[.78,color],[.91,color+'c0'],[.965,'#ffffffdb'],[1,color]])tint.addColorStop(pos,col);
   ctx.beginPath();ctx.arc(0,0,1,0,7);ctx.fillStyle=tint;ctx.fill();
   const sheen=ctx.createLinearGradient(.2,-1,-.2,1);
   for(const [p,c] of [[0,'#ffffffa0'],[.38,'#fff0'],[.69,'#0038542c'],[.92,'#ffffff65'],[1,'#ffffffc0']])sheen.addColorStop(p,c);
   ctx.fillStyle=sheen;ctx.fill();ctx.strokeStyle='#ffffffc0';ctx.lineWidth=.023;ctx.stroke();
   for(const [a,b,w,h,o] of [[-.38,-.55,.28,.115,.88],[.45,-.62,.075,.046,.94],[.35,.67,.22,.046,.65],[-.19,-.64,.5,.18,.17]]){
    ctx.beginPath();ctx.ellipse(a,b,w,h,-.53,0,7);ctx.fillStyle='rgba(255,255,255,'+o+')';ctx.fill()
   }
   ctx.restore()
 }
 function molecule(t,x,y,size,alpha){
   const q=pts.map(p=>proj(p,t,x,y,size));
   const items=edges.map(([a,b])=>({kind:0,a,b,z:(q[a].z+q[b].z)/2})).concat(q.map((p,i)=>({kind:1,i,z:p.z}))).sort((a,b)=>a.z-b.z);
   const colors=['#4fe1c2','#ffd337','#ff90b7','#82d7fa','#66e2b2','#ffd341','#fb96c6'];
   items.forEach(item=>{
     if(item.kind===0){
       const a=q[item.a],b=q[item.b];ctx.globalAlpha=alpha*.8;
       let g=ctx.createLinearGradient(a.x,a.y,b.x,b.y);g.addColorStop(0,'#47939d');g.addColorStop(.40,'#fcfffc');g.addColorStop(.65,'#91c9cd');g.addColorStop(1,'#719b91');
       const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),trim=size*.39;
       if(len<trim*(a.f+b.f)){ctx.globalAlpha=1;return}
       ctx.beginPath();ctx.moveTo(a.x+dx*trim*a.f/len,a.y+dy*trim*a.f/len);ctx.lineTo(b.x-dx*trim*b.f/len,b.y-dy*trim*b.f/len);ctx.lineCap='round';ctx.lineWidth=Math.max(1.5,size*.135*(a.f+b.f)/2);ctx.strokeStyle=g;ctx.stroke();ctx.globalAlpha=1;
     }else{
       const p=q[item.i];glassBall(p.x,p.y,Math.max(2,size*.455*p.f),colors[item.i%colors.length],alpha);
     }
   });
 }

// LAYOUT
 function layout(t){
  const sm=W<761, holiday=root.classList.contains('xmas');
  return {x:holiday?W*.5:W*(sm?.5:.718)+Math.sin(t*.5)*W*.009,
    y:holiday?H*.5:H*(sm?.636:.445)+Math.sin(t*.85)*7,
    scale:holiday?Math.min(W*.14,H*.17):sm?Math.min(W*.142,H*.099):Math.min(W*.087,H*.174)}
 }
 function snowCrystal(x,y,s,a){
   ctx.save();ctx.globalAlpha=a;ctx.translate(x,y);ctx.strokeStyle='#ebfcff';ctx.lineWidth=2;
   for(let i=0;i<6;i++){
     ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,2*s);
     for(let dir of [1,-1]){ctx.moveTo(0,1.28*s);ctx.lineTo(dir*s*.5,1.77*s)}
     ctx.stroke();
   }
   ctx.restore()
 }
 function draw(t){
   if(!ctx)return;ctx.clearRect(0,0,W,H);
   const {scale,x,y}=layout(t);
   if(root.classList.contains('xmas')){snowCrystal(x,y,scale,.85);return}
   const sm=W<761;
   molecule(t*.42,W*.97,H*.1,scale*.43,.32);
   molecule(-t*.31,W*.035,H*.87,scale*.47,.23);
   molecule(t*.25,W*(sm?.05:.445),H*(sm?.47:.104),scale*.23,.33);
   const glow=ctx.createRadialGradient(x,y,0,x,y,scale*3.1);
   glow.addColorStop(0,'#fffef8e8');glow.addColorStop(1,'#ffffff00');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
   for(let i=0;i<3;i++){
    ctx.save();ctx.translate(x,y);ctx.rotate([-.48,.68,-.22][i]+.1*Math.sin(t*.44+i));
    const rx=scale*[3.38,2.87,3.8][i],ry=scale*[1.15,1.42,2.43][i];
    if(i===2)ctx.setLineDash([2,6]);
    ctx.strokeStyle='#ffffffcc';ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,7);ctx.stroke();
    const a=t*(i%2?-.47:.59)+i*2;ctx.setLineDash([]);glassBall(rx*Math.cos(a),ry*Math.sin(a),scale*.094,['#ffcc30','#48ceac','#ff95be'][i],.98);ctx.restore()
   }
   for(let j=0;j<38;j++){
    const a=j*2.399,r=scale*(2+(j%9)*.22),cx=x+r*Math.sin(a),cy=y+r*Math.cos(a)+8*Math.sin(j+t*.65),size=(j%4===0?9:3)*(.78+.33*Math.sin(j+t*1.7));
    ctx.save();ctx.translate(cx,cy);ctx.scale(size,size);ctx.beginPath();
    ctx.moveTo(0,-1.25);ctx.quadraticCurveTo(.07,-.09,1,0);ctx.quadraticCurveTo(.07,.09,0,1.25);ctx.quadraticCurveTo(-.07,.09,-1,0);ctx.quadraticCurveTo(-.07,-.09,0,-1.25);
    ctx.fillStyle=j%5?'#fff':'#ffce46';ctx.fill();ctx.restore()
   }
   molecule(t,x,y,scale,1);
 }
 function molecularSnapshot(){
   const {scale,x,y}=layout(phase);
   return {x,y,scale,nodes:pts.map(p=>proj(p,phase,x,y,scale))};
 }
 function collapse(p){
   if(!ctx||!transition)return;
   ctx.clearRect(0,0,W,H);
   ctx.save();
   const cam=transition.camera||0,bank=transition.bank||0;
   ctx.translate(W*.60,H*.38);ctx.rotate(bank);ctx.scale(1+cam,1+cam);ctx.translate(-W*.60,-H*.38);
   const old=transition.snap,s=clamp((p-.12)/.36),out=ease(s),inward=ease(clamp((p-.49)/.43));
   const coreX=W*.5,coreY=H*.46;
   const colors=['#4fe1c2','#ffd337','#ff90b7','#82d7fa','#66e2b2','#ffd341','#fb96c6'];
   if(root.classList.contains('xmas')){
     snowCrystal(old.x,old.y,old.scale,1-out);
     for(let j=0;j<6;j++)for(let m=1;m<=6;m++){
      const a=j*Math.PI/3+out*m*.18,r=old.scale*m/3;
      glassBall(old.x+r*Math.sin(a),old.y+r*Math.cos(a),old.scale*(.045+m*.008),out>.5?'#ff9954':'#ccfaff',1-inward)
     }
   }
   const nodes=old.nodes.map((n,i)=>{
     const angle=Math.atan2(n.y-old.y,n.x-old.x),ext=(.17+(i%3)*.08)*Math.min(W,H);
     const tremor=(1-out)*Math.sin(p*145+i*2)*Math.min(p*16,2);
     const x=n.x+Math.cos(angle)*ext*out+tremor,y=n.y+Math.sin(angle)*ext*out+tremor;
     return {x:x+(coreX-x)*inward,y:y+(coreY-y)*inward,z:n.z,f:n.f};
   });
   // The bonds break first, then each atom takes an independent path.
   edges.forEach(([a,b],i)=>{
     const alpha=1-ease(clamp((p-.05-(i%5)*.025)/.31));
     if(alpha<.01)return;
     const x=nodes[a],y=nodes[b],midX=(x.x+y.x)/2,midY=(x.y+y.y)/2;
     const split=clamp((p-.12)/.32)*.8;
     ctx.globalAlpha=alpha*.85;ctx.lineWidth=Math.max(1,old.scale*.09);ctx.strokeStyle='#b5d4c9';ctx.lineCap='round';
     ctx.beginPath();ctx.moveTo(x.x,x.y);ctx.lineTo(midX+(x.x-midX)*split,midY+(x.y-midY)*split);ctx.moveTo(y.x,y.y);ctx.lineTo(midX+(y.x-midX)*split,midY+(y.y-midY)*split);ctx.stroke();
   });
   ctx.globalAlpha=1;
   nodes.slice().map((n,i)=>({...n,i})).sort((a,b)=>a.z-b.z).forEach(n=>{
     const alpha=(1-ease(clamp((p-.78)/.2)));
     const r=Math.max(1.3,old.scale*.455*n.f*(1-inward*.91));
     if(alpha>.01)glassBall(n.x,n.y,r,colors[n.i%4],alpha);
     // Individual splinters flow outwards and then toward the dark core.
     for(let k=0;k<5;k++){
       const a=n.i*2.399+k*1.3,travel=Math.min(W,H)*(.035+k*.018)*out*(1-inward);
       const fade=out*(1-inward)*(.45+k*.08);
       if(fade<.01)continue;
       ctx.globalAlpha=fade;ctx.fillStyle=p>.48?'#d85868':colors[n.i%4];
       ctx.beginPath();ctx.arc(n.x+Math.cos(a)*travel,n.y+Math.sin(a)*travel,1+k*.42,0,Math.PI*2);ctx.fill();
     }
   });
   ctx.globalAlpha=1;
   const glowAlpha=ease(clamp((p-.48)/.25))*(1-ease(clamp((p-.84)/.16)));
   if(glowAlpha>0){
     ctx.globalAlpha=glowAlpha;
     const r=Math.max(4,Math.min(W,H)*(.09+(1-inward)*.16)),g=ctx.createRadialGradient(coreX,coreY,0,coreX,coreY,r);
     g.addColorStop(0,'#ffbaba');g.addColorStop(.12,'#ef5365');g.addColorStop(.42,'#b4234266');g.addColorStop(1,'#b4234200');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
     ctx.globalAlpha=1;
   }
   ctx.restore();
 }
   // Camera moves down a corridor of fixed 3D rings; near rings accelerate past the lens.
 function fitCamera(){
   const active=front.hidden?darkHero:hero,r=active.getBoundingClientRect(),base=root.getBoundingClientRect();
   const w=Math.max(1,r.width),h=Math.max(1,r.height),d=Math.min(devicePixelRatio||1,2);
   camera.style.left=(r.left-base.left)+'px';camera.style.top=(r.top-base.top)+'px';
   camera.style.width=w+'px';camera.style.height=h+'px';
   if(w!==CW||h!==CH||d!==CD||camera.width<2){CW=w;CH=h;CD=d;camera.width=Math.round(w*d);camera.height=Math.round(h*d);}
   if(cameraCtx)cameraCtx.setTransform(CD,0,0,CD,0,0);
 }
 function passage(p,returning){
   if(!cameraCtx)return;
   fitCamera();
   const c=cameraCtx,w=CW,h=CH,span=Math.min(w,h);
   c.clearRect(0,0,w,h);
   const a=returning?ease(clamp((p-.20)/.08))*(1-ease(clamp((p-.55)/.09))):ease(clamp((p-.29)/.25))*(1-ease(clamp((p-.69)/.31)));
   if(a<.004)return;
   const u=clamp((p-.20)/.44);
   const travel=returning?(.12*u+.88*Math.pow(u,1.65)):ease(clamp((p-.24)/.76));
   const cx=w*(.55+.05*Math.sin(travel*Math.PI)),cy=h*(.36+.03*Math.sin(travel*Math.PI));
   const color=returning?'#ccefe0':(root.classList.contains('xmas')?'#ff832c':'#e84b64'), rim=returning?'#e9d67f':'#ff9b9d';
   c.globalAlpha=a;
   const bg=c.createRadialGradient(cx,cy,0,cx,cy,span*.8);
   bg.addColorStop(0,returning?'#c5e7d5':'#260a18');bg.addColorStop(.08,returning?'#5c9c91':'#440e22');bg.addColorStop(.40,returning?'#102923':'#170a13');bg.addColorStop(1,'#030405');
   c.fillStyle=bg;c.fillRect(0,0,w,h);
   // 12 cross-sections and kinetic depth particles share the same vanishing point.
   const distance=travel*(returning?18:12);
   for(let i=14;i>=0;i--){
     const z=i+.55-(distance%1),r=span*1.15/(z+.28);
     if(z<.13||r>span*2.4)continue;
     const twist=(i+distance)*.17+(returning?-.55:.55)*travel;
     c.globalAlpha=a*Math.min(.83,.16+1.2/(z+1));
     c.strokeStyle=i%3===0?rim:color;c.lineWidth=Math.max(returning?.8:.55,(returning?4.0:2.7)/(z+.5));
     c.beginPath();
     for(let k=0;k<=6;k++){const q=k*Math.PI/3+twist,x=cx+Math.cos(q)*r,y=cy+Math.sin(q)*r*.87;k===0?c.moveTo(x,y):c.lineTo(x,y);}
     c.closePath();c.stroke();
     c.globalAlpha=a*.18; c.beginPath();c.ellipse(cx,cy,r*.94,r*.81,twist,0,Math.PI*2);c.stroke();
   }
   for(let i=0;i<90;i++){
     const angle=i*2.399963+travel*.7,z=((i*.731+20-distance)%10)+.28;
     const r=span*(.65+(i%7)*.12)/z;
     if(r>span*1.6)continue;
     const dx=Math.cos(angle)*r,dy=Math.sin(angle)*r;
     c.globalAlpha=a*Math.min(.8,.12+1/(z+1));
     c.strokeStyle=root.classList.contains('xmas')?(returning?(u<.42?'#ff9952':'#d7faff'):(travel<.22?'#edfaff':'#ff9933')):(i%4===0?rim:color);c.lineWidth=Math.max(.7,2/z);
     c.beginPath();c.moveTo(cx+dx*.72,cy+dy*.72);c.lineTo(cx+dx,cy+dy);c.stroke();
   }
   c.globalAlpha=1;
 }
 function prepareGather(){
   front.hidden=false;back.hidden=true;side='front';
   front.classList.add('sd-returning');hero.classList.add('sd-breaking','sd-gathering');hero.classList.remove('sd-reassemble');
   hero.style.setProperty('--sd-copy','0');hero.style.setProperty('--sd-dark','1');hero.style.setProperty('--sd-word','0');
   hero.style.setProperty('--sd-gather-opacity','0');front.style.setProperty('--sd-return-chrome','0');
   word.innerHTML='REBUILD<span>.</span>';
   resize();transition.snap=molecularSnapshot();
 }
 function setButtons(disabled){[...reverseBtns,...returnBtns].forEach(b=>b.disabled=disabled);}
 function showSide(which,withAnimation){
   ['scale','shift','bank','copy'].forEach(k=>root.style.removeProperty('--sd-vault-'+k));
   side=which;front.hidden=which!=='front';back.hidden=which!=='back';
   camera.hidden=true;root.classList.remove('sd-camera-active','sd-return-camera');
   hero.classList.remove('sd-breaking','sd-gathering');front.classList.remove('sd-returning');word.innerHTML='REVERSE<span>.</span>';transition=null;setButtons(false);
   status.textContent=which==='front'?'Sweet Lemonade に戻りました':'DISS & DISH. に切り替わりました';
   if(which==='back'){
     if(withAnimation){darkPage.classList.remove('sd-enter-dark');void darkPage.offsetWidth;darkPage.classList.add('sd-enter-dark');}
     returnBtns[0].focus({preventScroll:true});
   }else{
     resize();
     if(withAnimation){hero.classList.remove('sd-reassemble');void hero.offsetWidth;hero.classList.add('sd-reassemble');}
     reverseBtns[0].focus({preventScroll:true});
   }
   window.scrollTo(0,0);
   window.suilemoV12?.sideChanged(which);
 }
 function tick(ts){
   if(transition){
     if(transition.start===null)transition.start=ts;
     const returning=transition.direction==='return';
     const p=clamp((ts-transition.start)/(returning?4500:2650));
     if(returning){
       // Phase 1: 0–0.99 s: depart the dark vault with camera roll and independent parallax.
       if(p<.55){
         const approach=Math.pow(clamp(p/.27),1.7);
         root.style.setProperty('--sd-vault-scale',String(1+approach*1.65));
         root.style.setProperty('--sd-vault-shift',String(-approach*22)+'px');
         root.style.setProperty('--sd-vault-bank',String(-approach*8)+'deg');
         root.style.setProperty('--sd-wall-left',String(-approach*25)+'px');
         root.style.setProperty('--sd-wall-right',String(approach*25)+'px');
         root.style.setProperty('--sd-floor-shift',String(approach*24)+'px');
         root.style.setProperty('--sd-vault-copy',String(1-ease(clamp(p/.15))));
       }else{
         // Switch worlds behind the fully opaque tunnel. Molecules do not move until it has cleared.
         if(front.hidden){prepareGather();window.scrollTo(0,0);}
         const g=clamp((p-.64)/.36),q=.49*(1-ease(g));
         transition.camera=.55*(1-ease(g));transition.bank=-.09*(1-ease(g));
         hero.style.setProperty('--sd-copy',String(ease(clamp((g-.68)/.32))));
         hero.style.setProperty('--sd-dark',String(1-ease(clamp((g-.12)/.68))));
         hero.style.setProperty('--sd-word',String(ease(clamp(g/.18))*(1-ease(clamp((g-.45)/.22)))));
         hero.style.setProperty('--sd-gather-opacity',String(ease(clamp((p-.55)/.09))));
         front.style.setProperty('--sd-return-chrome',String(ease(clamp((g-.48)/.52))));
         collapse(q);
         const alpha=ease(clamp((g-.72)/.28));
         if(alpha>0&&ctx&&!root.classList.contains('xmas')){
           const scale=Math.min(W*.165,73);
           molecule(-phase*.34,W*.16,H*.19,scale*.34,.27*alpha);
           molecule(phase*.47,W*.92,H*.07,scale*.45,.34*alpha);
           molecule(phase*.24+1.2,W*.03,H*.50,scale*.76,.27*alpha);
         }
       }
       // Phase 2: 0.90–2.88 s: accelerate through the existing illuminated tunnel.
       // Phase 3: 2.88–4.50 s: gather independently, after the tunnel has disappeared.
       if(p<.64){camera.hidden=false;passage(p,true);}
       else{camera.hidden=true;}
       if(p>=1){showSide('front',false);last=0;frame=0;sync();return;}
     }else{
       if(p<.60){
         const q=clamp(p/.60);
         transition.camera=.85*ease(clamp((q-.26)/.74));transition.bank=.10*ease(q);
         hero.style.setProperty('--sd-copy',String(1-ease(clamp(q/.16))));
         hero.style.setProperty('--sd-dark',String(ease(clamp((q-.22)/.63))));
         hero.style.setProperty('--sd-word',String(ease(clamp((q-.62)/.18))*(1-ease(clamp((q-.93)/.07)))));
         collapse(q);
       }else{
         if(back.hidden){front.hidden=true;back.hidden=false;side='back';darkPage.classList.remove('sd-enter-dark');}
         const arrival=ease(clamp((p-.60)/.40));
         root.style.setProperty('--sd-vault-scale',String(1+.85*(1-arrival)));
         root.style.setProperty('--sd-vault-shift',String(12*(1-arrival))+'px');
         root.style.setProperty('--sd-vault-copy',String(ease(clamp((p-.76)/.24))));
       }
       passage(p,false);
       if(p>=1){showSide('back',false);last=0;frame=0;return;}
     }
     frame=requestAnimationFrame(tick);return;
   }
   if(!playing||root.classList.contains('xmas')||side!=='front')return;
   if(last)phase+=Math.min((ts-last)/1000,.06)*.65;last=ts;
   draw(phase);frame=requestAnimationFrame(tick);
 }
 function sync(){
   if(!transition){cancelAnimationFrame(frame);last=0;}
   root.classList.toggle('sd-paused',!playing);
   motion.title=root.dataset.siteLang==='en'?(playing?'Pause background':'Play background'):(playing?'背景の動きを停止':'背景の動きを再生');
   motion.setAttribute('aria-label',motion.title);motion.setAttribute('aria-pressed', String(!playing));
   if(!transition&&side==='front'){draw(phase);if(playing&&ctx)frame=requestAnimationFrame(tick);}
 }
 motion.addEventListener('click',()=>{playing=!playing;sync();});
 if(window.ResizeObserver)new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize);
 resize();sync();
 function reverse(){
   if(transition||side!=='front')return;
   if(reduce.matches||!playing||!ctx||!cameraCtx){showSide('back',false);return;}
   cancelAnimationFrame(frame);last=0;
   root.classList.add('sd-camera-active');
   window.scrollTo(0,0);
   hero.style.setProperty('--sd-copy','1');hero.style.setProperty('--sd-dark','0');hero.style.setProperty('--sd-word','0');
   hero.classList.add('sd-breaking');setButtons(true);
   transition={direction:'out',start:null,snap:molecularSnapshot()};
   root.classList.add('sd-camera-active');camera.hidden=false;fitCamera();if(cameraCtx)cameraCtx.clearRect(0,0,CW,CH);
   frame=requestAnimationFrame(tick);
 }
 function returnToFront(){
   if(transition||side!=='back')return;
   if(reduce.matches||!playing||!ctx||!cameraCtx){showSide('front',false);sync();return;}
   cancelAnimationFrame(frame);last=0;
   transition={direction:'return',start:null,snap:null};
   root.classList.add('sd-camera-active','sd-return-camera');camera.hidden=false;
   root.style.setProperty('--sd-vault-bank','0deg');root.style.setProperty('--sd-wall-left','0px');root.style.setProperty('--sd-wall-right','0px');root.style.setProperty('--sd-floor-shift','0px');
   root.style.setProperty('--sd-vault-scale','1');root.style.setProperty('--sd-vault-shift','0px');root.style.setProperty('--sd-vault-copy','1');
   setButtons(true);status.textContent='分子を再構築しています';
   window.scrollTo(0,0);fitCamera();if(cameraCtx)cameraCtx.clearRect(0,0,CW,CH);
   frame=requestAnimationFrame(tick);
 }
 reverseBtns.forEach(btn=>btn.addEventListener('click',reverse));
 returnBtns.forEach(btn=>btn.addEventListener('click',returnToFront));
 root.addEventListener('v12-route',e=>{cancelAnimationFrame(frame);showSide(e.detail.side,false);sync();});
 root.addEventListener('season',sync);
 root.addEventListener('language',sync);
 reduce.addEventListener?.('change',()=>{playing=!reduce.matches;sync()});

})();
