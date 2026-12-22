import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {frequencyIds,frequencyModel,frequencyRange,sampleFrequency} from '../utils/engineering/frequency.mjs'
import {calculators,defaults} from '../utils/engineering/calculators.mjs'
const get=id=>{const t=calculators.find(x=>x.id===id);assert.ok(t,id);return defaults(t)}
const close=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),`${a} vs ${b}`)
for(const id of frequencyIds){
 const v=get(id),r=frequencyRange(id,v),c=sampleFrequency(id,v,...r)
 assert.ok(c.points.length>=241)
 assert.ok(c.points.every(p=>Number.isFinite(p.f)&&Number.isFinite(p.mag)&&(p.db===null||Number.isFinite(p.db))&&(p.phase===null||Number.isFinite(p.phase))))
 const m=frequencyModel(id,v)
 assert.ok(c.center>0)
 const at=m.transfer(m.center)
 switch(id){
  case 'extra-20':close(at[0],1/Math.sqrt(2));close(at[1],-45);break
  case 'oa-lp1':case 'oa-integrator':close(at[0],Number(v.Rf)/Number(v.Rin)/Math.sqrt(2));close(at[1],-225);break
  case 'oa-hp1':case 'oa-differ':close(at[0],Number(v.Rf)/Number(v.Rin)/Math.sqrt(2));close(at[1],-135);break
  case 'oa-sk-lp':case 'oa-sk-hp':{const k=1+Number(v.Rf)/Number(v.Rg);close(at[0],k/(3-k));close(at[1],id==='oa-sk-lp'?-90:90);break}
  case 'oa-bp':{const lo=m.transfer(m.center/10),hi=m.transfer(m.center*10);assert.ok(at[0]>lo[0]&&at[0]>hi[0]);close(at[1],0);break}
  case 'oa-notch':assert.deepEqual(at,[0,null]);assert.ok(c.points.some(p=>p.db===null&&p.phase===null));break
  case 'oa-tia':close(at[0],Number(v.Rf)*1000/Math.sqrt(2));close(at[1],-225);break
 }
}
assert.throws(()=>frequencyModel('oa-sk-lp',{...get('oa-sk-lp'),Rf:100,Rg:10}))
assert.throws(()=>frequencyModel('extra-20',{...get('extra-20'),C:0}))
assert.throws(()=>sampleFrequency('extra-20',get('extra-20'),5,1))
assert.throws(()=>sampleFrequency('extra-20',get('extra-20'),1,1e15))
for(const name of ['inv','noninv','buffer','sum','diff','tia','integrator','differ','lp1','hp1','sk-lp','sk-hp','bp','notch','inamp','mos-low','mos-high','mos-gate','wire','rc-lp','divider']){
 const f=new URL('../public/images/engineering/'+name+'.svg',import.meta.url)
 assert.ok(existsSync(f),name)
 const s=readFileSync(f,'utf8')
 assert.ok(s.startsWith('<svg ')&&s.endsWith('</svg>'),name)
 assert.ok(!/<script\b|onload=|foreignObject/i.test(s),name)
}
console.log('OK: 10 частотных моделей, 21 статическая схема, контрольные частоты, фазы, режекция и недопустимые входные данные.')
