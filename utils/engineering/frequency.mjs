// Idealized small-signal transfer functions matching the calculator models.
// All R/C units are converted from the corresponding calculator fields.
const tau=(r,c)=>r*1e3*c*1e-9
const fc=t=>1/(2*Math.PI*t)
const deg=x=>x*180/Math.PI
const number=(v,key,allowZero=false)=>{
  const raw=String(v[key]??'').trim().replace(',','.')
  const n=Number(raw)
  if(!raw||!Number.isFinite(n)||(allowZero?n<0:n<=0))throw Error(key+': требуется '+(allowZero?'неотрицательное':'положительное')+' число.')
  return n
}
export const frequencyIds=new Set(['extra-20','oa-lp1','oa-hp1','oa-integrator','oa-differ','oa-sk-lp','oa-sk-hp','oa-bp','oa-notch','oa-tia'])
export function frequencyModel(id,v){
  let center,transfer,unit='дБ',reference='Коэффициент передачи по напряжению'
  const p=(k,z=false)=>number(v,k,z)
  if(id==='extra-20'){
    center=fc(p('Rr')*p('C')*1e-6)
    transfer=f=>{const x=f/center;return [1/Math.hypot(1,x),-deg(Math.atan(x))]}
  }else if(['oa-lp1','oa-integrator','oa-hp1','oa-differ'].includes(id)){
    const Rf=p('Rf'),Rin=p('Rin'),K=Rf/Rin
    const low=id==='oa-lp1'||id==='oa-integrator'
    center=fc(tau(low?Rf:Rin,p(id==='oa-differ'?'C':'Cf')))
    transfer=f=>{const x=f/center;return low?[K/Math.hypot(1,x),-180-deg(Math.atan(x))]:[K*x/Math.hypot(1,x),-90-deg(Math.atan(x))]}
  }else if(id==='oa-sk-lp'||id==='oa-sk-hp'){
    const K=1+p('Rf',true)/p('Rg')
    if(K>=3)throw Error('Для этой модели Саллена—Ки требуется K < 3.')
    const Q=1/(3-K)
    center=fc(tau(p('R'),p('C')))
    transfer=f=>{const x=f/center,den=Math.hypot(1-x*x,x/Q),phi=deg(Math.atan2(x/Q,1-x*x));return id==='oa-sk-lp'?[K/den,-phi]:[K*x*x/den,180-phi]}
  }else if(id==='oa-bp'){
    const lo=fc(tau(p('Rl'),p('Cl'))),hi=fc(tau(p('Rh'),p('Ch'))),K=p('K')
    if(lo>=hi)throw Error('Нижняя частота должна быть ниже верхней.')
    center=Math.sqrt(lo*hi)
    transfer=f=>{const a=f/lo,b=f/hi;return [K*(a/Math.hypot(1,a))/Math.hypot(1,b),90-deg(Math.atan(a))+(-deg(Math.atan(b)))]}
  }else if(id==='oa-notch'){
    const K=p('gain')
    center=fc(tau(p('R'),p('C')))
    transfer=f=>{
      const x=f/center
      if(Math.abs(x-1)<1e-12)return [0,null]
      const real=1-x*x,im=4*x
      return [K*Math.abs(real)/Math.hypot(real,im),(real<0?180:0)-deg(Math.atan2(im,real))]
    }
  }else if(id==='oa-tia'){
    const R=p('Rf')*1000,C=p('Cf')*1e-12
    center=fc(R*C);unit='дБΩ';reference='Трансимпеданс относительно 1 Ом'
    transfer=f=>{const x=f/center;return [R/Math.hypot(1,x),-180-deg(Math.atan(x))]}
  }else throw Error('Для этого калькулятора частотная модель отсутствует.')
  if(!Number.isFinite(center)||center<=0)throw Error('Недопустимая характерная частота.')
  return {center,unit,reference,transfer}
}
export function frequencyRange(id,v){
  const {center}=frequencyModel(id,v)
  return [Number((center/100).toPrecision(6)),Number((center*100).toPrecision(6))]
}
export function sampleFrequency(id,v,minimum,maximum){
  const model=frequencyModel(id,v)
  const min=number({min:minimum},'min'),max=number({max:maximum},'max')
  if(!(max>min)||max/min>1e12)throw Error('Задайте положительный диапазон: от < до, не более 12 декад.')
  const a=Math.log10(min),b=Math.log10(max)
  if(!(b>a))throw Error('Границы слишком близки.')
  let fs=Array.from({length:241},(_,i)=>10**(a+(b-a)*i/240))
  fs[0]=min;fs[fs.length-1]=max
  if(model.center>=min&&model.center<=max)fs.push(model.center)
  fs=[...new Set(fs)].sort((x,y)=>x-y)
  const points=fs.map(f=>{
    const [mag,phase]=model.transfer(f)
    if(!Number.isFinite(mag)||mag<0||(phase!==null&&!Number.isFinite(phase)))throw Error('Не удалось вычислить характеристику для этого диапазона.')
    const db=mag===0?null:20*Math.log10(mag)
    return {f,mag,db,phase}
  })
  return {min,max,center:model.center,unit:model.unit,reference:model.reference,points}
}
