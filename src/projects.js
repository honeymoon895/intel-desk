// Each project pairs a source with one observable result and a concrete check.
const toolProjects = [
 ['jqlang/jq','jq','从嵌套 JSON 提取一张清单','选一份公开 JSON，筛出两个字段，再按其中一个字段排序。','一条可复用的查询和一份结果清单','对照原文件抽查首尾两项。'],
 ['sharkdp/bat','bat','给代码阅读加上语法高亮','用同一段源码比较纯文本和带行号的高亮输出。','一份带行号的代码阅读笔记','记录你引用的行号和函数名。'],
 ['sharkdp/fd','fd','为素材目录写一个搜索规则','在练习目录中按扩展名与文件名查找图片。','一条能定位素材的搜索命令','添加一个符合条件的测试文件，再运行一次。'],
 ['BurntSushi/ripgrep','ripgrep','在笔记库里找出所有待办','为待办约定标记，让搜索结果带上文件名与行号。','一份跨文件待办清单','抽查两条匹配，并确认无关词被排除。'],
 ['duckdb/duckdb','DuckDB','用 SQL 汇总一份 CSV','挑选包含日期与数值的表，按月份分组并求和。','一张按月汇总的数据表','比较汇总前后的总和。'],
 ['pola-rs/polars','Polars','清理一张有缺失值的表','给练习表设定缺失值规则，并统计处理前后的有效行数。','一份数据清洗脚本','对照原始数据解释受影响的行。'],
 ['jgm/pandoc','Pandoc','把 Markdown 笔记排成 Word 文档','用含标题、表格和列表的笔记生成可编辑的 DOCX。','一份可继续编辑的 Word 文档','打开文档检查标题层级与表格。'],
 ['typst/typst','Typst','排一页带公式的学习讲义','在一页中排入标题、一个公式和图注，再导出 PDF。','一份可复用的讲义模板','修改公式并重新导出，检查版面。'],
 ['mermaid-js/mermaid','Mermaid','把工作步骤画成流程图','拆解一个经常重复的工作，画出步骤、判断和结束条件。','一张可编辑的流程图','沿着每个分支走一遍，确认都有出口。'],
 ['excalidraw/excalidraw','Excalidraw','画一张产品交互草图','为一个常用操作画出三个界面，并标出点击顺序。','一份可继续迭代的交互草图','保存源文件并重新打开。'],
 ['obsproject/obs-studio','OBS Studio','录一段屏幕操作教程','建立只采集指定窗口的场景，录制一段带讲解的操作。','一段可分享的演示视频','回放检查画面边界、音量和文字清晰度。'],
 ['audacity/audacity','Audacity','为一段录音消除过长停顿','在自己的录音副本中裁去静音，保留自然的句间停顿。','一段剪辑完成的音频','导出后用耳机试听两个衔接处。'],
 ['HandBrake/HandBrake','HandBrake','找出适合分享的视频压缩参数','用同一段自有视频比较两种质量设置的大小和细节。','一组画质与体积对照样本','在同一帧比较边缘和字幕。'],
 ['KDE/kdenlive','Kdenlive','剪一段有镜头节奏的短片','用三段自有素材拼出开场、主体和结尾。','一段完整的三镜头短片','检查切点、片尾与导出分辨率。'],
 ['godotengine/godot','Godot','做一个能用方向键移动的角色','在空场景中放入图形，连接方向输入并限制移动范围。','一个可操作的二维场景','分别测试四个方向和边界。'],
 ['FreeCAD/FreeCAD','FreeCAD','画一个可以改尺寸的零件','给矩形草图加尺寸约束，再拉伸出简单实体。','一份参数化零件模型','改动一个尺寸后检查模型是否跟随变化。'],
 ['openscad/openscad','OpenSCAD','用参数生成一个收纳盒模型','把长宽高和壁厚设为变量，用布尔差集挖出内腔。','一个可以调整大小的盒体模型','改变壁厚，检查内腔仍有效。'],
 ['OpenRefine/OpenRefine','OpenRefine','统一表格里的多种名称写法','用文本分面找出同一名称的拼写变体，逐项核对后合并。','一张名称规范的表格','对照处理前后的类别数和总行数。'],
 ['jamovi/jamovi','jamovi','给一组实验数据做描述统计','按组整理练习数据，比较各组均值、中位数与离散程度。','一份有分组说明的统计摘要','确认单位、样本量和缺失值设置。'],
 ['zotero/zotero','Zotero','整理一组能重新找到的参考文献','加入三篇同主题资料，核对作者、年份并添加标签。','一个带规范元数据的文献集合','在文献库中用标签重新找到三篇资料。'],
 ['JabRef/jabref','JabRef','为一篇文章整理引用条目','核对三篇来源的 DOI、作者和出版年份，导出 BibTeX。','一份可导入的参考文献文件','在新库中打开导出的条目。'],
 ['joplin/joplin','Joplin','把零散笔记整理成主题索引','给三条相关记录加统一标签，用内部链接做一页索引。','一页可复用的笔记导航','逐个打开索引链接。'],
 ['rclone/rclone','rclone','验证一份本地文件副本','选一个练习目录，将其复制到空目录，再比较两份文件。','一份经核对的备份样例','记录核对结果和文件数量。'],
 ['ImageMagick/ImageMagick','ImageMagick','把一批图片整理成联系表','给自己的图片生成等宽缩略图，排成方便挑选的网格。','一张有文件名索引的联系表','按联系表找到两张原图。'],
 ['gephi/gephi','Gephi','把人物关系表画成网络图','输入一组自编角色和关系，调整布局并标注核心节点。','一张带图例的关系网络图','抽查三条边的两端与原表一致。'],
 ['jgraph/drawio-desktop','draw.io','给个人项目做一张模块图','为输入、处理和输出分组，再补上相互依赖的连线。','一张可编辑的项目模块图','从入口出发沿连线解释一次数据流。']
];
const toolSeeds=toolProjects.map(([repo,source,title,action,reward,proof])=>({
 id:'tool:'+repo,cat:'tech',title,source,url:'https://github.com/'+repo,minutes:25,desc:action,reward,proof,
 need:'可运行该项目的电脑和一份练习素材，首次安装时间另计。',why:action,
 steps:['从项目主页选择官方安装方式或在线演示。',action,proof]
}));

