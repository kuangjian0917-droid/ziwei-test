// 紫微斗数排盘核心（自研实现，规则为传统通识：命身宫、五行局、紫微定位、十四主星、四化、常用辅星）
// 口径：农历正月初一换年；闰月按月中分界（初一至十五归本月，十六起归下月，与主流排盘默认一致）
const STEMS=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
const BRANCHES=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
const PALACE_NAMES=['命宫','兄弟','夫妻','子女','财帛','疾厄','迁移','交友','官禄','田宅','福德','父母'];
const NAYIN_JU=[4,6,3,5,4,6,2,5,4,3,2,5,6,3,2,4,6,3,5,4,6,2,5,4,3,2,5,6,3,2]; // 60甲子纳音五行局数(水2木3金4土5火6),每对一组
const JU_NAME={2:'水二局',3:'木三局',4:'金四局',5:'土五局',6:'火六局'};
const SIHUA={ // 年干 -> [禄,权,科,忌]
 '甲':['廉贞','破军','武曲','太阳'],'乙':['天机','天梁','紫微','太阴'],
 '丙':['天同','天机','文昌','廉贞'],'丁':['太阴','天同','天机','巨门'],
 '戊':['贪狼','太阴','右弼','天机'],'己':['武曲','贪狼','天梁','文曲'],
 '庚':['太阳','武曲','太阴','天同'],'辛':['巨门','太阳','文曲','文昌'],
 '壬':['天梁','紫微','左辅','武曲'],'癸':['破军','巨门','太阴','贪狼']};
const mod=(n,m)=>((n%m)+m)%m;
function sexagenary(stem,branch){for(let n=0;n<60;n++)if(n%10===stem&&n%12===branch)return n;return 0;}
function wuxingJu(stem,branch){return NAYIN_JU[Math.floor(sexagenary(stem,branch)/2)];}
function ziweiBranch(ju,day){
  const q=Math.ceil(day/ju), r=q*ju-day, base=mod(2+q-1,12); // 寅起商数
  return r%2===0?mod(base+r,12):mod(base-r,12);
}
// 输入农历: year干支由农历年推(1984甲子), month 1-12, day 1-30, hourBranch 0-11(子=0), gender
function castChart({lunarYear,month,day,hour,gender}){
  const yearStem=mod(lunarYear-4,10), yearBranch=mod(lunarYear-4,12);
  const monthBranch=mod(2+month-1,12);
  const ming=mod(monthBranch-hour,12), shen=mod(monthBranch+hour,12);
  const yinStem=mod(mod(yearStem,5)*2+2,10); // 五虎遁:寅宫干
  const palaceStem=b=>mod(yinStem+mod(b-2,12),10);
  const ju=wuxingJu(palaceStem(ming),ming);
  const zw=ziweiBranch(ju,day);
  const stars={}; // branch -> [{name,kind,sihua}]
  const put=(name,branch,kind='major')=>{(stars[branch]=stars[branch]||[]).push({name,kind});};
  // 紫微系(逆)与天府系(顺)
  [['紫微',0],['天机',-1],['太阳',-3],['武曲',-4],['天同',-5],['廉贞',-8]].forEach(([n,o])=>put(n,mod(zw+o,12)));
  const tf=mod(4-zw,12);
  [['天府',0],['太阴',1],['贪狼',2],['巨门',3],['天相',4],['天梁',5],['七杀',6],['破军',10]].forEach(([n,o])=>put(n,mod(tf+o,12)));
  // 辅星
  put('左辅',mod(4+month-1,12),'lucky'); put('右弼',mod(10-(month-1),12),'lucky');
  put('文昌',mod(10-hour,12),'lucky'); put('文曲',mod(4+hour,12),'lucky');
  const lucun=[2,3,5,6,5,6,8,9,11,0][yearStem];
  put('禄存',lucun,'lucky'); put('擎羊',mod(lucun+1,12),'sha'); put('陀罗',mod(lucun-1,12),'sha');
  const tianma={'寅午戌':8,'申子辰':2,'巳酉丑':11,'亥卯未':5};
  for(const k in tianma) if(k.includes(BRANCHES[yearBranch])) put('天马',tianma[k],'lucky');
  const kuiyue=[[1,7],[0,8],[11,9],[11,9],[1,7],[0,8],[1,7],[2,6],[3,5],[3,5]][yearStem]; // 默认派KY1(与本机ziwei-doushu项目对齐主流排盘口径)
  put('天魁',kuiyue[0],'lucky'); put('天钺',kuiyue[1],'lucky');
  const huolingBase={'寅午戌':[1,3],'申子辰':[2,10],'巳酉丑':[3,10],'亥卯未':[9,10]};
  for(const k in huolingBase) if(k.includes(BRANCHES[yearBranch])){
    put('火星',mod(huolingBase[k][0]+hour,12),'sha'); put('铃星',mod(huolingBase[k][1]+hour,12),'sha');}
  put('地空',mod(11-hour,12),'sha'); put('地劫',mod(11+hour,12),'sha');
  // 四化标注
  const sihua={}; ['禄','权','科','忌'].forEach((t,i)=>sihua[SIHUA[STEMS[yearStem]][i]]=t);
  for(const b in stars) stars[b].forEach(s=>{if(sihua[s.name])s.sihua=sihua[s.name];});
  const palaces=[];
  for(let i=0;i<12;i++){
    const branch=mod(ming-i,12);
    palaces.push({name:PALACE_NAMES[i],branch,stem:palaceStem(branch),
      gz:STEMS[palaceStem(branch)]+BRANCHES[branch],stars:stars[branch]||[],
      isShen:branch===shen});
  }
  // 大限:局数起运,阳男阴女顺行/阴男阳女逆行(以命宫为第一大限)
  const yangYear=yearStem%2===0, forward=(yangYear&&gender==='male')||(!yangYear&&gender==='female');
  palaces.forEach((p,i)=>{const idx=forward?i:mod(-i,12);p.daxian=[ju+idx*10,ju+idx*10+9];});
  return {yearGZ:STEMS[yearStem]+BRANCHES[yearBranch],mingBranch:ming,shenBranch:shen,
    ju,juName:JU_NAME[ju],ziweiBranch:zw,palaces,sihua};
}
if(typeof module!=='undefined')module.exports={castChart,STEMS,BRANCHES};
