(()=>{'use strict';
if(window.__MIO_NETEASE_DESKTOP_BRIDGE_LOADED__)return;
window.__MIO_NETEASE_DESKTOP_BRIDGE_LOADED__=true;
const ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18.5V5.8l11-2.3v12.1"/><circle cx="7" cy="18" r="2.5"/><circle cx="17" cy="15.5" r="2.5"/><path d="M15 6.5c2.2.2 4 1.4 5 3.3"/></svg>';
let appView=null,previousView=null,previousOverflow='';
const getFrame=()=>appView?.querySelector('iframe')||null;
function close(){if(!appView||!appView.classList.contains('on'))return;document.documentElement.classList.remove('mio-ne-open');appView.classList.remove('on');appView.hidden=true;document.querySelectorAll('.view').forEach(v=>v.classList.remove('on'));if(previousView&&previousView.isConnected)previousView.classList.add('on');else document.getElementById('v-home')?.classList.add('on');document.documentElement.style.overflow=previousOverflow;previousView=null}
const NE_BG={dark:'#111114',light:'#f2f2f7'};
const neTheme=()=>{try{return localStorage.getItem('mio-netease-theme')==='light'?'light':'dark'}catch(_){return'dark'}};
function applyNeBg(t){const c=NE_BG[t]||NE_BG.dark;if(appView){appView.style.setProperty('background',c,'important');const f=getFrame();if(f)f.style.background=c}}
function installNeStyle(){if(document.getElementById('mio-netease-shell-style'))return;const st=document.createElement('style');st.id='mio-netease-shell-style';st.textContent='@keyframes mioNeIn{from{transform:translateY(28px);opacity:0}to{transform:none;opacity:1}}#v-netease.on{animation:mioNeIn .22s ease-out}html.mio-ne-open body>*:not(#v-netease),html.mio-ne-open body>*:not(#v-netease) *{animation-play-state:paused!important}';document.head.appendChild(st)}
function ensureView(){if(appView)return;installNeStyle();const bg=NE_BG[neTheme()];appView=document.createElement('section');appView.id='v-netease';appView.className='view';appView.setAttribute('aria-label','网易云音乐');appView.style.cssText='position:fixed!important;inset:0!important;z-index:2147483000!important;box-sizing:border-box!important;margin:0!important;padding:0!important;width:100vw!important;max-width:none!important;height:100dvh!important;min-height:0!important;overflow:hidden!important;background:'+bg+'!important;align-items:stretch!important;justify-content:stretch!important';const frame=document.createElement('iframe');frame.title='网易云音乐';frame.src=location.origin+'/netease/';frame.allow='autoplay; encrypted-media; fullscreen';frame.allowFullscreen=true;frame.setAttribute('referrerpolicy','strict-origin-when-cross-origin');frame.style.cssText='display:block;flex:1 1 auto;width:100%!important;max-width:none!important;min-width:0!important;height:100%!important;min-height:0;border:0;background:'+bg;appView.hidden=true;appView.appendChild(frame);document.body.appendChild(appView)}
function open(){ensureView();if(appView.classList.contains('on'))return;applyNeBg(neTheme());document.documentElement.classList.add('mio-ne-open');previousView=document.querySelector('.view.on');previousOverflow=document.documentElement.style.overflow;document.querySelectorAll('.view').forEach(v=>v.classList.remove('on'));appView.hidden=false;appView.classList.add('on');document.documentElement.style.overflow='hidden';try{getFrame()?.contentWindow?.focus()}catch(_){}}
function install(){const grid=document.querySelector('#desktop-widgets');if(!grid||grid.querySelector('[data-go="netease"]'))return;const b=document.createElement('button');b.type='button';b.className='app home-app';b.dataset.go='netease';b.setAttribute('aria-label','打开网易云音乐');b.innerHTML='<i class="diary-icon">'+ICON+'</i><span>网易云</span>';const music=grid.querySelector('[data-go="music"]');if(music)music.insertAdjacentElement('afterend',b);else grid.appendChild(b)}
function installChatPicker(){
 const send=document.getElementById('send'),ta=document.getElementById('ta');
 if(!send||!ta||document.getElementById('mio-netease-chat-pick'))return;
 const button=document.createElement('button');button.type='button';button.id='mio-netease-chat-pick';button.textContent='点歌';button.title='在网易云搜索歌曲并加入播放队列';button.style.cssText='margin-right:6px;padding:7px 11px;border:1px solid #555;border-radius:9px;background:#202027;color:#f2f2f5;font-size:12px;white-space:nowrap;flex:0 0 auto';
 const dialog=document.createElement('dialog');dialog.id='mio-netease-chat-dialog';dialog.style.cssText='width:min(440px,calc(100vw - 28px));max-height:78vh;padding:16px;border:1px solid #45454e;border-radius:16px;background:#15151b;color:#f4f4f6;box-shadow:0 18px 60px #0009';
 const head=document.createElement('div');head.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px';
 const title=document.createElement('b');title.textContent='网易云点歌';
 const close=document.createElement('button');close.type='button';close.textContent='关闭';close.style.cssText='border:1px solid #444;border-radius:8px;padding:5px 9px;background:#25252c;color:#eee';
 head.append(title,close);
 const form=document.createElement('form');form.style.cssText='display:flex;gap:7px;margin-bottom:10px';
 const input=document.createElement('input');input.type='search';input.placeholder='输入歌名或歌手';input.autocomplete='off';input.style.cssText='min-width:0;flex:1;padding:10px;border:1px solid #45454e;border-radius:9px;background:#202027;color:#fff';
 const submit=document.createElement('button');submit.type='submit';submit.textContent='搜索';submit.style.cssText='padding:8px 13px;border:0;border-radius:9px;background:#eee;color:#111';
 form.append(input,submit);
 const status=document.createElement('p');status.textContent='搜索后可直接播放，或加入当前播放队列。';status.style.cssText='margin:6px 0 10px;color:#aaa;font-size:12px';
 const results=document.createElement('div');results.style.cssText='display:grid;gap:8px;overflow:auto;max-height:52vh';
 dialog.append(head,form,status,results);document.body.append(dialog);
 let request=0,requestTimer=null;
 function runSearch(){const query=input.value.trim();if(!query)return;clearTimeout(requestTimer);const requestId=String(++request);status.textContent='正在搜索…';results.replaceChildren();open();const frame=getFrame();const sendRequest=()=>{if(requestId!==String(request))return;frame?.contentWindow?.postMessage({type:'mio-netease-chat-search',requestId,query},location.origin);requestTimer=setTimeout(()=>{if(requestId===String(request)){status.textContent='搜索超时，请检查网络后重试';results.replaceChildren()}},18000)};try{if(frame?.contentDocument?.readyState==='complete')sendRequest();else frame?.addEventListener('load',()=>setTimeout(sendRequest,100),{once:true})}catch{frame?.addEventListener('load',()=>setTimeout(sendRequest,100),{once:true})}}
 form.addEventListener('submit',e=>{e.preventDefault();runSearch()});close.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{request++;clearTimeout(requestTimer);requestTimer=null});button.addEventListener('click',()=>{dialog.showModal();input.focus()});
 function render(data){clearTimeout(requestTimer);if(data.error){status.textContent=data.error;return}const list=data.results||[];status.textContent=list.length?'找到 '+list.length+' 首歌曲':'没有找到相关歌曲';results.replaceChildren();for(const song of list){const row=document.createElement('div');row.style.cssText='display:grid;grid-template-columns:42px minmax(0,1fr);gap:9px;align-items:center;padding:8px;border:1px solid #34343b;border-radius:11px;background:#1d1d24';const cover=document.createElement('img');cover.src=song.cover||'';cover.alt='';cover.style.cssText='width:42px;height:42px;border-radius:7px;object-fit:cover;background:#303039';cover.onerror=()=>cover.removeAttribute('src');const body=document.createElement('div');body.style.cssText='min-width:0;display:grid;gap:4px';const name=document.createElement('b');name.textContent=song.name;name.style.cssText='font-size:13px;overflow-wrap:anywhere';const artist=document.createElement('small');artist.textContent=song.artist;artist.style.cssText='font-size:11px;color:#aaa';const actions=document.createElement('div');actions.style.cssText='display:flex;gap:5px;flex-wrap:wrap;margin-top:3px';for(const [action,label] of [['play','播放'],['enqueue','加入队列'],['next','下一首播放']]){const btn=document.createElement('button');btn.type='button';btn.textContent=label;btn.style.cssText='padding:5px 8px;border:1px solid #4a4a53;border-radius:999px;background:#292930;color:#eee;font-size:11px';btn.addEventListener('click',()=>{dialog.close();sendPlayerAction(song,action)});actions.append(btn)}body.append(name,artist,actions);row.append(cover,body);results.append(row)}}
 window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==getFrame()?.contentWindow)return;const d=e.data||{};if(d.type==='mio-netease-chat-search-result'&&String(d.requestId)===String(request))render(d)});
 const parent=send.parentElement;if(parent)parent.insertBefore(button,send);
}
function parseCard(text){const s=String(text||'');const lines=s.split(/\r?\n/);if(lines[0]!=='【网易云歌曲卡片】')return null;const get=k=>{const line=lines.find(x=>x.startsWith(k+'：'));return line?line.slice(k.length+1).trim():''};const id=get('网易云ID');if(!/^[0-9]+$/.test(id))return null;return{id,name:get('歌曲')||'未知歌曲',artist:get('歌手')||'未知歌手',position:get('播放位置'),lyric:get('当前歌词'),cover:get('封面')}}
function decorateCards(){const root=document.getElementById('msgs');if(!root)return;root.querySelectorAll('.r .m').forEach(el=>{if(el.dataset.mioNeteaseCard==='1')return;const data=parseCard(el.textContent);if(!data)return;el.dataset.mioNeteaseCard='1';el.classList.add('mio-netease-card-host');el.textContent='';const card=document.createElement('div');card.className='mio-netease-card';const cover=document.createElement('img');cover.className='mio-netease-cover';cover.alt='';if(data.cover)cover.src=data.cover;cover.onerror=()=>{cover.removeAttribute('src');cover.classList.add('is-empty')};const body=document.createElement('div');body.className='mio-netease-card-body';const eyebrow=document.createElement('small');eyebrow.textContent='NETEASE MUSIC · 分享歌曲';const title=document.createElement('b');title.textContent=data.name;const artist=document.createElement('span');artist.textContent=data.artist;const meta=document.createElement('small');meta.textContent='播放至 '+(data.position||'0:00');body.append(eyebrow,title,artist,meta);card.append(cover,body);if(data.lyric){const lyric=document.createElement('p');lyric.className='mio-netease-lyric';lyric.textContent='“'+data.lyric+'”';card.append(lyric)}const actions=document.createElement('div');actions.className='mio-netease-actions';[['play','播放'],['enqueue','加入队列'],['next','下一首播放']].forEach(([action,label])=>{const btn=document.createElement('button');btn.type='button';btn.dataset.mioNeteaseAction=action;btn.textContent=label;actions.append(btn)});card.append(actions);el.append(card);el.dataset.mioNeteaseTrack=JSON.stringify(data)})}
function installCardBridge(){if(document.getElementById('mio-netease-card-style'))return;const style=document.createElement('style');style.id='mio-netease-card-style';style.textContent='.mio-netease-card-host{display:block!important;max-width:min(320px,76vw)!important;padding:0!important;background:transparent!important;border:0!important;box-shadow:none!important;overflow:visible!important}.mio-netease-card{display:grid;grid-template-columns:58px minmax(0,1fr);gap:9px;padding:10px;border:1px solid #34343b;border-radius:14px;background:#19191f;color:#f2f2f5;max-width:320px;text-align:left}.mio-netease-cover{width:58px;height:58px;object-fit:cover;border-radius:9px;background:#303039}.mio-netease-cover.is-empty{background:linear-gradient(135deg,#34343b,#17171b)}.mio-netease-card-body{min-width:0;display:flex;flex-direction:column;gap:3px;justify-content:center}.mio-netease-card-body small{font-size:10px;color:#a4a4ad}.mio-netease-card-body b{font-size:14px;overflow-wrap:anywhere}.mio-netease-card-body span{font-size:12px;color:#c4c4cc}.mio-netease-lyric{grid-column:1/-1;margin:0;color:#c9c9d0;font-size:12px;line-height:1.5}.mio-netease-actions{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap}.mio-netease-actions button{border:1px solid #45454e;border-radius:999px;background:#24242b;color:#f3f3f5;padding:5px 9px;font-size:11px}.mio-netease-actions button:active{background:#3a3a45}.mio-recommend-song-card{display:grid;gap:5px;margin:8px 0 10px 10px;padding:10px;max-width:min(320px,76vw);border:1px solid #3b3b44;border-radius:12px;background:#17171d;color:#f2f2f5;font-size:12px}.mio-recommend-song-card>small{color:#a7a7b0;font-size:10px}.mio-recommend-song-card>b{font-size:14px}.mio-recommend-song-card>span{color:#bdbdc6}.mio-recommend-song-card button{border:1px solid #484851;border-radius:999px;background:#292930;color:#eee;padding:5px 9px;font-size:11px}.mio-recommend-results{display:grid;gap:7px}.mio-recommend-result{display:grid;gap:4px;padding:8px;border:1px solid #34343c;border-radius:9px}.mio-recommend-result small{color:#aaa}.mio-recommend-actions{display:flex;gap:5px;flex-wrap:wrap}';document.head.append(style)}
function sendPlayerAction(track,action){open();const frame=getFrame();if(!frame)return;const send=()=>frame.contentWindow?.postMessage({type:'mio-netease-card-action',action,track},location.origin);try{if(frame.contentDocument?.readyState==='complete')send();else frame.addEventListener('load',()=>setTimeout(send,80),{once:true})}catch{frame.addEventListener('load',()=>setTimeout(send,80),{once:true})}}
document.addEventListener('click',e=>{const b=e.target.closest('#desktop-widgets [data-go="netease"]');if(!b)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();open()},true);