const labRows = [
 ['bending-light','测出入射角与折射角','固定两侧介质，改变三次入射角，用量角器读数。','一张折射角对照表'],
 ['balancing-act','用力矩预测跷跷板平衡点','改变砝码的质量和离支点的距离，预测平衡位置再验证。','两组平衡位置的预测与实测'],
 ['balloons-and-static-electricity','追踪气球摩擦后的电荷','摩擦前后分别记录电子的位置，再把气球靠近墙。','一幅标注电荷移动方向的图'],
 ['blackbody-spectrum','比较不同温度的辐射峰','调整三次温度，记录每次光谱峰值对应的波长。','一张温度与峰值波长对照图'],
 ['buoyancy','预测哪些物体会浮起来','选两种材质，记录体积与质量，先预测再放入水中。','一张浮沉预测与验证表'],
 ['capacitor-lab-basics','测量极板间距对电容的影响','保持面积相同，改变极板间距并记录电容。','一条间距与电容曲线'],
 ['charges-and-fields','画出两个电荷周围的场','放入一正一负两个电荷，用传感器记录五处场的方向。','一张带五个采样点的电场图'],
 ['circuit-construction-kit-dc','比较串联和并联灯泡','用同一电源搭出两种接法，测各支路电流。','两张电路图和对应电流读数'],
 ['collision-lab','核对碰撞前后的总动量','让两个小球相撞，分别用质量和速度计算总动量。','一份碰撞前后的动量核算表'],
 ['color-vision','用三色光配出目标颜色','设定一个目标颜色，改变红绿蓝光强度并记录组合。','一张加色混合配方卡'],
 ['coulombs-law','检验静电力随距离的变化','固定电荷量，将间距翻倍，计算两次力的比值。','一组距离与力的比值记录'],
 ['curve-fitting','比较两种曲线的拟合效果','放置多个数据点，分别尝试两种拟合并比较残差。','一张模型误差比较图'],
 ['density','根据质量与体积识别材料','分别读取质量与排水体积，计算两块材料的密度。','一张带单位的密度鉴定卡'],
 ['diffusion','观察温度对扩散快慢的影响','固定粒子数，比较两种温度下粒子混合的过程。','一组相同时刻的扩散对照图'],
 ['energy-skate-park','追踪滑板运动中的能量转换','从同一高度释放滑板，在三个位置读取能量分布。','一份沿轨道的能量账本'],
 ['faradays-law','用磁铁运动解释感应电压','保持线圈相同，比较慢速、快速与反向移动磁铁时的读数。','三种运动方式的感应记录'],
 ['forces-and-motion-basics','测出物体开始滑动的条件','先逐步增加推力，再改变摩擦设置重复观测。','一张推力阈值记录表'],
 ['fourier-making-waves','合成一段复杂波形','从一个谐波开始逐项加入新谐波，保留三次图形。','一组波形合成过程图'],
 ['friction','观察摩擦引起的能量变化','让两块材料相互滑动，把滑动前后的粒子运动画出来。','一张摩擦过程微观示意图'],
 ['gas-properties','固定体积比较气压与温度','保持容器体积和粒子数不变，测三组温度与压强。','一张定容气体的实验表'],
 ['geometric-optics','用透镜得到不同大小的像','固定透镜焦距，将物体放在三个距离并观察成像。','一份物距和成像性质对照表'],
 ['gravity-and-orbits','比较两种初速度下的轨道','固定中心天体和起点，只调整初速度并描出轨迹。','两条带初始条件的轨道草图'],
 ['gravity-force-lab','用两组测量检查引力变化','固定距离，改变一个物体的质量并记录力。','一个质量与引力的实测比例'],
 ['greenhouse-effect','比较两种大气设置下的能量流','固定其他条件，切换温室气体水平并观察能量流动。','一张带条件说明的能量流向图'],
 ['hookes-law','测量一根弹簧的劲度系数','依次施加三种拉力，记录伸长量并计算斜率。','一条力与伸长量关系曲线'],
 ['keplers-laws','比较行星轨道上相等时间段','选择椭圆轨道，对照近日点和远日点附近的扫过面积。','一张标注等时间段的轨道图'],
 ['least-squares-regression','可视化回归直线的误差','加入一个离群点，比较拟合直线与残差的变化。','一张含离群点影响的回归对照图'],
 ['magnet-and-compass','用指南针描出磁场方向','固定条形磁铁，在磁极和侧面选六处记录指南针方向。','一张六点磁场测绘图'],
 ['masses-and-springs','测量负载对振动周期的影响','保持同一根弹簧，比较两种质量振动十次的时间。','两组质量与平均周期记录'],
 ['normal-modes','区分振动系统的两种模态','改变初始位移，比较各质点同向与反向的运动。','两幅标注相位的振动模式图'],
 ['ohms-law','用电压电流数据反推电阻','保持电阻设置不动，读取三组电压与电流并计算比值。','一张电阻测算表'],
 ['resistance-in-a-wire','分辨导线长度与截面积的影响','每次只改变一个几何量，记录电阻与原值之比。','一张导线参数影响对照表'],
 ['wave-on-a-string','比较绳波的两种边界反射','发出相同波脉冲，比较固定端与自由端的反射方向。','两幅标注反射方向的波形图'],
 ['wave-interference','标出双源波的相长与相消位置','设置两个同频波源，标出振幅最大与最小的点。','一张有节点标记的干涉图'],
 ['under-pressure','画出水压随深度的变化','在同一种液体中选择三个深度读取压力并作图。','一条液体深度与压力曲线'],
 ['projectile-motion','比较不同抛射角的落点','固定初速度和发射高度，用三个角度记录落点。','一份角度与水平射程记录']
];
const labSeeds=labRows.map(([slug,title,action,reward])=>({
 id:'lab:'+slug,cat:'science',title,desc:action,reward,minutes:15,source:'PhET 互动实验室',
 url:'https://phet.colorado.edu/zh_CN/simulations/'+slug,need:'支持现代网页模拟的浏览器。',
 why:'通过可重复的实验回答「'+title+'」这个问题。',steps:['打开官方模拟，标记起始条件。',action,'保存读数或截图，写一句能由结果支持的结论。'],proof:reward+'，注明使用的条件。'
}));

