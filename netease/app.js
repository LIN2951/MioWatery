(()=>{'use strict';
const $=id=>document.getElementById(id), store=window.localStorage, session=window.sessionStorage;
const API_DEFAULT='https://api-enhanced-ubrb.vercel.app';
const savedApi=store.getItem('mio_netease_api')||'';
const apiSetting=(!savedApi||savedApi==='/api/netease'||savedApi.endsWith('/api/netease')||savedApi.includes('mio-watery-phoney'))?API_DEFAULT:savedApi;
if(apiSetting!==savedApi)store.setItem('mio_netease_api',apiSetting);
let apiBase=apiSetting.replace(/\/$/,''), sessionCookie=session.getItem('mio_netease_cookie')||'', searchType=1, current=null, queue=[], queueIndex=-1, mode=0, qrTimer=null, qrKey='', lyrics=[], sleepTimer=null, userId=0, localMap=new Map(), songMap=new Map(), activeLyricIndex=-1, queueLoop=false, freeCheckBusy=false;
const audio=$('audio');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const imgFallback='data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"%3E%3Crect width="80" height="80" rx="12" fill="%232b2931"/%3E%3Ctext x="40" y="53" text-anchor="middle" fill="%23c9a9e8" font-size="38"%3E♪%3C/text%3E%3C/svg%3E';
function notify(msg){$('qrStatus').textContent=msg}
async function api(path,opts={}){
 if(!apiBase)throw Error('请先设置网易云 API 服务地址');
 const url=new URL(apiBase+path);
 const isQrRoute=/\/login\/qr\/(?:key|create|check)(?:\?|$)/.test(path);
 const requestOptions={credentials:'omit',...opts,headers:{'Content-Type':'application/json',...(opts.headers||{})}};
 if(sessionCookie&&!isQrRoute&&!/\/logout(?:\?|$)/.test(path)){
  // Keep the account credential out of the URL and server access logs.
  url.searchParams.set('timestamp',String(Date.now()));
  requestOptions.method='POST';
  requestOptions.body=JSON.stringify({cookie:sessionCookie});
 }
 let res;
 try{res=await fetch(url.toString(),requestOptions)}catch(e){throw Error('无法连接网易云 API：请确认 '+apiBase+' 可访问并允许跨域请求（CORS）')}
 if(!res.ok)throw Error('网易云 API 请求失败：HTTP '+res.status);
 const data=await res.json();
 const code=Number(data.code??data.data?.code);
 if(code&&![200,800,801,802,803].includes(code))throw Error(data.message||data.msg||'接口暂不可用');
 return data;
}
function rows(id,items,kind='song'){const root=$(id);if(!items?.length){root.innerHTML='<div class="empty">暂时没有内容</div>';return}if(kind!=='playlist')items.forEach(x=>{if(x?.id!=null)songMap.set(String(x.id),x)});root.innerHTML=items.map((x,i)=>kind==='playlist'?'<button class="playlist-card" data-playlist="'+esc(x.id)+'"><img src="'+esc(x.coverImgUrl||x.picUrl||imgFallback)+'"><span>'+esc(x.name)+'</span></button>':'<div class="track"><span class="num">'+(i+1)+'</span><img class="cover-sm" src="'+esc(x.al?.picUrl||x.album?.picUrl||x.cover||imgFallback)+'" onerror="this.src=\''+imgFallback+'\'"><div class="meta"><b>'+esc(x.name||x.title)+'</b><small>'+esc((x.ar||x.artists||[]).map(a=>a.name).join(' / ')||x.artist||'未知歌手')+'</small></div><button data-add="'+esc(x.id)+'" title="加入队列">＋</button><button data-song="'+esc(x.id)+'" title="播放">▶</button></div>').join('')}
function show(view){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+view));document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t.dataset.view===view))}
async function search(q){
 if(!q.trim())return;
 const d=await api('/cloudsearch?keywords='+encodeURIComponent(q)+'&type='+searchType+'&limit=30');
 const result=d.result||d, items=searchType===1?result.songs:searchType===1000?result.playlists:searchType===10?result.albums:result.artists;
 if(searchType===1){rows('searchResults',items);return}
 if(searchType===1000){rows('searchResults',items,'playlist');return}
 const root=$('searchResults');
 if(!items?.length){root.innerHTML='<div class="empty">没有找到相关内容</div>';return}
 root.innerHTML=items.map((x,i)=>{
  const isAlbum=searchType===10, title=x.name||'未命名', sub=isAlbum?(x.artist?.name||x.artists?.map(a=>a.name).join(' / ')||'专辑'):(x.alias?.join(' / ')||'歌手');
  return '<button class="track entity-track" data-entity="'+(isAlbum?'album':'artist')+'" data-id="'+esc(x.id)+'"><span class="num">'+(i+1)+'</span><img class="cover-sm" src="'+esc(x.picUrl||x.blurPicUrl||imgFallback)+'" onerror="this.src=\''+imgFallback+'\'"><span class="meta"><b>'+esc(title)+'</b><small>'+esc(sub)+'</small></span><span>查看</span></button>';
 }).join('');
}
async function openEntity(type,id){
 try{
  let tracks=[];
  if(type==='album'){
   const d=await api('/album?id='+encodeURIComponent(id)), album=d.album||d;tracks=d.songs||[];
   $('playlistHero').innerHTML='<img src="'+esc(album.picUrl||imgFallback)+'"><div><h2>'+esc(album.name||'专辑')+'</h2><p>'+esc(album.artist?.name||'')+'</p><small>专辑歌曲</small></div>';
  }else{
   let d;try{d=await api('/artist/songs?id='+encodeURIComponent(id)+'&order=hot&limit=100&offset=0');if(!d.songs?.length)d=await api('/artist/top/song?id='+encodeURIComponent(id))}catch{d=await api('/artist/top/song?id='+encodeURIComponent(id))}const artist=d.artist||{};tracks=d.songs||[];
   $('playlistHero').innerHTML='<img src="'+esc(artist.picUrl||imgFallback)+'"><div><h2>'+esc(artist.name||'歌手')+'</h2><p>热门歌曲</p></div>';
  }
  rows('playlistTracks',tracks);
  queueLoop=false;$('listLoopBtn').textContent='歌单循环';
  $('playAll').onclick=()=>{queue=tracks;queueIndex=0;queueLoop=type==='artist';$('listLoopBtn').textContent=queueLoop?'歌单循环中':'歌单循环';if(queue[0])startSong(queue[0])};
  show('playlist');
 }catch(e){alert('内容加载失败：'+e.message)}
}
async function playSong(id,list){try{if(localMap.has(String(id))){const local=localMap.get(String(id));queue=list||[local];queueIndex=Math.max(0,queue.findIndex(x=>String(x.id)===String(id)));return startSong(local)}let d=await api('/song/detail?ids='+encodeURIComponent(id));let song=d.songs?.[0]||d.data?.[0];if(!song)throw Error('未找到歌曲信息');if(list?.length){queue=list;queueIndex=list.findIndex(x=>String(x.id)===String(id));if(queueIndex<0)queueIndex=0}else{queue=[song];queueIndex=0}await startSong(song)}catch(e){alert(e.message)}}
async function startSong(song){try{current=song;$('nowTitle').textContent=song.name;$('nowArtist').textContent=(song.ar||song.artists||[]).map(x=>x.name).join(' / ');$('cover').src=song.al?.picUrl||song.album?.picUrl||imgFallback;if(song.localUrl){audio.src=song.localUrl}else{let quality=$('quality').value;let d=await api('/song/url/v1?id='+song.id+'&level='+quality);let item=d.data?.[0]||d.data?.data?.[0];if(!item?.url)throw Error('这首歌暂时无法播放，可能受版权或会员限制');audio.src=item.url}await audio.play();$('playToggle').textContent='Ⅱ';if(!song.localUrl){let recent=JSON.parse(store.getItem('mio_netease_recent')||'[]').filter(x=>String(x.id)!==String(song.id));recent.unshift(song);store.setItem('mio_netease_recent',JSON.stringify(recent.slice(0,100)));renderRecent();loadLyrics(song.id)}const stats=JSON.parse(store.getItem('mio_netease_stats')||'{}');stats[song.id]=(stats[song.id]||0)+1;store.setItem('mio_netease_stats',JSON.stringify(stats));renderFrequent()}catch(e){alert(e.message)}}
function fmt(n){if(!Number.isFinite(n))return'0:00';return Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')}
async function loadLyrics(id){activeLyricIndex=-1;try{const d=await api('/lyric?id='+id);const raw=d.lrc?.lyric||d.yrc?.lyric||'',translated=d.tlyric?.lyric||'';const parse=s=>s.split('\n').flatMap(line=>{const m=line.match(/^\[(\d+):(\d+(?:\.\d+)?)\](.*)$/);return m?[{time:+m[1]*60+ +m[2],text:m[3].trim()}]:[]});const trans=parse(translated);lyrics=parse(raw).map(x=>({...x,translation:trans.filter(t=>Math.abs(t.time-x.time)<0.08).map(t=>t.text).join('')}));if(!lyrics.length){$('lyricContent').innerHTML='<div class="empty">这首歌暂时没有可显示的歌词</div>';return}renderLyricLines()}catch{lyrics=[];$('lyricContent').innerHTML='<div class="empty">歌词暂时加载失败</div>'}}
function renderLyricLines(){$('lyricContent').innerHTML=lyrics.map((x,i)=>'<p class="lyric-line" data-lyric="'+i+'">'+esc(x.text||'♪')+(x.translation?'<small>'+esc(x.translation)+'</small>':'')+'</p>').join('')}
function updateLyricPosition(){if(!lyrics.length||!$('view-song-detail').classList.contains('active'))return;let t=audio.currentTime,idx=-1;for(let i=0;i<lyrics.length;i++){if(lyrics[i].time<=t)idx=i;else break}if(idx!==activeLyricIndex){activeLyricIndex=idx;document.querySelectorAll('.lyric-line.active').forEach(x=>x.classList.remove('active'));const el=$('lyricContent').querySelector('[data-lyric="'+idx+'"]');if(el){el.classList.add('active');el.scrollIntoView({block:'center',behavior:'auto'})}}}
function openSongDetail(){if(!current)return;const song=current;$('detailCover').src=song.al?.picUrl||song.album?.picUrl||imgFallback;$('detailTitle').textContent=song.name||'歌曲详情';$('detailArtist').textContent=(song.ar||song.artists||[]).map(x=>x.name).join(' / ')||song.artist||'未知歌手';$('detailAlbum').textContent=song.al?.name||song.album?.name||'';show('song-detail');updateLyricPosition()}
async function loadFreeSongs(seed=[]){if(freeCheckBusy)return;freeCheckBusy=true;const root=$('freeList');try{let candidates=[...seed,...recentSongs()];if(!candidates.length){const d=await api('/top/song?type=0');candidates=d.data||[]}let unique=[...new Map(candidates.filter(x=>x?.id&&Number(x.fee)===0).map(x=>[String(x.id),x])).values()].slice(0,12);if(!unique.length){try{const fallback=await api('/top/song?type=0');candidates=fallback.data||[];unique=[...new Map(candidates.filter(x=>x?.id&&Number(x.fee)===0).map(x=>[String(x.id),x])).values()].slice(0,12)}catch{}}if(!unique.length){root.innerHTML='<div class="empty">暂时没有筛选到明确标记为免费歌曲的曲目</div>';return}const checks=await Promise.all(unique.map(async song=>{try{const d=await api('/song/url/v1?id='+song.id+'&level=standard');const item=d.data?.[0];return item?.url&&!item.freeTrialInfo?song:null}catch{return null}}));const free=checks.filter(Boolean);rows('freeList',free);if(!free.length)root.innerHTML='<div class="empty">当前候选歌曲没有可确认的免费播放地址，请稍后刷新</div>'}catch(e){root.innerHTML='<div class="empty">免费歌曲筛选暂不可用：'+esc(e.message)+'</div>'}finally{freeCheckBusy=false}}
function renderRecent(){rows('recentList',recentSongs());renderFrequent()}
async function loadHome(){const results=await Promise.allSettled([api('/recommend/songs'),api('/personalized?limit=12'),api('/toplist')]);if(results[0].status==='fulfilled'){const d=results[0].value,daily=d.data?.dailySongs||d.data?.songs||[];rows('dailyList',daily);loadFreeSongs(daily)}else $('dailyList').innerHTML='<div class="empty">推荐暂不可用：'+esc(results[0].reason?.message||'请稍后重试')+'</div>';if(results[1].status==='fulfilled'){const d=results[1].value;rows('recommendList',d.result||d.recommend||[],'playlist')}if(results[2].status==='fulfilled'){const d=results[2].value;const list=(d.list||[]).slice(0,8).map(x=>({id:x.id,name:x.name,al:{picUrl:x.coverImgUrl},ar:[{name:'排行榜'}]}));rows('chartsList',list)}}
async function openPlaylist(id){try{let d=await api('/playlist/detail?id='+id);let p=d.playlist;if(!p)throw Error('歌单加载失败');$('playlistHero').innerHTML='<img src="'+esc(p.coverImgUrl||imgFallback)+'"><div><h2>'+esc(p.name)+'</h2><p>'+esc(p.description||'')+'</p><small>'+esc(p.trackCount||'')+' 首歌曲</small></div>';let tracks=p.tracks||[];if(!tracks.length&&p.trackIds?.length){let ids=p.trackIds.slice(0,300).map(x=>x.id).join(',');let t=await api('/song/detail?ids='+ids);tracks=t.songs||[]}rows('playlistTracks',tracks);queueLoop=false;$('listLoopBtn').textContent='歌单循环';$('playAll').onclick=()=>{queue=tracks;queueIndex=0;queueLoop=true;$('listLoopBtn').textContent='歌单循环中';if(queue[0])startSong(queue[0])};show('playlist')}catch(e){alert(e.message)}}
async function loginQr(){clearInterval(qrTimer);$('qrImage').textContent='正在生成二维码…';try{let k=await api('/login/qr/key?timestamp='+Date.now());qrKey=k.data?.unikey||k.unikey;if(!qrKey)throw Error('无法生成登录二维码');let q=await api('/login/qr/create?key='+encodeURIComponent(qrKey)+'&qrimg=true&timestamp='+Date.now());let url=q.data?.qrimg||q.data?.qrurl;if(url?.startsWith('data:'))$('qrImage').innerHTML='<img alt="网易云登录二维码" src="'+url+'">';else if(url)$('qrImage').innerHTML='<img alt="网易云登录二维码" src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&data='+encodeURIComponent(url)+'">';else throw Error('二维码图片生成失败');notify('请使用网易云音乐 App 扫码');qrTimer=setInterval(checkQr,2500)}catch(e){$('qrImage').textContent=e.message;notify('请检查 API 服务地址及登录接口')}}
async function checkQr(){try{let d=await api('/login/qr/check?key='+encodeURIComponent(qrKey)+'&timestamp='+Date.now());let code=Number(d.code||d.data?.code);if(code===803){clearInterval(qrTimer);sessionCookie=d.cookie||d.data?.cookie||d.data?.data?.cookie||'';if(sessionCookie){session.setItem('mio_netease_cookie',sessionCookie);notify('登录成功，正在同步账号')}else notify('扫码已确认，但服务未返回登录凭证；请检查 API 版本');$('loginDialog').close();if(sessionCookie)await loadAccount()}else if(code===800){clearInterval(qrTimer);notify('二维码已过期，请刷新')}else if(code===802)notify('已扫码，请在手机上确认');else if(code===801)notify('等待扫码…')}catch(e){notify(e.message)}}
async function loadAccount(){try{let d=await api('/login/status');let profile=d.data?.profile||d.data?.account||d.profile;userId=profile?.userId||profile?.user_id||d.data?.account?.id||0;if(profile){$('accountBtn').textContent=profile.nickname||'已登录';$('profile').innerHTML='<div class="disc">♪</div><div><b>'+esc(profile.nickname||'网易云用户')+'</b><p>网易云音乐账号已连接</p></div>'}await syncPlaylists()}catch(e){$('profile').innerHTML='<div class="disc">♪</div><div><b>账号状态暂不可用</b><p>'+esc(e.message)+'</p></div>'}}
async function syncPlaylists(){try{let d=await api('/user/playlist?uid='+encodeURIComponent(userId||0)+'&limit=100');let list=d.playlist||d.data?.playlist||[];rows('libraryList',list,'playlist');if(!list.length)$('libraryList').innerHTML='<div class="empty">暂未获取到歌单</div>'}catch(e){$('libraryList').innerHTML='<div class="empty">歌单同步失败：'+esc(e.message)+'</div>'}}
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>show(t.dataset.view));
document.addEventListener('click',e=>{let entity=e.target.closest('[data-entity]');if(entity)openEntity(entity.dataset.entity,entity.dataset.id);let s=e.target.closest('[data-song]');if(s){const listRoot=s.closest('.track-list');const buttons=listRoot?[...listRoot.querySelectorAll('[data-song]')]:[s];const nextQueue=buttons.map(b=>songMap.get(String(b.dataset.song))).filter(Boolean);if(nextQueue.length){queue=nextQueue;queueIndex=Math.max(0,buttons.indexOf(s))}const selected=songMap.get(String(s.dataset.song));if(selected)startSong(selected);else playSong(s.dataset.song,queue)}let a=e.target.closest('[data-add]');if(a){let id=a.dataset.add;api('/song/detail?ids='+id).then(d=>{let song=d.songs?.[0];if(song)queue.push(song)}).catch(()=>{})}let p=e.target.closest('[data-playlist]');if(p)openPlaylist(p.dataset.playlist)});
$('searchForm').onsubmit=e=>{e.preventDefault();search($('searchInput').value).catch(x=>alert(x.message))};
document.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>{searchType=+b.dataset.type;document.querySelectorAll('[data-type]').forEach(x=>x.classList.toggle('active',x===b));if($('searchInput').value)search($('searchInput').value)});
$('heroLogin').onclick=$('accountBtn').onclick=()=>{$('loginDialog').showModal();loginQr()};$('refreshQr').onclick=loginQr;
$('refreshDaily').onclick=loadHome;$('refreshFree').onclick=()=>loadFreeSongs(recentSongs());$('loadPlaylists').onclick=loadHome;$('syncLibrary').onclick=syncPlaylists;
$('showFavorites').onclick=async()=>{try{if(!userId)throw Error('请先登录并同步账号');let d=await api('/likelist?uid='+userId);let ids=(d.ids||[]).slice(0,500);if(!ids.length){rows('libraryList',[]);return}let detail=await api('/song/detail?ids='+ids.join(','));rows('libraryList',detail.songs||[])}catch(e){alert(e.message)}};
$('showCloud').onclick=async()=>{try{let d=await api('/user/cloud?limit=100');rows('libraryList',d.data?.map(x=>x.simpleSong)||[])}catch(e){alert(e.message)}};
$('privateFm').onclick=async()=>{try{let d=await api('/personal_fm');let songs=d.data||d;queue=songs;queueIndex=0;rows('dailyList',songs);if(songs[0])startSong(songs[0])}catch(e){alert('私人 FM 暂不可用：'+e.message)}};
$('localMusicBtn').onclick=()=>$('localFiles').click();
$('localFiles').onchange=e=>{const files=[...e.target.files||[]];const songs=files.map((file,i)=>{const id='local-'+Date.now()+'-'+i;const song={id,name:file.name.replace(/\.[^.]+$/,''),ar:[{name:'本地文件'}],localUrl:URL.createObjectURL(file)};localMap.set(String(id),song);return song});rows('libraryList',songs);queue=songs;queueIndex=-1};
$('frequentBtn').onclick=$('openFrequent').onclick=()=>{const stats=JSON.parse(store.getItem('mio_netease_stats')||'{}');const ids=frequentSongs().map(x=>x[0]);const recent=recentSongs();const songs=ids.map(id=>recent.find(x=>String(x.id)===String(id))).filter(Boolean).map(x=>({...x,playCount:stats[x.id]||0}));rows('libraryList',songs);show('library')};
$('statsBtn').onclick=async()=>{try{const stats=JSON.parse(store.getItem('mio_netease_stats')||'{}');const ids=Object.keys(stats).filter(id=>!String(id).startsWith('local-')).sort((a,b)=>stats[b]-stats[a]).slice(0,50);if(!ids.length){rows('libraryList',[]);return}const d=await api('/song/detail?ids='+ids.join(','));const songs=(d.songs||[]).map(x=>({...x,name:x.name+' · 播放 '+stats[x.id]+' 次'}));rows('libraryList',songs)}catch(e){alert(e.message)}};
$('logoutBtn').onclick=()=>{sessionCookie='';session.removeItem('mio_netease_cookie');userId=0;$('accountBtn').textContent='未登录';$('profile').innerHTML='<div class="disc">♪</div><div><b>尚未登录</b><p>已退出当前账号</p></div>';rows('libraryList',[])};
$('volume').oninput=()=>{audio.volume=+$('volume').value};$('playToggle').onclick=()=>{if(audio.paused)audio.play();else audio.pause();$('playToggle').textContent=audio.paused?'▶':'Ⅱ'};
audio.onended=()=>{if(mode===2){audio.currentTime=0;audio.play();return}if(mode===1&&queue.length>1){let n;do{n=Math.floor(Math.random()*queue.length)}while(n===queueIndex);queueIndex=n}else queueIndex++;if(queueIndex>=queue.length){if(mode===0&&!queueLoop)return;queueIndex=0}if(queue[queueIndex])startSong(queue[queueIndex])};
$('prevTrack').onclick=()=>{if(!queue.length)return;queueIndex=(queueIndex-1+queue.length)%queue.length;startSong(queue[queueIndex])};
$('nextTrack').onclick=()=>{if(!queue.length)return;if(mode===1&&queue.length>1){let n;do{n=Math.floor(Math.random()*queue.length)}while(n===queueIndex);queueIndex=n}else queueIndex=(queueIndex+1)%queue.length;startSong(queue[queueIndex])};
audio.ontimeupdate=()=>{$('currentTime').textContent=fmt(audio.currentTime);$('duration').textContent=fmt(audio.duration);if(audio.duration)$('seek').value=audio.currentTime/audio.duration*1000;updateLyricPosition()};
$('seek').oninput=()=>{if(audio.duration)audio.currentTime=audio.duration*$('seek').value/1000};
$('modeBtn').onclick=()=>{mode=(mode+1)%3;$('modeBtn').textContent=['顺序播放','随机播放','单曲循环'][mode]};
$('toggleQueue').onclick=()=>{$('queueList').innerHTML=queue.map((x,i)=>'<div class="track"><div class="meta"><b>'+esc(x.name)+'</b><small>'+esc((x.ar||[]).map(a=>a.name).join('/'))+'</small></div><button data-queue="'+i+'">▶</button></div>').join('')||'<div class="empty">队列为空</div>';$('queueDialog').showModal()};
$('queueList').onclick=e=>{let b=e.target.closest('[data-queue]');if(b){queueIndex=+b.dataset.queue;startSong(queue[queueIndex])}};
$('likeCurrent').onclick=async()=>{if(!current)return;try{await api('/like?id='+current.id+'&like=true');$('likeCurrent').textContent='♥'}catch(e){alert(e.message)}};
$('songDetailBtn').onclick=openSongDetail;$('songDetailBack').onclick=()=>show('discover');$('listLoopBtn').onclick=()=>{queueLoop=!queueLoop;$('listLoopBtn').textContent=queueLoop?'歌单循环中':'歌单循环'};
$('sleepBtn').onclick=()=>{let m=prompt('多少分钟后停止播放？');if(!m)return;clearTimeout(sleepTimer);sleepTimer=setTimeout(()=>{audio.pause();$('playToggle').textContent='▶'},Math.max(1,+m)*60000)};
$('clearRecent').onclick=()=>{store.removeItem('mio_netease_recent');renderRecent()};
$('playlistBack').onclick=()=>show('discover');$('backBtn').onclick=()=>{if(window.parent!==window)window.parent.postMessage({type:'mio-netease-close'},location.origin);else location.href='../'};
$('settingsBtn').onclick=()=>$('settingsDialog').showModal();$('apiBase').value=apiBase;$('saveApi').onclick=()=>{apiBase=$('apiBase').value.trim().replace(/\/$/,'');store.setItem('mio_netease_api',apiBase);$('settingsDialog').close();loadHome();if(sessionCookie)loadAccount()};
document.addEventListener('keydown',e=>{if(e.key==='Escape')clearInterval(qrTimer)});
renderRecent();if(apiBase){loadHome();if(sessionCookie)loadAccount()}else{$('settingsDialog').showModal()}
})();