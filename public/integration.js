(function(){
'use strict';
const root=document.getElementById('suilemo-duality-v10');
const entry=root.dataset.entryRoute;
const params=()=>new URL(location.href).searchParams;
let mode=params().get('mode');
if(!['christmas','normal'].includes(mode))mode='auto';
if(entry==='dark'&&params().get('lang')==='en')root.dataset.siteLang=root.lang=document.documentElement.lang='en';
const base=new URL(entry==='ja'?'./':'../',location.href);
const paths={ja:'',en:'en/',dark:'diss-and-dish/'};
const stateFor=(side,lang)=>({suilemoV12:true,side,lang});
const startedSide=entry==='dark'?'back':'front';
let restoring=false, activeSide=startedSide;
const seo=JSON.parse(document.getElementById('v12-seo-config').textContent);
const fallback=JSON.parse(document.getElementById('v12-catalog-fallback').textContent);
const language=()=>root.dataset.siteLang==='en'?'en':'ja';
function renderSEO(route){
 document.querySelectorAll('[data-v12-seo]').forEach(el=>el.remove());
 const template=document.createElement('template');template.innerHTML=seo[route];
 document.head.append(template.content);
}
function target(side,lang){return side==='back'?'dark':lang;}
function saveRoute(side,lang,replace=false){
 activeSide=side;
 document.documentElement.lang=lang;
 const key=target(side,lang), url=new URL(paths[key],base);
 if(mode!=='auto')url.searchParams.set('mode',mode);
 if(side==='back'&&lang==='en')url.searchParams.set('lang','en');
 const next=stateFor(side,lang);
 if(restoring)return;
 if(location.pathname!==url.pathname||location.search!==url.search||history.state?.lang!==lang){
   (replace?history.replaceState:history.pushState).call(history,next,'',url);
 }else history.replaceState(next,'',location.href);
 renderSEO(key);
}
history.replaceState(stateFor(activeSide,language()),'',location.href);
window.suilemoV12={
 sideChanged(side){saveRoute(side,language());afterSwitch(side);},
 languageChanged(){document.documentElement.lang=language();if(!restoring&&!root.classList.contains('sd-camera-active'))saveRoute(activeSide,language(),activeSide==='back');}
};
window.addEventListener('popstate',()=>{
 const sub=location.pathname.slice(base.pathname.length).replace(/index\.html$/,'').replace(/\/$/,'');
 const side=sub==='diss-and-dish'?'back':'front',lang=sub==='en'?'en':(side==='back'&&history.state?.lang==='en'?'en':'ja');
 restoring=true; pending=null; closePanels();
 mode=params().get('mode')||'auto'; season();
 if(language()!==lang)root.querySelector('[data-lang-choice="'+lang+'"]').click();
 document.documentElement.lang=lang;
 root.dispatchEvent(new CustomEvent('v12-route',{detail:{side}}));
 activeSide=side;renderSEO(target(side,lang));
 restoring=false;
});
function youtubeID(value){
 if(typeof value!=='string')return null;
 try{const u=new URL(value);if(u.protocol!=='https:')return null;
 let id=u.hostname==='youtu.be'?u.pathname.split('/')[1]:['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname)?u.searchParams.get('v'):null;
 return /^[\w-]{11}$/.test(id||'')?id:null;
 }catch{return null;}
}
function validate(raw){
 if(!raw||!Array.isArray(raw.songs)||!raw.songs.length||raw.songs.length>100)return false;
 const ids=new Set();
 return raw.songs.every(s=>s&&typeof s.id==='string'&&typeof s.title==='string'&&typeof s.status==='string'&&['GROUP','SOLO'].includes(s.category)&&!ids.has(s.id)&&ids.add(s.id)&&(s.url===null||typeof s.url==='string'));
}
async function loadCatalog(){
 try{
  const aborter=new AbortController();setTimeout(()=>aborter.abort(),12000); const response=await fetch(new URL('music.json',base),{cache:'no-store',signal:aborter.signal});
  if(!response.ok)throw Error('catalog unavailable');
  const json=await response.json();if(!validate(json)||!fallback.songs.every(item=>json.songs.some(s=>s.id===item.id&&(s.side||'front')===(item.side||'front'))))throw Error('invalid catalog');
  return json;
 }catch{return fallback;}
}
window.suilemoCatalog=loadCatalog();
const event=JSON.parse(document.getElementById('event-data').textContent);
window.seasonLines=event.conversation;
const $=q=>root.querySelector(q), all=q=>[...root.querySelectorAll(q)];
const tell=name=>root.dispatchEvent(new Event(name));
const dual=(jp,en)=>'<span data-l10n="ja">'+jp+'</span><span data-l10n="en">'+en+'</span>';
const local=(jp,en)=>language()==='en'?en:jp;
const mobile=$('#mobile'), burger=$('#burger'), talk=$('#conversation'), detail=$('#detail');
const onStage=()=>root.classList.contains('sd-camera-active');
let pending=null, timer, catalog=fallback;
const extras=[
 {id:'sushi',title:'SUSHI-JARO！',url:'https://youtu.be/6hfG7bTAaMc',status:'公開中',side:'back',category:'GROUP'},
 {id:'wara',title:'WARA & PEACE.',url:null,status:'リンク準備中',side:'back',category:'GROUP'}
];
const enTitles={limonene:'Limonene!',fullerene:'Fullerene in Love ♡','shiawase-jigoku':'Happiness Hell Plan',yellow:'Negative Thinking ×2',pink:'♾️',green:'Paipai Star!','merry-santa-cross':'Merry Santa Cross!',sushi:'SUSHI-JARO!'};
const copy={
 'merry-santa-cross':['雪明かりの街を横切る、真っ赤なリボン。暖かな灯りを目印に、3人のサンタが三つの贈り物を届けます。','Red ribbons cross a snow-lit town. Three Santas follow the lights home, carrying three gifts.'],
 yakitori:['聖なる夜。炭火は、消えない。暖簾の向こうで待っていたのは、まさかのクリスマスディナー。','Holy night. The embers still burn. Step through the curtain for a very different Christmas dinner.'],
 yellow:['落ち込んだ日も、マイナスをもう一つ掛けたら？ 鍵盤を駆け上がり、ゲームセンターから宇宙へ。最後のツッコミまでが、私のソロ！','Negative times negative makes…? Race up the keys from the arcade into space. Stay for my punchline!'],
 pink:['無限大って、どこまで行ったら帰ってこられるの？ 水彩の科学絵本を開いて、メビウスの輪に乗ってみよう。','How far into infinity before we come home? Open a watercolor science book and catch a ride on a Möbius strip.'],
 green:['光を浴びた電子は、もっと高いエネルギーの状態へ。これが励起です。では私も……パイパイスターーーー！','Absorbing light can send an electron to a higher energy state. Now, watch me do it. Paipai Staaaar!'],
 wara:['笑いを少々。平和を少々。あなたなら、次にどうする？','A little laughter. A little peace. Your move, Eminem.']
};
const playable=s=>s&&s.status==='公開中'&&youtubeID(s.url);
const song=id=>catalog.songs.concat(extras).find(s=>s.id===id);
const covers=new Set(['merry-santa-cross','yakitori','yellow','pink','green']);
function applyCover(img,s){
 img.onerror=null;img.alt='';img.decoding='async';
 if(!covers.has(s.id)){img.onerror=()=>img.remove();img.src=thumb(s);return}
 img.className='official-frame';
 const id=playable(s);
 const local='art/'+s.id+(s.id==='merry-santa-cross'?'.png':'.webp');
 img.src=local;
 if(!id)return;
 const variants=['maxresdefault','mqdefault','hqdefault'];
 function attempt(){
  if(!variants.length)return;
  const variant=variants.shift(),check=new Image();
  check.referrerPolicy='no-referrer';
  check.onload=()=>{
    if(check.naturalWidth<320)return attempt();
    img.referrerPolicy='no-referrer';
    img.classList.toggle('letterbox',variant==='hqdefault');
    img.onerror=()=>{img.onerror=null;img.classList.remove('letterbox');img.src=local};
    img.src=check.src
  };
  check.onerror=attempt;
  check.src='https://i.ytimg.com/vi/'+id+'/'+variant+'.jpg'
 }
 attempt()
}
function thumb(s){
 const id=playable(s);
 if(s.id==='sushi')return 'art/asset3.webp';
 if(s.id==='wara')return 'art/asset4.webp';
 if(id)return 'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg';
 return copy[s.id]?'art/'+s.id+(s.id==='merry-santa-cross'?'.png':'.webp'):null;
}
function closeMenu(){mobile.hidden=true;burger.setAttribute('aria-expanded','false')}
function closePanels(){closeMenu();all('dialog[open]').forEach(d=>d.close())}
function afterSwitch(side){
 root.classList.toggle('dark',side==='back');root.classList.toggle('light',side==='front');
 const id=pending;pending=null;
 if(id&&(song(id)?.side||'front')===side)showDetail(song(id));
}
function isChristmas(config,forced,now){
 if(forced==='normal'||forced==='christmas')return forced==='christmas';
 const start=Date.parse(config.proposedWindow.startInclusive),end=Date.parse(config.proposedWindow.endExclusive);
 return config.enabled===true&&Number.isFinite(start)&&Number.isFinite(end)&&now>=start&&now<end;
}
function season(){
 clearTimeout(timer);
 const now=Date.now(),x=isChristmas(event,mode,now),changed=x!==root.classList.contains('xmas');
 root.classList.toggle('xmas',x);
 if(changed){tell('season');render(catalog)}
 if(mode==='auto'&&event.enabled){
  const next=Object.values(event.proposedWindow).map(Date.parse).filter(v=>v>now);
  if(next.length)timer=setTimeout(season,Math.min(2147483647,Math.min(...next)-now+10));
 }
}
window.addEventListener('pageshow',season);document.addEventListener('visibilitychange',()=>{if(!document.hidden)season()});
$('.event').onclick=()=>{
 if(onStage())return;
 closeMenu();mode=root.classList.contains('xmas')?'normal':'christmas';season();saveRoute(activeSide,language());window.scrollTo(0,0)
};
function markLang(){
 all('.sd-lang').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.langChoice===language())));
 $('.guide img').alt=local('右手を挙げるレモンの女の子','The girl in the lemon hat raises her right hand');
 tell('language')
}
all('.sd-lang').forEach(btn=>btn.onclick=()=>{
 if(onStage()&&!restoring)return;
 root.lang=root.dataset.siteLang=btn.dataset.langChoice;markLang();closeMenu();window.suilemoV12.languageChanged()
});
$('.switch-lang').onclick=()=>$('[data-lang-choice="'+local('en','ja')+'"]').click();
burger.onclick=()=>{mobile.hidden=!mobile.hidden;burger.setAttribute('aria-expanded',String(!mobile.hidden))};
document.addEventListener('click',ev=>{if(!ev.target.closest('.nav'))closeMenu()});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')closeMenu()});
all('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d)d.close()});
});
all('[data-go]').forEach(b=>b.onclick=()=>{
 closeMenu();const el=b.dataset.go==='home'?root:$('#'+b.dataset.go);
 el.scrollIntoView({block:'start',behavior:root.classList.contains('sd-paused')?'auto':'smooth'})
});
all('[data-talk]').forEach(b=>b.onclick=()=>{
 closeMenu();talk.showModal();root.dispatchEvent(new CustomEvent('start-talk',{detail:b.dataset.talk}));
});
function heading(s){
 const label=document.createElement('span');
 for(let lang of ['ja','en']){
 const el=document.createElement('span');el.dataset.l10n=lang;
 el.textContent=lang==='en'?enTitles[s.id]||s.title:s.title;label.append(el)}
 return label
}
function showDetail(s){
 if(!s)return;
 const box=$('.detail-content'),blurb=copy[s.id];
 box.replaceChildren();
 if(thumb(s)){
 const cover=document.createElement('img');applyCover(cover,s);box.append(cover);
 if(['wara','sushi'].includes(s.id))cover.className='square'
 }
 const body=document.createElement('section');body.innerHTML='<small>SWEET LEMONADE　/　'+(s.side==='back'?'DISS & DISH.':s.category)+'</small>';
 const name=document.createElement('h2');name.id='track-title';name.append(heading(s));body.append(name);
 if(blurb){const p=document.createElement('p');p.innerHTML=dual(...blurb);body.append(p)}
 if(playable(s))body.append(window.siteSongAction(s));
 else {const state=document.createElement('b');state.innerHTML=dual('MVリンク準備中','MV link coming soon');body.append(state)}
 box.append(body);detail.showModal()
}
function visit(s){
 if(!s||onStage())return;
 if(talk.open)talk.close();
 if((s.side||'front')===activeSide)return showDetail(s);
 pending=s.id;$(activeSide==='front'?'.sd-reverse':'.sd-return').click()
}
function action(s,compact=false){
 const id=playable(s),el=document.createElement(id?'a':'button');
 if(id){el.href='https://youtu.be/'+id;el.target='_blank';el.rel='noopener noreferrer'}
 else el.onclick=()=>visit(s);
 if(compact){el.className='action';el.innerHTML=id?dual('MVを見る','Watch MV'):dual('曲紹介','Details')}
 return el
}
window.siteSongAction=s=>action(s,true);
function record(s){
 const link=action(s), image=thumb(s),id=playable(s);
 link.className='record '+(id?'live':'info')+' t-'+s.id;link.dataset.songId=s.id;link.dataset.group=s.category;
 const pic=document.createElement('div');pic.className='cover';
 const label=document.createElement('span');label.className='cover-type';label.setAttribute('aria-hidden','true');label.append(heading(s));pic.append(label);
 if(image){
 const img=document.createElement('img');applyCover(img,s);pic.append(img)
 }
 const tag=document.createElement('span');tag.className='tag';tag.textContent=s.category==='SOLO'?s.id.toUpperCase():(s.side==='back'?'DISS & DISH.':s.category);if(!covers.has(s.id))pic.append(tag);
 const cap=document.createElement('div');cap.className='caption';
 const title=document.createElement('h3');title.append(heading(s));
 const btn=document.createElement('span');btn.className='action';
 btn.innerHTML=id?dual('MVを見る','Watch MV'):dual('曲紹介','Details');
 cap.append(title,btn);link.append(pic,cap);return link
}
function filter(v){
 all('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.filter===v)));
 all('#sd-f-music .record').forEach(el=>el.hidden=v!=='all'&&v!==el.dataset.group)
}
all('[data-filter]').forEach(b=>b.onclick=()=>filter(b.dataset.filter));
function render(json){
 catalog=json;
 const front=$('#sd-f-music'),back=$('#sd-b-music');
 front.replaceChildren();back.replaceChildren();
 const songs=json.songs.slice().sort((a,b)=>root.classList.contains('xmas')?Number(b.id===event.front)-Number(a.id===event.front):Number(b.category==='SOLO')-Number(a.category==='SOLO'));
 for(const s of songs.concat(extras))(s.side==='back'?back:front).append(record(s));
 filter($('[data-filter][aria-pressed="true"]').dataset.filter);
 all('[data-feature]').forEach(el=>{
  const s=song(el.dataset.feature);
  const image=el.querySelector('img');if(image&&s)applyCover(image,s);
  if(el.closest('.solo-picks')){
   el.lastChild.textContent=playable(s)?'▶ '+s.id.toUpperCase():s.id.toUpperCase();
   const note=el.parentElement.previousElementSibling;
   const count=json.songs.filter(r=>r.category==='SOLO'&&playable(r)).length;
   if(count)note.innerHTML=dual('ソロMV '+count+'曲公開中',count+' solo MVs available');
   else note.innerHTML=dual('12月26日 20:30（日本時間）公開予定','Dec 26 · 20:30 JST');
  }
  el.onclick=()=>{if(playable(s))window.open('https://youtu.be/'+playable(s),'_blank','noopener,noreferrer');else visit(s)}
 })
}
for(const area of all('.embers')){
 for(let i=0;i<68;i++){
  const dot=document.createElement('i');dot.style.cssText='left:'+((i*39.23)%100)+'%;--speed:'+(5+i%9)+'s;--delay:-'+(i*.787%12)+'s;--d:'+(1+i%4)+'px';if(area.classList.contains('frost')&&(i*39.23)%100<50)dot.className='snow';area.append(dot)
 }
}
season();markLang();render(fallback);
let refreshing=false;
async function refreshCatalog(){
 if(refreshing||document.hidden||onStage())return;
 refreshing=true;
 try{
 window.suilemoCatalog=loadCatalog();
 const data=await window.suilemoCatalog;
 if(JSON.stringify(data)!==JSON.stringify(catalog)){
  if(onStage())return;
  closePanels();render(data);
 }
 }finally{refreshing=false}
}
window.suilemoCatalog.then(data=>{if(JSON.stringify(data)!==JSON.stringify(fallback))render(data)});

setInterval(()=>{refreshCatalog()},60000);
window.addEventListener('pageshow',e=>{if(e.persisted)refreshCatalog()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshCatalog()});
})();
