const $=s=>document.querySelector(s);
const main=$('#main'), dialog=$('#dialog');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateKey=(ms=Date.now())=>new Date(ms+8*3600000).toISOString().slice(0,10);
const prettyDate=(value,opts)=>new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',...opts}).format(new Date(value));
const dateTime=value=>prettyDate(value,{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
const key='signal-desk-v1';
function readState(){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
let state=readState(),day=dateKey(),filter='all',query='',syncing=false,opened=null;
function notify(message){const el=$('#toast');el.textContent=message;el.classList.add('toast-on');clearTimeout(notify.timer);notify.timer=setTimeout(()=>el.classList.remove('toast-on'),2100)}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{notify('浏览器未允许保存，本次操作仅在当前页面有效')}}
const saved=()=>state.saved||{},records=()=>state.records||{},todayRecords=()=>records()[day]||{};
const prefs=()=>state.prefs||{cats:Object.keys(categories),max:90};
const xp=t=>Math.max(10,Math.min(60,Math.ceil(t.minutes/5)*5));
function profile(){
 const entries=Object.values(records()).flatMap(Object.values);
 const total=entries.reduce((sum,r)=>sum+(r.xp??xp(r.task)),0);
 const level=1+Math.floor(total/100),names=['初入江湖','渐入佳境','登堂入室','融会贯通','自成一派'];
 return {total,level,rank:names[Math.min(names.length-1,Math.floor((level-1)/3))],spent:total%100,count:entries.length};
}
function nextPractice(){
 const earlier=Object.entries(records()).filter(([d])=>d<day).sort(([a],[b])=>b.localeCompare(a));
 const completed=new Set(Object.values(records()).flatMap(Object.keys));
 for(const [,entries] of earlier){
  for(const {task:t} of Object.values(entries)){
   if(t.practice||t.conditional||!['tech','science','finance'].includes(t.cat)||completed.has('practice:'+t.id))continue;
   return {...t,id:'practice:'+t.id,base:undefined,origin:undefined,news:undefined,published:undefined,deadline:undefined,practice:true,title:'复练 · '+t.title,desc:'上次你已完成「'+t.title+'」。换一个输入，再独立做一次。',reward:'一份复现结果和改进笔记',minutes:15,why:'把已经做过的一件事练到能独立复现。',need:'上次任务的产出、记录和一个新样例。',steps:['找出上次的产出，回忆三个关键步骤。','选择新样例，在不看笔记的情况下尝试复现。','对照上次记录，写下一处卡点和改进办法。'],proof:'保存新样例的结果，并记录一条改进。'};
  }
 }
 return null;
}
const taskShelf=[...catalog,...additionalTasks];
const rewardKinds={artifact:'创作作品',data:'实验与数据',tool:'工具实践',opportunity:'活动与权益'};
const rewardKind=t=>t.cat==='offer'?'opportunity':t.cat==='creative'?'artifact':t.cat==='tech'?'tool':'data';
let maxMinutes=0,rewardFilter='all',progressFilter='all',pageIndex=0;
function mainCompletions(){return Object.values(todayRecords()).filter(r=>r.track!=='side')}
const exp=t=>t.deadline && Date.parse(t.deadline)<=Date.now();
function pool(){
  const incoming=latestFeed()?.items||[];
  const releases=incoming.some(t=>t.base==='whisper')?incoming:[...incoming,verifiedRelease];
  const feed=releases.filter(t=>!exp(t)&&(!t.published||Date.now()-Date.parse(t.published)<14*86400000||t.deadline));
  const updated=new Set(feed.flatMap(t=>[t.id,t.base]));
  const practice=nextPractice();
  return [...(practice?[practice]:[]),...feed,...taskShelf.filter(t=>!exp(t)&&!updated.has(t.id))];
}
function daily(){
  const p=prefs(), all=pool(), completed=Object.values(records()).flatMap(Object.values);
  const ids=new Set(completed.map(r=>r.task.id)), today=mainCompletions().map(r=>r.task);
  const shift=Math.floor(Date.parse(day)/86400000)%taskShelf.length;
  const rotated=new Map(taskShelf.slice(shift).concat(taskShelf.slice(0,shift)).map((t,i)=>[t.id,i]));
  const candidates=all.filter(t=>p.cats.includes(t.cat)&&t.minutes<=p.max&&!ids.has(t.id)&&!today.some(r=>(r.base||r.id)===(t.base||t.id)));
  function score(t){if(t.practice)return -2000;if(t.deadline)return -1000+Math.max(0,(Date.parse(t.deadline)-Date.now())/86400000);if(t.news)return -100;return rotated.get(t.id)??taskShelf.length}
  candidates.sort((a,b)=>score(a)-score(b));
  const picks=[...today],seen=new Set(picks.map(t=>t.cat));
  for(const t of candidates)if(!seen.has(t.cat)&&picks.length<6){picks.push(t);seen.add(t.cat)}
  for(const t of candidates)if(!picks.includes(t)&&picks.length<6)picks.push(t);
  return picks;
}
function currentPage(){const page=location.hash.slice(1);return ['side','library','history','saved'].includes(page)?page:'today'}
function lookup(id){return pool().find(t=>t.id===id)||todayRecords()[id]?.task||saved()[id]||taskShelf.find(t=>t.id===id)||(opened?.id===id?opened:null)}
const badge=t=>'<span class="badge '+categories[t.cat].color+'">'+icon(categories[t.cat].icon)+categories[t.cat].label+'</span>';
function card(t){
 const id=esc(t.id),done=finishedIds().has(t.id),book=!!saved()[t.id];
 return '<article class="task"><div class="cardtop">'+badge(t)+'<span class="xpchip">+'+xp(t)+' 修为</span><button class="icon-btn '+(book?'saved':'')+'" data-save="'+id+'" aria-label="'+(book?'取消收藏':'收藏')+esc(t.title)+'" aria-pressed="'+book+'">'+icon('bookmark')+'</button></div><button class="title-btn" data-open="'+id+'">'+esc(t.title)+'</button><p>'+esc(t.desc)+'</p><div class="benefit">'+icon('gift')+esc(t.reward)+'</div><div class="cardfoot"><span class="stats">'+icon('clock')+' 约 '+t.minutes+' 分钟</span><button data-open="'+id+'">'+(done?icon('check')+' 已打卡':exp(t)?'查看已结束活动':'查看任务')+'</button></div></article>'
}
function hero(tasks,feature){
 const p=profile(),count=mainCompletions().length,percent=tasks.length?count*100/tasks.length:0;
 return '<div class="featuregrid"><section class="realm"><canvas class="art" aria-hidden="true"></canvas><div class="realm-copy"><span class="sectionmark"><i class="diamond">◆</i> 当前境界</span><h2 class="rank">'+p.rank+'</h2><span class="realm-level">Lv. '+String(p.level).padStart(2,'0')+'</span><div class="xptext"><span>修为进度</span><span>'+p.spent+' / 100</span></div><div class="xpbar"><i style="width:'+p.spent+'%"></i></div><p class="rankstat">历练 '+p.count+' 次 · 累计 '+p.total+' 修为</p></div></section><section class="mission"><span class="mission-label">'+icon('file')+' 当前主线</span><h2>'+esc(feature?.title||(tasks.length?'今日修行圆满':'暂无匹配的委托'))+'</h2>'+(feature?'<button class="enter" data-open="'+esc(feature.id)+'">查看委托</button>':'<button class="enter" data-go="history">翻阅成长手记</button>')+'<div class="mission-count"><span>今日主线已完成</span><b>'+count+' / '+tasks.length+'</b></div><div class="missionbar"><i style="width:'+percent+'%"></i></div></section></div>';
}
function dateHead(title,eng){return '<div class="pagehead"><div><div class="eyebrow">'+eng+'</div><h1>'+title+'</h1></div><div class="datechip">'+icon('calendar')+'<span>'+prettyDate(day+'T04:00:00Z',{year:'numeric',month:'long',day:'numeric',weekday:'short'})+'</span></div></div>'}
function filterBar(){return '<div class="filters" aria-label="按领域筛选">'+Object.entries({all:{label:'全部'},...categories}).map(([k,v])=>'<button class="filter '+(filter===k?'on':'')+'" aria-pressed="'+(filter===k)+'" data-filter="'+k+'">'+v.label+'</button>').join('')+'</div>'}
function cards(items,empty){const visible=items.filter(t=>(filter==='all'||filter===t.cat)&&(!query||[t.title,t.desc,t.source,t.reward].some(v=>v.toLowerCase().includes(query.toLowerCase()))));return visible.length?'<div class="cards">'+visible.map(card).join('')+'</div>':'<div class="empty">'+empty+'</div>'}
function sidePool(mainTasks=daily()){
 const mainIds=new Set(mainTasks.map(t=>t.id));
 return pool().filter(t=>!mainIds.has(t.id));
}
function finishedIds(){return new Set(Object.values(records()).flatMap(Object.keys))}
function exploreOptions(options,current){
 return Object.entries(options).map(([value,label])=>'<option value="'+value+'" '+(String(current)===value?'selected':'')+'>'+label+'</option>').join('');
}
function variedOrder(tasks){
 const buckets=new Map();
 for(const task of tasks){
  if(!buckets.has(task.cat))buckets.set(task.cat,[]);
  buckets.get(task.cat).push(task);
 }
 const rows=[...buckets.values()],result=[];
 for(let i=0;i<Math.max(0,...rows.map(row=>row.length));i++){
  for(const row of rows)if(row[i])result.push(row[i]);
 }
 return result;
}
function explorerItems(page){
 if(page==='side')return variedOrder(sidePool());
 if(page==='saved')return Object.values(saved());
 return variedOrder(pool());
}
function explorerResults(){
 const done=finishedIds();
 const items=explorerItems(currentPage()).filter(t=>(filter==='all'||t.cat===filter)
  &&(!maxMinutes||t.minutes<=maxMinutes)&&(rewardFilter==='all'||rewardKind(t)===rewardFilter)
  &&(progressFilter==='all'||done.has(t.id)===(progressFilter==='done'))
  &&[t.title,t.desc,t.source,t.reward].some(text=>text.toLowerCase().includes(query.trim().toLowerCase())));
 const n=12,pages=Math.max(1,Math.ceil(items.length/n));
 pageIndex=Math.max(0,Math.min(pageIndex,pages-1));
 const batch=items.slice(pageIndex*n,(pageIndex+1)*n);
 return '<div class="explore-summary" aria-live="polite">共 <b>'+items.length+'</b> 项'+(items.length?' · 正在展示 '+(pageIndex*n+1)+'–'+(pageIndex*n+batch.length):'')+'</div>'
  +(batch.length?'<div class="cards">'+batch.map(card).join('')+'</div>':'<div class="empty">当前条件下没有委托。可以调整筛选或搜索词。</div>')
  +(pages>1?'<div class="pager"><button data-turn="-1" '+(!pageIndex?'disabled':'')+'>上一页</button><span>'+ (pageIndex+1)+' / '+pages+'</span><button data-turn="1" '+(pageIndex===pages-1?'disabled':'')+'>下一页</button></div>':'');
}
function explorer(page){
 const items=explorerItems(page);
 const counts=Object.fromEntries(Object.keys(categories).map(k=>[k,items.filter(t=>t.cat===k).length]));
 const filters='<div class="hall-domains">'+Object.entries({all:{label:'全部领域',icon:'file'},...categories}).map(([k,v])=>'<button class="domain '+(filter===k?'active':'')+'" data-filter="'+k+'" aria-pressed="'+(filter===k)+'">'+icon(v.icon)+'<span>'+v.label+'</span><b>'+(k==='all'?items.length:counts[k])+'</b></button>').join('')+'</div>';
 const tools='<div class="quest-tools"><input class="search" id="search" type="search" aria-label="搜索任务" placeholder="搜索委托、项目、来源或收益" value="'+esc(query)+'"><select id="questTime" aria-label="按用时筛选">'+exploreOptions({0:'不限用时',10:'10 分钟内',15:'15 分钟内',25:'25 分钟内',45:'45 分钟内'},maxMinutes)+'</select><select id="questReward" aria-label="按收益筛选">'+exploreOptions({all:'全部收益',...rewardKinds},rewardFilter)+'</select><select id="questStatus" aria-label="按完成状态筛选">'+exploreOptions({all:'全部状态',open:'未完成',done:'已完成'},progressFilter)+'</select></div>';
 return dateHead(page==='side'?'支线委托':page==='saved'?'我的收藏':'情报藏经阁',page==='side'?'自由历练':page==='saved'?'收藏卷宗':'全部情报')+(page==='side'?'<p class="hall-intro">任选感兴趣的委托，完成即可积累修为。每日主线另行计数。</p>':'')+filters+tools+'<div id="results">'+explorerResults()+'</div>'+(page==='library'?sourceInfo():'');
}
function sidePreview(tasks){
 const items=sidePool(tasks),done=finishedIds(),unused=items.filter(t=>!done.has(t.id));
 const picks=[];
 for(const cat of ['tech','science','creative','offer','finance']){
  const t=unused.find(t=>t.cat===cat);
  if(t)picks.push(t);
  if(picks.length===3)break;
 }
 return '<section class="side-preview"><div class="listhead"><div class="listtitle"><h2>支线委托</h2><span class="count">'+items.length+'</span></div><a class="browse-side" href="#side">浏览全部支线</a></div><div class="cards">'+picks.map(card).join('')+'</div></section>';
}
function latestFeed(){
 const local=state.feed;
 if(!local)return backgroundSnapshot;
 if(!backgroundSnapshot)return local;
 return Date.parse(local.checked)>Date.parse(backgroundSnapshot.checked)?local:backgroundSnapshot;
}
function sourceInfo(){
 const f=latestFeed(),bg=backgroundSnapshot;
 const time=bg?.lastScheduled?'最近后台采集 '+dateTime(bg.lastScheduled):'尚无定时采集记录';
 const status=syncing?'正在检查来源…':f?f.ok+'/'+f.sources+' 个来源可用':'尚未采集';
 return '<div class="sourcebox">'+icon('radar')+'<small>'+time+' · '+esc(status)+'</small><button id="sourceDetails">采集详情</button></div>';
}
function sourceDetails(){
 opened=null;const f=latestFeed(),bg=backgroundSnapshot;
 $('#dialog-label').textContent='情报采集';
 const rows=Object.entries(sourceNames).map(([id,name])=>{
  const result=f?.bySource?.[id];
  const msg=!result?'尚无记录':result.ok?'本次已获取':'本次未获取';
  return '<li><span>'+name+'</span><small>'+msg+'<br>'+(result?.success?'上次成功 '+dateTime(result.success):'暂无成功时间')+'</small></li>';
 }).join('');
 $('#detail').innerHTML='<h2>每日采集记录</h2><p>本机每日 07:00（北京时间）开始采集。休眠或网络中断后，在登录且联网时补采。成功的来源可返回零条新情报。</p><p class="source-meta">'+(bg?.lastScheduled?'定时采集最近运行于 '+dateTime(bg.lastScheduled):'尚无后台运行记录。Windows 请双击「启用每日采集.cmd」，macOS 请双击「启用每日采集.command」。')+'</p><p class="source-meta">'+(f?'最近检查 '+dateTime(f.checked)+' · '+(f.trigger==='scheduled'?'后台定时':f.trigger==='manual'?'本地采集':f.trigger==='verified'?'官方来源核验':'面板同步'):'尚无采集结果')+'</p><ul class="sourcegrid">'+rows+'</ul><p class="note">B 站征稿、学生礼包等人工收录条目按已知期限展示。</p><button class="secondary" data-sync '+(syncing?'disabled':'')+'>'+icon('refresh')+' 立即同步</button>';
 if(!dialog.open)dialog.showModal();
}
function render(){
 const page=currentPage();
 document.querySelectorAll('[data-page]').forEach(a=>{a.classList.toggle('active',a.dataset.page===page);if(a.dataset.page===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(page==='today'){
  const tasks=daily(),feature=tasks.find(t=>!todayRecords()[t.id]);
  main.innerHTML=dateHead('修行面板','个人修行录')+hero(tasks,feature)+sourceInfo()+'<div class="listhead"><div class="listtitle"><h2>今日主线</h2><span class="count">'+String(tasks.length).padStart(2,'0')+'</span></div>'+filterBar()+'</div>'+cards(tasks,'当前偏好下暂无待展示的委托。')+sidePreview(tasks);drawLandscape();
 }else if(page==='history'){
  let body='';Object.keys(records()).sort().reverse().forEach(d=>{const rows=Object.values(records()[d]);if(rows.length)body+='<section class="historygroup"><h2>'+d+'</h2>'+rows.map(r=>'<div class="record"><div><strong>'+esc(r.task.title)+'</strong><small>'+(r.track==='side'?'支线':'主线')+' · +'+(r.xp??xp(r.task))+' 修为 · '+esc(r.task.reward)+' · '+(r.task.conditional?(r.received?'奖励已确认':'待确认奖励'):'已打卡')+'</small>'+(r.reflection?'<small class="reflection">心得 · '+esc(r.reflection)+'</small>':'')+'</div>'+(r.task.conditional?'<button data-claim="'+esc(r.task.id)+'" data-date="'+d+'">'+(r.received?'撤销确认':'确认已获得')+'</button>':icon('check'))+'</div>').join('')+'</section>'});
  main.innerHTML=dateHead('成长手记','历练档案')+(body||'<div class="empty">完成行动并打卡后，可以在这里回看收获。</div>');
 }else{
  main.innerHTML=explorer(page);
 }
}
function detail(id){
 const t=lookup(id);if(!t)return;opened=t;
 const r=todayRecords()[id],expired=exp(t);
 const prior=Object.values(records()).find(rows=>rows[id])?.[id];
 const track=prior?(prior.track||'main'):(daily().some(v=>v.id===id)?'main':'side');
 const past=Object.entries(records()).some(([d,rows])=>d!==day&&rows[id]);
 $('#dialog-label').innerHTML=badge(t)+' · '+(track==='main'?'主线委托':'自由支线');
 $('#detail').innerHTML='<h2>'+esc(t.title)+'</h2><div class="note">'+icon('clock')+' 预计 '+t.minutes+' 分钟 · '+esc(t.news||(t.practice?'进阶复练':t.deadline?'限时机会':'常设项目'))+' · 完成 +'+xp(t)+' 修为'+'</div><div class="benefit">'+icon('gift')+esc(t.reward)+'</div><h3>为什么值得做</h3><p>'+esc(t.why)+'</p><h3>参与条件</h3><p>'+esc(t.need)+'</p>'+(t.deadline?'<p>截止时间（北京时间） '+dateTime(t.deadline)+'</p>':'')+'<h3>行动步骤</h3><ol>'+t.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol><h3>打卡标准</h3><p>'+esc(t.proof)+'</p><p class="note">'+(t.news?'来源更新时间 '+dateTime(t.published):(t.practice?'根据个人历练生成':(t.origin?'采集自官方目录或数据接口':'常设收录')))+' · '+esc(t.source)+'</p>'+(!r&&!expired&&!past?'<label for="reflection">修行心得（选填）</label><textarea class="note-input" id="reflection" maxlength="400" placeholder="记下作品、结果或下次想改进的地方"></textarea>':'')+'<div class="modal-actions"><a class="secondary" target="_blank" rel="noopener noreferrer" href="'+esc(t.url)+'">'+icon('link')+' 官方来源</a><button class="primary" id="check" '+(!r&&(expired||past)?'disabled':'')+'>'+icon('check')+(r?'撤销今日打卡':past?'已完成此委托':expired?'活动已结束':'完成并打卡')+'</button></div>';
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
function preferences(){
 opened=null;const p=prefs();$('#dialog-label').textContent='行动偏好';
 $('#detail').innerHTML='<h2>偏好设置</h2><p>根据关注领域和可用时间安排每日行动。</p><h3>关注领域</h3>'+Object.entries(categories).map(([k,v])=>'<label class="choice"><input type="checkbox" name="cat" value="'+k+'" '+(p.cats.includes(k)?'checked':'')+'>'+v.label+'</label>').join('')+'<h3>单项任务最长用时</h3><select aria-label="单项任务最长用时" id="max">'+[10,15,20,30,90].map(n=>'<option value="'+n+'" '+(n===p.max?'selected':'')+'>'+n+' 分钟</option>').join('')+'</select><div class="modal-actions"><span class="note">偏好和打卡保存在此浏览器</span><button class="primary" id="savePrefs">保存偏好</button></div>';
 dialog.showModal();
}
async function sync(force=false){
 if(syncing)return;
 const prior=latestFeed();
 if(!force&&prior?.checked&&dateKey(Date.parse(prior.checked))===day&&prior.ok===prior.sources&&prior.sources===Object.keys(sourceNames).length)return;
 syncing=true;render();let latest;
 try{
  if(location.protocol==='file:')latest=await collectSignals(fetch,prior,Date.now(),force);
  else{const r=await fetch('./api/signals'+(force?'?refresh=1':''),{signal:AbortSignal.timeout(110000)});if(!r.ok)throw Error();latest=await r.json();if(!Array.isArray(latest.items))throw Error()}
 }catch{latest={checked:new Date().toISOString(),sources:Object.keys(sourceNames).length,ok:0,items:[],bySource:Object.fromEntries(Object.keys(sourceNames).map(k=>[k,{...prior?.bySource?.[k],ok:false}]))}}
 if(!latest.ok)latest.items=(prior?.items||[]).filter(t=>!exp(t));
 state.feed=latest;syncing=false;save();render();if(dialog.open&&$('#dialog-label').textContent==='情报采集')sourceDetails();
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.open){detail(b.dataset.open);return}
 if(b.dataset.save){const t=lookup(b.dataset.save);if(!t)return;state.saved||={};if(state.saved[t.id]){delete state.saved[t.id];notify('已取消收藏')}else{state.saved[t.id]=t;notify('已收藏情报')}save();render();return}
 if(b.dataset.filter){filter=b.dataset.filter;pageIndex=0;render();return}
 if(b.dataset.turn){pageIndex+=Number(b.dataset.turn);$('#results').innerHTML=explorerResults();document.querySelector('.quest-tools')?.scrollIntoView?.({block:'start'});return}
 if(b.hasAttribute('data-sync')){sync(true);return}
 if(b.dataset.go){location.hash=b.dataset.go;return}
 if(b.dataset.claim){const r=records()[b.dataset.date]?.[b.dataset.claim];if(r){r.received=!r.received;save();render()}return}
 if(b.id==='sourceDetails'){sourceDetails();return}
 if(b.id==='prefs'){preferences();return}
 if(b.id==='close'){dialog.close();return}
 if(b.id==='savePrefs'){const cats=[...document.querySelectorAll('input[name=cat]:checked')].map(i=>i.value);state.prefs={cats,max:Number($('#max').value)};save();dialog.close();render();notify('行动偏好已更新');return}
 if(b.id==='check'&&opened){const t=opened;if(!t)return;state.records||={};state.records[day]||={};if(todayRecords()[t.id]){delete state.records[day][t.id];notify('已撤销打卡')}else if(!exp(t)&&!Object.values(records()).some(rows=>rows[t.id])){
   const track=daily().some(a=>a.id===t.id)?'main':'side';
   state.records[day][t.id]={task:t,track,at:new Date().toISOString(),received:false,xp:xp(t),reflection:($('#reflection')?.value||'').trim().slice(0,400)};notify('历练完成，修为 +'+xp(t))
 }save();dialog.close();render()}
});
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;pageIndex=0;$('#results').innerHTML=explorerResults()}});
document.addEventListener('change',e=>{
 const id=e.target.id;
 if(id==='questTime')maxMinutes=Number(e.target.value);
 else if(id==='questReward')rewardFilter=e.target.value;
 else if(id==='questStatus')progressFilter=e.target.value;
 else return;
 pageIndex=0;$('#results').innerHTML=explorerResults();
});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
window.addEventListener('hashchange',()=>{filter='all';query='';maxMinutes=0;progressFilter='all';rewardFilter='all';pageIndex=0;render();window.scrollTo(0,0)});
window.addEventListener('resize',drawLandscape);
window.addEventListener('storage',e=>{if(e.key===key){state=readState();render()}});
function rollover(){if(dateKey()!==day){day=dateKey();if(dialog.open)dialog.close();render();sync()}}
setInterval(rollover,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)rollover()});
render();sync();
