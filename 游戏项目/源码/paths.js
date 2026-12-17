// 元素试演。控制器自行保留草稿，只有确认选用才交给所属界面。
function pathShow(root,icon,initial,apply,focus=0,live=false,sound=()=>{},level=6){
 const T=Harbor.R,by=s=>root.querySelector(s),paths=initial.slice(),schools=T.short;
 let chosen=focus,rank=level,legend=false,artifact=false,dark=false,freeze=false,slow=false,sim,draw,acc=0;
 function reset(){
   const scene=tideScene(by('#pathField'),chosen,rank,{paths:paths.slice(0,3),currents:paths.slice(3)},legend);
   sim=scene.g;draw=scene.art;acc=0;
   const k=T.keys[chosen];
   if(artifact)sim.awake.relic=k;
   if(dark)sim.outfit.dark[k]=true;
   if(chosen===1)sim.arcs=1;
 }
 function paint(){
   const k=T.keys[chosen],h=Harbor.SKILLS[k],variants=T.branches[k],b=paths[chosen],effect=variants[b];
   root.style.setProperty('--a',Voyage.T.color[k]);
   root.innerHTML=`<div class="pathMain">
     <div class="pathTabs">${T.keys.map((s,i)=>`<button data-fork="${i}" aria-pressed="${chosen===i}" style="--t:${Voyage.T.color[s]}">${StarLibrary.glyph(s,i===chosen?rank:0)}${schools[i]}</button>`).join('')}</div>
     <div class="pathStage${chosen===3?' airView':''}"><canvas width="720" height="1281" id="pathField"></canvas>
       <b>${rank<3?h.name:rank===6?Harbor.D.by[k].name:effect[0]}　Lv.${rank}</b><span id="pathTicks"></span></div>
     <div class="pathControl"><button id="resetPath">${icon('again')}重播</button><button id="slowPath" aria-pressed="${slow}">0.5× 慢放</button><button id="holdPath">${freeze?'继续':'暂停'}</button></div>
     </div>
     <div class="pathConfig">
       <div class="pathHeading"><b>试演等级</b><small>3 级分支 · 5 级强化 · 6 级终潮</small></div>
       <div class="pathLevels">${h.desc.map((_,i)=>`<button data-testlevel="${i+1}" aria-pressed="${rank===i+1}">${i+1}</button>`).join('')}</div>
       <div class="stylePair">${variants.map(([n,s,p],i)=>`<button data-branch="${i}" aria-pressed="${i===b}"><b>${icon(i?'burst':h.icon)}${n}</b><span>${s}</span><small>${p}</small></button>`).join('')}</div>
       <div class="materialToggles"><button id="tryLegend" aria-pressed="${legend}">传说词条</button><button id="tryArtifact" aria-pressed="${artifact}">神器</button><button id="tryDark" aria-pressed="${dark}">暗金</button></div>
       <p>${dark?Vault.eclipses[chosen].join(' · '):artifact?Voyage.A.data[k].relic.slice(0,2).join(' · '):legend?T.legends[chosen].name+' · '+T.legends[chosen].desc:rank<3?'达到 3 级后启用选定流派。':live?'选用后本局生效，不消耗强化次数。':'点击传说、神器或暗金，叠加试演。'}</p>
       <button id="applyPath" class="primary">${icon('check')}${live?'本局选用 · 返回强化':'选用流派'}</button>
     </div>`;
   root.querySelectorAll('[data-fork]').forEach(el=>el.onclick=()=>{chosen=+el.dataset.fork;freeze=false;paint()});
   root.querySelectorAll('[data-branch]').forEach(el=>el.onclick=()=>{paths[chosen]=+el.dataset.branch;rank=Math.max(3,rank);freeze=false;paint()});
   root.querySelectorAll('[data-testlevel]').forEach(el=>el.onclick=()=>{rank=+el.dataset.testlevel;freeze=false;paint()});
   by('#slowPath').onclick=e=>{slow=!slow;e.currentTarget.setAttribute('aria-pressed',slow)};
   by('#holdPath').onclick=e=>{freeze=!freeze;e.currentTarget.textContent=freeze?'继续':'暂停'};
   by('#resetPath').onclick=()=>{freeze=false;by('#holdPath').textContent='暂停';reset()};
   by('#tryLegend').onclick=()=>{legend=!legend;freeze=false;paint()};
   by('#tryArtifact').onclick=()=>{artifact=!artifact;freeze=false;paint()};
   by('#tryDark').onclick=()=>{dark=!dark;freeze=false;paint()};
    by('#applyPath').onclick=()=>apply(paths.slice());
   reset()
 }
 paint();
 return dt=>{
   if(freeze)return;
   if(sim.clock>3.48)reset();
   acc+=dt*(slow?.5:1);
   const n=Math.floor(acc*60+1e-6);acc-=n/60;
   for(let i=0;i<n;i++){
     if(chosen===5&&sim.clock>=.21)sim.autoHorn=true;
     sim.update(1/60);
     if(sim.shots>=2)sim.left=90
   }
   for(const e of sim.events){draw.event(e,sim);sound(e,sim)}
   sim.events.length=0;draw.draw(sim,n/60);
   const shots=sim.foes.filter(z=>chosen===0?z.scorch>0:chosen===1?z.charge>0:z.cold>0).length;
   const out=by('#pathTicks'),s=chosen===3&&sim.airLog?'空袭 '+sim.airLog.hits+'击 · '+sim.airLog.damage:chosen<3?['燃烧','感电','受冻'][chosen]+' × '+shots:'伤害 '+(sim.dealt[T.keys[chosen]]||0).toLocaleString('zh-CN');
   if(out.textContent!==s)out.textContent=s
 }
}
