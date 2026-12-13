// 紫微斗数专业排盘引擎（自研，传统通识规则；与开源 iztro 对照验证见 验证报告.md）
// 口径：农历正月初一换年；闰月默认月中分界；天魁天钺辛年取寅午（与iztro午寅为流派差异，见验证报告）
const STEMS=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
const BRANCHES=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
const PALACE_NAMES=['命宫','兄弟','夫妻','子女','财帛','疾厄','迁移','交友','官禄','田宅','福德','父母'];
const NAYIN_JU=[4,6,3,5,4,6,2,5,4,3,2,5,6,3,2,4,6,3,5,4,6,2,5,4,3,2,5,6,3,2];
const JU_NAME={2:'水二局',3:'木三局',4:'金四局',5:'土五局',6:'火六局'};
const SIHUA={'甲':['廉贞','破军','武曲','太阳'],'乙':['天机','天梁','紫微','太阴'],
 '丙':['天同','天机','文昌','廉贞'],'丁':['太阴','天同','天机','巨门'],
 '戊':['贪狼','太阴','右弼','天机'],'己':['武曲','贪狼','天梁','文曲'],
 '庚':['太阳','武曲','太阴','天同'],'辛':['巨门','太阳','文曲','文昌'],
 '壬':['天梁','紫微','左辅','武曲'],'癸':['破军','巨门','太阴','贪狼']};
// 主星庙旺表（寅起顺行十二宫，庙旺得利平不陷）
const BRIGHT={'紫微':'旺旺得旺庙庙旺旺得旺平庙','天机':'得旺利平庙陷得旺利平庙陷',
 '太阳':'旺庙旺旺旺得得平不陷陷不','武曲':'得利庙平旺庙得利庙平旺庙',
 '天同':'利平平庙陷不旺平平庙旺不','廉贞':'庙平利陷平利庙平利陷平利',
 '天府':'庙得庙得旺庙得旺庙得庙庙','太阴':'旺陷陷陷不不利旺旺庙庙庙',
 '贪狼':'平利庙陷旺庙平利庙陷旺庙','巨门':'庙庙陷旺旺不庙庙陷旺旺不',
 '天相':'庙陷得得庙得庙陷得得庙庙','天梁':'庙庙庙陷庙旺陷得庙陷庙旺',
 '七杀':'庙旺庙平旺庙庙旺庙平旺庙','破军':'得陷旺平庙旺得陷旺平庙旺'};
const MINGZHU=['贪狼','巨门','禄存','文曲','廉贞','武曲','破军','武曲','廉贞','文曲','禄存','巨门']; // 命宫子起
const SHENZHU=['火星','天相','天梁','天同','文昌','天机','火星','天相','天梁','天同','文昌','天机']; // 年支子起
const mod=(n,m)=>((n%m)+m)%m;
function sexagenary(s,b){for(let n=0;n<60;n++)if(n%10===s&&n%12===b)return n;return 0;}
function wuxingJu(s,b){return NAYIN_JU[Math.floor(sexagenary(s,b)/2)];}
function ziweiBranch(ju,day){const q=Math.ceil(day/ju),r=q*ju-day,base=mod(2+q-1,12);
  return r%2===0?mod(base+r,12):mod(base-r,12);}
// 三合组工具：年支三合局
function sanheGroup(yb){ // 返回 [华盖,咸池,天马,火起,铃起,劫煞,将星]
  const g=[[4,9,2,2,10,5,0],[1,6,11,3,10,2,9],[10,3,8,1,3,11,6],[7,0,5,9,10,8,3]]; // yb%4:0申子辰 1巳酉丑 2寅午戌 3亥卯未 [华盖,咸池,天马,火起,铃起,劫煞,将星]
  return g[yb%4];}