let activeMioChatId=null;let mioFeedbackSeq=0,mioChatSendSeq=0;
document.addEventListener('click',e=>{const target=e.target.closest('[data-chat]');if(!target)return;if(e.isTrusted)mioChatSendSeq++;activeMioChatId=String(target.dataset.chat||'');const bar=document.getElementById('mio-netease-live-status');if(bar&&bar.dataset.pid!==activeMioChatId)bar.remove();const frame=getFrame();if(frame?.contentWindow)frame.contentWindow.postMessage({type:'mio-netease-request-playback-state',pid:activeMioChatId},location.origin)},true);
function sendCompanionChatText(pid,message,ask=false){
 const contactId=String(pid||''),text=String(message||'').slice(0,4000);if(!contactId||!text)return;
 const requestSeq=++mioChatSendSeq;
 activeMioChatId=contactId;
 const trigger=document.createElement('button');trigger.type='button';trigger.dataset.chat=contactId;trigger.style.display='none';document.body.appendChild(trigger);trigger.click();trigger.remove();
 setTimeout(()=>{
  if(requestSeq!==mioChatSendSeq||activeMioChatId!==contactId)return;
  const input=document.getElementById('ta'),send=document.getElementById('send');if(!input||!send)return;
  input.value=text;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();
  if(ask){send.click();setTimeout(()=>{if(requestSeq===mioChatSendSeq&&activeMioChatId===contactId)send.click()},350)}
 },220);
}
function renderCompanionPlaybackState(data){
 const root=document.getElementById('msgs');if(!root||!data?.pid||!data.track)return;if(!activeMioChatId||String(data.pid)!==activeMioChatId)return;
 let bar=document.getElementById('mio-netease-live-status');
 if(!bar){bar=document.createElement('section');bar.id='mio-netease-live-status';bar.style.cssText='display:flex;align-items:center;gap:10px;margin:8px 10px;padding:9px 11px;border:1px solid #34343b;border-radius:12px;background:#18181e;color:#f1f1f4;font-size:12px';root.insertAdjacentElement('beforebegin',bar)}
 bar.dataset.pid=String(data.pid);bar.dataset.track=JSON.stringify(data.track);
 bar.replaceChildren();
 const cover=document.createElement('img');cover.alt='';cover.src=data.track.cover||'';cover.style.cssText='width:38px;height:38px;flex:0 0 38px;object-fit:cover;border-radius:7px;background:#303039';cover.onerror=()=>cover.removeAttribute('src');
 const info=document.createElement('div');info.style.cssText='display:grid;gap:3px;min-width:0;flex:1';
 const label=document.createElement('small');label.textContent=(data.track.playing?'正在一起听':'一起听 · 已暂停')+' · '+String(data.contactName||'联系人');label.style.cssText='color:#a8a8b1;font-size:10px';
 const title=document.createElement('b');title.textContent=String(data.track.name||'未知歌曲');title.style.cssText='overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px';
 const sub=document.createElement('span');sub.textContent=String(data.track.artist||'未知歌手')+' · '+String(data.track.position||'0:00')+(data.track.duration?' / '+data.track.duration:'');sub.style.cssText='color:#bdbdc6;font-size:11px';
 info.append(label,title,sub);
 const ask=document.createElement('button');ask.type='button';ask.textContent='聊聊这首';ask.style.cssText='flex:0 0 auto;padding:6px 9px;border:1px solid #484851;border-radius:999px;background:#292930;color:#eee;font-size:11px';
 ask.addEventListener('click',()=>sendCompanionChatText(data.pid,'【一起听 · 当前播放】\\n歌曲：'+String(data.track.name||'未知歌曲')+'\\n歌手：'+String(data.track.artist||'未知歌手')+'\\n播放位置：'+String(data.track.position||'0:00')+'\\n请结合你的性格和我们的聊天关系，像平时聊天一样聊聊这首歌，或问问我为什么选它。不要假装听到了音频，只根据这些歌曲信息回应。',true));
 bar.append(cover,info,ask);
}
window.addEventListener('message',e=>{if(appView&&e.source===getFrame()?.contentWindow&&e.origin===location.origin&&e.data?.type==='mio-netease-close')close();if(appView&&e.source===getFrame()?.contentWindow&&e.origin===location.origin&&e.data?.type==='mio-netease-theme')applyNeBg(e.data.theme==='light'?'light':'dark')});
/* 空闲时先把播放器在后台加载好，点开网易云时不用再等 */
(window.requestIdleCallback||(f=>setTimeout(f,4000)))(()=>{try{ensureView()}catch(_){}},{timeout:8000});
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==getFrame()?.contentWindow)return;
 const d=e.data||{};
 if(d.type==='mio-netease-playback-clear'){document.getElementById('mio-netease-live-status')?.remove();return}if(d.type==='mio-netease-playback-state'){renderCompanionPlaybackState(d);return}
 if(!['mio-netease-share-track','mio-netease-ask-companion'].includes(d.type)||!d.pid)return;
 sendCompanionChatText(d.pid,d.message,d.type==='mio-netease-ask-companion');
});


