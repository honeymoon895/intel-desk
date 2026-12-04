import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const src=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const shared=['catalog','projects','feeds'].map(src).join('\n');
function panel(){
 const nodes=new Map(),listeners={};
 function node(id){
  if(!nodes.has(id))nodes.set(id,{innerHTML:'',value:'',classList:{add(){},remove(){}},addEventListener(){},showModal(){this.open=true},close(){this.open=false}});
  return nodes.get(id);
 }
 const context=vm.createContext({Date,URL,Intl,console,AbortSignal,document:{querySelector:s=>s==='.art'?null:node(s),querySelectorAll:()=>[],addEventListener:(k,f)=>listeners[k]=f},
  window:{addEventListener(){}},location:{hash:'#side',protocol:'file:'},localStorage:{getItem:()=>null,setItem(){}},setTimeout(){},clearTimeout(){},setInterval(){},fetch:async()=>{throw Error('offline')}});
 vm.runInContext(shared+'\n'+src('icons')+'\nconst backgroundSnapshot=null; function drawLandscape(){}\n'+src('app'),context);
 const run=s=>vm.runInContext(s,context);
 const click=(id,dataset={})=>listeners.click({target:{closest:()=>({id,dataset,hasAttribute:()=>false})}});
 return {run,node,context,click,finish(id){click('',{open:id});click('check')}};
}
test('six main slots and more than a hundred independently completable side quests',()=>{
 const p=panel(),initial=Array.from(p.run('daily().map(t=>t.id)'));
 const sides=Array.from(p.run('sidePool().map(t=>t.id)'));
 assert.equal(initial.length,6);assert(sides.length>=100);assert.equal(new Set(sides).size,sides.length);
 p.finish(sides[0]);assert.deepEqual(Array.from(p.run('daily().map(t=>t.id)')),initial);
 for(const id of initial)p.finish(id);
 for(const id of sides.slice(1,101))p.finish(id);
 assert.equal(p.run('mainCompletions().length'),6);
 assert.equal(p.run('Object.values(todayRecords()).filter(r=>r.track==="side").length'),101);
 assert.equal(p.run('profile().count'),107);
 p.finish(sides[1]);assert.equal(p.run('profile().count'),106);
 assert.equal(p.run('daily().length'),6);
});
test('legacy main records, source search, pagination and combined filters',()=>{
 const p=panel();p.run('state.records={[day]:{pendulum:{task:catalog.find(t=>t.id==="pendulum")}}}');
 assert.equal(p.run('mainCompletions().length'),1);
 assert.equal(p.run('daily()[0].id'),'pendulum');
 const results=p.run('explorerResults()');assert.match(results,/下一页/);
 assert.equal((results.match(/class="task"/g)||[]).length,12);
 p.run("query='PhET';maxMinutes=15;rewardFilter='data';filter='science';progressFilter='open'");
 const filtered=p.run('explorerResults()');
 assert.match(filtered,/科学探索/);assert.doesNotMatch(filtered,/GitHub/);
 p.run("maxMinutes=5");assert.match(p.run('explorerResults()'),/没有委托/);
});
test('bulk feeds import real item identities, deduplicate overlaps and preserve the last successful data',async()=>{
 const now=Date.parse('2026-12-04T10:00:00+08:00');
 const context=vm.createContext({URL,AbortSignal,Date});vm.runInContext(shared,context);
 const collect=vm.runInContext('collectSignals',context);let active=0,peak=0;
 const get=async url=>{
  active++;peak=Math.max(peak,active);await new Promise(r=>setImmediate(r));active--;
  if(url.includes('api.worldbank'))return Response.json([{},[{indicator:{id:'NY.GDP.PCAP.CD'},date:'2024',value:13300}]]);
  if(url.includes('codeforces'))return Response.json({status:'OK',result:[{id:12,name:'Example Round',phase:'BEFORE',startTimeSeconds:now/1000+86400}]});
  if(url.includes('search/repositories'))return Response.json({items:[{full_name:'demo/plot',created_at:new Date(now).toISOString(),description:'demo'}]});
  if(url.endsWith('active-sims'))return new Response('bending-light\ncoulombs-law');
  if(url.includes('loc.gov'))return new Response('<a href="/free-to-use/birds/">Birds</a><a href="/free-to-use/test-set/">Test set</a>');
  if(url.includes('matplotlib.org'))return new Response('<a href="statistics/new_demo.html">Demo</a><a href="https://example.com/stable/gallery/x/y.html">other</a>');
  if(url.includes('/jqlang/jq/releases'))return Response.json([{tag_name:'v-test',published_at:new Date(now).toISOString()}]);
  throw Error('offline');
 };
 const first=await collect(get,null,now);assert.equal(first.sources,39);assert(peak<=5);
 assert.equal(first.items.filter(t=>t.id==='discover:demo/plot').length,1);
 assert(first.items.some(t=>t.id==='tool:jqlang/jq@v-test'));
 assert(first.items.some(t=>t.id==='loc:test-set'));assert(first.items.some(t=>t.id==='mpl:statistics/new_demo'));
 assert(first.items.some(t=>t.id==='cf:12'));assert(first.items.find(t=>t.id==='wdi:NY.GDP.PCAP.CD').desc.includes('2024'));
 const next=await collect(async()=>{throw Error('offline')},first,now+2*86400000);
 assert.equal(next.ok,0);assert(next.items.some(t=>t.id==='lab:bending-light'));assert(!next.items.some(t=>t.id==='cf:12'));
});
