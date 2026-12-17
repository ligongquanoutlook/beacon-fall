// 从地图进入时显示本站实际编队。练习只使用独立的战斗对象。
function frontShow(root,icon,area,tier,hunt,sound){
 const F=Harbor.F,A=F.types,free=area===null,site=area??0,m=Voyage.route[site];
 const plan=F.plan(site,m,tier,tier===3),options=free?[0,1,2,3,4]:[plan.a,plan.b];
 let k=options[0],boss=free||hunt,g,view,acc=0,loadout=false;
 const by=s=>root.querySelector(s),num=n=>String(n).padStart(2,'0');
 const waves=i=>plan.waves.filter(w=>plan.squads[w]===i).join(' / ');
 function label(i){
   if(free)return A[i].tag;
   const list=boss?(i===plan.a?(hunt?'5 / 10 波 · 15 波半血':'10 波 · 15 波半血'):'15 波开场'):waves(i)+' 波';
   return '<span>'+A[i].name+'<small>第 '+list+'</small></span>'
 }
 function reset(){
   const d=Voyage.fresh();d.stars.fill(3);d.ranks.fill(1);d.nights.fill(5);d.won=50;d.team=[];
   g=new Harbor.Game(63,true,site,d,{preview:true});
   g.wave=boss?9:3;g.foes=[];g.front.squads[4]=k;g.startWave();
   if(boss)g.front.stages=[k];
   const z=boss?g.boss:g.front.head;
   const followers=g.foes.filter(a=>a!==z&&a.kind!=='b');
   g.foes=[z,...followers.slice(0,4)];
   g.events=[];g.left=90;g.nextGroup=90;g.bossCD=60;g.pulseCD=90;
   const spots=boss?[[223,340],[94,355],[155,395],[288,388],[390,351]]:[[232,308],[106,315],[171,369],[296,362],[363,307]];
   g.foes.forEach((a,i)=>{
     a.base=a.x=spots[i][0];a.y=spots[i][1];a.since=2;a.speed=18-i*1.3;a.cast=90;
     a.max=i?1800:boss?12000:640;a.hp=i?1150:a.max
   });
   view=HarborArt.init(by('canvas'));acc=0;loadout=false;
   by('#frontCast').disabled=false;by('#frontFocus').disabled=false;
   advance(1/60)
 }
 function focus(){
   const z=boss?g.boss:g.front.head;if(!z||!Harbor.inRange(z))return;
   if(boss&&g.front.core){
     const p=F.point(z);g.select(p.x,p.y)
   }else if(z.id!==g.locked)g.select(z.x,z.y-z.size*26);
   g.left=0;g.skills.boost=6;
   by('#frontFocus').disabled=true
 }
 function cast(){
   if(loadout)return;
   loadout=true;by('#frontCast').disabled=true;
   const a=A[k].weak;g.skills[a]=3;
   if(a==='arc'){g.shots=1;g.left=0}
   if(a==='frost')g.frostCD=.01;
   if(a==='meteor')g.timers.meteor=.48
 }
 function paint(){
   const o=A[k];
   root.style.setProperty('--badge',o.color);
   root.innerHTML=`<div class="frontHeading"><b>${free?'港区训练场':num(site+1)+' · '+m.name}</b><span>${free?'全系开放':(hunt?'据点首领 · ':'')+(tier===3?'回潮试炼':Voyage.tiers[tier].name)}　/　不消耗资源</span></div>
     <div class="frontModes"><button data-scene="0" aria-pressed="${!boss}">${icon('team')}先锋小队</button><button data-scene="1" aria-pressed="${boss}">${icon('skull')}首领号令</button></div>
     <div class="frontTabs">${options.map(i=>`<button style="--medal:${A[i].color}" data-front="${i}" aria-pressed="${i===k}">${icon(A[i].icon)}${label(i)}</button>`).join('')}</div>
     <div class="frontCanvas">
      <canvas id="frontField" width="960" height="1708"></canvas>
      <div class="frontCaption"><b>${boss?o.move:o.name}</b><span>${icon(o.weak==='frost'?'snow':o.weak==='arc'?'bolt':'sun')}弱${F.glyph(k)}</span></div>
      <strong id="frontState"></strong>
     </div>
     <div class="frontText"><b>${boss?o.spell:o.unit}</b><p>${boss?'点潮核临时集火。4 秒内破掉 3 格，可打断号令并增伤 35%，持续 3 秒。':'用'+F.weapons[o.weak]+'命中先锋，可封锁连线 3 秒。'}${boss?'锁定主攻削 1 格，克制命中削 2 格。':o.team}</p></div>
     <div class="frontActions"><button id="frontReset" aria-label="重新试战">${icon('again')}</button><button id="frontCast">${icon(o.weak==='frost'?'snow':o.weak==='arc'?'bolt':'sun')}施放${F.weapons[o.weak]}</button><button id="frontFocus" class="primary">${boss?'锁定潮核':'集火先锋'}</button></div>`;
   for(const b of root.querySelectorAll('[data-scene]'))b.onclick=()=>{boss=b.dataset.scene==='1';paint()};
   for(const b of root.querySelectorAll('[data-front]'))b.onclick=()=>{k=+b.dataset.front;paint()};
   by('#frontReset').onclick=reset;by('#frontCast').onclick=cast;by('#frontFocus').onclick=focus;
   by('#frontField').onpointerdown=e=>{
     const r=e.currentTarget.getBoundingClientRect();
     const x=(e.clientX-r.left)*480/r.width,y=(e.clientY-r.top)*854/r.height;
     const z=boss?g.boss:g.front.head;
     if(z&&(Math.hypot(x-z.x,y-z.y+z.size*26)<z.size*34||boss&&Math.hypot(x-F.point(z).x,y-F.point(z).y)<44))focus()
   };
   reset()
 }
 function advance(dt){
   acc+=dt;
   const n=Math.floor(acc*60+1e-6);acc-=n/60;
   for(let i=0;i<n;i++)g.update(1/60);
   for(const e of g.events){view.event(e,g);sound(e,g)}
   g.events.length=0;view.draw(g,n/60);
   const f=g.front;
   const state=boss?f.core?('蓄力 '+f.left.toFixed(1)+' 秒　'+('◆'.repeat(f.charges)+'◇'.repeat(3-f.charges))):
   f.broken?'破阵成功 · 号令中断':'号令发动 · '+A[k].move:
   !f.head?'先锋已击退':f.mute?'连线已封锁　'+f.mute.toFixed(1)+' 秒':'相连 '+f.mates.length+' 名　·　'+A[k].tag;
   const box=by('#frontState');if(box.textContent!==state)box.textContent=state;
   if(boss&&!f.core)by('#frontFocus').disabled=by('#frontCast').disabled=true
 }
 paint();
 return dt=>{if(document.hidden)return;if(g.clock>=7.5)reset();else advance(dt)}
}