let mioRecommendSearchSeq=0;
function extractRecommendedSong(text){
 const source=String(text||'').replace(/\r/g,'');
 const titleMatch=source.match(/(?:^|\n)\s*(?:[-*•]\s*)?(?:推荐歌曲|歌曲名|歌名)\s*[：:]\s*[《「『]?([^》」』\n]{1,80})[》」』]?\s*(?=\n|$)/i);
 const artistMatch=source.match(/(?:^|\n)\s*(?:[-*•]\s*)?(?:歌手|演唱者|艺人)\s*[：:]\s*([^\n，,。；;]{1,80})/i);
 if(titleMatch&&artistMatch){
  const title=titleMatch[1].trim().replace(/[《》「」『』"]/g,'');
  const artist=artistMatch[1].trim();
  if(title&&artist&&!/(不确定|未知|暂无|无)/i.test(title)&&!/(不确定|未知|暂无|无)/i.test(artist))return {title,artist,query:title+' '+artist};
 }
 const bracket=source.match(/《([^》\n]{1,80})》/);
 const singer=source.match(/(?:歌手|演唱者|由)\s*[：:]\s*([^\n，,。；;]{1,80})/);
 if(bracket&&singer){const title=bracket[1].trim(),artist=singer[1].trim();if(title&&artist&&!/(不确定|未知|暂无|无)/i.test(title)&&!/(不确定|未知|暂无|无)/i.test(artist))return {title,artist,query:title+' '+artist}}
 return null;
}
function installRecommendSongCards(){
 const root=document.getElementById('msgs');if(!root)return;
 root.querySelectorAll('.l .m,.left .m,[data-message-role="assistant"] .m,[data-role="assistant"] .m').forEach(el=>{
  const parsed=extractRecommendedSong(el.textContent||''),signature=parsed?parsed.query:'';
  if(el.dataset.mioRecommendSignature===signature)return;
  el.parentElement?.querySelectorAll(':scope > .mio-recommend-song-card').forEach(x=>x.remove());
  el.dataset.mioRecommendSignature=signature;if(!parsed)return;
  const card=document.createElement('section');card.className='mio-recommend-song-card';card.dataset.pid=String(activeMioChatId||'');
  const label=document.createElement('small');label.textContent='检测到角色推荐的歌曲';
  const title=document.createElement('b');title.textContent=parsed.title;
  const artist=document.createElement('span');artist.textContent='歌手：'+parsed.artist;
  const search=document.createElement('button');search.type='button';search.textContent='在网易云查找';
  const status=document.createElement('small');status.className='mio-recommend-status';status.textContent='核对候选版本后再播放';
  const results=document.createElement('div');results.className='mio-recommend-results';
  search.addEventListener('click',()=>{
   const ownerPid=card.dataset.pid;
   if(!ownerPid||activeMioChatId!==ownerPid){status.textContent='请切回这条推荐所属的聊天后再查找';return}
   const frame=getFrame();if(!frame){status.textContent='播放器尚未准备好';return}
   const requestId='recommend-'+(++mioRecommendSearchSeq);
   status.textContent='正在网易云搜索…';results.replaceChildren();search.disabled=true;open();
   const send=()=>frame.contentWindow?.postMessage({type:'mio-netease-chat-search',requestId,query:parsed.query},location.origin);
   try{if(frame.contentDocument?.readyState==='complete')send();else frame.addEventListener('load',()=>setTimeout(send,100),{once:true})}
   catch{frame.addEventListener('load',()=>setTimeout(send,100),{once:true})}
   card.dataset.mioRecommendRequest=requestId;
  });
  card.append(label,title,artist,search,status,results);el.insertAdjacentElement('afterend',card);
 });
}
function renderRecommendSearchResult(data){
 const card=[...document.querySelectorAll('.mio-recommend-song-card')].find(x=>x.dataset.mioRecommendRequest===String(data.requestId));
 if(!card)return;
 const status=card.querySelector('.mio-recommend-status'),results=card.querySelector('.mio-recommend-results'),search=card.querySelector('button');
 if(!card.dataset.pid||activeMioChatId!==card.dataset.pid){if(search)search.disabled=false;delete card.dataset.mioRecommendRequest;if(status)status.textContent='聊天已切换，请切回原联系人后重新查找';return}
 if(search)search.disabled=false;
 if(data.error){status.textContent='搜索失败：'+String(data.error);return}
 const items=Array.isArray(data.results)?data.results:[];
 status.textContent=items.length?'找到 '+items.length+' 个候选，请确认版本':'没有搜到匹配歌曲';results.replaceChildren();
 items.forEach(song=>{
  const row=document.createElement('div');row.className='mio-recommend-result';
  const name=document.createElement('b');name.textContent=song.name||'未知歌曲';
  const artist=document.createElement('small');artist.textContent=song.artist||'未知歌手';
  const actions=document.createElement('div');actions.className='mio-recommend-actions';
  [['enqueue','稍后试听'],['next','下一首播放'],['play','播放']].forEach(([action,label])=>{
   const btn=document.createElement('button');btn.type='button';btn.textContent=label;
   btn.addEventListener('click',()=>{const ownerPid=card.dataset.pid;if(!ownerPid||activeMioChatId!==ownerPid){status.textContent='请切回这条推荐所属的聊天后再操作';return}const frame=getFrame();if(frame?.contentWindow)frame.contentWindow.postMessage({type:'mio-netease-role-recommendation-picked',pid:ownerPid,track:song},location.origin);sendPlayerAction(song,action)});actions.append(btn);
  });
  [['playlist','加入 TA 歌单'],['like','我喜欢'],['avoid','不喜欢'],['wish','加入点歌心愿']].forEach(([action,label])=>{
   const btn=document.createElement('button');btn.type='button';btn.textContent=label;
   btn.addEventListener('click',()=>{const ownerPid=card.dataset.pid;const frame=getFrame();if(!ownerPid||activeMioChatId!==ownerPid){status.textContent='请切回这条推荐所属的聊天后再保存';return}if(!frame?.contentWindow)return;const requestId='feedback-'+(++mioFeedbackSeq);btn.disabled=true;btn.dataset.feedbackRequest=requestId;btn.dataset.feedbackLabel=label;btn.textContent='保存中…';frame.contentWindow.postMessage({type:'mio-netease-role-song-feedback',pid:ownerPid,requestId,action,track:song},location.origin);setTimeout(()=>{if(btn.dataset.feedbackRequest===requestId){delete btn.dataset.feedbackRequest;btn.disabled=false;btn.textContent='未收到保存结果，点击重试'}},8000)});actions.append(btn);
  });
  row.append(name,artist,actions);results.append(row);
 });
}

const chat=document.getElementById('msgs');if(chat){installCardBridge();let chatEnhancementQueued=false;const scheduleChatEnhancements=()=>{if(chatEnhancementQueued)return;chatEnhancementQueued=true;requestAnimationFrame(()=>{chatEnhancementQueued=false;decorateCards();installRecommendSongCards()})};new MutationObserver(scheduleChatEnhancements).observe(chat,{childList:true,subtree:true});decorateCards();installRecommendSongCards();window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==getFrame()?.contentWindow)return;const d=e.data||{};if(d.type==='mio-netease-chat-search-result'&&String(d.requestId).startsWith('recommend-'))renderRecommendSearchResult(d);if(d.type==='mio-netease-role-song-feedback-result'){const btn=[...document.querySelectorAll('[data-feedback-request]')].find(x=>x.dataset.feedbackRequest===String(d.requestId));if(!btn)return;delete btn.dataset.feedbackRequest;btn.disabled=!!d.success;btn.textContent=d.success?(d.message||'已保存'):(d.message||'保存失败，点击重试');if(!d.success){btn.classList.add('mio-feedback-failed');btn.addEventListener('click',()=>btn.classList.remove('mio-feedback-failed'),{once:true})}}});chat.addEventListener('click',e=>{const b=e.target.closest('[data-mio-netease-action]');if(!b)return;e.preventDefault();e.stopPropagation();const host=b.closest('[data-mio-netease-track]');if(!host)return;let track;try{track=JSON.parse(host.dataset.mioNeteaseTrack||'{}')}catch{return}sendPlayerAction(track,b.dataset.mioNeteaseAction)},true)}
window.addEventListener('keydown',e=>{if(e.key!=='Escape'||!appView||!appView.classList.contains('on'))return;const dialog=document.getElementById('mio-netease-chat-dialog');if(dialog?.open)return;close()});
function containsLateMioControls(node){if(node.nodeType!==1)return false;return node.matches?.('#desktop-widgets,#send,#ta')||!!node.querySelector?.('#desktop-widgets,#send,#ta')}
function installLateMioControls(records){let needsInstall=false;for(const record of records){if(record.target?.closest?.('#desktop-widgets')||record.target?.id==='desktop-widgets'){needsInstall=true;break}for(const node of record.addedNodes){if(containsLateMioControls(node)){needsInstall=true;break}}if(needsInstall)break}if(!needsInstall)return;install();installChatPicker()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{install();installChatPicker()},{once:true});else{install();installChatPicker()}
new MutationObserver(installLateMioControls).observe(document.documentElement,{childList:true,subtree:true});
})();