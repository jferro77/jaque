// expande abreviaturas de un borrador: node x.mjs in > out
import {readFileSync} from 'node:fs'
const A=[];const out=[]
for(const l of readFileSync(process.argv[2],'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&!s.startsWith('#'))){
 const exp=s=>{for(let i=A.length-1;i>=0;i--)s=s.replace(new RegExp('^'+A[i][0]+'(?= |$)'),A[i][1]);return s}
 const m=/^(\w+)=(.*)$/.exec(l); if(m)A.push([m[1],exp(m[2])]); else out.push(exp(l))}
console.log(out.join('\n'))
