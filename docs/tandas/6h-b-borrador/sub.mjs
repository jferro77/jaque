import fs from 'fs'
import { Chess } from 'chess.js'
const rd=f=>fs.readFileSync(`.cache/guides/${f}.txt`,'utf8').split('\n').filter(Boolean)
const a=rd('d4nf6'), o=[...rd('d4e6'),...rd('c4')].filter(l=>{const s=l.slice(2).split(' ').slice(0,8);return s.includes('d4')&&s.includes('Nf6')&&s.includes('c4')&&s.includes('e6')})
const k=c=>c.fen().split(' ').slice(0,4).join(' ')
const pos=s=>{const c=new Chess();for(const m of s.split(' '))c.move(m);return k(c)}
const T={nz:pos('d4 Nf6 c4 e6 Nc3 Bb4'),qi:pos('d4 Nf6 c4 e6 Nf3 b6'),qinc:pos('d4 Nf6 c4 e6 Nf3 b6 Nc3 Bb4'),e6nc:pos('d4 Nf6 c4 e6 Nc3'),e6nf:pos('d4 Nf6 c4 e6 Nf3'),e6:pos('d4 Nf6 c4 e6')}
const out=Object.fromEntries(Object.keys(T).map(x=>[x,[]]))
const memo=new Map(); const keysOf=p=>{let v=memo.get(p);if(!v){const c=new Chess();v=[];for(const m of p.split(' ')){try{c.move(m)}catch{break}v.push(k(c))}memo.set(p,v)}return v}
for(const l of [...a,...o]){const ks=keysOf(l.slice(2).split(' ').slice(0,10).join(' '));for(const x in T)if(ks.includes(T[x]))out[x].push(l)}
const no=a.filter(l=>l.slice(2).split(' ')[2]!=='c4')
out.sinc4=no.filter(l=>l.slice(2).split(' ')[3]==='e6'||l.slice(2).split(' ')[3]==='d5')
for(const x in out){fs.writeFileSync(`.cache/guides/${x}.txt`,out[x].join('\n'));console.log(x,out[x].length)}
for(const g of ['nimzo','indiadama','contra-nimzo'])fs.writeFileSync(`.cache/guides/${g}.txt`,[...a,...o].join('\n'))
console.log(a.length,o.length)