const indicators=[
 ['NY.GDP.PCAP.CD','人均 GDP','现价美元','标出一次明显波动，注明汇率和价格口径。'],
 ['NY.GDP.MKTP.KD.ZG','实际 GDP 增速','年增速 %','找出增速最高的一年，并与次年比较。'],
 ['FP.CPI.TOTL.ZG','消费价格通胀','年变化 %','找出最高和最低年份，区分价格水平与变化率。'],
 ['SP.URB.TOTL.IN.ZS','城镇人口占比','占总人口 %','用百分点写出起点与终点的差异。'],
 ['SP.DYN.LE00.IN','出生时预期寿命','年','比较两个时期的变化幅度，注明统计年份。'],
 ['SP.POP.GROW','人口增长率','年增长 %','标注增速最低年份与零增长线的位置。'],
 ['NE.EXP.GNFS.ZS','出口占 GDP 比重','占 GDP %','挑出一个高点，检查比重的分母。'],
 ['NE.IMP.GNFS.ZS','进口占 GDP 比重','占 GDP %','给最大变化的相邻年份加上数据标签。'],
 ['NV.IND.MANF.ZS','制造业增加值占比','占 GDP %','比较首尾两年的占比差，并保留计算公式。'],
 ['NV.SRV.TOTL.ZS','服务业增加值占比','占 GDP %','写下份额变化方向和观测时间范围。'],
 ['GB.XPD.RSDV.GD.ZS','研发支出强度','占 GDP %','标记哪些年份有空值，按可用年份比较。'],
 ['IT.NET.USER.ZS','互联网使用率','占人口 %','找出数据中首次超过一半的年份。'],
 ['EG.ELC.ACCS.ZS','电力可及率','占人口 %','检查高位时期的小数差异，并标明精度。'],
 ['NE.GDI.FTOT.ZS','固定资本形成占比','占 GDP %','比较两个五年区间的平均比重。'],
 ['SP.POP.65UP.TO.ZS','65 岁以上人口占比','占人口 %','计算最新与十年前的百分点差。'],
 ['SL.UEM.TOTL.ZS','失业率估计','占劳动力 %','记录指标定义，注明与总人口占比的区别。']
];
const indicatorSeeds=indicators.map(([code,name,unit,focus])=>({
 id:'wdi:'+code,cat:'finance',title:'绘制中国'+name+'趋势图',desc:focus,source:'世界银行 WDI',minutes:15,
 url:'https://data.worldbank.org/indicator/'+code+'?locations=CN',reward:'一张带年份和单位的'+name+'图',
 need:'浏览器或表格工具，选择中国数据。',why:'用可追溯的数据回答关于'+name+'的问题。',
 steps:['下载该指标的中国年度序列，保留年份与数值。','以「'+unit+'」为纵轴作图，保留缺失年份标记。',focus],
 proof:'保存图表，标出指标代码 '+code+'、数据来源和观察结论。'
}));

