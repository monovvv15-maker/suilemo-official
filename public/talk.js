
/* SUILEMO TALK V12: curated dialogue, no user text sent to a server. */
(function(){
'use strict';
const root=document.getElementById('suilemo-talk-v10');
if(!root)return;
const stream=document.getElementById('talk-stream-v10'),options=document.getElementById('talk-options-v10'),typing=document.getElementById('talk-typing-v10'),result=document.getElementById('talk-result-v10');
const entry=document.getElementById('talk-entry-v10'),chat=document.getElementById('talk-chat-v10'),enter=document.getElementById('talk-enter-v10');
enter.addEventListener('click',()=>{entry.hidden=true;chat.hidden=false;options.querySelector('button')?.focus({preventScroll:true})});
const intro={
 mood:{labels:['ちょっとへこんでる？','無限大ってなに？','恋の話、聞きたい！'],songs:['yellow','pink','fullerene'],replies:[['yellow','今日はちょっと考えすぎちゃって……。'],['pink','何か話そうか♡']]},
 science:{labels:['電子の話を聞きたい','化学実験はどう？','レモンって何の香り？'],songs:['green','hell','lim'],replies:[['green','ちょうど研究の話をしていました。'],['yellow','私にも分かる話にしてよ！']]},
 curious:{labels:['とびきり面白い話は？','恋って化学なの？','マイナスをプラスにして！'],songs:['pink','fullerene','yellow'],replies:[['pink','うん、面白いこといっぱいあるよ♡'],['green','どの話から始めましょうか。']]}
};
const stories={
 yellow:{title:'マイナス思考×2',catalog:'yellow',lines:[['yellow','マジへこむ……。'],['green','マイナスにマイナスを掛けると？'],['yellow','プラスに決まってるでしょ！'],['pink','じゃあ、もうプラスだね。'],['yellow','……あれ？'],['yellow','どんだけーーーっ！！']]},
 pink:{title:'♾️',catalog:'pink',lines:[['pink','ねえ、無限大ってどこまで続くの？'],['green','終わりがないということですね。'],['pink','じゃあ、答えを見つけるまで何年かかるの？'],['yellow','そんなの問題によるでしょ！'],['pink','フェルマーーー！！！'],['yellow','人の名前叫んだだけじゃん！！'],['green','ちなみに最終定理の証明には約350年かかりました。'],['pink','……まだ考えてたんだね♡']]},
 green:{title:'パイパイスター！',catalog:'green',lines:[['green','電子が励起されました。'],['yellow','で、どうなるの？'],['green','パイパイスターーーッ！！！'],['yellow','ええええっ！？'],['pink','うん。']]},
 lim:{title:'リモネン！',catalog:'limonene',lines:[['green','このレモンにはリモネンが含まれています。'],['pink','じゃあ恋の成分も入ってる？'],['yellow','入ってないわ！']]},
 fullerene:{title:'恋する♡フラーレン',catalog:'fullerene',lines:[['pink','同じ炭素なのに、違うカタチなんだよね。'],['yellow','そうそう！'],['pink','じゃあ性格が違っても仲良くできるね。'],['green','……それ、いい答えですね。']]},
 hell:{title:'幸せ地獄計画開始方',catalog:'shiawase-jigoku',lines:[['green','オルト、メタ、パラ。どれにします？'],['pink','全部ください。'],['yellow','ラーメン屋じゃないよ！']]}
};
const introEN={
 mood:{labels:['Feeling a little down?','What is infinity?','Tell me about love!'],songs:['yellow','pink','fullerene'],replies:[['yellow','I have been overthinking today...'],['pink','Want to talk? ♡']]},
 science:{labels:['Tell me about electrons','How are the experiments?','What gives lemons their scent?'],songs:['green','hell','lim'],replies:[['green','We were just discussing research.'],['yellow','Make it something I can understand!']]},
 curious:{labels:['What is your funniest story?','Is love chemistry?','Turn negatives into positives!'],songs:['pink','fullerene','yellow'],replies:[['pink','Sure, lots of funny things! ♡'],['green','Where shall we begin?']]}
};
const storiesEN={
 yellow:{title:'Negative Thinking ×2 (マイナス思考×2)',catalog:'yellow',lines:[['yellow','I am really down...'],['green','What happens when you multiply two negatives?'],['yellow','Positive, obviously!'],['pink','Then you are already positive.'],['yellow','...Wait, what?'],['yellow','SERIOUSLY?!']]},
 pink:{title:'♾️',catalog:'pink',lines:[['pink','Hey, how far does infinity go?'],['green','It means there is no end.'],['pink','How many years to find the answer, then?'],['yellow','That depends on the problem!'],['pink','FERMAT!!!'],['yellow','You just shouted a name!'],['green','It took about 350 years to prove his last theorem.'],['pink','...Still thinking, huh? ♡']]},
 green:{title:'Paipai Star! (パイパイスター！)',catalog:'green',lines:[['green','The electron is excited.'],['yellow','So what happens?'],['green','PAIPAI STAR!!!'],['yellow','WHAAAT?!'],['pink','Yep.']]},
 lim:{title:'Limonene! (リモネン！)',catalog:'limonene',lines:[['green','This lemon contains limonene.'],['pink','Does it contain love too?'],['yellow','Of course not!']]},
 fullerene:{title:'Fullerene in Love ♡ (恋する♡フラーレン)',catalog:'fullerene',lines:[['pink','Same carbon, different shapes, right?'],['yellow','Exactly!'],['pink','Then different personalities can get along too.'],['green','...That is a good answer.']]},
 hell:{title:'Happiness Hell Plan (幸せ地獄計画開始方)',catalog:'shiawase-jigoku',lines:[['green','Ortho, meta or para. Which one?'],['pink','All of them, please.'],['yellow','This is not a ramen shop!']]}
};
let english=document.getElementById('suilemo-duality-v10').dataset.siteLang==='en';
const T=(ja,en)=>english?en:ja;
const faces={yellow:'🟡',pink:'🩷',green:'🟢',you:'あなた'};
let generation=0,busy=false,round=0;
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const choose=a=>a[Math.floor(Math.random()*a.length)];
function message(who,value){
 const item=document.createElement('div');item.className='talk-msg '+who+(value.includes('ーーー')?' shout':'');
 const face=document.createElement('span');face.className='talk-face';face.textContent=who==='you'?'':faces[who];
 const bubble=document.createElement('span');bubble.className='talk-bubble';bubble.textContent=value;
 item.append(face,bubble);stream.append(item);stream.scrollTop=stream.scrollHeight;
 if(who==='you'){const read=document.createElement('div');read.className='talk-read';read.textContent=choose(english?['Read ♡ 2','Read 2','Read ♡']:['既読 ♡ 2','既読 2','既読 ♡']);stream.append(read)}
}
function setChoices(choices,callback){
 options.replaceChildren();
 choices.forEach((label,i)=>{const button=document.createElement('button');button.type='button';button.textContent=label;button.addEventListener('click',()=>callback(i));options.append(button)});
}
async function sequence(lines,token){
 for(let i=0;i<lines.length;i++){
  if(token!==generation)return;
  const [who,value]=lines[i];
  typing.textContent=faces[who]+T(' 入力中…',' typing…');
  const wait=who==='yellow'?450+Math.random()*550:who==='pink'?700+Math.random()*800:850+Math.random()*950;
  await pause(wait);
  if(token!==generation)return;
  typing.textContent='';message(who,value);
  await pause(220);
 }
}
function startIntro(k,label){
 const token=++generation;busy=true;round++;result.hidden=true;result.replaceChildren();options.replaceChildren();
 document.getElementById('talk-welcome-v10')?.remove();
 message('you',label);
 (async()=>{
  const choices=english?introEN:intro;const lines=choices[k].replies.slice();
  // A small natural variation without changing approved punchlines.
  if(Math.random()<.22)lines.push(['yellow',T('あ、今の返信、ちょっと焦った！','Oh, I panicked a little there!')]);
  await sequence(lines,token);
  if(token!==generation)return;
  busy=false;setChoices(choices[k].labels,i=>startSong(choices[k].songs[i],choices[k].labels[i]));
 })();
}
async function showSongLink(story,token){
 if(token!==generation)return;
 const p=document.createElement('p');p.textContent=T('この話、曲にもなってるよ。','There is a song about this story.');
 const title=document.createElement('strong');title.textContent=story.title;
 result.replaceChildren(p,title);
 const line=document.createElement('div');line.style.marginTop='10px';
 const json=await window.suilemoCatalog; if(token!==generation)return;
 const s=Array.isArray(json.songs)?json.songs.find(x=>x.id===story.catalog):null;
 if(s)line.append(window.siteSongAction(s));
 result.append(line);
 const restart=document.createElement('button');restart.type='button';restart.className='talk-restart';restart.textContent=T('別のお話をする','Choose another story');restart.addEventListener('click',reset);
 result.append(restart);result.hidden=false;
}
function startSong(key,label){
 const token=++generation;busy=true;options.replaceChildren();result.hidden=true;
 message('you',label);
 (async()=>{const story=(english?storiesEN:stories)[key];await sequence(story.lines,token);if(token!==generation)return;busy=false;await showSongLink(story,token)})();
}
function reset(){
 ++generation;busy=false;stream.replaceChildren();typing.textContent='';result.hidden=true;result.replaceChildren();
 const welcome=document.createElement('p');welcome.className='talk-welcome';welcome.id='talk-welcome-v10';welcome.textContent=T('何か送ってみてね。','Send us a message!');stream.append(welcome);
 const labels=english?['How are you?','What are you researching?','Tell me something funny!']:['最近どう？','何か研究してる？','何か面白い話して！'];if(site.classList.contains('xmas'))labels.push(T('クリスマスは何食べる？','Christmas dinner?'));
 setChoices(labels,i=>{if(i===3)return seasonalTalk();const keys=['mood','science','curious'];startIntro(keys[i],labels[i])});
}
options.querySelectorAll('[data-intro]').forEach(button=>button.addEventListener('click',()=>startIntro(button.dataset.intro,button.textContent.trim().replace(/➤/g,'').trim())));
const site=document.getElementById('suilemo-duality-v10');
async function seasonalTalk(){
 const token=++generation;options.replaceChildren();stream.replaceChildren();result.hidden=true;
 await sequence(window.seasonLines.map(l=>[l[0],l[english?2:1]]),token);
 if(token!==generation)return;
 const b=document.createElement('button');b.className='ne';b.innerHTML='<img alt="" src="art/asset2.webp">'+T('ねっ！','Right?');
 b.onclick=reset;options.append(b);
}
reset();
site.addEventListener('season',reset);
site.addEventListener('start-talk',e=>{reset();enter.click();if(e.detail==='holiday')seasonalTalk();else if(e.detail)startSong(e.detail,T('ソロ曲の話、聞かせて！','Tell me about your solo!'))});
if(site)site.querySelectorAll('.sd-lang').forEach(b=>b.addEventListener('click',()=>{
 const next=b.dataset.langChoice==='en';if(next===english)return;
 english=next;reset();
}));
})();
