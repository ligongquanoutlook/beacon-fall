/* 手册试演与实战共用战斗和渲染。试演在独立的演示角色上循环。 */
function skillShowcase(root,icon,found,ring,fusion=false,battle=null,trial='',sound=()=>{}){
  const paths=fusion?Object.entries(Voyage.fusions).map(([k,f])=>[k,f.name]):[['storm','雷电'],['shard','冰潮'],['wing','机群'],['flame','火雨'],['void','漩涡'],['tide','雾笛']];
  const forms=fusion?['左侧技能','右侧技能','融合']:['初始','进化','终极'];
  const evo=fusion?Voyage.fusions:Voyage.evolutions;
  let route=Math.max(0,paths.findIndex(([k])=>k===trial)),rank=2,art,world,acc=0;
  if(battle&&fusion){
    const scores=paths.map(([k])=>battle.links.has(k)?-1:evo[k].pair.reduce((n,id)=>
      n+Math.min(2,battle.skills[id])+(battle.skills[id]<2&&battle.choices.includes(id) ? .45 : 0),0));
    route=scores.indexOf(Math.max(...scores))
  }
  const $=id=>root.querySelector('#'+id);
  function begin(){
    art.reset();
    const [id]=paths[route],base=evo[id],top=Object.entries(evo).find(([,e])=>e.base===id);
    const skill=fusion?base.pair[Math.min(1,rank)]:Object.keys(base.needs)[0];
    const guest=Voyage.fresh();guest.team=[];
    const g=world=new Harbor.Game(591,true,0,guest,{preview:true});
    g.night=true;g.wave=13;
    g.nextGroup=99;g.foes=[];g.events=[];g.index=0;
    g.spawnGroup('wtrwwtrw',true);g.spawnGroup('wtrwww');
    const pos=[[122,328],[204,333],[360,344],[268,426],[178,449],[342,455],[76,389],[408,259],[174,196],[269,232],[88,227],[316,315],[236,482],[393,474]];
    g.foes.forEach((z,i)=>{
      z.x=z.base=pos[i][0];z.y=pos[i][1];z.since=1;
      z.speed*=.52
    });
    if(fusion){
      if(rank===2){
        for(const k of base.pair)g.skills[k]=2;
        g.links.add(id);g.linkCD[id]=.42;
        g.frostCD=g.timers.meteor=g.timers.rift=2.3;
      }else g.skills[skill]=2
    }else if(!rank)g.skills[skill]=1;
    else{
      Object.assign(g.skills,rank===2?top[1].needs:base.needs);
      g.evos.add(id);
      if(rank===2)g.evos.add(top[0])
    }
    if(!fusion||rank!==2)g.frostCD=g.timers.meteor=g.timers.rift=.32;
    if(!fusion&&(id==='flame'||id==='storm')){
      // 将整组演示目标放进可见画幅，并给两次施法留出时间。
      g.timers.meteor=.79;
      g.foes.forEach((z,i)=>{
        z.y=147+(z.y-145)*.83;
        z.speed*=.58;
        if(id==='storm')z.hp=z.max=Math.round(z.max*1.8)
      });
      if(id==='storm'&&rank)g.shots=rank===2?2:6;
      if(id==='storm'&&rank)g.arcs=rank===2?1:2;
    }
    if(g.skills.siren)g.cd=fusion&&rank===2?2.95:.28;
    acc=0;art.draw(g,0)
  }
  function paint(){
    const [id]=paths[route],a=evo[id],[key,top]=fusion?[id,a]:Object.entries(evo).find(([,e])=>e.base===id);
    const k=fusion?a.pair[Math.min(rank,1)]:Object.keys(a.needs)[0],s=Harbor.SKILLS[k],info=fusion?(rank===2?a:s):[s,a,top][rank];
    const desc=fusion?(rank===2?'每 '+a.cd+' 秒触发。'+a.desc:s.desc[1]):rank?info.desc:s.desc[0];
    const recipe=fusion?a.pair.map(key=>Harbor.SKILLS[key].name+' 2 级').join(' ＋ '):rank?Object.entries(info.needs).map(([skill,n])=>Harbor.SKILLS[skill].name+' '+n+' 级').join(' ＋ '):'首次获得 · '+s.name+' 1 级';
    const known=found.includes(rank===2?key:id);
    const live=battle&&fusion&&rank===2;
    const status=live?(battle.links.has(id)?'本局已融合':'各升到 2 级'):fusion?(rank!==2?'单项试演':known?'已融合':'战斗解锁'):rank?(known?'已发现':rank===2?'夜战解锁':'战斗解锁'):'基础技能';
    const progress=live?a.pair.map(k=>Harbor.SKILLS[k].name+' '+Math.min(2,battle.skills[k])+'/2').join(' ＋ '):recipe;
    root.innerHTML='<div class="theater'+(fusion?' fusionTracks':'')+'" style="--tone:'+a.color+'"><div class="tracks">'+paths.map(([code,label],i)=>
      '<button data-path="'+code+'" style="--color:'+evo[code].color+'" aria-pressed="'+(route===i)+'">'+(fusion?'<i class="fusedOrbs">'+evo[code].pair.map(k=>StarLibrary.glyph(k)).join('')+'</i>':StarLibrary.glyph(Object.keys(evo[code].needs)[0]))+'<span>'+label+'</span></button>').join('')+
      '</div><div class="demogrid"><div class="range"><canvas width="720" height="1281" id="sample" aria-label="'+info.name+'技能试演"></canvas><b>技能试演</b></div>'+
      '<div class="demoinfo"><div class="forms">'+forms.map((title,i)=>'<button data-form="'+i+'" aria-pressed="'+(rank===i)+'">'+(fusion&&i<2?Harbor.SKILLS[a.pair[i]].name:title)+'</button>').join('')+
      '</div><h3>'+info.name+'<small>'+status+'</small></h3>'+
      '<div class="formula">'+progress+'</div><p>'+desc+'</p></div></div></div>';
    root.querySelectorAll('[data-path]').forEach((el,i)=>el.onclick=()=>{route=i;paint();ring()});
    root.querySelectorAll('[data-form]').forEach((el,i)=>el.onclick=()=>{rank=i;paint();ring()});
    art=HarborArt.init($('sample'));begin()
  }
  paint();
  return dt=>{
    acc+=dt;
    const g=world;
    if(g.clock>=4.8||(!g.foes.length&&g.clock>1.45)){begin();return}
    let elapsed=0;
    while(acc>=1/60){
      if(g.skills.siren&&!g.horns&&!g.cd)g.horn();
      g.update(1/60);acc-=1/60;elapsed+=1/60
    }
    if(!elapsed)return;
    for(const e of g.events){art.event(e,g);sound(e,g)}
    g.events.length=0;art.draw(g,elapsed)
  }
}
