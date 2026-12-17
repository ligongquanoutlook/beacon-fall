// 每条航线以机炮落点的前沿计时。判伤、渲染、试演和低帧补算读同一组航迹。
const AirWing=(()=>{
 'use strict';
 const cap=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
 const amber='#ffad42',blue='#63edff';
 function lane(x,y,slope,delay,width,power,row,hue,extent=Infinity){
   return {x,y,slope,delay,width,power,row,hue,extent,hit:new Set()}
 }
 function sortie(f){
   f.life=1.91;
   if(f.mix)return [-1,1].map((sign,i)=>lane(f.x,f.y,sign*.47,i*.24,24,57,i,i?'#afa1ff':blue));
   return [66,182,298,414,124,240,356].map((x,i)=>{
     const rear=i>=4;
     return lane(x,0,0,rear?.354:0,rear?24:34,rear?64:42,+rear,rear?blue:amber)
   })
 }
 function mutations(f){
   const run=[];
   for(let j=0;j<f.count;j++){
     const turn=j%2?1:-1;
     run.push(lane(f.x,f.y,.49*turn,j*f.gap,20,.72,j*2,f.gold?'#ffcf6a':amber,f.r));
     if(f.s.awakened)run.push(lane(f.x,f.y,-.49*turn,j*f.gap+.065,20,.45,j*2+1,'#96b4ff',f.r))
   }
   f.life=1.58+run.at(-1).delay;
   return run
 }
 const line=(a,y)=>cap(a.x+(a.y-y)*a.slope,28,452);
 function pose(a,t){
   const u=t-a.delay,y=710-500*u,front=y-cap(u*320,0,72);
   const x=line(a,y),fan=(240-x)*.34*cap((y-524)/170)**2;
   return {u,x:x+fan,y,front,tx:line(a,front),hue:a.hue}
 }
 function resolve(g,f,dt,fire){
   const live=g.active();
   for(const a of f.air){
     const p=pose(a,f.age),prev=pose(a,f.age-dt);
     if(p.u<0||p.front>686||prev.front<120)continue;
     for(const z of live){
       if(z.hp<=0||z.y<p.front-10||z.y>prev.front+10||a.hit.has(z.id))continue;
       if(Math.abs(z.y-a.y)>a.extent||Math.abs(z.x-line(a,z.y))>a.width)continue;
       // 同排相邻航线共用命中集合，交界上的目标只结算一次。
       for(const b of f.air)if(b.row===a.row)b.hit.add(z.id);
       fire(z,a.power,{x:p.x,y:p.y,hue:a.hue,row:a.row,kind:f.s?'突袭':f.mix?'磁轨':'扫射'})
     }
   }
 }
 function escort(x,y,beat,t,offset,hue){
   const hit=cap(y+96,235,664),start=Math.max(0,beat-.79),u=t-start,span=beat-start;
   const v=cap(u/span),py=u<0?730:u<span?711+(hit-711)*v:hit-(u-span)*870;
   return {x:cap(x+offset*(.55+.45*v),23,457),y:py,hue,u,kind:'支援'}
 }
 function assist(f,j,t){
   const ice=f.a.i===4;
   return escort(f.x,f.y,f.a.beats[j],t,(j===1?-1:1)*(ice?69:48),ice?'#89cdff':'#5affd1')
 }
 function patrol(f,t){
   const u=t-f.lag;
   return {x:f.x+(240-f.x)*.36*cap(1-u*4)**2,y:730-560*u,u,hue:f.hue,kind:'掠海'}
 }
 function record(g,z,dmg,air){
   if(!air||dmg<=0)return;
   const log=g.airLog??={hits:0,damage:0,kills:0};
   log.hits++;log.damage+=dmg;if(z.hp<=dmg)log.kills++;
   air.actual=dmg
 }
 return {sortie,mutations,pose,line,resolve,assist,escort,patrol,record}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=AirWing;
