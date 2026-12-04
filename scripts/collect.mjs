import {readFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {build,root,atomicWrite,readSnapshot} from './build.mjs';
const src=await Promise.all(['catalog','projects','feeds'].map(n=>readFile(path.join(root,'src',n+'.js'),'utf8')));
const {collectSignals,feedDay,sourceNames}=await import('data:text/javascript;base64,'+Buffer.from(src.join('\n')+'\nexport {collectSignals,feedDay,sourceNames}').toString('base64'));
const now=Date.now(),date=feedDay(now),previous=await readSnapshot();
const scheduled=process.argv.includes('--scheduled');
if(scheduled){
 const hour=new Date(now+8*3600000).getUTCHours();
 if(hour<7 || (previous?.day===date && previous.lastScheduled && feedDay(Date.parse(previous.lastScheduled))===date && previous.ok===previous.sources && previous.sources===Object.keys(sourceNames).length))process.exit(0);
}
const fresh=await collectSignals(fetch,previous,now);
const snapshot={...fresh,day:date,trigger:scheduled?'scheduled':'manual',lastScheduled:scheduled?fresh.checked:previous?.lastScheduled||null,lastSuccess:fresh.ok?fresh.checked:previous?.lastSuccess||null};
const dir=path.join(root,'data');await mkdir(path.join(dir,'daily'),{recursive:true});
await atomicWrite(path.join(dir,'daily',date+'.json'),JSON.stringify(snapshot));
await atomicWrite(path.join(dir,'latest.json'),JSON.stringify(snapshot));
await build(snapshot);
console.log(date+' · '+fresh.ok+'/'+fresh.sources+' 个来源可用 · '+fresh.items.length+' 条情报');
