// 六组试演只运行选定的超级融合，避免基础技抢先清场。
function polarScene(canvas,i,final=false){
 const a=Harbor.N.list[i],scene=tideScene(canvas,4,3),{g}=scene;
 g.skills.rift=0;g.locked=0;g.left=g.frostCD=g.timers.meteor=g.timers.rift=80;
 g.droneCD.fill(80);g.shots=0;g.autoHorn=false;
 g.foes.forEach((z,j)=>{z.hp=z.max=j%4===0?220:785;z.speed=9});
 for(const k of a.pair)g.skills[k]=final?5:3;
 if(final)g.foes.forEach(z=>z.hp=z.max=2450);
 Harbor.N.unlock(g);return scene
}
function showPolar(root,icon,sound,initial=0,final=false){
 const N=Harbor.N,h=Harbor.R;
 const $=s=>root.querySelector(s);
 let i=initial,scene,acc=0,paused=false,slow=false;
 function reset(){scene=polarScene($('#pathField'),i,final);acc=0}
 function draw(){
   const a=N.list[i],name=final?a.title:a.name,lv=final?5:3;
   root.style.setProperty('--a',a.color);
   root.innerHTML='<div class="pathMain"><div class="pathStage'+(i>=4?' airView':'')+'"><canvas width="720" height="1281" id="pathField"></canvas><b>'+name+'</b><span id="polarHits"></span></div>'+
    '<div class="pathControl"><button id="novaAgain">'+icon('again')+'重播</button><button id="novaSlow" aria-pressed="'+slow+'">0.5× 慢放</button><button id="novaWait">'+(paused?'继续':'暂停')+'</button></div></div>'+
    '<div class="pathConfig"><div class="formSwitch"><button id="normalNova" aria-pressed="'+!final+'">超级融合</button><button id="finalNova" aria-pressed="'+final+'">三次进化</button></div>'+
    '<div class="novaLink">'+a.pair.map(k=>'<span>'+StarLibrary.glyph(k,lv)+h.short[h.keys.indexOf(k)]+' '+lv+' 级</span>').join('<b>＋</b>')+'</div>'+
    '<div class="novaName"><strong>'+name+'</strong><small>自动 · '+a.cd+' 秒</small></div><p>'+(final?a.detail:a.desc)+'</p>'+
    '<div class="novaGrid">'+N.list.map((f,j)=>'<button data-nova="'+j+'" style="--a:'+f.color+'" aria-pressed="'+(j===i)+'">'+icon(f.icon)+ (final?f.title:f.name)+'</button>').join('')+'</div>'+
    '<p>两系各达 3 级自动融合，各达 5 级自动进化。</p></div>';
   $('#normalNova').onclick=()=>{final=paused=false;draw()};
   $('#finalNova').onclick=()=>{final=true;paused=false;draw()};
   root.querySelectorAll('[data-nova]').forEach(el=>el.onclick=()=>{i=+el.dataset.nova;paused=false;draw()});
   $('#novaAgain').onclick=()=>{paused=false;$('#novaWait').textContent='暂停';reset()};
   $('#novaSlow').onclick=e=>{slow=!slow;e.currentTarget.setAttribute('aria-pressed',slow)};
   $('#novaWait').onclick=e=>{paused=!paused;e.currentTarget.textContent=paused?'继续':'暂停'};
   reset()
 }
 draw();
 return dt=>{
   if(paused)return;
   if(scene.g.clock>2.84)reset();
   acc+=dt*(slow?.5:1);
   const n=Math.floor(acc*60+1e-6);acc-=n/60;
   for(let j=0;j<n;j++)scene.step(1/60,sound);
   scene.art.draw(scene.g,n/60);
   const value='伤害 '+(scene.g.dealt[N.list[i].key]||0).toLocaleString('zh-CN'),out=$('#polarHits');
   if(out.textContent!==value)out.textContent=value
 }
}
function graphicSettings(root,apply){
 const opts=AuroraArt.opts;
 const paint=()=>{
   root.innerHTML='<div class="gfxLabel">特效画质</div><div class="gfxList">'+['流畅','均衡','精细'].map((l,i)=>'<button data-gfx="'+i+'" aria-pressed="'+(opts.level===i)+'">'+l+'</button>').join('')+'</div>'+
   '<p>'+['减少星尘、余烬与碎片，降低画布分辨率。','标准分辨率与粒子密度。','提高战场分辨率，保留更多星尘、冰晶与火花。'][opts.level]+'</p>'+
   [['shake','镜头震动'],['light','冲击光照']].map(([k,s])=>'<button data-visual="'+k+'" aria-pressed="'+opts[k]+'">'+s+'<strong>'+(opts[k]?'开启':'关闭')+'</strong></button>').join('')+
   '<p id="gfxNote">设置保存在当前设备，技能伤害与命中范围保持不变。</p>';
   root.querySelectorAll('button').forEach(b=>b.onclick=()=>{
     if(b.dataset.gfx!==undefined)opts.level=Number(b.dataset.gfx);
     else opts[b.dataset.visual]=!opts[b.dataset.visual];
     apply();paint();
     try{localStorage.setItem('fogport.video.1',JSON.stringify(opts))}catch{root.querySelector('#gfxNote').textContent='当前窗口生效，关闭后恢复默认。'}
   })
 };paint()
}
