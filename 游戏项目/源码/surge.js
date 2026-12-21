// 终潮、混搭和战报。战斗时钟决定命中和浮现时机，绘制只读取当前的招式与进度。
const FinalTide=(()=>{
'use strict';
const kits=[
 ['meteor',4,'日冕风暴','陨石落地后，烈焰向外蔓延，沿途敌人各受一次灼烧冲击。','熔岩星井','吸引附近敌人，连续喷发三次。'],
 ['arc',3,'天雷三角','锁定至多三名强敌，依次落雷，再沿三角回路放电。','引雷蜂阵','三架僚机依次电击强敌，短暂定身。'],
 ['frost',5,'极地冰冠','冰牢升起冰柱，弹幕凝成冰矛。冰爆冻结周围目标，对受冻目标伤害翻倍。','冰封港湾','冻结一片尸群，防线获得 14 点护盾。'],
 ['drone',1,'天幕扫射','四机先扫，三机补射。每排各命中一次，基础伤害 42 / 64。','磁轨双翼','两架磁轨机从防线交叉北上，两条航线各可命中一次。'],
 ['rift',0,'黑洞视界','牵引更远的敌人，收缩后在中心爆发，对首领格外有效。','焚星坍缩','引爆两轮星火，第二轮对灼烧中的敌人造成双倍伤害。'],
 ['siren',2,'鲸落长歌','追加两道扇形冲击，震退沿途敌人，修复 12 点耐久。','寒潮回音','霜浪沿街推进，震退并减速经过的敌人。']
].map(([k,pair,name,desc,combo,bonus],i)=>({k,i,pair,name,desc,combo,bonus}));
const by=Object.fromEntries(kits.map(t=>[t.k,t]));
const mixed=counts=>kits.find(s=>counts[s.k]===2&&counts[kits[s.pair].k]===1);
const label=(s,L)=>L.titles[s.i]+' ×2 ＋ '+L.titles[s.pair]+' ×1';
const tactics=['贴近防线时震退敌人，或在雾笛冷却时接手控场。','修补受损防线，面对首领或密集敌群时可提前补盾。','耐久不足时持续修复，面对首领或密集敌群时可提前补盾。','遇到隐身、晶甲、首领或密集敌群时标记。','优先对付首领、密集敌群或逼近防线的敌人。','优先拦截首领冲击，紧急时直接照射前排强敌。'];
const breeds=[
 ['盐甲行者','琥珀甲壳抵消首次伤害的 60%，冰霜或雾笛可以直接破壳。','#ffbf66'],
 ['疾鳍行者','珊瑚背鳍发亮时高速突进，受冻、眩晕或感电后恢复常速。','#ff8067'],
 ['电囊行者','背着蓝色电囊，雷电伤害提高 45%，非雷系伤害降低 35%。','#7cdfff']
];
// 枚举第三件所在的三个部位，同品质优先精炼度和已穿戴项。保留当前已经成套的搭配。
function assemble(v,s){
 const worn=v.worn.map(id=>v.bag.find(a=>a.id===id));
 if(worn.filter(a=>a?.school===s.i).length===2&&worn.some(a=>a?.school===s.pair))return worn;
 const weight=o=>o?10000+100*o.q+10*o.rank+Number(v.worn.includes(o.id)):0;
 const score=a=>a.reduce((n,o)=>n+weight(o),0);
 return [2,1,0].map(j=>[0,1,2].map(slot=>v.bag
    .filter(a=>a.school===(slot===j?s.pair:s.i)&&a.slot===slot)
    .sort((a,b)=>weight(b)-weight(a)||a.id-b.id)[0])).sort((a,b)=>score(b)-score(a))[0]
}
function change(g){
 if(g.isRehearsal||g.wave<3)return;
 const quota=Math.min(6,3+Math.floor(g.wave/4));
 const list=g.foes.filter(z=>z.kind==='w'&&!z.elite&&z.banner===undefined&&!z.guard).slice(0,quota);
 for(const [idx,z] of list.entries()){
  z.breed=(g.wave+g.chapter+g.area+idx)%3;z.size*=1.09;z.crust=z.breed===0
 }
}
function running(z){return z.breed===1&&z.y>=240&&z.y<460&&!(z.cold>0||z.stun>0||z.charge>0)}
function shell(g,z,source,dmg,element){
 if(z.crust){
   z.crust=false;g.emit('crack',{z});
   if(source!=='horn'&&!element(g,'frost',source))dmg*=(100-g.defense.salt)/100
 }
 if(z.breed===2)dmg*=element(g,'arc',source)?1.45:.65;
 return dmg
}
function finish(g,z,source){
 if(['rift','collapse','abyss','graviton'].includes(source))return 'void';
 if(source==='drone')return 'ion';
 if(source==='horn')return 'wave';
 if(['frost','shard','hail','rime','glaze'].includes(source)||source==='post'&&g.tower===1)return 'ice';
 if(['meteor','fire','solar','thaw','orbit','towerSun'].includes(source))return 'fire';
 if(['arc','storm','shock','net','plasma','squall'].includes(source)||source==='hero'&&g.leader===4||source==='post'&&g.tower===0)return 'spark';
 return z.cold>0?'ice':z.scorch>0?'fire':z.charge>0?'spark':'fall'
}
function captain(g){
 if(!g.autoCaptain||g.leader<0||g.heroCD>0||g.between||g.hp<=0||!g.engaged||g.orderTicks>0)return;
 const live=g.active(),boss=live.find(a=>a.kind==='b'),danger=live.some(z=>z.y>=513),
   crowd=live.length>=5,pressure=danger||!!boss||crowd,
   ready=g.max-g.hp>=Math.min(35,g.max*.15)||pressure&&g.shield<40;
 const use=[
  danger||((!!boss||crowd)&&g.cd>1&&live.some(z=>z.stun<=0&&z.kick<1)),
  ready,ready,
  pressure||live.some(z=>z.hidden||z.shell),
  pressure,
  danger||boss&&(!g.threat||g.bossCD<=4)||!boss&&(crowd||live.some(z=>z.elite))
 ];
 if(use[g.leader]&&g.command())g.autoOrders++
}
const map={storm:'arc',shard:'frost',fire:'meteor',collapse:'rift',horn:'siren',towerSun:'post'};
const owner=k=>map[k]||k;
function row(g,k){return g.contributions[k]??={hits:0,kills:0,boss:0,time:0,repair:0,shield:0}}
function support(g,k,hp,shield){
 const n=Math.max(0,g.hp-hp),s=Math.max(0,g.shield-shield);
 if(n||s){const r=row(g,k);r.repair+=n;r.shield+=s}
}
function control(z,k,hard=0,slow=0){
 if(hard>z.stun){z.stun=hard;z.stunBy=k}
 if(slow>z.cold){z.cold=slow;z.coldBy=k}
}
function duration(g,z,dt){
 const stun=Math.min(dt,z.stun/(z.kind==='t'?2:1)),slow=Math.min(dt,z.cold);
 if(stun>0&&z.stunBy)row(g,z.stunBy).time+=stun;
 if(slow>stun&&z.coldBy)row(g,z.coldBy).time+=slow-stun
}
function record(g,z,k,dmg){
 if(!(dmg>0))return;
 const amount=Math.min(z.hp,dmg),a=row(g,k);
 g.dealt[k]=(g.dealt[k]||0)+amount;
 a.hits++;if(z.kind==='b')a.boss+=amount;if(dmg>=z.hp)a.kills++
}
function table(g){
 const rows=Object.entries(g.contributions).map(([k,r])=>({k,...r,damage:g.dealt[k]||0}));
 return {rows,total:rows.reduce((a,r)=>a+r.damage,0)}
}
function create(g){
 g.contributions={};g.autoOrders=0;
 g.surge={mix:mixed(g.outfit.counts),strikes:0,rounds:0,casts:{},ready:{},fields:[]}
}
function trigger(g,k,z,mix=false){
 const s=g.surge;
 if(!mix){
   if(g.skills[k]!==6||s.ready[k]>g.clock)return;
   s.ready[k]=g.clock+(k==='arc'?2.4:k==='drone'?2.2:.6);
   s.casts[k]=(s.casts[k]||0)+1
 }else s.rounds++;
 const target=mix?(g.target(true)||z):z;
 const x=k==='siren'?240:target.x,y=k==='siren'?665:target.y;
 const points=g.active().filter(a=>!a.hidden).sort((a,b)=>b.hp-a.hp).slice(0,3).map(a=>({x:a.x,y:a.y}));
 if(!points.length)points.push({x,y});
 const radius=[92,56,88,42,96,0],i=by[k].i;
 const f={k,i,x,y,shape:k==='siren'?g.lastWave||g.waveShape():null,barrage:k==='frost'&&!mix&&g.paths[2]===1,r:mix?[80,48,78,24,88,0][i]:radius[i],mix,points,age:0,life:[1.32,1.21,1.33,1.31,1.5,mix?1.28:1.85][i],seen:new Set(),pulse:0};
 if(k==='drone')f.air=g.wing.sortie(f);
 s.fields.push(f);
 g.emit('finisher',{k,mix,z:{x,y,size:0},first:mix?s.rounds===1:s.casts[k]===1});
 if(k==='siren'&&!mix||k==='frost'&&mix){
   const hp=g.hp,shield=g.shield;
   if(mix)g.shield=Math.max(g.shield,Math.min(160,g.shield+14));else g.healWall(12,true);
   support(g,mix?'mix':k,hp,shield)
 }
}
function strike(g,z){
 const s=g.surge;
 if(s.mix&&++s.strikes%12===0)trigger(g,s.mix.k,z,true)
}
const dist=(z,p)=>Math.hypot(z.x-p.x,z.y-p.y);
function lineDist(z,a,b){
 const dx=b.x-a.x,dy=b.y-a.y;
 const n=Math.min(1,Math.max(0,((z.x-a.x)*dx+(z.y-a.y)*dy)/(dx*dx+dy*dy||1)));
 return Math.hypot(a.x+dx*n-z.x,a.y+dy*n-z.y)
}
const clamp=t=>Math.min(1,Math.max(0,t));
function step(g,dt){
 const s=g.surge;if(!s.fields.length)return;
 for(const f of s.fields){
  const {k,mix,x,y,r,points}=f,t=f.age+=dt,prev=t-dt;
  const credit=mix?'mix':k;
  const hit=(z,n,source=k,stun=0,cold=0)=>{
    if(z.hp<=0)return;
    control(z,credit,stun,cold);
    g.damage(z,n,source,credit)
  };
  const reach=(z,i)=>{const id=z.id*4+i;if(f.seen.has(id))return false;f.seen.add(id);return true};
  const pull=(z,d)=>{
    if(d>r||z.kind==='b'||z.hp<=0)return;
    const amount=1-Math.exp(-dt*(mix?1.7:2.4));
    z.base+=(x-z.base+(!mix?Math.min(56,d*.54)*Math.sin(z.id*1.63+f.age*4.4):0))*amount;
    z.x=z.base;
    z.y+=Math.min(0,y-z.y)*amount
  };
  const live=g.active();
  if(k==='meteor'){
   if(mix){
    for(const z of live)pull(z,dist(z,f));
    while(f.pulse<3&&t>=.22+f.pulse*.34){
     for(const z of live)if(dist(z,f)<=r)hit(z,22,'fire');f.pulse++
    }
   }else{
    const edge=u=>r*clamp((u-.12)/.84);
    for(const z of live)if(t>=.12&&prev<.96&&dist(z,f)>=edge(prev)-18&&dist(z,f)<=edge(t)+18&&reach(z,0))hit(z,112,'fire')
   }
  }else if(k==='arc'){
   while(f.pulse<points.length&&t>=.18+f.pulse*.18){
    const p=points[f.pulse++];
    for(const z of live)if(dist(z,p)<=r)hit(z,mix?32:48,'arc',mix?.45:.22)
   }
   if(!mix&&prev<.79&&t>=.79)for(const z of live)if(points.some((a,j)=>lineDist(z,a,points[(j+1)%points.length])<=26))hit(z,63,'arc',.4)
  }else if(k==='frost'){
   if(prev<.46&&t>=.46)for(const z of live)if(dist(z,f)<=r)hit(z,mix?45:z.cold>0?112:58,'frost',mix?.8:1.4,2.4)
  }else if(k==='drone'){
   g.wing.resolve(g,f,dt,(z,n,air)=>g.damage(z,n,mix?'arc':'drone',credit,air))
  }else if(k==='rift'){
   if(!mix&&t<.98)for(const z of live)pull(z,dist(z,f));
   if(mix&&prev<.31&&t>=.31)for(const z of live)if(dist(z,f)<=r)hit(z,33,'fire');
   if(prev<.98&&t>=.98)for(const z of live)if(dist(z,f)<=(mix?r:72))hit(z,mix?(z.scorch>0?72:36):182,'collapse')
  }else if(k==='siren'){
   for(let j=0;j<(mix?1:2);j++){
    const start=.05+j*.52,edge=u=>695-700*clamp((u-start)/1.12);
    if(prev>start+1.12||t<start)continue;
    for(const z of live)if(z.y>=edge(t)-18&&z.y<=edge(prev)+18&&g.covers(z,f.shape)&&reach(z,j)){
     z.kick=Math.max(z.kick,z.kind==='b'?32:240);hit(z,mix?47:71,'horn',.35,mix?1.9:0)
    }
   }
  }
 }
 s.fields=s.fields.filter(f=>f.age<f.life)
}
return {kits,by,assemble,tactics,breeds,change,shell,running,finish,captain,mixed,label,row,support,owner,control,duration,record,table,create,trigger,strike,step};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FinalTide;
