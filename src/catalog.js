const categories = {
  creative: {label:'视觉创作',icon:'spark',color:'rose'},
  tech: {label:'前沿技术',icon:'cpu',color:'blue'},
  offer: {label:'免费机会',icon:'gift',color:'orange'},
  science: {label:'科学探索',icon:'atom',color:'violet'},
  finance: {label:'金融数据',icon:'chart',color:'cyan'}
};
const catalog = [
  {id:'bili-vlog-202612',cat:'offer',title:'投一条 Vlog，参与 B 站奖金瓜分',desc:'「寻找 100 个宝藏 vlogger」正在征稿。手里有合适的原创素材，就能整理成一次有效投稿。',reward:'合规稿件有机会分得贝壳奖励',minutes:45,source:'哔哩哔哩 · 闪闪发光的生活官',url:'https://www.bilibili.com/opus/1253368510381293571',deadline:'2026-12-10T23:59:00+08:00',published:'2026-09-29T13:49:00+08:00',news:'限时征稿',need:'需有 B 站账号和符合主题的首发原创生活或文化 Vlog。45 分钟按已有素材估算，重新拍摄另计。',why:'12 月 10 日截稿。活动总奖池为 1 万元，主办方根据有效投稿数量和质量分配，个人金额待评定。',steps:['阅读官方规则，挑选一段符合文化交流或日常生活主题的原创素材。','剪成有实际内容的 Vlog，添加规则列出的任一活动话题后投稿。','保留投稿地址，活动结束后继续公开至少 30 个工作日。'],proof:'保存有效稿件链接即可记为投稿完成。收到站内发奖通知并查到贝壳后，再确认奖励。',conditional:true},
  {id:'whisper',cat:'tech',title:'把一段录音转成离线字幕',desc:'用 whisper.cpp 在本地转写音频，把录音整理成可编辑的字幕。',reward:'一份可编辑的 SRT 字幕',minutes:30,source:'whisper.cpp',url:'https://github.com/ggml-org/whisper.cpp',need:'有一台可安装软件的电脑，首次运行需要下载模型。',why:'适合手头有会议、访谈或视频素材时完成，之后可复用同一套流程。',steps:['按官方快速入门安装工具，下载适合语言的模型。','用自有音频或仓库样例运行转写，选择 SRT 输出。','打开字幕，抽查三句并修正识别错误。'],proof:'保存一份已校对的 .srt 文件。'},
  {id:'student',cat:'offer',title:'申请 GitHub 学生开发者礼包',desc:'核对学生资格，找出你正在使用的开发工具可以领取哪些权益。',reward:'审核通过后可领取学生权益',minutes:15,source:'GitHub Education',url:'https://education.github.com/pack',need:'需要符合官方学生资格，有 GitHub 账号和可用于验证的在读证明。',why:'如果近期要订阅开发工具，先查学生权益可以避免重复付费。',steps:['查看官方资格与证明材料要求。','从当前权益列表选出一项你会实际使用的工具。','通过官方入口提交申请并保存提交记录。'],proof:'保存申请回执。权益需审核通过后按各合作方规则领取。',conditional:true},
  {id:'pendulum',cat:'science',title:'用虚拟单摆验证周期规律',desc:'打开 PhET 实验室，只改变摆长，测出两组振动周期。',reward:'一份可复查的物理实验记录',minutes:10,source:'PhET · 科罗拉多大学',url:'https://phet.colorado.edu/zh_CN/simulations/pendulum-lab',need:'浏览器即可运行。',why:'用十分钟做一次控制变量实验，理解单摆周期和摆长的关系。',steps:['打开单摆模拟，设置较小的初始角度。','分别选两种摆长，保持质量、重力和角度一致。','记录各自十次往返所用时间并计算平均周期。'],proof:'留下两组摆长、周期和一句观察结论。'},
  {id:'fred',cat:'finance',title:'做一张自己的通胀趋势图',desc:'从 FRED 获取美国 CPI 数据，画出过去一年的月度变化。',reward:'一张注明数据来源的趋势图',minutes:15,source:'FRED · 圣路易斯联储',url:'https://fred.stlouisfed.org/series/CPIAUCSL',need:'浏览器和可打开 CSV 的表格软件。',why:'下次读到通胀消息时，可以自己核对原始数据和统计口径。',steps:['打开 CPIAUCSL 序列，确认月度、季调和单位。','选择最近一年并下载数据，或直接在官方图表上调整日期。','保存图表，标注单位、时间范围和数据来源。'],proof:'保存带有来源与单位的折线图。'},
  {id:'ollama',cat:'tech',title:'在电脑上跑通一个本地模型',desc:'用 Ollama 试跑小模型，让自己的电脑完成一次离线问答。',reward:'一个能重复调用的本地模型',minutes:30,source:'Ollama',url:'https://github.com/ollama/ollama',need:'可安装软件的电脑，按可用内存和磁盘空间选择模型。下载时间另计。',why:'适合想在本地处理草稿、笔记或重复文本任务的人。',steps:['从官方说明选择对应平台的安装方式。','挑选内存可承载的本地小模型，下载并运行。','输入一条日常任务，保存模型名、提示词和结果。'],proof:'保存一次本地推理的输出样例。'},
  {id:'nasa',cat:'science',title:'参与一次 NASA 公民科学观测',desc:'从开放项目里选一项线上分类任务，用真实样本练习科学观察。',reward:'一条亲手提交的观测记录',minutes:20,source:'NASA Citizen Science',url:'https://science.nasa.gov/citizen-science/',need:'根据项目核对语言、地区和账号要求。',why:'想体验真实科研数据时，可以从开放分类任务开始。',steps:['在官方目录中筛选当前接收参与的线上项目。','完成教程和练习样本。','按项目说明提交首个分类或观测。'],proof:'保存一次成功提交的记录。'},
  {id:'uv',cat:'tech',title:'用 uv 建立可复现的 Python 环境',desc:'为一个小项目锁定依赖，在新目录复现相同的运行环境。',reward:'一份可复用的项目锁文件',minutes:20,source:'Astral · uv',url:'https://github.com/astral-sh/uv',need:'一台开发电脑，以及一个练习用 Python 项目。',why:'下次换设备或与同伴协作时可以复现依赖。',steps:['按官方文档安装 uv，在练习目录初始化项目。','添加要用的依赖并生成锁文件。','在新的测试目录中用锁文件同步并运行示例。'],proof:'保存锁文件和一次运行成功的结果。'}
];

const verifiedRelease={...catalog.find(t=>t.id==='whisper'),id:'whisper@v1.9.6',base:'whisper',published:'2026-11-23T17:51:11Z',news:'新版本 v1.9.6',url:'https://github.com/ggml-org/whisper.cpp/releases/tag/v1.9.6'};