function castChart({lunarYear,month,day,hour,gender,currentYear,currentMonth}){
  const ys=mod(lunarYear-4,10), yb=mod(lunarYear-4,12);
  const monthBranch=mod(2+month-1,12);
  const ming=mod(monthBranch-hour,12), shen=mod(monthBranch+hour,12);
  const yinStem=mod(mod(ys,5)*2+2,10);
  const palaceStem=b=>mod(yinStem+mod(b-2,12),10);
  const ju=wuxingJu(palaceStem(ming),ming);
  const zw=ziweiBranch(ju,day);
  const stars={};
  const put=(name,branch,kind='major')=>{branch=mod(branch,12);
    const s={name,kind}; if(kind==='major')s.brightness=BRIGHT[name][mod(branch-2,12)];
    (stars[branch]=stars[branch]||[]).push(s);};
  [['紫微',0],['天机',-1],['太阳',-3],['武曲',-4],['天同',-5],['廉贞',-8]].forEach(([n,o])=>put(n,zw+o));
  const tf=mod(4-zw,12);
  [['天府',0],['太阴',1],['贪狼',2],['巨门',3],['天相',4],['天梁',5],['七杀',6],['破军',10]].forEach(([n,o])=>put(n,tf+o));
  // 六吉
  const zuo=mod(4+month-1,12), you=mod(10-(month-1),12);
  const chang=mod(10-hour,12), qu=mod(4+hour,12);
  put('左辅',zuo,'lucky'); put('右弼',you,'lucky');
  put('文昌',chang,'lucky'); put('文曲',qu,'lucky');
  const kuiyue=[[1,7],[0,8],[11,9],[11,9],[1,7],[0,8],[1,7],[2,6],[3,5],[3,5]][ys];
  put('天魁',kuiyue[0],'lucky'); put('天钺',kuiyue[1],'lucky');
  // 禄存天马六煞
  const lucun=[2,3,5,6,5,6,8,9,11,0][ys];
  const [huagai,xianchi,tianma,huo0,ling0,jiesha,jiangxing]=sanheGroup(yb);
  put('禄存',lucun,'lucky'); put('天马',tianma,'lucky');
  put('擎羊',lucun+1,'sha'); put('陀罗',lucun-1,'sha');
  put('火星',huo0+hour,'sha'); put('铃星',ling0+hour,'sha');
  put('地空',11-hour,'sha'); put('地劫',11+hour,'sha');
  // 桃花诸曜
  const hongluan=mod(3-yb,12);
  put('红鸾',hongluan,'adj'); put('天喜',hongluan+6,'adj');
  put('天姚',1+month-1,'adj'); put('咸池',xianchi,'adj');
  // 孤辰寡宿（年支三会组）
  const gugua=[[5,1],[8,4],[11,7],[2,10]][Math.floor(mod(yb-2,12)/3)];
  put('孤辰',gugua[0],'adj'); put('寡宿',gugua[1],'adj');
  // 刑姚等月系
  put('天刑',9+month-1,'adj');
  put('解神',[8,10,0,2,4,6][Math.floor((month-1)/2)],'adj');
  put('阴煞',[2,0,10,8,6,4][(month-1)%6],'adj');
  put('天月',[10,5,4,2,7,3,11,7,2,6,10,2][month-1],'adj');
  put('天巫',[5,8,2,11][(month-1)%4],'adj');
  // 日系
  put('三台',zuo+day-1,'adj'); put('八座',you-(day-1),'adj');
  put('恩光',chang+day-2,'adj'); put('天贵',qu+day-2,'adj');
  // 时系
  put('台辅',6+hour,'adj'); put('封诰',2+hour,'adj');
  // 年系杂曜
  put('华盖',huagai,'adj');
  put('天才',ming+yb,'adj'); put('天寿',shen+yb,'adj');
  put('天厨',[5,6,0,5,6,8,2,6,9,11][ys],'adj');
  put('破碎',[5,1,9][yb%3],'adj');
  put('蜚廉',[8,9,10,5,6,7,2,3,4,11,0,1][yb],'adj');
  put('龙池',4+yb,'adj'); put('凤阁',10-yb,'adj');
  put('天哭',6-yb,'adj'); put('天虚',6+yb,'adj');
  put('天官',[7,4,5,2,3,9,11,9,10,6][ys],'adj');
  put('天福',[9,8,0,11,3,2,6,5,6,5][ys],'adj');
  put('天德',9+yb,'adj'); put('月德',5+yb,'adj');
  put('天空',yb+1,'adj');
  put('截路',[8,6,4,2,0][ys%5],'adj'); put('空亡',[9,7,5,3,1][ys%5],'adj');
  let xunkong=mod(yb+9-ys+1,12); if(xunkong%2!==yb%2)xunkong=mod(xunkong+1,12);
  put('旬空',xunkong,'adj');
  put('年解',mod(10-yb,12),'adj');
  // 天伤天使（交友/疾厄宫位，阳男阴女口径与iztro默认一致）
  const palBranch=i=>mod(ming-i,12);
  put('天伤',palBranch(7),'adj'); put('天使',palBranch(5),'adj');
  // 生年四化
  const sihua={}; ['禄','权','科','忌'].forEach((t,i)=>sihua[SIHUA[STEMS[ys]][i]]=t);
  for(const b in stars)stars[b].forEach(s=>{if(sihua[s.name])s.sihua=sihua[s.name];});
  // 十二神
  const yangYear=ys%2===0, forward=(yangYear&&gender==='male')||(!yangYear&&gender==='female');
  const dir=forward?1:-1;
  const csStart={2:8,3:11,4:5,5:8,6:2}[ju];
  const CS=['长生','沐浴','冠带','临官','帝旺','衰','病','死','墓','绝','胎','养'];
  const BS=['博士','力士','青龙','小耗','将军','奏书','飞廉','喜神','病符','大耗','伏兵','官府'];
  const SQ=['岁建','晦气','丧门','贯索','官符','小耗','大耗','龙德','白虎','天德','吊客','病符'];
  const JQ=['将星','攀鞍','岁驿','息神','华盖','劫煞','灾煞','天煞','指背','咸池','月煞','亡神'];
  const at=(arr,start,d)=>{const o={};arr.forEach((n,i)=>o[mod(start+d*i,12)]=n);return o;};
  const cs=at(CS,csStart,dir), bs=at(BS,lucun,dir), sq=at(SQ,yb,1), jq=at(JQ,jiangxing,1);
  // 来因宫：宫干与生年干相同之宫（生年干为阴干取阴宫/阳干取阳宫的通则简化为同干宫，流派标注）
  const laiyinBranch=(()=>{for(let b=0;b<12;b++)if(palaceStem(b)===ys&&b%2===ys%2)return b;
    for(let b=0;b<12;b++)if(palaceStem(b)===ys)return b;return ming;})();
  const starBranch={}; for(const b in stars)stars[b].forEach(s=>starBranch[s.name]=+b);
  const palaces=[];
  for(let i=0;i<12;i++){
    const branch=palBranch(i), stem=palaceStem(branch);
    const feihua=SIHUA[STEMS[stem]].map((star,t)=>({star,type:'禄权科忌'[t],
      toBranch:starBranch[star],toPalace:PALACE_NAMES[mod(ming-starBranch[star],12)]}));
    palaces.push({name:PALACE_NAMES[i],branch,stem,gz:STEMS[stem]+BRANCHES[branch],
      stars:stars[branch]||[],isShen:branch===shen,isLaiyin:branch===laiyinBranch,
      changsheng:cs[branch],boshi:bs[branch],suiqian:sq[branch],jiangqian:jq[branch],
      feihua,zihua:feihua.filter(f=>f.toBranch===branch),
      daxian:[ju+(forward?mod(-i,12):i)*10,ju+(forward?mod(-i,12):i)*10+9],
      xiaoxianAges:[]});
  }
  // 小限：寅午戌起辰/申子辰起戌/巳酉丑起未/亥卯未起丑，男顺女逆，1岁起
  const xxStart=[10,7,4,1][yb%4]; // 申子辰戌/巳酉丑未/寅午戌辰/亥卯未丑
  for(let age=1;age<=120;age++){
    const b=mod(xxStart+(gender==='male'?1:-1)*(age-1),12);
    palaces.find(p=>p.branch===b).xiaoxianAges.push(age);
  }
  const chart={yearGZ:STEMS[ys]+BRANCHES[yb],yearStem:ys,yearBranch:yb,mingBranch:ming,
    shenBranch:shen,ju,juName:JU_NAME[ju],ziweiBranch:zw,palaces,sihua,forward,
    mingZhu:MINGZHU[ming],shenZhu:SHENZHU[yb],
    doujun:mod(monthBranch-(hour),12), // 斗君：正月子时起于年支宫逆数至生月顺数至生时（简化通则见报告）
    laiyinPalace:PALACE_NAMES[mod(ming-laiyinBranch,12)]};
  chart.doujun=mod(yb-(month-1)+hour,12);
  chart.patterns=detectPatterns(chart);
  chart.sanfang=sanfang(chart,ming);
  chart.horoscope=horoscope(chart,{lunarYear,month,day,hour,gender,currentYear,currentMonth});
  chart.scores=scoreLayers(chart);
  return chart;
}
function palaceAt(chart,branch){return chart.palaces.find(p=>p.branch===mod(branch,12));}
function starPalace(chart,name){return chart.palaces.find(p=>p.stars.some(s=>s.name===name));}
function hasStar(p,name){return p&&p.stars.some(s=>s.name===name);}
function sanfang(chart,branch){
  const names=['本宫','对宫','三合一','三合二'];
  return [branch,branch+6,branch+4,branch+8].map((b,i)=>{
    const p=palaceAt(chart,b);
    return {role:names[i],palace:p.name,branch:p.branch,gz:p.gz,
      majors:p.stars.filter(s=>s.kind==='major').map(s=>s.name+(s.sihua?'化'+s.sihua:'')),
      lucky:p.stars.filter(s=>s.kind==='lucky').map(s=>s.name),
      sha:p.stars.filter(s=>s.kind==='sha').map(s=>s.name)};});
}
function detectPatterns(chart){
  const P=n=>chart.palaces.find(p=>p.name===n);
  const ming=P('命宫'), sf=sanfang(chart,chart.mingBranch);
  const sfBranches=sf.map(x=>x.branch);
  const inSF=name=>{const p=starPalace(chart,name);return p&&sfBranches.includes(p.branch);};
  const mingMajors=ming.stars.filter(s=>s.kind==='major').map(s=>s.name);
  const out=[]; const add=(name,basis,desc)=>out.push({name,basis,desc});
  if(mingMajors.includes('紫微')&&mingMajors.includes('天府'))
    add('紫府同宫','紫微天府同坐命宫','帝星与库星同宫，格局与守成兼备，性格图鉴中的统御稳重型。');
  if(inSF('天府')&&inSF('天相')&&!mingMajors.includes('天府'))
    add('府相朝垣','天府天相在命宫三方四正会照','库星印星朝命，做事有章法、得助力，宜走体制与专业路线。');
  if(['天机','太阴','天同','天梁'].every(inSF))
    add('机月同梁','天机太阴天同天梁会照命宫三方四正','文质彬彬的组合，适合策划、文教、顾问等动脑型工作。');
  if(['七杀','破军','贪狼'].every(inSF))
    add('杀破狼','七杀破军贪狼会照命宫三方四正','开创变动型组合，人生阶段感强，宜主动求变而非守成。');
  if(inSF('太阳')&&inSF('天梁')&&inSF('文昌')&&chart.sihua['太阳']==='禄'||inSF('太阳')&&inSF('天梁')&&inSF('文昌')&&inSF('禄存'))
    add('阳梁昌禄','太阳天梁文昌与禄星会照三方四正','名声与学识并重的组合，适合考试、专业名望路线。');
  if(hasStar(starPalace(chart,'贪狼'),'火星')||hasStar(starPalace(chart,'贪狼'),'铃星'))
    add('火贪/铃贪','贪狼与火星或铃星同宫','爆发力强的组合，机会来时冲劲十足，忌冲动决策。');
  {const lp=starPalace(chart,'禄存'),mp=starPalace(chart,'天马');
   if(lp&&mp&&(lp.branch===mp.branch||sfBranches.includes(lp.branch)&&sfBranches.includes(mp.branch)))
    add('禄马交驰','禄存天马同宫或会照命宫三方','动中求财的象征，适合流动性、异地与业务型发展。');}
  {const luStar=Object.keys(chart.sihua).find(k=>chart.sihua[k]==='禄');
   if(inSF('禄存')&&inSF(luStar))
    add('双禄朝垣','禄存与化禄同会命宫三方四正','资源与机会双至的组合，底盘厚，宜稳健积累。');}
  if(inSF('文昌')&&inSF('文曲'))
    add('文星暗拱','文昌文曲会照命宫三方四正','文采与学习力突出，适合文书、创作与专业表达。');
  {const xp=starPalace(chart,'天相');
   if(xp&&hasStar(palaceAt(chart,xp.branch+1),'擎羊')&&hasStar(palaceAt(chart,xp.branch-1),'陀罗'))
    add('刑忌夹印','天相被擎羊陀罗夹宫','印星受夹，做事易受掣肘，宜留余地、重程序。');}
  if(mingMajors.includes('紫微')&&inSF('左辅')&&inSF('右弼'))
    add('辅弼拱主','紫微坐命，左辅右弼会照','得左右手助力的组合，适合带团队做负责人。');
  if(inSF('天魁')&&inSF('天钺'))
    add('魁钺夹命','天魁天钺会照命宫三方四正','贵人缘佳的组合，关键时刻常有人拉一把。');
  if(mingMajors.length===0)
    add('命宫空宫','命宫无主星，借对宫主星','性格受环境与对宫牵引，可塑性强，宜借势而行。');
  if(hasStar(ming,'地空')||hasStar(ming,'地劫'))
    add('空劫坐命','地空或地劫坐命宫','想法天马行空，适合创意与非传统路径，忌空想不落地。');
  return out;
}
function horoscope(chart,{lunarYear,gender,currentYear,currentMonth}){
  const cy=currentYear||new Date().getFullYear();
  const age=Math.max(1,Math.min(120,cy-lunarYear+1)); // 虚岁(钳制1-120)
  const tongxian=['命宫','财帛','疾厄','夫妻','福德','官禄'];
  const dx=age<chart.ju?chart.palaces.find(p=>p.name===tongxian[Math.min(age,6)-1])
    :chart.palaces.find(p=>age>=p.daxian[0]&&age<=p.daxian[1])||chart.palaces[0];
  const xx=chart.palaces.find(p=>p.xiaoxianAges.includes(age));
  const lnStem=mod(cy-4,10), lnBranch=mod(cy-4,12);
  const lnPalace=palaceAt(chart,lnBranch);
  const sihuaOf=stem=>SIHUA[STEMS[stem]].map((star,t)=>({star,type:'禄权科忌'[t],
    palace:(starPalace(chart,star)||{}).name}));
  const cm=currentMonth||(new Date().getMonth()+1);
  const lyBranch=mod(lnBranch+cm-1,12); // 流月命宫：流年支起正月顺行（通则简化）
  return {age,currentYear:cy,
    daxian:{tongxian:age<chart.ju,palace:dx.name,gz:dx.gz,range:dx.daxian,stem:STEMS[dx.stem],sihua:sihuaOf(dx.stem),
      majors:dx.stars.filter(s=>s.kind==='major').map(s=>s.name)},
    xiaoxian:{palace:xx?xx.name:'—',age},
    liunian:{year:cy,gz:STEMS[lnStem]+BRANCHES[lnBranch],palace:lnPalace.name,sihua:sihuaOf(lnStem),
      majors:lnPalace.stars.filter(s=>s.kind==='major').map(s=>s.name)},
    liuyue:{month:cm,palace:palaceAt(chart,lyBranch).name,gz:palaceAt(chart,lyBranch).gz}};
}
// 三层评分：能量分=吉星/化禄权科/庙旺加权；代价分=煞星/化忌/落陷加权；综合=能量-代价*0.6 归一0-100。模型透明，见页面说明。
function palaceScore(p){
  let energy=50,cost=20;
  p.stars.forEach(s=>{
    if(s.kind==='major'){energy+={'庙':10,'旺':8,'得':5,'利':3,'平':0,'不':-3,'陷':-6}[s.brightness]||0;
      if(s.brightness==='陷')cost+=6;}
    if(s.kind==='lucky')energy+=6;
    if(s.kind==='sha'){cost+=8;energy-=2;}
    if(s.sihua==='禄')energy+=14; if(s.sihua==='权')energy+=10;
    if(s.sihua==='科')energy+=8; if(s.sihua==='忌'){cost+=16;energy-=6;}
  });
  const clamp=v=>Math.max(5,Math.min(98,Math.round(v)));
  return {energy:clamp(energy),cost:clamp(cost),overall:clamp(energy-cost*0.6+12)};
}
function scoreLayers(chart){
  const ming=chart.palaces[0];
  const sf=sanfang(chart,chart.mingBranch).map(x=>palaceAt(chart,x.branch));
  const avg=ps=>{const s=ps.map(palaceScore);
    return {energy:Math.round(s.reduce((a,x)=>a+x.energy,0)/s.length),
      cost:Math.round(s.reduce((a,x)=>a+x.cost,0)/s.length),
      overall:Math.round(s.reduce((a,x)=>a+x.overall,0)/s.length)};};
  const dx=chart.palaces.find(p=>p.name===chart.horoscope.daxian.palace);
  const ln=chart.palaces.find(p=>p.name===chart.horoscope.liunian.palace);
  return {natal:avg(sf),decadal:palaceScore(dx),annual:palaceScore(ln),
    model:'能量分：主星庙旺利平陷（庙+10/旺+8/得+5/利+3/平0/不-3/陷-6）+吉星每颗+6+化禄+14/化权+10/化科+8，基准50；代价分：煞星每颗+8+化忌+16+主星落陷+6，基准20；综合分=能量-代价×0.6+12，归一5-98。本命取命宫三方四正均值，大限/流年取当值宫。评分为传统文化娱乐模型，不代表真实事件概率。'};
}
if(typeof module!=='undefined')module.exports={castChart,STEMS,BRANCHES,sanfang,palaceScore};
