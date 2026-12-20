import {createHash} from 'node:crypto';
// Keyless read-only adapter: channel feed plus oEmbed, no paid API or cron.
const decode=s=>s.replace(/&(?:lt|gt|amp|apos|quot|#\d+|#x[0-9a-f]+);/gi,e=>{
 const t=e.slice(1,-1);if(t[0]==='#'){const v=t[1].toLowerCase()==='x'?parseInt(t.slice(2),16):Number(t.slice(1));return v<=0x10ffff?String.fromCodePoint(v):''}
 return ({lt:'<',gt:'>',amp:'&',apos:"'",quot:'"'})[t]??e;
});
const tag=(s,k)=>decode((s.match(new RegExp('<'+k+'(?:\\s[^>]*)?>([^<]*)</'+k+'>'))||[])[1]||'');
const norm=s=>s.replaceAll('♾','∞').replaceAll('\uFE0F','').trim();
const titleMatch=(actual,want)=>norm(actual)===norm(want)||norm(actual).startsWith(norm(want)+' /');
const idOf=s=>new URL(s.url).pathname.slice(1);
export async function releaseCatalog(schedule,base,now=Date.now(),fetcher=fetch,diagnostic=false){
 const result=structuredClone(base);
 const active=schedule.songs.filter(s=>!s.hold&&s.publishAt&&now>=Date.parse(s.publishAt));
 const status={method:'YouTube public channel Atom feed + anonymous oEmbed',checkedAt:new Date(now).toISOString(),due:active.length,confirmed:[],hold:schedule.songs.filter(s=>s.hold).map(s=>s.id),feed:'not-due'};
 if(!active.length&&!diagnostic)return {catalog:result,status};
 const channel=schedule.channelId;
 const request=async(url)=>{const ac=new AbortController();const timer=setTimeout(()=>ac.abort(),12000);try{
 const r=await fetcher(url,{signal:ac.signal,redirect:'error',headers:{accept:'application/atom+xml, application/json, text/xml'}});
 if(!r.ok)throw Error('HTTP '+r.status);
 const t=await r.text();if(t.length>500000)throw Error('oversized');return t;
 }finally{clearTimeout(timer)}};
 try{
 const xml=await request('https://www.youtube.com/feeds/videos.xml?channel_id='+channel);
 if(!xml.includes('<feed ')||!xml.includes('</feed>')||![channel,channel.slice(2)].includes(tag(xml.split('<entry>')[0],'yt:channelId')))throw Error('invalid channel feed');
 const entries=Array.from(xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g),m=>m[1]);
 status.feed='ok';status.referenceInFeed=entries.some(e=>tag(e,'yt:videoId')===schedule.referencePublishedVideo&&tag(e,'yt:channelId')===channel);
 await Promise.all(active.map(async s=>{
 const id=entries.map(e=>tag(e,'yt:videoId')).find(v=>/^[A-Za-z0-9_-]{11}$/.test(v)&&createHash('sha256').update(v).digest('hex')===s.hash);if(!id)return;
 const entry=entries.find(e=>tag(e,'yt:videoId')===id&&tag(e,'yt:channelId')===channel&&titleMatch(tag(e,'title'),s.title));
 if(!entry)return;
 const stamp=Date.parse(tag(entry,'published'));if(!Number.isFinite(stamp)||stamp>now)return;
 try{
 const o=JSON.parse(await request('https://www.youtube.com/oembed?url='+encodeURIComponent('https://www.youtube.com/watch?v='+id)+'&format=json'));
 if(o.provider_name!=='YouTube'||o.type!=='video'||o.author_url!==schedule.authorUrl||!titleMatch(o.title,s.title))return;
 const row=result.songs.find(x=>x.id===s.id&&x.title===s.title&&x.url===null);
 if(row){row.status='公開中';row.url='https://youtu.be/'+id;status.confirmed.push(s.id)}
 }catch{}
 }));
 }catch(e){status.feed='unavailable';status.reason=String(e.message).slice(0,100)}
 status.confirmed.sort();
 return {catalog:result,status}
}
