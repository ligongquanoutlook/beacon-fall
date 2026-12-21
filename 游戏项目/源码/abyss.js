// 一章三层。保持世界首领记录独立，旧版胜场同样可以唤醒遗珍。
const Abyss=(()=>{
 'use strict';
 const floors=['','暗流','断崖','海沟'],scale=[1,1,1.24,1.52];
 const weather=[
   ['暴雨','bolt','#80dfff','雷电、雾笛 +25%','火雨 −12%', ['arc','siren'], 'meteor'],
   ['暴雪','snow','#bef7ff','冰潮、漩涡 +25%','机群 −12%', ['frost','rift'], 'drone'],
   ['沙尘','sun','#ffbd67','火雨、机群 +25%','雷电 −12%', ['meteor','drone'], 'arc'],
   ['血月','rift','#ff8495','漩涡、火雨 +25%','冰潮 −12%', ['rift','meteor'], 'frost']
 ].map(([name,icon,color,plus,minus,up,down],i)=>({i,name,icon,color,plus,minus,up,down}));
 const skies=(c,n)=>weather[(c+n-1)%4];
 const relics=[
  ['潮母之心','wave','每波获得 # 点护盾',[12,18,25]],
  ['鸣涛獠牙','horn','雾笛冷却缩短 # 秒',[1,1.5,2]],
  ['熔铸飞轮','gear','双塔伤害提高 #%',[18,26,35]],
  ['烬火龙鳞','sun','对灼烧敌人增伤 #%',[15,22,30]],
  ['白礁圣杯','plus','每波修复 # 点耐久',[8,13,20]],
  ['幽轨怀表','mark','主攻间隔缩短 #%',[8,12,16]],
  ['极光棱镜','snow','受冻敌人额外承伤 #%',[12,18,25]],
  ['晶巢王冠','crown','全部异变伤害提高 #%',[18,25,35]],
  ['断讯之瞳','bolt','连锁电弧额外传导 # 次',[1,2,3]],
  ['君王逆鳞','rift','对首领增伤 #%',[20,30,40]]
 ].map(([name,icon,desc,levels],i)=>({i,name,icon,desc,levels}));
 const uni=(n,hi,lo=0)=>Number.isInteger(n)&&n>=lo&&n<=hi;
 const stars=(d,c,f)=>d.abyss?.[3*c+f-1]||0;
 function rank(d,i){
   if(!uni(i,9))return 0;
   const kings=d.watch.kings[i];
   return Math.max(kings>=6?3:kings>=3?2:kings?1:0,stars(d,i,3)?3:stars(d,i,2)?2:stars(d,i,1)?1:0)
 }
 function item(d,i=d.vault.keepsake){
   if(!uni(i,9))return null;
   const a=relics[i],lv=rank(d,i),value=a.levels[Math.max(0,lv-1)];
   return {...a,rank:lv,value,text:a.desc.replace('#',value)}
 }
 function equip(d,i){
   if(!rank(d,i))return false;
   if(d.vault.keepsake===i)delete d.vault.keepsake;else d.vault.keepsake=i;
   return true
 }
 function restore(d,x){
   if(x.abyss!==undefined){
     const r=x.abyss;
     if(!Array.isArray(r)||r.length!==30||r.some((n,j)=>!uni(n,3)||n&&(d.ranks[Math.floor(j/3)*5+4]!==3||j%3&&!r[j-1])))throw Error('深渊层数无效');
     d.abyss=r.slice()
   }
   if(x.vault?.keepsake!==undefined&&!equip(d,x.vault.keepsake))throw Error('遗珍尚未解锁')
 }
 function allowed(d,i,f){
   return uni(i,49)&&i%5===4&&uni(f,3,1)&&d.ranks[i]===3&&(f===1||!!stars(d,Math.floor(i/5),f-1))
 }
 function reward(d,g,n){
   const f=g.floor,c=g.chapter,pos=3*c+f-1,before=rank(d,c);
   if(!d.abyss)d.abyss=Array(30).fill(0);
   const first=!d.abyss[pos];
   d.abyss[pos]=Math.max(d.abyss[pos],n);
   const dust=4*f+(first?12:0);
   d.dust=Math.min(9999999,d.dust+dust);
   return {dust,before,first,after:rank(d,c),stars:d.abyss[pos]}
 }
 const traits={fire:'meteor',storm:'arc',shard:'frost',hail:'frost',horn:'siren',collapse:'rift'};
 function rate(g,source,boss){
   const w=g.weather,k=traits[source]||source;
   let r=!w?1:w.up.includes(k)?1.25:w.down===k?.88:1;
   if(source==='post'||source==='towerSun')r*=1+power(g,2)/100;
   if(boss)r*=1+power(g,9)/100;
   return r
 }
 const power=(g,i)=>g.keepsake?.i===i?g.keepsake.value:0;
 function wave(g){
   if(power(g,0))g.shield=Math.max(g.shield,Math.min(160,g.shield+power(g,0)));
   if(power(g,4))g.healWall(power(g,4),true)
 }
 return {floors,scale,weather,skies,relics,stars,rank,item,equip,restore,allowed,reward,power,rate,wave}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Abyss;
