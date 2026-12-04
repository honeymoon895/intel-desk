const sourceNames = {
  vizDiscovery:'GitHub 新项目 · 数据可视化',noteDiscovery:'GitHub 新项目 · 笔记工具',phet:'PhET 实验目录',matplotlib:'Matplotlib 示例库',loc:'美国国会图书馆免费图集',wdi:'世界银行发展指标',codeforces:'Codeforces 赛事日历',
  ...Object.fromEntries(toolProjects.map(([repo,name])=>['tool:'+repo,name])),
  whisper:'whisper.cpp', ollama:'Ollama', uv:'Astral uv', epic:'Epic 限免', usgs:'USGS 地震观测', ecb:'欧洲央行参考汇率'
};
const feedDay = ms => new Date(ms + 8*3600000).toISOString().slice(0,10);
function currentItem(t,now) {
  if(t.deadline)return Date.parse(t.deadline)>now;
  return !t.published||now-Date.parse(t.published)<14*86400000;
}
async function collectSignals(fetcher=fetch, previous=null, now=Date.now(), force=false) {
  const checked=new Date(now).toISOString();
  async function get(url,format='json') {
    const response=await fetcher(url,{signal:AbortSignal.timeout(12000)});
    if(!response.ok)throw Error('HTTP '+response.status);
    return response[format]();
  }
  async function release(repo,base){
    const list=base.startsWith('tool:');
    const response=await get('https://api.github.com/repos/'+repo+(list?'/releases?per_page=5':'/releases/latest'));
    const item=list?response.find(r=>!r.draft&&!r.prerelease):response;
    if(list&&!item)return [];
    if(!item.tag_name || !Number.isFinite(Date.parse(item.published_at)))throw Error('发布数据缺失');
    if(item.draft || item.prerelease || now-Date.parse(item.published_at)>14*86400000)return [];
    const origin=catalog.find(t=>t.id===base)||toolSeeds.find(t=>t.id===base);
    return [{...origin,base,id:base+'@'+item.tag_name,published:item.published_at,news:'新版本 '+item.tag_name,why:origin.source+' 在 '+item.published_at.slice(0,10)+' 发布了 '+item.tag_name+'。'+origin.why,url:'https://github.com/'+repo+'/releases/tag/'+encodeURIComponent(item.tag_name),steps:['先查看本次发布说明，再从项目主页进入安装文档。',...origin.steps]}];
  }
  async function epic(){
    const data=await get('https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?locale=zh-CN&country=CN&allowCountries=CN');
    return data.data.Catalog.searchStore.elements.flatMap(game=>{
      if(game.price?.totalPrice?.discountPrice!==0||!game.price.totalPrice.originalPrice)return [];
      const p=game.promotions?.promotionalOffers?.flatMap(g=>g.promotionalOffers||[]).find(p=>p.discountSetting?.discountPercentage===0&&Date.parse(p.startDate)<=now&&now<Date.parse(p.endDate));
      if(!p)return [];
      return [{id:'epic-'+game.id+'-'+p.endDate,cat:'offer',title:'免费领取《'+game.title+'》',desc:'核对 Epic 中国区活动价格，趁限免期将游戏加入自己的库。',reward:'活动条件满足后获得游戏许可',minutes:5,source:'Epic Games Store',url:'https://store.epicgames.com/zh-CN/free-games',need:'适用地区的 Epic 账号，领取页最终金额为零。',why:'本期领取窗口有限。',steps:['在官方限免页面找到该游戏。','登录并确认地区、版本与最终金额。','领取后在游戏库中确认。'],proof:'游戏出现在自己的游戏库中。',conditional:true,deadline:p.endDate,published:p.startDate,news:'限时领取'}];
    }).slice(0,4);
  }
  async function earthquakes(){
    const data=await get('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson');
    if(!Array.isArray(data.features))throw Error('观测数据缺失');
    const event=data.features.find(f=>/^[\w-]+$/.test(f.id)&&Number.isFinite(f.properties?.time)&&Number.isFinite(f.properties.mag)&&Number.isFinite(f.geometry?.coordinates?.[2]));
    if(!event)return [];
    const p=event.properties,d=new Date(p.time).toISOString();
    return [{id:'usgs-'+event.id,cat:'science',title:'读懂一次真实地震的观测记录',desc:p.place+' 的 M'+p.mag+' 地震已有公开记录。试着区分震级、深度和烈度。',reward:'一张带来源的地震观测卡',minutes:10,source:'美国地质调查局 USGS',url:'https://earthquake.usgs.gov/earthquakes/eventpage/'+event.id,need:'浏览器即可完成。',why:'用公开实测数据练习读懂地震报告。',steps:['打开事件页，记录发生时间、震级类型、震中与深度。','查看地图并标出震中。','写下深度与震级分别衡量什么，注明链接。'],proof:'留下一张包含震级、深度、地图位置的观测卡。',published:d,news:'观测记录'}];
  }
  async function rates(){
    const xml=await get('https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml','text');
    const day=xml.match(/\btime=['"](\d{4}-\d\d-\d\d)['"]/)?.[1], rate=xml.match(/currency=['"]CNY['"]\s+rate=['"]([0-9.]+)['"]/)?.[1];
    if(!day||!(Number(rate)>0))throw Error('汇率数据缺失');
    return [{id:'ecb-cny-'+day,cat:'finance',title:'用欧央行参考汇率做一次换算',desc:day+' 公布的参考值为 1 欧元兑 '+rate+' 元人民币，试算一笔 100 欧元的预算。',reward:'一张可复用的汇率换算表',minutes:10,source:'欧洲中央银行',url:'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html',need:'一款表格工具。参考汇率仅用于练习。',why:'学会分辨基准货币、报价方向和数据日期。',steps:['在官方页面核对人民币参考值和发布日期。','给日期、欧元金额、参考汇率和人民币结果各建一列。','输入 100 欧元，用公式换算并标明参考汇率用途。'],proof:'保存带有日期、来源和换算公式的表格。',published:day+'T00:00:00Z',news:'参考汇率'}];
  }
  async function labs(){
    const raw=await get('https://raw.githubusercontent.com/phetsims/perennial/main/data/active-sims','text');
    const active=new Set(raw.trim().split(/\s+/));
    const matches=labSeeds.filter(t=>active.has(t.id.slice(4)));
    if(!matches.length)throw Error('未识别实验目录');
    return matches;
  }
  function galleryLinks(html,base,pattern){
    const links=new Map();
    for(const anchor of html.matchAll(/<a\b[^>]*?\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){
      let link;try{link=new URL(anchor[1],base)}catch{continue}
      if(link.origin!==new URL(base).origin||link.search||link.hash)continue;
      const key=link.pathname.match(pattern)?.[1];
      const name=anchor[2].replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&#39;|&apos;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();
      if(key&&name&&name.length<110&&!links.has(key))links.set(key,name);
    }
    if(!links.size)throw Error('未识别官方目录');
    return links;
  }
  async function gallery(type){
    const art=type==='loc', base=art?'https://www.loc.gov/free-to-use/':'https://matplotlib.org/stable/gallery/index.html';
    const pattern=art?/^\/free-to-use\/([a-z0-9-]+)\/$/:/^\/stable\/gallery\/([a-z0-9_]+\/(?!index\.)[a-z0-9_]+)\.html$/;
    const links=galleryLinks(await get(base,'text'),base,pattern);
    const seeds=art?collectionSeeds:chartSeeds, prefix=art?'loc:':'mpl:';
    const known=new Map(seeds.map(t=>[t.id,t]));
    const matched=[],newcomers=[];
    for(const [key,name] of links){
      const t=known.get(prefix+key);
      if(t)matched.push(t);
      else if(art)newcomers.push(collectionTask(key,name,'用「'+name+'」图集制作一页选题参考','一页包含原图出处的选题参考'));
      else newcomers.push(chartTask(key,'改作图例 · '+name,'复现 '+name+'，换入自己的数据，并解释图中一个具体差异。'));
    }
    // Rotate extra discoveries daily, leaving the individually designed projects available.
    const offset=newcomers.length?Math.floor((now+8*3600000)/86400000)%newcomers.length:0;
    return [...matched,...newcomers.slice(offset).concat(newcomers.slice(0,offset)).slice(0,24)];
  }
  async function development(){
    const codes=indicators.map(([code])=>code).join(';');
    const data=await get('https://api.worldbank.org/v2/country/CHN/indicator/'+codes+'?source=2&format=json&mrnev=1&per_page=100');
    if(!Array.isArray(data?.[1]))throw Error('无法读取指标数据');
    const latest=new Map();
    for(const r of data[1]){
      if(!r.indicator?.id||!/^\d{4}$/.test(r.date)||typeof r.value!=='number'||!Number.isFinite(r.value))continue;
      if(!latest.has(r.indicator.id)||latest.get(r.indicator.id).date<r.date)latest.set(r.indicator.id,r);
    }
    return indicatorSeeds.flatMap((t,i)=>{
      const [code,,unit]=indicators[i],r=latest.get(code);
      if(!r)return [];
      return [{...t,desc:r.date+' 年观测值为 '+Number(r.value.toPrecision(5))+'（'+unit+'）。'+t.desc}];
    });
  }
  async function contests(){
    const data=await get('https://codeforces.com/api/contest.list?gym=false');
    if(data.status!=='OK'||!Array.isArray(data.result))throw Error('赛历不可用');
    return data.result.filter(r=>r.phase==='BEFORE'&&Number.isInteger(r.id)&&r.name&&r.startTimeSeconds*1000>now)
      .sort((a,b)=>a.startTimeSeconds-b.startTimeSeconds).slice(0,12).map(r=>({
        id:'cf:'+r.id,cat:'offer',title:'准备参赛 · '+r.name,source:'Codeforces',url:'https://codeforces.com/contests/'+r.id,
        desc:'核对开始时间与参赛资格，选一题同类型往届练习做赛前热身。',reward:'一份赛前练习记录和日历提醒',
        why:'在开赛前为真实赛程预留练习时间。',need:'浏览器；正式报名另按主办方要求。',minutes:25,deadline:new Date(r.startTimeSeconds*1000).toISOString(),
        steps:['在赛历中确认编号与时区，检查本场规则。','从官方题库选一道同类型练习，保存思路或提交结果。','将比赛加入日历并设提醒。'],proof:'保存练习记录及日历事件。'
      }));
  }
  async function discover(topic){
    const viz=topic==='data-visualization';
    const since=new Date(now-14*86400000).toISOString().slice(0,10);
    const q='topic:'+topic+' created:>='+since+' archived:false fork:false stars:>=5';
    const data=await get('https://api.github.com/search/repositories?q='+encodeURIComponent(q)+'&sort=stars&order=desc&per_page=12');
    if(!Array.isArray(data.items))throw Error('项目列表不可用');
    return data.items.filter(r=>/^[\w.-]+\/[\w.-]+$/.test(r.full_name)&&Number.isFinite(Date.parse(r.created_at))&&!r.archived&&!r.fork&&!toolProjects.some(([repo])=>repo.toLowerCase()===r.full_name.toLowerCase())).map(r=>({
      id:'discover:'+r.full_name.toLowerCase(),cat:viz?'creative':'tech',title:'试评 '+r.full_name.split('/')[1],
      desc:'近期收录的'+(viz?'可视化项目':'笔记工具')+'。'+String(r.description||'打开项目主页查看展示与支持范围。').slice(0,160),
      source:r.full_name,url:'https://github.com/'+r.full_name,published:r.created_at,news:'新开源项目',minutes:15,
      need:'浏览器及自备的非敏感练习数据。先查仓库的许可和公开演示。',
      reward:viz?'一张图表工具适用性评测卡':'一份笔记流程试用记录',
      why:viz?'判断新项目能否清楚呈现你关心的数据。':'判断这款新工具是否适合自己的记录和检索习惯。',
      steps:viz?['读官方示例，确认支持的图型和输入格式。','在公开演示中对照自己的数据需求，记录一个支持项和一个限制。','保存演示链接、截图及选用结论。']:['在 README 找到笔记输入、组织和检索的演示。','用一条具体的记录需求核对官方示例，记下一项便利和一项限制。','保存依据及是否值得继续试用的结论。'],
      proof:'保存带项目链接、具体场景和判断依据的评测记录。'
    }));
  }
  const jobs={vizDiscovery:()=>discover('data-visualization'),noteDiscovery:()=>discover('note-taking'),whisper:()=>release('ggml-org/whisper.cpp','whisper'),ollama:()=>release('ollama/ollama','ollama'),uv:()=>release('astral-sh/uv','uv'),epic,usgs:earthquakes,ecb:rates,phet:labs,loc:()=>gallery('loc'),matplotlib:()=>gallery('mpl'),wdi:development,codeforces:contests};
  for(const [repo] of toolProjects)jobs['tool:'+repo]=()=>release(repo,'tool:'+repo);
  const queue=Object.entries(jobs),entries=new Array(queue.length);
  let cursor=0;
  async function consume(){
    while(cursor<queue.length){
      const i=cursor++,[id,run]=queue[i],old=previous?.bySource?.[id];
      if(!force&&old?.ok&&old.success&&feedDay(Date.parse(old.success))===feedDay(now)){entries[i]=[id,old];continue}
      try{entries[i]=[id,{ok:true,success:checked,items:await run()}]}
      catch{entries[i]=[id,{ok:false,success:old?.success||null,items:(old?.items||[]).filter(t=>currentItem(t,now))}]}
    }
  }
  await Promise.all(Array.from({length:5},consume));
  const bySource=Object.fromEntries(entries);
  const ok=entries.filter(([,s])=>s.ok).length;
  const combined=entries.flatMap(([origin,s])=>s.items.filter(t=>currentItem(t,now)).map(t=>({...t,origin})));
  const items=[...new Map(combined.map(t=>[t.id,t])).values()];
  return {checked,ok,sources:entries.length,bySource,items};
}
