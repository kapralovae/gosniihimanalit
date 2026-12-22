export function readLocal(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
export function writeLocal(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
export function normalizeSearch(x){return String(x??'').toLocaleLowerCase('ru').replace(/[₀₁₂₃₄₅₆₇₈₉]/g,c=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(c))}
export function safeURL(value){try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}}
export function downloadCSV(name,rows){
 const csv=rows.map(row=>row.map(cell=>{let s=String(cell??'');if(/^[=+@\-\t\r]/.test(s)&&!/^[+-]?\d+(?:[.,]\d+)?$/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}).join(';')).join('\r\n')
 downloadBlob(name,new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}))
}
export function downloadBlob(name,blob){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
