// 远征装备。战利品使用独立随机序列，不扰动出怪、选卡、核心装备和保底。
const Vault=(()=>{
'use strict';
const J=typeof module!=='undefined'&&module.exports?require('./forge.js'):Forge;
const M=typeof module!=='undefined'&&module.exports?require('./mutations.js'):Mutations;
const slots=['护镜','护腕','徽章'];
const family=['meteor','arc','frost','drone','rift','siren'];
const titles=['熔火','雷鸣','霜华','蜂群','星涡','回声'];
const gems=['赤焰石','雷光石','霜晶石','蜂珀石','星涡石','回音石'];
const brace=['陨石范围 +14%','电弧多传导 1 个目标','冰潮减速延长 0.5 秒','机群攻击间隔缩短 10%','漩涡范围 +14%','雾笛冷却缩短 1 秒'];
const extra=['main','post','boss','hero','link',...family,...J.options.filter(k=>k!=='boss')];
const labels={pyro:'火焰穿透',volt:'雷电穿透',chill:'冰冻强化',meteor:'火雨与灼烧',arc:'电弧与落雷',frost:'冰潮与冰爆',drone:'机群与冲击',rift:'漩涡与坍缩',siren:'雾笛伤害',main:'主攻与余震',post:'脉冲塔伤害',boss:'对首领伤害',hero:'队长技伤害',link:'融合技伤害'};
const boosts=[4,7,11,16,22];
const rows=[1,1,2,2,3],limit=120;
const milestones=[1,5,10,15,20,25,30,35,40,45,50];
const fresh=n=>({seq:0,bag:[],worn:[0,0,0],socket:[-1,-1,-1],gems:Array(30).fill(0),pending:Array(90).fill(0),
  wins:Array(n).fill(0),claimed:[]});
const valid=(v,max=9999999,min=0)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const vector=(v,n,hi,lo=0)=>Array.isArray(v)&&v.length===n&&v.every(x=>valid(x,hi,lo));
function parse(x,n,done){
  const bad=()=>{throw Error('装备或宝石记录无效')};
  if(!x||!valid(x.seq,Number.MAX_SAFE_INTEGER)||!Array.isArray(x.bag)||x.bag.length>limit||
    !vector(x.wins,n,9999999)||x.wins.some((v,i)=>i>=done&&v>0)||
    !vector(x.gems,30,9999999)||!(vector(x.pending,90,9999999)||vector(x.pending,30,9999999))||!vector(x.socket,3,29,-1)||!vector(x.worn,3,x.seq)||
    !Array.isArray(x.claimed)||x.claimed.some(k=>!milestones.includes(k)||k>done)||new Set(x.claimed).size!==x.claimed.length)bad();
  const ids=new Set();
  function check(lines,q,school){
    if(!Array.isArray(lines)||lines.length!==rows[q])bad();
    const seen=new Set();
    return lines.map((row,j)=>{
      if(!Array.isArray(row)||row.length!==2)bad();
      const [key,v]=row;
      if(!extra.includes(key)||seen.has(key)||(!j&&key!==family[school])||!valid(v,(j?4:7)+2*q,(j?1:4)+2*q))bad();
      seen.add(key);return [key,v]
    })
  }
  const bag=x.bag.map(({id,slot,q,school,lines,locked,rank,pins,eclipse})=>{
    if(!valid(id,x.seq,1)||ids.has(id)||!valid(slot,2)||!valid(q,4)||!valid(school,5)||!valid(rank,3)||
      typeof locked!=='boolean'||!Array.isArray(lines)||lines.length!==rows[q])bad();
    ids.add(id);
    if(pins!==undefined&&!valid(pins,(1<<lines.length)-2,1))bad();
    if(eclipse!==undefined&&(eclipse!==true||q!==4))bad();
    return {id,slot,q,school,locked,rank,lines:check(lines,q,school),...(pins?{pins}:{}),...(eclipse?{eclipse:true}:{})}
  });
  if(x.worn.some((id,i)=>id?!bag.some(o=>o.id===id&&o.slot===i):x.socket[i]!==-1))bad();
  const parsed={seq:x.seq,bag,worn:[...x.worn],socket:[...x.socket],gems:[...x.gems],pending:x.pending.concat(Array(90-x.pending.length).fill(0)),wins:[...x.wins],claimed:[...x.claimed]};
  if(x.umbra!==undefined){
    if(!vector(x.umbra,18,9999999)||x.umbra.some((a,i)=>a>parsed.pending[5*i+4]))bad();
    parsed.umbra=x.umbra.slice()
  }
  if(x.tried!==undefined){if(x.tried!==true)bad();parsed.tried=true}
  if(x.refit!==undefined){
    const o=bag.find(a=>a.id===x.refit?.id);
    if(!o||!parsed.tried||!valid(x.refit.cost,18))bad();
    const lines=check(x.refit.lines,o.q,o.school);
    for(const [i,[k,a]] of lines.entries()){
      if(J.pin(o,i)!==(k===o.lines[i][0]&&a===o.lines[i][1]))bad()
    }
    parsed.refit={id:o.id,lines,cost:x.refit.cost}
  }
  return parsed
}
const reroll=(d,o,key='',rng=Math.random)=>J.reroll(d,o,key,extra,rng);
const focus=i=>i%family.length;
const nextSlot=(v,i)=>(v.wins[i]+Math.floor(i/family.length))%slots.length;
const eclipses=[
 ['焚城烬','陨星两侧燃起持续 2 秒的火海。'],['追云霆','优先追击首领，最多雷击三名敌人并眩晕。'],
 ['琉璃雪','冰潮后再爆裂一次，短暂冻结受击者。'],['猎隼翼','额外追击生命最高的两名敌人。'],
 ['双星蚀','额外生成两枚小黑洞，牵引并持续伤害。'],['归港潮','雾笛击退敌人，为防线补充 24 点护盾。']
];
const title=o=>(o.eclipse?eclipses[o.school][0]+'·':titles[o.school])+slots[o.slot];
function imprint(d,id){
 const o=locate(d.vault,id);
 if(!o||o.q!==4||o.rank!==3||o.eclipse||d.vault.refit?.id===id||d.dust<60)return false;
 d.dust-=60;o.eclipse=true;o.locked=true;return true
}
const gemName=i=>gems[Math.floor(i/5)]+' Lv.'+(1+i%5);
const locate=(v,id)=>v.bag.find(o=>o.id===id);
const traits=o=>o.lines.map(([key,value])=>labels[key]+' +'+(value+o.rank)+'%');
const gemLabel=id=>labels[family[Math.floor(id/5)]]+' +'+boosts[id%5]+'%';
const add=(v,key,index,amt)=>v[key][index]=Math.min(9999999,v[key][index]+amt);
function gear(v,q,school,rng,slot=Math.floor(rng()*3)){
  // 仓库满时将已确定部位、流派与品级的装备保存在待开箱列表，宝石照常入库。
  if(v.bag.length>=limit){add(v,'pending',slot*30+school*5+q,1);return null}
  const pool=extra.filter(k=>k!==family[school]),lines=[];
  for(let i=0;i<rows[q];i++){
    const key=i?pool.splice(Math.floor(rng()*pool.length),1)[0]:family[school];
    lines.push([key,(i?1:4)+q*2+Math.floor(4*rng())])
  }
  const o={id:++v.seq,slot,q,school,lines,rank:0,locked:false};
  v.bag.unshift(o);return o
}
function award(d,g,stars){
  const v=d.vault,i=g.area,rng=g.gearRandom;
  const star=stars===1||stars===3?stars:2;
  const slot=nextSlot(v,i),times=v.wins[i]=Math.min(9999999,v.wins[i]+1);
  const school=focus(i),r=rng(),extraChance=g.tier*.028+(g.hunt?.05:0)+Math.floor(i/5)*.004;
  const p4=star===1?0:(.018+extraChance*.22)*(star===3?1.5:1);
  const p3=star===1?(.10+extraChance)*.5:.10+extraChance+(star===3?.08:0);
  const p2=star===1?(.41+extraChance)*.5:.41+extraChance+(star===3?.08:0);
  const p1=star===1?.72:star===3?.88:.82;
  const roll=r<p4?4:r<p3?3:r<p2?2:r<p1?1:0;
  const q=Math.max(g.floor?Math.min(3,g.floor+1):0,roll,times%10===0?4:times%3===0?3:g.hunt||times===1?2:0);
  let gem=-1,extraGem=-1;
  if(star===1){
    if(rng()<.5)gem=school*5
  }else if(star===2){
    gem=school*5+Number(g.tier===2||rng()<.1)
  }else{
    gem=school*5+Number(g.tier===2||rng()<.25);
    if(rng()<.25)extraGem=school*5+Number(g.tier===2||rng()<.25)
  }
  if(gem>=0)add(v,'gems',gem,1);
  if(extraGem>=0)add(v,'gems',extraGem,1);
  // 沿用本箱的品质随机数。实战和扫荡共用保底，不影响后续掉落序列。
  const eclipseRate=star===1?0:star===3?.006:.004;
  const eclipse=times%10===0||(eclipseRate>0&&r<eclipseRate);
  const drop=gear(v,q,school,rng,slot);
  if(eclipse){
    if(drop){drop.eclipse=true;drop.locked=true}
    else{
      v.umbra??=Array(18).fill(0);
      const j=slot*6+school;v.umbra[j]=Math.min(v.pending[j*5+4],v.umbra[j]+1)
    }
  }
  return {times,q,drop,gem,extraGem,school,stars:star,...(eclipse?{eclipse:true}:{}),...(i%5===4?{sigil:Math.floor(i/5)}:{})}
}
function pending(v,index,rng=Math.random){
  if(!valid(index,89)||!v.pending[index]||v.bag.length>=limit)return false;
  const o=gear(v,index%5,Math.floor(index%30/5),rng,Math.floor(index/30));
  if(!o)return false;
  v.pending[index]--;
  const i=Math.floor(index/5);
  if(index%5===4&&v.umbra?.[i]){v.umbra[i]--;o.eclipse=true;o.locked=true}
  return o
}
function claimable(d){
  return milestones.filter(k=>d.stars[k-1]&&!d.vault.claimed.includes(k))
}
function gift(k){
  return {slot:milestones.indexOf(k)%3,q:k>=25?4:k>=5?3:2,lv:k>=30?2:k>=10?1:0}
}
function claim(d,k,school,rng=Math.random){
  const v=d.vault;
  if(!valid(school,5)||!claimable(d).includes(k)||v.bag.length>=limit)return false;
  const {slot,q,lv}=gift(k);
  const item=gear(v,q,school,rng,slot);v.claimed.push(k);add(v,'gems',school*5+lv,3);
  return item
}
function wear(v,id){
  const obj=locate(v,id);if(!obj)return false;
  if(v.worn[obj.slot]===id){
    if(v.socket[obj.slot]!==-1)mount(v,obj.slot,-1);
    v.worn[obj.slot]=0
  }else v.worn[obj.slot]=id;
  return true
}
function mount(v,slot,id){
  if(!valid(slot,2)||!v.worn[slot]||!valid(id,29,-1)||v.socket[slot]===id||(id!==-1&&!v.gems[id]))return false;
  const prev=v.socket[slot];
  if(prev!==-1)add(v,'gems',prev,1);
  if(id!==-1)v.gems[id]--;
  v.socket[slot]=id;return true
}
function merge(v,id){
  if(!J.canMerge(v,id))return false;
  v.gems[id]-=3;add(v,'gems',id+1,1);return true
}
// 闲置宝石熔炼星砂（3 合 1 零套利：1 / 3 / 9 / 27 / 80 星砂，自动避开预设预留宝石）。
const gemDust=[1,3,9,27,80];
function freeGems(v,id){
  if(!valid(id,29))return 0;
  const need=Math.max(0,J.reserved(v,id)-v.socket.filter(x=>x===id).length);
  return Math.max(0,(v.gems[id]||0)-need)
}
function meltGem(d,id,times=1){
  const v=d.vault,free=freeGems(v,id);
  if(!free||!Number.isInteger(times)||times<1)return null;
  const runs=Math.min(times,free),dust=runs*gemDust[id%5];
  if(d.dust+dust>9999999)return null;
  v.gems[id]-=runs;d.dust+=dust;
  return {id,runs,dust}
}
// 一件主装备 + 同品质两件材料。保留主装备编号，镶嵌、精炼与预设随实物更新。
const costs=[30,60,120,240];
const suitable=(v,o,a)=>a&&a.id!==o.id&&a.q===o.q&&!a.locked&&!a.rank&&!a.pins&&!v.worn.includes(a.id)&&!J.protectedId(v,a.id);
function upgrade(v,id,ids=[]){
 const main=locate(v,id);
 if(!main||main.locked||main.q>=4||v.refit?.id===id)return null;
 const pool=v.bag.filter(o=>suitable(v,main,o));
 const price=costs[main.q],q=main.q+1,lines=main.lines.map(([k,x])=>[k,x+2]);
 const valid=Array.isArray(ids)&&ids.length===2&&ids[0]!==ids[1]&&ids.every(n=>pool.some(a=>a.id===n));
 if(lines.length<rows[q]&&valid){
   const candidates=ids.flatMap(n=>locate(v,n).lines.map(a=>a[0])).concat(extra);
   const key=candidates.find(k=>!lines.some(l=>l[0]===k));
   lines.push([key,3+q*2])
 }
 return {pool,price,valid,next:{...main,q,lines}}
}
function promote(d,id,ids){
 const v=d.vault,x=upgrade(v,id,ids);
 if(!x?.valid||d.parts<x.price)return false;
 const o=locate(v,id);
 o.lines=x.next.lines;o.q=x.next.q;
 v.bag=v.bag.filter(a=>!ids.includes(a.id));d.parts-=x.price;
 return true
}
const price=o=>[4,8,15][o.rank];
function polish(d,id){
  const item=locate(d.vault,id);
  if(!item||item.rank>=3||d.dust<price(item))return false;
  d.dust-=price(item);item.rank++;return true
}
const scrap=o=>[2,4,7,14,30][o.q]+[0,4,12,27][o.rank];
const salvageable=(v,o)=>!!o&&!o.locked&&!o.pins&&!v.worn.includes(o.id)&&!J.protectedId(v,o.id);
function dismantle(d,ids){
  const v=d.vault;
  if(!ids.length||new Set(ids).size!==ids.length||ids.some(id=>!locate(v,id)||locate(v,id).locked||v.worn.includes(id)||J.protectedId(v,id)))return false;
  const amount=ids.reduce((a,id)=>a+scrap(locate(v,id)),0);
  d.dust=Math.min(9999999,d.dust+amount);v.bag=v.bag.filter(o=>!ids.includes(o.id));return amount
}
function pieces(v){
  const tally=Object.fromEntries(family.map(k=>[k,0]));
  for(const id of v.worn)if(id)tally[family[locate(v,id).school]]++;
  return tally
}
function sets(v){
 const ranks=pieces(v),dark={};
 v.worn.forEach((id,j)=>{
   if(!id)return;
   const o=locate(v,id),k=family[o.school],gem=v.socket[j];
   if(o.eclipse)dark[k]=true;
   if(gem>=0&&Math.floor(gem/5)===o.school)ranks[k]++
 });
 return {ranks,dark}
}
function buffs(v,fusions){
  const counts=pieces(v),{ranks,dark}=sets(v);
  const stats=Object.fromEntries(extra.map(k=>[k,0]));
  let open='',special='',mark='';
  v.worn.forEach((id,slot)=>{
    if(!id)return;
    const obj=locate(v,id),school=family[obj.school];
    for(const [k,a] of obj.lines)stats[k]+=a+obj.rank;
    if(obj.q>=2){if(!slot)open=school;else if(slot===1)special=school;else mark=school}
    const gem=v.socket[slot];if(gem!==-1)stats[family[Math.floor(gem/5)]]+=boosts[gem%5]
  });
  for(const k of family)if(ranks[k]>=2)stats[k]+=8;
  const hit={},boss={};
  for(const k of [...extra,...Object.keys(fusions)]){
    const pair=fusions[k]?.pair;
    const value=pair?stats.link+(stats[pair[0]]+stats[pair[1]])/2:stats[k];
    hit[k]=1+value/100;boss[k]=1+(value+stats.boss+(mark===k?18:0)+(ranks[k]>=4?12:0))/100
  }
  for(const [k,p] of Object.entries({storm:'arc',shard:'frost',horn:'siren',collapse:'rift',fire:'meteor',splash:'main',towerSun:'post'})){
    hit[k]=hit[p];boss[k]=boss[p]
  }
  return {counts,ranks,dark,open,special,mark,stats,hit,boss}
}
return {M,J,sets,eclipses,imprint,upgrade,promote,reroll,slots,family,titles,brace,labels,boosts,limit,milestones,fresh,parse,focus,nextSlot,title,gemName,locate,traits,gemLabel,gear,award,pending,claimable,gift,claim,wear,mount,merge,gemDust,freeGems,meltGem,price,polish,scrap,salvageable,dismantle,pieces,buffs}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Vault;
