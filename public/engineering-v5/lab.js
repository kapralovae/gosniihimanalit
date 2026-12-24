(()=>{
'use strict';
const $=id=>document.getElementById(id), E=escapeHtml, {models,companies,brands}=catalogData;
const sections={overview:'Обзор',calculators:'Калькуляторы',tables:'Справочник',sensors:'Газовые датчики',manufacturers:'Производители'};
const refs={constants:'Таблицы',formulas:'Формулы',matter:'Вещества',elements:'Таблица Менделеева'};
const codes={1:'analithimavtomatika',2:'informanalitika',6:'oxonium',12:'optosens',20:'winsen',49:'alphasense',50:'honeywell',81:'optosens',86:'sgx',96:'spec',98:'honeywell',105:'optosens',112:'membrapor',113:'sensirion',114:'sgx',121:'figaro',130:'rosen'};
const embed=parent!==window && new URLSearchParams(location.search).get('embed')==='1';
const post=(type,detail={})=>{if(embed&&location.origin!=='null')parent.postMessage({channel:'himanalit-engineering-v5',type,...detail},location.origin)};
const sub=(obj,k,fallback)=>Object.hasOwn(obj,k)?k:fallback;
const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/оксик/g,'oksik').replace(/[асеокмнртух]/g,x=>'aceokmhptyx'['асеокмнртух'.indexOf(x)]).replace(/[\s_.·‐‑–—−-]/g,'');
const aliases={co2:'диоксид углерода углекислый газ', nh3:'аммиак', o2:'кислород',co:'угарный газ окись монооксид углерода',h2s:'сероводород',so2:'диоксид серы',ch4:'метан',h2:'водород',no2:'диоксид азота',cl2:'хлор',ch2o:'формальдегид',voc:'лос летучие органические соединения',o3:'озон'};
function terms(m){let g=m.target||m.gas||'',tokens=g.normalize('NFKC').toLowerCase().split(/[^a-z0-9]+/);return norm([m.model,m.tech,g,m.group,m.kind,m.spec?.['Подтип'],m.description,m.note,...tokens.map(a=>aliases[a])].join(' '))}
const keys=new Map(Object.values(models).flat().map(m=>[m,terms(m)]));
function fits(m,q){if(!q)return true;
 if(Object.hasOwn(aliases,q)){const fields=[m.gas,m.target,m.model].join(' ').normalize('NFKC').toLowerCase();return fields.split(/[^a-z0-9]+/).includes(q)||fields.includes(aliases[q].split(' ').slice(0,2).join(' '))}
 return keys.get(m).includes(q)}
function saveCSV(name,rows){const field=s=>{let v=String(s??'');if(/^\s*[=+@-]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
 downloadBlob('\ufeff'+rows.map(a=>a.map(field).join(';')).join('\r\n'),name+'.csv','text/csv;charset=utf-8')}
function ext(url,label){return /^https?:\/\/[^\s"'<>]+$/i.test(url||'')?`<a href="${E(url)}" target="_blank" rel="noopener noreferrer">${E(label)} ↗</a>`:E(label)}
const link=(tab,label,fragment='')=>`<a href="?tab=${tab}${fragment?'#'+E(fragment):''}">${E(label)}</a>`;
const hrefModel=(b,m)=>b+'/'+encodeURIComponent(m.model);
function activeLink(id,key){for(const x of $(id).querySelectorAll('a')){const u=new URL(x.href);let ok=(id==='major'?u.searchParams.get('tab'):u.hash.slice(1))===key;if(ok)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current')}}
$('major').innerHTML=Object.entries(sections).map(([k,l])=>link(k,l)).join('');
$('refTabs').innerHTML=Object.entries(refs).map(([k,l])=>link('tables',l,k)).join('');
$('brands').innerHTML=link('sensors','Технологии','principles')+Object.entries(brands).map(([k,l])=>link('sensors',l,k)).join('');
const shortcuts=[['calculators','ppm → мг/м³','concentration'],['tables','Таблица Менделеева','elements'],['calculators','Сечение провода','wire-ampacity'],['calculators','ФНЧ Саллена — Ки','oa-sk-lp'],['sensors','Схемы FIGARO','figaro/schemes'],['calculators','Петля 4–20 мА','extra-26']];
$('quick').innerHTML=shortcuts.map(x=>link(...x)).join('');
const cards=[
['calculators',tools.length+' расчёта','Химия, метрология, газодинамика, электроника, конструирование, энергетика и коррозия.','M4 3h16v18H4z M7 7h10 M7 12h1m4 0h1m3 0h1M7 16h1m4 0h1m3 0h1'],
['tables','118 элементов','Физические константы, единицы, формулы, молярные массы и интерактивная таблица Менделеева.','M3 4h7c1 0 2 1 2 2 0-1 1-2 2-2h7v15h-7l-2 1-2-1H3z M12 6v14M6 8h3m6 0h3m-12 4h3m6 0h3'],
['sensors',Object.keys(brands).length+' каталогов','Принципы действия, перечни моделей, диапазоны, схемы подключения и расчёт отклика.','M7 4h10l3 5v8H4V9z M4 10h16 M8 17v4m4-4v4m4-4v4 M9 7h6'],
['manufacturers',companies.length+' записей','Поиск организаций и торговых марок по стране, технологии и определяемому газу.','M3 20V9l6 3V9l6 3V4h4l2 16z M7 16h1m3 0h1m3 0h1']];
$('start').innerHTML=cards.map(([k,n,desc,path])=>`<a href="?tab=${k}"><div class="row"><svg viewBox="0 0 24 24" width="31" height="31" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" aria-hidden="true"><path d="${path}"/></svg><span>${n}</span></div><h3>${sections[k]} <span>→</span></h3><p>${desc}</p></a>`).join('');
function methods(){const q=norm($('methodFind').value);$('methods').innerHTML=tools.filter(t=>norm(t.title+t.method+t.group).includes(q)).map(t=>`<div>${link('calculators',t.title+' →',t.id)}<p>${E(t.method)}</p></div>`).join('')||'Совпадений нет.'}
$('methodFind').oninput=methods;methods();
let tab='',frag='',brand='',shown=[],filtered=[],selected=null;
window.labReveal=(id,small=false)=>{const el=$(id);if(!el)return;const y=el.getBoundingClientRect().top;
 if(small&&innerWidth>800&&y>=0&&y<350)return;
 if(embed)post('scroll',{top:Math.max(0,Math.round(y+scrollY)-12)});else window.scrollTo(0,Math.max(0,y+scrollY-12))};
function saveRoute(next,hash='',replace=false){
 const u=new URL(location.href);u.searchParams.set('tab',next);u.hash=hash;
 if(!embed&&u.href!==location.href)try{history[replace?'replaceState':'pushState'](null,'',u.href)}catch{}
 post('route',{tab:next,hash,replace});
}
window.labCalcSelection=id=>{if(tab==='calculators'&&frag!==id){frag=id;saveRoute(tab,id,true)}};
$('resetCalc').onclick=()=>render();
$('config').onclick=()=>{if(!calculate())return;let t=tools[active];downloadBlob(JSON.stringify({version:'5.0.1',id:t.id,title:t.title,created:new Date().toISOString(),method:t.method,inputs:t.fields.map(x=>({key:x.key,label:x.label,unit:x.unit||'',value:getValues()[x.key],option:x.options?.find(o=>o[0]===getValues()[x.key])?.[1]})),results:lastRows},null,2),t.id+'.json','application/json')};
$('subTable').addEventListener('click',e=>{let btn=e.target.closest('[data-m]');if(!btn)return;goto('calculators','concentration');let field=document.querySelector('[data-key="M"]');field.value=btn.dataset.m;field.dispatchEvent(new Event('input',{bubbles:true}));calculate();labReveal('calculator-work')});
$('inputs').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();calculate()}});
$('out').closest('.panel').after($('chart').closest('.panel'));
$('inputs').closest('.panel').after($('out').closest('.panel'));
$('out').closest('.panel').after($('method').closest('.panel'));
const period=$('periodicPanel'),oldPT=period.parentNode;
const listChoices=(el,arr,title)=>{el.replaceChildren(new Option(title,''));[...new Set(arr.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru',{numeric:true})).forEach(x=>el.add(new Option(x,x)))};
const mg=m=>m.group||m.catalog_group||'';
function clearModel(){for(let k of ['modelFind','mTech','mGroup','mKind'])$(k).value=''}

function showList(want=null,fromFilter=false){
 const q=norm($('modelFind').value),tech=$('mTech').value,group=$('mGroup').value,kind=$('mKind').value;
 const all=models[brand];shown=all.filter(m=>(!tech||m.tech===tech)&&(!group||mg(m)===group)&&(!kind||m.kind===kind)&&fits(m,q));
 if(q)shown.sort((a,b)=>Number(norm(b.model)===q)-Number(norm(a.model)===q));
 $('mCount').textContent=brands[brand]+' · '+shown.length+' из '+all.length;
 for(let k of ['mCSV','mJSON'])$(k).disabled=!shown.length;
 $('rows').innerHTML=shown.map((m,i)=>`<button data-i="${i}"><strong>${E(m.model)}</strong><small>${E(m.target||m.gas||'')} · ${E(m.tech)}</small></button>`).join('')||'<p>Совпадений нет. Измените условия поиска.</p>';
 selectModel(shown.find(m=>m.model===want)||shown[0],false);
 if(fromFilter){frag=brand;saveRoute('sensors',brand,true)}
 const hit=$('rows').querySelector('[aria-current]');$('rows').scrollTop=hit?hit.offsetTop-8:0
}
function selectModel(m,push){
 selected=m;
 for(const btn of $('rows').querySelectorAll('button')){if(shown[btn.dataset.i]===m)btn.setAttribute('aria-current','true');else btn.removeAttribute('aria-current')}
 if(!m){$('detail').innerHTML='<p>Нет подходящих моделей.</p>';return}
 let main={'Газ или среда':m.target||m.gas,'Технология':m.tech,'Диапазон':m.range,'Потребление':m.power,'Габариты':m.dimensions,'Питание':m.supply,'Отклик':m.response,'Интерфейс':m.interface,'Точность':m.accuracy,'Условия работы':m.env,'Прогрев':m.warmup,...m.extra,...m.spec};
 let props=Object.entries(main).filter(([k,v])=>v&&!/^см\. (документацию|datasheet)$/i.test(v)).map(([k,v])=>`<dt>${E(k)}</dt><dd>${E(v)}</dd>`).join('');
 const sch=/^TGS2602/.test(m.model)?'tgs2602':/^FECS44-(100|200)$/.test(m.model)?'fecs44':/^CDM7162/.test(m.model)?'cdm7162':'';
 $('detail').innerHTML=`<div class="over">${E(brands[brand])} · ${E(mg(m))}</div><h2>${E(m.model)}</h2><p>${E(m.note||m.description||'')}</p>${sch?link('sensors','Схема подключения и расчёт →','figaro/schemes/'+sch):''}<dl>${props}</dl>${m.details?'<p>'+E(m.details)+'</p>':''}${m.cross_sensitivity?'<h3>Перекрёстная чувствительность при 20 °C</h3><table><thead><tr><th>Газ</th><th>Проба, ppm</th><th>Отклик, ppm NH₃</th></tr></thead><tbody>'+m.cross_sensitivity.map(x=>'<tr><td>'+E(x[0])+'</td><td>'+E(x[1])+'</td><td>'+E(x[m.model.endsWith('100')?2:3])+'</td></tr>').join('')+'</tbody></table>':''}<p class="meta">${E(m.verified||m.status||'')}</p><div class="summary"><span>${m.source?ext(m.source,/\.pdf($|\?)/i.test(m.source)?'Технический документ (PDF)':'Документация и каталог'):''}</span><button id="cardJson">Карточка JSON</button></div>`;
 $('cardJson').onclick=()=>downloadBlob(JSON.stringify({vendor:brands[brand],...m},null,2),brand+'-'+m.model.replace(/[^a-z0-9а-я_-]/gi,'_')+'.json','application/json');
 if(push){frag=hrefModel(brand,m);saveRoute('sensors',frag,true);labReveal('detail',true)}
}
$('rows').onclick=e=>{let b=e.target.closest('button[data-i]');if(b)selectModel(shown[b.dataset.i],true)};
for(let k of ['modelFind','mTech','mGroup','mKind'])$(k).oninput=()=>showList(null,true);
$('resetModel').onclick=()=>{clearModel();showList(null,true)};
$('mCSV').onclick=()=>saveCSV(brand,[['Марка','Модель','Группа','Газ','Технология','Диапазон','Описание','Документация'],...shown.map(m=>[brands[brand],m.model,mg(m),m.target||m.gas,m.tech,m.range||m.extra?.['Диапазон'],m.description||m.note,m.source])]);
$('mJSON').onclick=()=>downloadBlob(JSON.stringify({vendor:brands[brand],models:shown},null,2),brand+'.json','application/json');
const techs={'Электрохимические':/электрохим|амперометр|(^|\W)EC\b/i,'ИК и NDIR':/ndir|инфракрас|\bIR\b|ИК[ -]/i,'Полупроводниковые':/mos|mox|полупроводник/i,'Термокаталитические':/каталит|пеллист|catal|\bcat\b/i,'Фотоионизационные':/фотоиониз|\bpid\b/i,'Лазерные':/лазер|tdlas|laser/i,'MEMS':/MEMS/i,'Фотоакустические':/фотоакуст|photoacoustic|\bpas\b/i,'Теплопроводностные':/теплопровод|tcd|thermal conductivity/i,'Твёрдоэлектролитные':/тв[её]рдоэлектр|циркони/i,'Оптические':/оптич|optic|ндир|ndir|инфракрас|лазер|tdlas|люминесц/i};
listChoices($('country'),companies.map(r=>r[1]),'Все страны');listChoices($('industry'),Object.keys(techs).filter(k=>companies.some(r=>techs[k].test(r[3]))),'Все технологии');
function registry(n=0){
 const q=norm($('companyFind').value),c=$('country').value,t=$('industry').value;
 filtered=companies.filter(r=>(!q||norm(r.slice(0,6).join(' ')).includes(q)||String(r[0])===q)&&(!c||r[1]===c)&&(!t||techs[t].test(r[3])));
 let start=n*50,chunk=filtered.slice(start,start+50);
 $('regCSV').disabled=!chunk.length;
 $('regCount').textContent=chunk.length?`${start+1}–${start+chunk.length} из ${filtered.length} · по 50 на странице`:'Совпадений нет. Измените условия поиска.';
 $('companies').innerHTML=chunk.map(r=>'<tr>'+r.slice(0,6).map((v,i)=>`<td data-label="${E($('orgs').tHead.rows[0].cells[i].textContent)}"><div>${i===2?ext(r[6],v)+(codes[r[0]]?'<div class="to-model">'+link('sensors','Модели →',codes[r[0]])+'</div>':''):E(v||'—')}</div></td>`).join('')+'</tr>').join('');
 $('pager').innerHTML=filtered.length<=50?'':Array.from({length:Math.ceil(filtered.length/50)},(_,j)=>`<button aria-label="Страница ${j+1}" data-page="${j}" ${j===n?'aria-current="page"':''}>${j+1}</button>`).join('');
}
$('pager').onclick=e=>{const b=e.target.closest('[data-page]');if(b){registry(+b.dataset.page);labReveal('manufacturers')}};
$('regCSV').onclick=()=>saveCSV('manufacturers',[['№','Страна','Организация','Специализация','Газы','Группа','URL'],...filtered]);
for(let k of ['companyFind','country','industry'])$(k).oninput=()=>registry();
$('resetReg').onclick=()=>{for(const k of ['companyFind','country','industry'])$(k).value='';registry()};
registry();

function goto(next,hash='',push=true){
 tab=sub(sections,next,'overview');frag=hash;
 if(push)saveRoute(tab,hash);
 for(let k in sections)$(k).hidden=k!==tab;
 activeLink('major',tab);document.title=sections[tab]+' · Инженерная лаборатория — ГосНИИхиманалит';
 if(tab==='tables'){
 const part=sub(refs,hash,'constants');activeLink('refTabs',part);for(let k in refs)$(k).hidden=k!==part;
 if(part==='elements'){$('ptSlot').append(period);period.hidden=false;$('ptFormulaAdd').hidden=true}
 }
 if(tab==='calculators'){
 if(period.parentNode!==oldPT){oldPT.insertBefore(period,$('diagramPanel'));period.hidden=tools[active].id!=='periodic';$('ptFormulaAdd').hidden=false}
 const i=tools.findIndex(x=>x.id===hash);
 if(i>=0){groupSelected='Все разделы';$('q').value='';if(active!==i){active=i;render()}else drawNav();const chosen=$('nav').querySelector('.selected');if(chosen)$('nav').scrollTop=chosen.offsetTop-8}
 }
 let target=null;
 if(tab==='sensors'){
 let [b,item,scheme]=hash.split('/');b=sub(models,b,'');$('principles').hidden=!!b;$('catalogue').hidden=!b;activeLink('brands',b||'principles');
 if(b){
 const isSch=b==='figaro'&&item==='schemes';$('schemes').hidden=!isSch;$('finder').hidden=isSch;$('figNav').hidden=b!=='figaro';activeLink('figNav',isSch?'figaro/schemes':'figaro');
 if(isSch&&scheme==='fecs44'&&selected?.model?.match(/^FECS44-(100|200)$/)){$('ecVersion').value=$('ecModel').value=selected.model;$('ecModel').onchange();$('ecPpm').value=20;$('ecRun').click()}
 if(isSch&&['tgs2602','fecs44','cdm7162'].includes(scheme))target='schematic-'+scheme;
 if(!isSch){
 if(b!==brand||item||!selected){brand=b;clearModel();let ms=models[b];listChoices($('mTech'),ms.map(m=>m.tech),'Все технологии');listChoices($('mGroup'),ms.map(mg),'Все группы');listChoices($('mKind'),ms.map(m=>m.kind),'Все типы');$('kindBox').hidden=b!=='figaro';showList(item?decode(item):null)}
 if(item)target='detail'
 }
 }
 }
 if(target)requestAnimationFrame(()=>labReveal(target,true));else if(push)labReveal('frame')
}
function decode(x){try{return decodeURIComponent(x)}catch{return ''}}
function read(){const hash=location.hash.slice(1),query=new URLSearchParams(location.search);goto(query.get('tab')||(tools.some(t=>t.id===hash)?'calculators':'overview'),hash,false)}
function closeSearch(){$('omni').hidden=true}
const index=[...tools.map(t=>[t.title,'calculators',t.id,t.group]),
 ...substances.map(([n,s,cas])=>[n+' · '+s,'tables','matter','CAS '+cas,null,null,cas]),
 ...window.labElements.map(([z,s,n])=>[s+' · '+n,'tables','elements','Z = '+z,null,null,null,z]),...Object.entries(refs).map(([k,l])=>[l,'tables',k,'Справочник']),...Object.entries(brands).map(([b,l])=>[l,'sensors',b,'Каталог']),...Object.entries(models).flatMap(([b,ms])=>ms.map(m=>[m.model,'sensors',hrefModel(b,m),brands[b],m])),...companies.map(r=>[r[2],'manufacturers','',r[1],null,r[0]])];
$('omnibox').oninput=()=>{const q=norm($('omnibox').value);if(!q)return closeSearch();
 const hit=index.filter(([name,tab,id,tag,m])=>norm(name+' '+tag).includes(q)||(m&&fits(m,q))).sort((a,b)=>Number(norm(b[0]).startsWith(q))-Number(norm(a[0]).startsWith(q))).slice(0,12);
 $('omni').innerHTML=hit.map(([n,t,id,tag,m,num,cas,z])=>link(t,n+' · '+tag,id).replace('<a ',`<a data-c="${num||''}" data-sub="${cas||''}" data-znum="${z||''}" `)).join('')||'<p>Совпадений нет.</p>';$('omni').hidden=false};
$('omnibox').onkeydown=e=>{if(e.key==='Escape')closeSearch();if(e.key==='Enter'&&!$('omni').hidden)$('omni').querySelector('a')?.click()};
document.addEventListener('click',e=>{
 if(!e.target.closest('.indexbox'))closeSearch();let a=e.target.closest('a[href^="?tab="]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button)return;
 e.preventDefault();let u=new URL(a.href);if(a.dataset.c){$('resetReg').click();$('companyFind').value=companies.find(r=>r[0]===a.dataset.c)[2];registry()}
 if(a.dataset.sub){$('subSearch').value=a.dataset.sub;updateSubstances()}
 if(a.dataset.znum){$('elementFind').value=$('periodicClass').value='';$('ptClear').click();$('ptGrid').querySelector('[data-z="'+a.dataset.znum+'"]').click()}
 closeSearch();$('omnibox').value='';goto(u.searchParams.get('tab'),u.hash.slice(1));if(a.dataset.znum){const box=document.querySelector('.pt-scroll'),entry=box.querySelector('.pt-selected');box.scrollLeft=entry.getBoundingClientRect().left-box.getBoundingClientRect().left+box.scrollLeft-box.clientWidth/2+entry.clientWidth/2;labReveal('periodicPanel')}
});
window.addEventListener('popstate',read);
if(embed){
 document.body.classList.add('embedded');
 if(new URLSearchParams(location.search).get('menu')==='1')document.body.classList.add('with-menu');
 $('overview').prepend(document.querySelector('.indexbox'));
 let last=-1;
 const measure=()=>{let h=Math.ceil($('frame').getBoundingClientRect().height);if(last!==h){last=h;post('height',{height:h})}};
 new ResizeObserver(measure).observe($('frame'));
 window.addEventListener('message',e=>{const v=e.data;if(e.source!==parent||e.origin!==location.origin||v?.channel!=='himanalit-engineering-v5')return;
 if(v.type==='open'&&typeof v.hash==='string'&&typeof v.tab==='string'&&(v.tab!==tab||v.hash!==frag))goto(v.tab,v.hash,false);
 if(v.type==='measure'){last=-1;measure()}});
}
read();
})();