const collectionRows=[
 ['architecture-and-design','建筑设计','从三张建筑图里提炼立面构图','一页建筑构图参考'],
 ['baseball-cards','棒球卡','拆解一张老球员卡的正反面版式','一张可替换信息的卡片模板'],
 ['bicycles','自行车','对照两个年代的车架与车轮细节','一页自行车造型演变图'],
 ['birds','鸟类','从鸟类图像提取三套自然配色','一张有原图索引的色卡'],
 ['bridges','桥梁','从照片中勾勒三座桥的结构轮廓','一页桥梁剪影素材'],
 ['classic-childrens-books','经典童书','把一页童书的文字与插画重新排版','一张图文排版练习稿'],
 ['fashion','服饰','裁出三组服饰纹样并标注年代','一张服装纹样参考板'],
 ['gardens','花园','比较两张园景的视线引导方式','两幅带动线的园景分析图'],
 ['historical-travel-pictures','旅行老照片','为三张旅行影像写有时间地点的图注','一组旅行故事卡'],
 ['japanese-prints','日本版画','从版画中提取前景、中景和远景','一幅分层构图草稿'],
 ['libraries','图书馆','用两座图书馆的照片比较阅读空间','一份空间观察笔记'],
 ['lighthouses','灯塔','取一座灯塔外形设计双色印章','一张灯塔图章草图'],
 ['maps-of-cities','历史城市地图','沿一张古地图描出一段街区','一页注明年代的街区示意图'],
 ['poster-parade','海报','拆解经典海报的字级与留白','一张标注文字层级的版式参考'],
 ['scientists-and-inventors','科学家与发明家','给一张肖像写上可追溯的档案图注','一张带出处的人物介绍卡'],
 ['skyscrapers','摩天楼','用三张建筑照片拼出城市天际线','一条带来源的天际线素材'],
 ['travel-posters','旅行招贴','为自己的城市仿作一张旅行招贴草图','一张原创旅行招贴草案']
];
function collectionTask(slug,name,action,reward){
 return {id:'loc:'+slug,cat:'creative',source:'美国国会图书馆',url:'https://www.loc.gov/free-to-use/'+slug+'/',title:action,
 desc:'从「'+name+'」免费再利用馆藏中选取原始图像，保留作者、年代和条目链接。',reward,minutes:20,
 need:'浏览器和任意排版工具，使用前查看条目权利说明。',why:'用可追溯的馆藏素材完成自己的视觉作品。',
 steps:['进入专题，核对所选条目的出处、分辨率与权利说明。',action+'。','导出成品，在旁边保留原始条目链接。'],proof:reward+'及原图出处。'};
}
const collectionSeeds=collectionRows.map(row=>collectionTask(...row));
const chartRows=[
 ['lines_bars_and_markers/simple_plot','做一张月度趋势图','把横轴换成月份，纵轴换成自己的一列测量值。'],
 ['lines_bars_and_markers/multicolored_line','让曲线颜色表示速度','为每段轨迹算出变化量，并映射到同一套颜色。'],
 ['lines_bars_and_markers/barchart','比较两组同期数据','为两组数据分别设计图例，在柱顶标出值。'],
 ['lines_bars_and_markers/bar_stacked','画出每月预算的构成','把三项支出按月份堆叠，再核对总高度。'],
 ['lines_bars_and_markers/barh','把类别数据排成横向名次表','按数值排序，给最长和最短的条目加注释。'],
 ['lines_bars_and_markers/horizontal_barchart_distribution','把问卷选项做成占比图','把每题各选项归一化到百分比，核对每行合计。'],
 ['lines_bars_and_markers/broken_barh','画出任务执行的时间区间','把三个任务的起始点和时长绘成区间条。'],
 ['lines_bars_and_markers/scatter_masked','在散点图里标出筛选条件','对同一批观测应用阈值，用不同符号分别显示。'],
 ['lines_bars_and_markers/step_demo','画一条阶梯计价曲线','标出每档起止点，核对边界点落在哪个区间。'],
 ['lines_bars_and_markers/stackplot_demo','比较不同类型的时间投入','用堆叠面积呈现每周投入，并标出一次结构变化。'],
 ['lines_bars_and_markers/timeline','做一张个人项目里程碑图','输入四个真实日期，用简短说明标记对应事件。'],
 ['lines_bars_and_markers/categorical_variables','比较类别数据的三种画法','用同一组数据分别作图，留下最易读的一种。'],
 ['lines_bars_and_markers/masked_demo','在趋势图上保留数据缺口','把一个读数设为缺失，观察连线如何表达未观测区间。'],
 ['images_contours_and_fields/multi_image','给多张热图统一色标','用相同上下限绘制两幅热图，并共享一个图例。'],
 ['images_contours_and_fields/image_transparency_blend','把可信程度映射到透明度','用颜色表示数值，用透明度表示另一组权重。'],
 ['images_contours_and_fields/pcolormesh_levels','为网格数据设置分级色阶','选定三个分界值，检查每个网格的落点。'],
 ['images_contours_and_fields/quiver_simple_demo','画一幅二维矢量场','把方向和长度分别映射到箭头朝向与大小。'],
 ['images_contours_and_fields/colormap_normalizations','比较线性与对数色标','在同一组正值上比较两种归一化方式。'],
 ['images_contours_and_fields/matshow','把二维矩阵做成热图','给行列加标签，标出数值最大的位置。'],
 ['images_contours_and_fields/watermark_image','为自己的数据图加图像署名','放入自己的标记，调整大小与透明度以保持可读性。'],
 ['statistics/confidence_ellipse','画出二维样本的置信椭圆','检查横纵尺度与样本相关性，注明椭圆的参数。']
];
function chartTask(path,title,action){
 return {id:'mpl:'+path,cat:'creative',title,desc:action,reward:'一份可重跑的绘图脚本和导出图',minutes:20,source:'Matplotlib 示例库',
 url:'https://matplotlib.org/stable/gallery/'+path+'.html',need:'装有 Python 和 Matplotlib 的环境，或使用示例页面提供的在线环境。',
 why:'将可运行的示例改成自己实际需要的图。',
 steps:['运行官方示例，核对原图和代码。',action,'同时保存修改后的脚本和导出的图像。'],proof:'保存图像，并写清输入数据和相对示例的改动。'};
}
const chartSeeds=chartRows.map(row=>chartTask(...row));
const freeResources=[
 ['exercism','Exercism','https://exercism.org/tracks/python','完成一项免费的 Python 小练习','在 Python 学习路径中选择入门练习，编写解答并运行配套测试。','一份通过测试的解答'],
 ['github-course','GitHub Skills','https://github.com/skills/introduction-to-github','走完第一次 GitHub 协作流程','按官方练习建分支、提交修改并合并一个练习用拉取请求。','一段可回看的协作记录'],
 ['polyhaven','Poly Haven','https://polyhaven.com/hdris','领取一套真实场景的环境光素材','选取一张适合自己场景的 HDRI，在三维软件中预览两个光照方向。','一份环境光素材与对比渲染'],
 ['fonts','Google Fonts','https://fonts.google.com/','为手头项目挑一款开放字体','用自己的标题和正文预览字形，下载字体并一同保存许可文件。','一份附许可说明的字体素材包'],
 ['styles','Zotero Style Repository','https://www.zotero.org/styles','把参考文献换成目标期刊格式','找到对应期刊的 CSL 样式，安装后对同一篇文献生成两种格式作比较。','一个可重复使用的引用样式'],
 ['osm','OpenStreetMap','https://www.openstreetmap.org/export','导出一块街区的开放地图数据','选一个小范围区域，保存地图数据并记下署名和使用条款。','一份带范围与来源的街区地图数据'],
 ['nasa-images','NASA Images','https://images.nasa.gov/','收录一张有任务背景的航天影像','按任务名找到原始影像，核对拍摄时间、使用说明与图片署名。','一张附任务说明的影像资料卡'],
 ['blender-demo','Blender Demo Files','https://www.blender.org/download/demo-files/','用官方开放场景练习一次布光','选一个设备能打开的演示文件，记录作者与许可，只改变一盏灯并比较画面。','一对使用真实场景的布光样片']
];
const freeSeeds=freeResources.map(([id,source,url,title,action,reward])=>({
 id:'free:'+id,cat:'offer',source,url,title,desc:action,reward,minutes:20,
 need:'部分服务需要免费账号或对应软件，先核对官方使用条件。',why:'直接利用现成的开放资源完成一项可保留的练习。',
 steps:['打开官方入口，选择适用的资源并核对使用条件。',action,'保存结果与官方条目链接。'],proof:reward+'及对应来源。'
}));
const additionalTasks=[...freeSeeds,...toolSeeds,...labSeeds,...indicatorSeeds,...collectionSeeds,...chartSeeds];
