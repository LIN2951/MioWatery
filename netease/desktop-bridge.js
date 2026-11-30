(()=>{'use strict';
const ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18.5V5.8l11-2.3v12.1"/><circle cx="7" cy="18" r="2.5"/><circle cx="17" cy="15.5" r="2.5"/><path d="M15 6.5c2.2.2 4 1.4 5 3.3"/></svg>';
let overlay=null;
function close(){if(!overlay)return;overlay.style.display='none';document.documentElement.style.overflow=''}
function open(){if(overlay){overlay.style.display='block';document.documentElement.style.overflow='hidden';return}overlay=document.createElement('div');overlay.id='mio-netease-overlay';overlay.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#111114';const frame=document.createElement('iframe');frame.title='网易云音乐';frame.src=new URL('netease/',location.href).href;frame.allow='autoplay; encrypted-media';frame.style.cssText='display:block;width:100%;height:100%;border:0;background:#111114';overlay.appendChild(frame);document.body.appendChild(overlay);document.documentElement.style.overflow='hidden'}
function install(){const grid=document.querySelector('#desktop-widgets');if(!grid||grid.querySelector('[data-go="netease"]'))return;const b=document.createElement('button');b.type='button';b.className='app home-app';b.dataset.go='netease';b.setAttribute('aria-label','打开网易云音乐');b.innerHTML='<i class="diary-icon">'+ICON+'</i><span>网易云</span>';grid.appendChild(b)}
document.addEventListener('click',e=>{const b=e.target.closest('#desktop-widgets [data-go="netease"]');if(!b)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();open()},true);
window.addEventListener('message',e=>{if(overlay&&e.source===overlay.querySelector('iframe')?.contentWindow&&e.origin===location.origin&&e.data?.type==='mio-netease-close')close()});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay)close()});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
new MutationObserver(install).observe(document.documentElement,{childList:true,subtree:true});
})();