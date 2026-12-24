(()=>{const $=id=>document.getElementById(id),models=catalogData.models.figaro,good=(...a)=>a.every(Number.isFinite),esc=escapeHtml;
function plotEc(){let m=models.find(x=>x.model===$('ecModel').value),max=$('ecEnd').valueAsNumber,c=$('ecPoint').valueAsNumber;if(!good(max,c)||max<=0||max>Number(m.model.split('-')[1])||c<0||c>max){$('ecPlotText').textContent='Проверьте 0 ≤ точка ≤ максимальная концентрация. Граница графика должна быть в пределах диапазона модели.';$('ecGraph').innerHTML='';return}let s=m.slope,t=m.slope_tol,iy=c*s/1000;$('ecPlotText').innerHTML=`Для <strong>${esc(m.model)}</strong> при ${fmt(c)} ppm номинальный ток ${fmt(iy)} мкА. Диапазон по паспортному разбросу чувствительности ≈ ${fmt(c*(s-t)/1000)}…${fmt(c*(s+t)/1000)} мкА.`;let x0=55,y0=270,w=730,h=215,top=max*(s+t)/1000;const px=x=>x0+x/max*w,py=y=>y0-y/top*h;let lines=[0,.25,.5,.75,1].map(a=>`<line x1="${x0}" y1="${py(top*a)}" x2="${x0+w}" y2="${py(top*a)}" stroke="#d4e5da"/><text x="7" y="${py(top*a)+4}" font-size="12" fill="#5d7b68">${fmt(Number((top*a).toPrecision(4)))}</text><text x="${px(max*a)-9}" y="292" font-size="12" fill="#5d7b68">${fmt(max*a)}</text>`).join('');$('ecGraph').innerHTML=`${lines}<path d="M${px(0)},${py(0)} L${px(max)},${py(max*(s+t)/1000)}" stroke="#bd904b" stroke-width="2" stroke-dasharray="6 5"/><path d="M${px(0)},${py(0)} L${px(max)},${py(max*(s-t)/1000)}" stroke="#bd904b" stroke-width="2" stroke-dasharray="6 5"/><path d="M${px(0)},${py(0)} L${px(max)},${py(max*s/1000)}" stroke="#0b8760" stroke-width="4"/><circle cx="${px(c)}" cy="${py(iy)}" r="6" fill="#085b43"/><text x="${x0}" y="21" font-size="15" fill="#173c31">Ток Is, мкА</text><text x="${x0+w-185}" y="308" font-size="15" fill="#173c31">Концентрация, ppm</text><text x="${x0+w-200}" y="28" font-size="12" fill="#0a7653">— Номинальная чувствительность</text><text x="${x0+w-200}" y="45" font-size="12" fill="#8c6b31">-- ± допуск партии</text>`}
const val=id=>$(id).valueAsNumber;
function values(ids,btn,out,run){
 for(let id of ids)$(id).addEventListener('input',()=>$(out).textContent='Для обновления результата выполните расчёт.');
 $(btn).onclick=()=>{try{const answer=run(); $(out).textContent=answer&&!/NaN|∞|Infinity/.test(answer)?answer:'Проверьте исходные данные и диапазон значений.'}catch{$(out).textContent='Проверьте исходные данные.'}};
 $(btn).click()
}
values(['mosVc','mosVo','mosRl'],'mosRun','mosOut',()=>{
 let u=val('mosVc'),v=val('mosVo'),r=val('mosRl');if(!(u>=4.8&&u<=5.2&&v>0&&v<u&&r>=.45))return 'Для TGS2602 нужны 4,8…5,2 В, 0 < VOUT < VC и RL ≥ 0,45 кОм.';
 let i=v/r,ps=i*(u-v);
 return `RS = ${fmt((u-v)/i)} кОм · PS = ${fmt(ps)} мВт. ${ps>15?'Превышено ограничение 15 мВт.':'Ограничение 15 мВт соблюдено в этой точке.'}${u*u/(4*r)>15?' При RS = RL мощность может превысить 15 мВт.':''}`;
});
values(['ecPpm','ecVersion','ecZero'],'ecRun','ecOut',()=>{
 let m=models.find(x=>x.model===$('ecVersion').value),c=val('ecPpm'),z=val('ecZero'),max=+m.model.split('-')[1];
 if(!(c>=0&&c<=max&&z>=0.95&&z<=1.05))return `Диапазон этой модели 0…${max} ppm. Для номинальной настройки нуль составляет 1,00 ± 0,05 В.`;
 let i=c*m.slope/1000,d=i*max/1000;
 return `I = ${fmt(i)} мкА · ΔU = ${fmt(d)} В · Uвых ≈ ${fmt(z+d)} В. Приняты ${m.slope} нА/ppm и ${max} кОм.`;
});
values(['ndVoltage','ndHours','ndReserve'],'ndRun','ndOut',()=>{
 let v=val('ndVoltage'),h=val('ndHours'),k=val('ndReserve');if(v!==5)return 'Паспортные 25 и 75 мА указаны для 5 В. При другом напряжении требуется уточнить токи.';if(!(h>0&&k>=1))return;
 return `Средняя мощность 0,125 Вт · пиковая 0,375 Вт. За ${fmt(h)} ч потребуется ${fmt(.125*h)} Вт·ч, с резервом ${fmt(.125*h*k)} Вт·ч.`;
});
$('ecModel').onchange=()=>{$('ecEnd').value=$('ecModel').value.split('-')[1];plotEc()};
$('ecPoint').oninput=$('ecEnd').oninput=plotEc;plotEc();

})();