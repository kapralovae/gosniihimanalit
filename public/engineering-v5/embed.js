// Вставка в обычный HTML на том же домене. Скрипт подключают после контейнера.
(()=>{
const box=document.getElementById('engineering-lab');
if(!box||box.querySelector('iframe'))return;
const channel='himanalit-engineering-v5';
const src=new URL('index.html',document.currentScript.src), root=new URL(location.href);
const tabs=['overview','calculators','tables','sensors','manufacturers'];
function read(){
 const q=new URLSearchParams(location.search);
 return {tab:tabs.includes(q.get('tab'))?q.get('tab'):'overview',hash:q.get('item')||''};
}
if(src.origin!==location.origin||src.protocol==='file:')return;
const frame=document.createElement('iframe'),state=read();
src.searchParams.set('tab',state.tab);src.searchParams.set('embed','1');src.searchParams.set('menu','1');src.hash=state.hash;
frame.src=src.href;frame.title='Инженерная лаборатория';frame.style.cssText='display:block;width:100%;height:650px;border:0';
function sync(){
 frame.contentWindow.postMessage({channel,type:'open',...read()},location.origin);
 frame.contentWindow.postMessage({channel,type:'measure'},location.origin);
}
function receive(e){
 const v=e.data;
 if(e.origin!==location.origin||e.source!==frame.contentWindow||v?.channel!==channel)return;
 if(v.type==='height'&&Number.isFinite(v.height)&&v.height>0&&v.height<200000)frame.style.height=Math.ceil(v.height)+'px';
 if(v.type==='scroll'&&Number.isFinite(v.top)&&v.top>=0&&v.top<2e5)window.scrollTo(0,Math.max(0,frame.getBoundingClientRect().top+scrollY+v.top-96));
 if(v.type==='route'&&tabs.includes(v.tab)&&typeof v.hash==='string'&&v.hash.length<1000){
  const u=new URL(location.href);
  if(u.pathname!==root.pathname)return;
  if(v.tab==='overview')u.searchParams.delete('tab');else u.searchParams.set('tab',v.tab);
  if(v.hash)u.searchParams.set('item',v.hash);else u.searchParams.delete('item');
  if(location.href!==u.href)history[v.replace?'replaceState':'pushState'](history.state,'',u.href)
 }
}
window.addEventListener('message',receive);
window.addEventListener('popstate',sync);
frame.addEventListener('load',sync);
box.replaceChildren(frame);
})();
