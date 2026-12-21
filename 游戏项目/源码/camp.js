/* 归航战役。世界地图与营地共享同一份档案。 */
'use strict';
function createCamp({d,icon,home,start,catalog,preview,mutationPreview,frontPreview,formationPreview,duetPreview,book,save,overlay,close,beep,state}){
  const {crew,mods,route,lab,progress}=Voyage,$=id=>document.getElementById(id);
  const nav=[['map','世界地图'],['team','英雄'],['shield','防线'],['chip','研究所'],['skull','挑战']];
  const tags=['零件','芯片','星砂','扫荡券'],money=['parts','chips','dust','tickets'];
  const num=i=>String(i+1).padStart(2,'0');
  const people=i=>'<i class="avatar" style="--x:'+((i%3)*50)+'%;--y:'+(i>=3?100:0)+'%"></i>';
  const item=(kind,n)=>'<span class="coin '+kind+'"'+(kind==='tickets'?' style="color:#8af7df"':'')+'>'+icon(kind==='parts'?'gear':kind==='dust'?'dust':kind==='tickets'?'again':'chip')+n+'</span>';
  const cost=k=>{const a=lab[k],v=d.up[k];return v>=a.cost.length?'已满级':item(a.currency,a.cost[v])};
  const stars=n=>'<span class="stars" aria-label="'+n+' 星">'+[0,1,2].map(i=>'<i class="'+(n>i?'lit':'')+'">'+icon('star')+'</i>').join('')+'</span>';
  const site=i=>num(i)+' · '+route[i].name;
  const coord=[[38,76],[18,40],[73,65],[47,16],[81,16]];
  let tab=0,selected=-1,who=0,gear=false,timer=0,tier=0,look=0;
  let study=0,partner=-1;
  let astKey='meteor',operation='hunt',floor=1;
  function sanctum(k=astKey){astKey=k;gear=4;open(3)}
  const locker=createLocker({d,icon,save,overlay,close,paint,beep,toast,state,open,sanctum,mutationPreview,work:(...args)=>forge.show(...args)});
  const forge=createForgePanel({d,icon,people,locker,save,beep,state,open,overlay,close,paint});
  const fa=(id,f)=>{if($(id))$(id).onclick=f};
  function toast(message){
    const t=$('toast');clearTimeout(timer);t.textContent=message;t.hidden=false;
    timer=setTimeout(()=>t.hidden=true,2600)
  }
  function open(which=0,index,layer){
    close();$('scene').hidden=$('home').hidden=$('system').hidden=true;$('camp').hidden=false;
    document.body.classList.remove('ingame');document.body.classList.add('atcamp');
    if(Number.isInteger(index))selected=index;
    if(selected<0)selected=Math.min(route.length-1,progress(d));
    tier=0;
    if(which===11){
      const c=index===undefined?Math.max(0,Math.floor(progress(d)/5)-1):chapter();
      selected=5*c+4;floor=layer||[1,2,3].find(n=>!Voyage.B.stars(d,c,n))||3;
      operation='abyss';which=4
    }else if(which===9||which===10){operation=which===9?'king':'depth';which=4}
    else if(which===4)operation='hunt';
    if(which===4&&operation!=='abyss'&&index===undefined&&!d.stars[selected])selected=Math.max(0,progress(d)-1);
    if(which===7||which===8){gear=3;locker.reset(selected,which===8);which=3}
    if(which===6){which=3;gear=2}
    if(which===5){which=3;gear=true;look=d.mod}
    if(which===1){study=0;partner=-1;const id=crew.findIndex(h=>h.i<=progress(d)&&!d.staff.includes(h.i));who=id>0?id:d.team[0]??0}
    tab=which;$('toast').hidden=true;paint();$('page').scrollTop=0;
    if(!state.ok)toast('本局进度暂存在内存中，请到存档管理导出。')
  }
  function paint(){
    $('wallet').innerHTML=money.map((k,i)=>'<span title="'+tags[i]+'">'+item(k,d[k]||0)+'<em>'+tags[i]+'</em></span>').join('');
    const pending=d.staff.length<Math.min(crew.length,1+progress(d))||d.staff.some(i=>Voyage.P.sheet(d,i).ready);
    $('nav').innerHTML=nav.map(([ic,title],i)=>'<button data-tab="'+i+'" aria-pressed="'+(i===tab)+'">'+icon(ic)+title+((i===1&&pending||i===3&&(X.growth(d).free||Vault.claimable(d).length))?'<u></u>':'')+'</button>').join('');
    $('nav').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{beep();if(i===3)gear=false;open(i)});
    $('page').className=['atlas','roster','fort','research','arena'][tab];
    [map,peoplePage,fort,tech,challenge][tab]()
  }
  // 岛群按章节种子生成，保留最近的海图，切换关卡时只移动标记。
  let lastChart;
  function drawIslands(canvas,c,points,tint){
    const ctx=canvas.getContext('2d');
    if(lastChart?.c===c){ctx.drawImage(lastChart.canvas,0,0);return}
    const rng=Harbor.makeRandom(991+133*c),w=440,heights=new Float32Array(w*w);
    const paper=document.createElement('canvas');paper.width=paper.height=w;
    const brush=paper.getContext('2d'),img=brush.createImageData(w,w),rgb=[1,3,5].map(n=>parseInt(tint.slice(n,n+2),16));
    const grid=Float32Array.from({length:128*128},()=>rng()-.5);
    function noise(x,y){
      const a=x|0,b=y|0,u=x-a,v=y-b,p=(b%128)*128+(a%128);
      return (1-v)*((1-u)*grid[p]+u*grid[(p+1)%grid.length])+v*((1-u)*grid[(p+128)%grid.length]+u*grid[(p+129)%grid.length])
    }
    const land=points.map(([x,y])=>[x*w/100,y*w/100,48+35*rng()]);
    for(let y=0;y<w;y++)for(let x=0;x<w;x++){
      let surface=-.74;
      for(let j=0;j<5;j++){
        const [a,b,r]=land[j],dx=x-a,dy=y-b;
        surface=Math.max(surface,.69-(dx*dx+dy*dy)/(r*r))
      }
      heights[y*w+x]=surface+noise(x/80,y/80)*1.6+noise(x/23,y/23)*.72+noise(x/8,y/8)*.34+noise(x/3,y/3)*.21+(rng()-.5)*.045
    }
    for(let p=0;p<heights.length;p++){
      const h=heights[p],shore=Math.abs(h)<.032,wet=h<0;
      const slope=(h-heights[Math.max(0,p-w-1)])*1.8;
      const line=Math.abs(h*8-Math.round(h*8))<.067;
      const col=wet?[3,21,34]:[21,39,48];
      const amount=shore?.70:wet?Math.max(0,.21+.26*h)+(line?.048:0):.15+Math.min(.19,h*.3)+slope+(line?.085:0);
      for(let n=0;n<3;n++)img.data[4*p+n]=col[n]+amount*rgb[n];
      img.data[4*p+3]=255
    }
    brush.putImageData(img,0,0);
    ctx.drawImage(paper,0,0,880,880);
    ctx.save();
    // 岸线、码头、建筑群和暖色航标。
    for(const [x,y] of land){
      ctx.save();ctx.translate(x*2,y*2);ctx.rotate(rng()*1.8);
      for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++){
        if(rng()<.39)continue;
        const a=i*23,b=j*25,d=8+12*rng(),h=7+15*rng();
        ctx.fillStyle='#020f1ed0';ctx.fillRect(a-1,b,d+3,h+5);
        ctx.fillStyle=rng()<.5?'#5d717a':'#2c414f';ctx.fillRect(a,b,d,h);
        ctx.fillStyle='#a1b2b8';ctx.fillRect(a,b,d,1.4);
        if(rng()<.54){ctx.fillStyle='#ffbd69';ctx.fillRect(a,b+h+1,d*.48,2)}
      }
      ctx.restore()
    }
    ctx.strokeStyle='#bcdbe423';ctx.lineWidth=1;
    for(let p=0;p<880;p+=55){ctx.beginPath();ctx.moveTo(p,0);ctx.lineTo(p,880);ctx.moveTo(0,p);ctx.lineTo(880,p);ctx.stroke()}
    const shade=ctx.createRadialGradient(440,440,220,440,440,622);shade.addColorStop(0,'#04142812');shade.addColorStop(1,'#001122b5');ctx.fillStyle=shade;ctx.fillRect(0,0,880,880);
    ctx.font='bold 21px monospace';ctx.textAlign='right';ctx.fillStyle=tint;ctx.fillText('SECTOR  /  '+num(c),850,48);
    ctx.restore();lastChart={canvas,c}
  }
  const X=Voyage.X, chapters=X.charts;
  const chapter=()=>Math.floor(selected/5),base=()=>chapter()*5;
  const band=()=>route.slice(base(),base()+5);
  function chapterBar(){
    const c=chapter(),book=chapters[c];
    return '<div class="chapterBar" style="--hue:'+book.color+'"><button id="priorChapter" aria-label="上一章" '+(!c?'disabled':'')+'>'+icon('chev')+'</button>'+
      '<button id="chooseChapter" aria-label="全部章节"><b>'+num(c)+' / '+chapters.length+'</b> '+book.name+' '+icon('map')+'</button>'+
      '<button id="nextChapter" aria-label="下一章" '+(c===chapters.length-1?'disabled':'')+'>'+icon('chev')+'</button></div>'
  }
  function chapterEvents(){
    const show=i=>{selected=i;tier=0;$('toast').hidden=true;close();paint();$('page').scrollTop=0;beep()};
    const jump=c=>show(Math.max(c*5,Math.min(c*5+4,progress(d)-Number(tab===4))));
    fa('priorChapter',()=>jump(chapter()-1));fa('nextChapter',()=>jump(chapter()+1));
    fa('chooseChapter',()=>{
      const step=progress(d);
      overlay('voyages','<div class="modalhead"><h2 id="sheetTitle">长夜航线</h2><button id="dismiss" aria-label="关闭" class="icon-btn">'+icon('close')+'</button></div>'+
        '<div class="ledger">'+icon('beacon')+' 已守住 '+step+' / '+route.length+'　'+icon('star')+' '+d.stars.reduce((a,b)=>a+b,0)+' / '+route.length*3+'</div>'+
        '<div class="chapterGrid">'+chapters.map(({name,trait,color},c)=>{
          const saved=d.stars.slice(c*5,c*5+5).filter(Boolean).length;
          return '<button data-chapter="'+c+'" style="--hue:'+color+'" aria-pressed="'+(c===chapter())+'"><span><b>'+num(c)+'</b>'+name+'</span><small>第 '+num(c*5)+'–'+num(c*5+4)+' 关 · '+(c?trait:'启航')+'</small><i>'+
            Array.from({length:5},(_,p)=>'<u class="'+(p<saved?'lit':c*5+p===step?'active':'')+'"></u>').join('')+'</i></button>'
        }).join('')+'</div><button class="primary" id="goFront">'+icon('mark')+(step===route.length?'返回最后一关':'定位第 '+(step+1)+' 关')+'</button>');
      fa('dismiss',close);fa('goFront',()=>show(Math.min(route.length-1,step)));
      $('panel').querySelectorAll('[data-chapter]').forEach(b=>b.onclick=()=>jump(+b.dataset.chapter))
    })
  }
  function rankButton(){
    const a=X.growth(d);
    return '<div class="rankPair"><button class="rankLink" id="train"><span>'+icon('crown')+' Lv.'+a.level+' <b>基础攻击 '+a.attack+'</b></span><strong>'+(a.free?'专精点 '+a.free:'成长训练')+icon('chev')+'</strong></button><button id="vaultOpen" class="showGear">'+icon('box')+'装备宝石'+(Vault.claimable(d).length?'<u></u>':'')+'</button><button id="quickPlans" class="showGear">预设</button></div>'
  }
  function tacticsBox(){
    const K=Voyage.K,cfg=d.tactics||K.fresh(),focused=K.isDirected(cfg);
    const pills=(attr,active,other)=>K.schools.map(k=>{
      const m=K.meta[k];
      return '<button type="button" class="tacPill'+(k===other?' paired':'')+'" style="--hue:'+m.color+'" data-'+attr+'="'+k+'" aria-pressed="'+(k===active)+'" title="'+m.skill+' · '+m.role+'">'+icon(m.icon)+'<span>'+m.name+'</span></button>'
    }).join('');
    const pBranch=Harbor.R.name(d,cfg.primary),sBranch=Harbor.R.name(d,cfg.secondary);
    return '<div class="tacticsBox'+(focused?' focused':' free')+'"><div class="tacticsHead"><b>'+icon('burst')+'战术核心</b><div class="tacticsModes"><button type="button" data-tmode="focused" aria-pressed="'+focused+'">定向构筑</button><button type="button" data-tmode="free" aria-pressed="'+(!focused)+'">自由模式</button></div></div>'+
      (focused?'<div class="tacticsRow"><span>主系</span><div>'+pills('tprimary',cfg.primary,cfg.secondary)+'</div></div><div class="tacticsRow"><span>辅系</span><div>'+pills('tsecondary',cfg.secondary,cfg.primary)+'</div></div><div class="tacticsSyn"><strong>'+K.synergy(cfg.primary,cfg.secondary)+'</strong><small>局内仅出主辅两系 + 4 项通用 · 锁定分支：'+pBranch+' / '+sBranch+'</small></div>':
      '<p class="tacticsFree">六系全开自由抽卡（第 3 关起关闭保姆硬推，第 5 / 10 / 11 波触发战地抉择）。</p>')+'</div>'
  }
  function bindTactics(rerender){
    $('page').querySelectorAll('[data-tmode]').forEach(b=>b.onclick=()=>{
      if(Voyage.setTactics(d,{mode:b.dataset.tmode})){
        beep();save();rerender();
        toast(d.tactics.mode==='focused'?'已切换定向构筑：局内仅出主辅两系与通用强化':'已切换自由模式：六系全开自由抽卡')
      }
    });
    $('page').querySelectorAll('[data-tprimary]').forEach(b=>b.onclick=()=>{
      if(Voyage.setTactics(d,{primary:b.dataset.tprimary})){beep();save();rerender()}
    });
    $('page').querySelectorAll('[data-tsecondary]').forEach(b=>b.onclick=()=>{
      if(Voyage.setTactics(d,{secondary:b.dataset.tsecondary})){beep();save();rerender()}
    });
  }
  function contractBar(ctx={}){
    const C=Voyage.C,plan=Voyage.contractPlan(d,ctx);
    if(plan.locked){
      return '<div class="contractBar locked"><i>'+icon('lock')+'</i><div><b>潮汐契约 · 尚未解锁</b><small>守住第 5 关「北岬灯塔」后开启自选高难条款（前线/回潮有效 · 六系独立潮位）</small></div></div>'
    }
    const c=d.contracts||C.fresh(),rawLv=plan.rawLevel,effLv=plan.effectiveLevel,rew=plan.reward;
    if(plan.dormant){
      return '<button type="button" id="openContracts" class="contractBar locked"><i>'+icon('lock')+'</i><div><b>潮汐契约 · 本关休眠'+(rawLv?'（已选 '+rawLv+' 潮位）':'')+'</b><small>'+plan.reason+'</small></div><span>查看'+icon('chev')+'</span></button>'
    }
    const title=rawLv?(plan.capped?'已选 '+rawLv+'（本难度认定 '+effLv+' / '+plan.cap+' 潮位）':'当前 '+effLv+' / '+C.MAX_LEVEL+' 潮位'):'未启用（'+plan.tierLabel+'）';
    const sub=rawLv?'资源 '+Math.round(rew.resourceRate*100)+'% · 保底三星掉落 · 契约星砂 +'+rew.dustBonus+' · '+plan.tierLabel:'历史最高 '+c.best+' 潮位 · 六系总潮位 '+C.totalScore(c)+' / '+C.MAX_LEVEL*6;
    return '<button type="button" id="openContracts" class="contractBar'+(rawLv?' active':'')+'"><i>'+icon(rawLv?'crown':'skull')+'</i><div><b>潮汐契约 · '+title+'</b><small>'+sub+'</small></div><span>'+(rawLv?'调整':'配置')+icon('chev')+'</span></button>'
  }
  function openContracts(rerender,ctx={}){
    const C=Voyage.C,K=Voyage.K;
    if(!C.unlocked(d))return;
    const drawModal=(keepTop=0)=>{
      const c=d.contracts||C.fresh(),plan=Voyage.contractPlan(d,ctx),rawLv=plan.rawLevel,effLv=plan.effectiveLevel,rew=plan.reward;
      const focusSchool=K.isDirected(d.tactics)?d.tactics.primary:'';
      const presets=C.PRESETS.map((p,i)=>
        '<button type="button" data-cpreset="'+i+'" aria-pressed="'+(p.ids.length===c.active.length&&p.ids.every(id=>c.active.includes(id)))+'">'+p.name+' <b>'+p.level+'</b></button>'
      ).join('')+'<button type="button" id="clearContracts" '+(!rawLv?'disabled':'')+'>清零 <b>0</b></button>';
      const hall=C.schools.map(k=>{
        const m=K.meta[k],best=c.bySchool?.[k]||0;
        return '<div class="schoolTide'+(k===focusSchool?' cur':'')+(best?' lit':'')+'" style="--hue:'+m.color+'"><i>'+icon(m.icon)+'</i><span>'+m.name+'</span><b>'+best+'<small>/'+C.MAX_LEVEL+'</small></b></div>'
      }).join('');
      const groups=C.GROUPS.map(grp=>{
        const cards=C.CLAUSES.filter(cl=>cl.group===grp).map(cl=>{
          const on=c.active.includes(cl.id);
          return '<button type="button" class="clauseBtn" data-clause="'+cl.id+'" aria-pressed="'+on+'" style="--cc:'+cl.color+'"><i>'+icon(cl.icon)+'</i><div><strong>'+cl.name+'<b>+'+cl.level+' 潮位</b></strong><small>'+cl.desc+'</small></div></button>'
        }).join('');
        return '<div class="clauseGroup"><h3>'+grp+'条款</h3><div class="clauseGrid">'+cards+'</div></div>'
      }).join('');
      const leftHead=plan.dormant?'当前战区（休眠）':plan.capped?'本难度认定潮位（已选 '+rawLv+'）':'当前出战潮位';
      const leftVal=plan.dormant?'0 <em>/ '+C.MAX_LEVEL+'</em>':effLv+' <em>/ '+(plan.cap||C.MAX_LEVEL)+'</em>';
      const capHint=plan.capped?'<p class="contractLead">当前模式「<strong>'+plan.tierLabel+'</strong>」：超出条款仍会生效，但结算与流派纪录按 <strong>'+effLv+' 潮位</strong>认定；前往极夜 / 首领怒涛 / 世界首领 / 深渊可认定满额 20 潮位。</p>':'';
      const summary=plan.dormant
        ?'<p class="contractLead"><strong>'+plan.reason+'</strong>。可在此提前调整条款，切回前线战区或回潮试炼后自动生效。</p>'
        :effLv
        ?'<div class="contractYield"><span>资源倍率 <b>'+Math.round(rew.resourceRate*100)+'%</b></span><span>掉落档位 <b>保底三星</b></span><span>契约星砂 <b>+'+rew.dustBonus+'</b></span><span>扫荡券率 <b>+'+Math.round(rew.ticketBonus*100)+'%</b></span></div>'+capHint
        :'<p class="contractLead">勾选高难条款叠加潮位（前线 5 关内或回潮试炼生效，无尽/试演不启用）。认定上限：<strong>红潮 8 · 怒涛/回潮/首领红潮 14 · 极夜/首领怒涛/世界首领/深渊 20</strong>。带约通关与满血三星解耦，六系每突破 1 级新潮位额外奖励 +3 星砂。</p>';
      const doneText=plan.dormant?'保存配置并返回（本关休眠）':effLv?'以 '+effLv+' 潮位准备出战':'无契约返回出战';
      overlay('contractsPanel',
        '<div class="modalhead"><h2 id="sheetTitle">潮汐契约</h2><button id="dismiss" aria-label="关闭" class="icon-btn">'+icon('close')+'</button></div>'+
        '<div class="contractBanner"><div><small>'+leftHead+'</small><strong>'+leftVal+'</strong></div><div><small>历史最高 · 六系总潮位</small><strong>'+c.best+' <em>· '+C.totalScore(c)+' / '+C.MAX_LEVEL*6+'</em></strong></div></div>'+
        summary+
        '<div class="contractPresets">'+presets+'</div>'+
        '<div class="contractHall"><div class="hallHead"><b>六系独立最高潮位</b><small>契约通关 '+c.clears+' 次 · 突破新潮位每级 +3 星砂</small></div><div class="schoolTideGrid">'+hall+'</div></div>'+
        groups+
        '<div class="panelactions"><button id="doneContracts" class="primary">'+icon('check')+doneText+'</button></div>');
      if(keepTop)$('panel').scrollTop=keepTop;
      const done=()=>{close();rerender()};
      fa('dismiss',done);fa('doneContracts',done);
      fa('clearContracts',()=>{
        const y=$('panel').scrollTop;
        if(Voyage.clearContract(d)){beep();save();drawModal(y)}
      });
      $('panel').querySelectorAll('[data-cpreset]').forEach(b=>b.onclick=()=>{
        const p=C.PRESETS[+b.dataset.cpreset],y=$('panel').scrollTop;
        if(p&&Voyage.presetContract(d,p.ids)){beep();save();drawModal(y)}
      });
      $('panel').querySelectorAll('[data-clause]').forEach(b=>b.onclick=()=>{
        const y=$('panel').scrollTop;
        if(Voyage.toggleContract(d,b.dataset.clause)){beep();save();drawModal(y)}
      })
    };
    beep();drawModal(0)
  }
  function bindContract(rerender,ctx={}){
    fa('openContracts',()=>openContracts(rerender,ctx))
  }
  function smeltCard(kind){
    const info=Voyage.smeltInfo(d,kind);
    if(!info)return '';
    const unit=kind==='parts'?'零件':'芯片';
    if(!info.unlocked){
      return '<section class="smeltCard locked"><div class="smeltHead"><b>'+icon('dust')+info.name+'</b><span>满级进度 '+info.done+' / '+info.total+'</span></div><p>本页全部设施升至 20 级后解锁，可将溢出'+unit+'按 <strong>'+info.cost+' '+unit+' → '+info.dust+' 星砂</strong> 熔炼回收。</p></section>'
    }
    const maxDust=info.maxTimes*info.dust,curDust=d.dust||0;
    return '<section class="smeltCard ready"><div class="smeltHead"><b>'+icon('dust')+info.name+'</b><span>'+item(info.currency,info.cost)+' → '+item('dust',info.dust)+'</span></div>'+
      '<p>全部设施已满 20 级 · 当前持有 '+info.have+' '+unit+'（最多可熔炼 <strong>'+info.maxTimes+' 次</strong>，共得 '+maxDust+' 星砂）</p>'+
      '<div class="smeltBtns"><button type="button" data-smelt="'+kind+'" data-times="1" '+(info.maxTimes<1||curDust+info.dust>9999999?'disabled':'')+'>熔炼 ×1 <small>+'+info.dust+' 星砂</small></button>'+
      '<button type="button" data-smelt="'+kind+'" data-times="5" '+(info.maxTimes<5||curDust+info.dust*5>9999999?'disabled':'')+'>熔炼 ×5 <small>+'+(info.dust*5)+' 星砂</small></button>'+
      '<button type="button" class="primary" data-smelt="'+kind+'" data-times="'+Math.max(1,info.maxTimes)+'" '+(info.maxTimes<1||curDust+maxDust>9999999?'disabled':'')+'>全部熔炼 <small>+'+maxDust+' 星砂</small></button></div></section>'
  }
  function sweep(btn,deep=0){
    if(!btn.isConnected||btn.disabled||(deep?!Voyage.canDeepSweep(d,selected,deep):!Voyage.canSweep(d,selected,tier)))return;
    btn.disabled=true;
    const i=selected,mode=deep?'深渊 · '+Voyage.B.floors[deep]:Voyage.tiers[tier].name;
    const roll=Harbor.lootRolls(Math.floor(Math.random()*4294967296));
    const r=deep?Voyage.deepSweep(d,i,deep,roll):Voyage.sweep(d,i,tier,roll);
    if(!r){btn.disabled=false;return}
    save();beep();paint();
    const growth=r.training.raised.map(a=>crew[a.id].name+' 经验 +'+a.gain);
    if(r.training.books)growth.push('训练日志 × '+r.training.books);
    const tkt=d.tickets||0,nextLeft=r.sweepLeft??0;
    const costNote=r.usedTicket?'已消耗扫荡券 ×1（剩余 '+tkt+' 张）':'免费扫荡（本'+(deep?'层':'关')+'剩余 '+nextLeft+'/'+Voyage.SWEEP_FREE+' 次 · 扫荡券 ×'+tkt+'）';
    const extraDust=[];
    if(deep&&r.deep?.dust)extraDust.push('深渊星砂 +'+r.deep.dust);
    if(r.bonusDust)extraDust.push('三星额外星砂 +'+r.bonusDust);
    const canAgain=deep?Voyage.canDeepSweep(d,i,deep):Voyage.canSweep(d,i,tier);
    const againLabel=nextLeft>0?'再扫一次 ('+nextLeft+'/'+Voyage.SWEEP_FREE+')':tkt>0?'用券再扫 (×'+tkt+')':'次数已用完';
    overlay('swept','<div class="modalhead"><h2>扫荡完成</h2>'+stars(3)+'</div>'+
      '<p class="sweptName">'+site(i)+'　·　'+mode+'　·　15 波</p>'+
      '<p style="font-size:13px;color:#9ed8df;margin-top:4px">'+costNote+'</p>'+
      '<div class="resultloot">三星收益 (130%)'+item('parts','+'+r.parts)+item('chips','+'+r.chips)+'</div>'+
      '<div class="drops">'+lootRows(r.loot)+'</div>'+locker.recap(r.chest)+
      (extraDust.length?'<p class="goldPaid">'+extraDust.join('　·　')+'</p>':'')+
      '<p class="unlock">'+growth.join('　')+'</p>'+
      (state.ok?'':'<p>存储不可用，请在地图右上角导出进度。</p>')+
      '<div class="dual"><button id="closeSweep">'+(deep?'返回深渊':'回到地图')+'</button><button class="primary" id="repeatSweep" '+(canAgain?'':'disabled')+'>'+icon('again')+againLabel+'</button></div>');
    fa('closeSweep',close);fa('lootToBag',()=>open(8,i));
    fa('repeatSweep',()=>sweep($('repeatSweep'),deep))
  }
  function map(){
    const m=route[selected],step=progress(d),unlocked=selected<=step,done=d.stars[selected];
    const c=chapter(),book=chapters[c],offset=base();
    const points=(c===0?coord:[
      [[20,72],[53,58],[25,39],[52,17],[79,36]],
      [[73,71],[28,69],[52,43],[22,17],[77,15]],
      [[33,74],[17,36],[67,62],[82,20],[49,13]],
      [[46,75],[77,52],[23,47],[40,17],[76,13]],
      [[77,73],[54,50],[22,66],[24,29],[70,14]]
    ][(c-1)%5]).map(([x,y])=>[22+(x-20)*.93,22+(y-13)*.75]);
    let links='';
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],[x2,y2]=points[i];
      links+='<path d="M'+x+' '+y+' L'+x2+' '+y2+'" stroke="'+(step>=offset+i?book.color:'#f7e9d0')+'" opacity="'+(step>=offset+i?'1':'.76')+'"/>'
    }
    const marker=band().map((r,j)=>{
      const i=j+offset;
      return '<button class="pin '+(i===selected?'active ':'')+(i>step?'locked':d.stars[i]?'finished':'next')+'" style="left:'+points[j][0]+'%;top:'+points[j][1]+'%" data-zone="'+i+'" aria-label="'+site(i)+'" aria-pressed="'+(i===selected)+'"><b>'+(d.stars[i]?icon('check'):num(i))+'</b><span>'+r.name+'</span></button>'
    }).join('');
    const trial=tier===3,target=trial?Math.max(step-1,selected):selected;
    const mode=trial?'回潮试炼':Voyage.tiers[tier].name;
    const health=Harbor.health('w',1,selected,target,trial?Voyage.T.trialScale(false):Voyage.T.firstScale(tier,false,false),trial?0:tier,trial);
    const forecast=Harbor.F.plan(selected,m,tier,trial);
    const threats=[forecast.a,forecast.b].map(n=>Harbor.F.types[n].tag+'弱'+Harbor.F.glyph(n)).join(' · ');
    const info=trial?'生命参照第 '+(target+1)+' 关 · 每波精英 · 胜利星砂 +6':tier?Voyage.tiers[tier].tip:m.tactic;
    const reward=Voyage.first(selected),extra=Voyage.nightReward(selected,5,trial?0:tier,!trial&&d.ranks[selected]<=tier);
    const rewardText=(done?'重守 ':'首通 ')+item('parts',(done?30+selected*8:reward.parts)+extra.parts)+item('chips',(done?1:reward.chips)+extra.chips);
    const more=done?'下箱 · '+Vault.titles[Vault.focus(selected)]+Vault.slots[Vault.nextSlot(d.vault,selected)]:selected<crew.length-1?'救援 · '+crew[selected+1].name:'等级 +1　专精 +2';
    const sweepOpen=Voyage.sweepUnlocked(d,selected,tier),sweepLeft=Voyage.sweepLeft(d,selected),tickets=d.tickets||0,canGoSweep=Voyage.canSweep(d,selected,tier);
    const sweepLabel=sweepLeft>0?'三星扫荡 '+sweepLeft+'/'+Voyage.SWEEP_FREE:tickets>0?'用券扫荡 ×'+tickets:'扫荡已用完';
    const sweepTip=sweepLeft>0?'三星扫荡 · 本关免费剩余 '+sweepLeft+'/'+Voyage.SWEEP_FREE+' 次，用完后消耗扫荡券（按三星收益发放，不掉券）':tickets>0?'本关免费扫荡已用完，消耗 1 张扫荡券继续扫荡（持有 '+tickets+' 张）':'本关 3 次免费扫荡已用完且暂无扫荡券，手动通关可概率掉落扫荡券';
    const mark=step===route.length?'全线通航':step+' / '+route.length+' 已守住';
    const mapContractCtx={area:selected,tier:trial?0:tier,trial};
    $('page').innerHTML='<div class="board">'+chapterBar()+'<div class="chart" data-ch="'+c+'" style="--hue:'+book.color+';--shift:'+((c*33)%180-30)+'deg">'+
      (c?'<canvas id="islands" width="880" height="880" aria-hidden="true"></canvas>':'')+
      '<svg class="routes" viewBox="0 0 100 100" fill="none" stroke-width=".52" stroke-dasharray="1.3 1.4" stroke-linecap="round">'+links+'</svg>'+marker+
      '<div class="mobHP" title="第一波普通潮行者的生命">'+icon('plus')+'首波小兵 '+health+'</div><div class="mapBadge">'+icon('beacon')+mark+'</div><div class="mapStar">'+icon('star')+d.stars.reduce((a,b)=>a+b,0)+' / '+route.length*3+'</div></div></div>'+
      '<section class="brief"><div class="sectiontag"><span>第 '+num(selected)+' 关　/　'+m.place+'</span>'+stars(done)+'</div>'+
      '<h2>'+m.name+'<span class="record">'+icon('moon')+'15 波 · '+mode+(!done&&d.nights[selected]?' · 已守 '+(10+d.nights[selected])+' 波':'')+'</span></h2><p class="mission">'+m.order+'</p><div class="climateStrip" style="--sky:'+Harbor.R.climate(c).color+'">'+icon(Harbor.R.climate(c).icon)+Harbor.R.climate(c).name+' · '+Harbor.R.climate(c).label+' +35% / '+Harbor.R.climate(c).weakLabel+' −25%<span>'+Harbor.R.shell(selected).name+' · 弱'+Harbor.R.shell(selected).weak+'</span></div>'+
      '<button id="forecast" class="bossbrief" title="'+info+'"><canvas width="148" height="148" id="foe"></canvas><div><strong>'+m.boss+' · '+m.final+'</strong><p>'+(tier?info:threats)+'</p></div><span>敌情'+icon('chev')+'</span></button>'+
      '<div class="prizes"><div>'+rewardText+'</div><span>'+more+'</span></div>'+
      (d.ranks[selected]?tierButtons(selected,false):'')+rankButton()+
      '<button id="prep" class="preflight"><span>'+d.team.map(people).join('')+(d.team.length<2?'<i>＋</i>':'')+'</span><span>'+(d.team.length?d.team.map(i=>crew[i].name).join(' · '):'选择出战队员')+'<small>'+Voyage.grades[d.quality[d.mod]].name+' · '+mods[d.mod].name+'　/　耐久 '+Voyage.maxHp(d)+'</small></span>'+icon('chev')+'</button>'+
      tacticsBox()+contractBar(mapContractCtx)+
      '<div class="departRow">'+(sweepOpen?'<button id="sweep" title="'+sweepTip+'"'+(!canGoSweep?' disabled style="opacity:.52;filter:saturate(.35)"':'')+'>'+icon('again')+sweepLabel+'</button>':'')+
      '<button class="primary" id="depart" '+(!unlocked?'disabled':'')+'>'+icon(!unlocked?'lock':'play')+(!unlocked?'先守住'+route[selected-1].name:done?'再次防守':'开始防守')+'</button></div>'+ 
      '<p class="conditions">'+('远征箱 · '+locker.rewardLabel(selected)+'　已开 '+d.vault.wins[selected]+' 箱')+'</p>'+(selected%5===4?'<button id="mapSeal">'+icon('crown')+Vault.J.perks[c].name+' · 印记 +1'+icon('chev')+'</button>':'')+'</section>';
    if(c)drawIslands($('islands'),c,points,book.color);
    HarborArt.portrait($('foe'),'b',selected);
    $('page').querySelectorAll('.pin').forEach(b=>b.onclick=()=>{$('toast').hidden=true;selected=+b.dataset.zone;tier=0;map();beep();if(selected>step)toast('守住'+route[selected-1].name+'后开放')});
    fa('quickPlans',()=>forge.show('plans',selected));fa('mapSeal',()=>forge.show('seals',selected,c));fa('forecast',()=>frontPreview(selected,tier,false));fa('sweep',()=>sweep($('sweep')));
    chapterEvents();tiers(map);bindTactics(map);bindContract(map,mapContractCtx);fa('train',()=>open(6));fa('vaultOpen',()=>open(7));fa('prep',()=>open(1));fa('depart',()=>{if(unlocked)start(selected,false,trial?0:tier,'',trial)})
  }
  function commit(msg){beep();save();paint();toast(state.ok?msg:'浏览器存储不可用，请导出进度。')}
  function peoplePage(){
    const step=progress(d),person=crew[who],locked=who>step,inTeam=d.team.includes(who),hired=d.staff.includes(who);
    if(partner<0||partner===who)partner=d.team.find(id=>id!==who)??(who+1)%crew.length;
    $('page').innerHTML=gallery({d,who,icon,people,locker,partner,tab:study});
    $('page').querySelectorAll('[data-study]').forEach(b=>b.onclick=()=>{study=+b.dataset.study;peoplePage();beep();if(study)$('page').querySelector('.studyTabs').scrollIntoView({block:'nearest'})});
    $('page').querySelectorAll('[data-mate]').forEach(b=>b.onclick=()=>{partner=+b.dataset.mate;peoplePage();beep()});
    $('page').querySelectorAll('[data-teach]').forEach(b=>b.onclick=()=>{
      const msg=Voyage.P.train(d,who,b.dataset.teach);if(msg)commit(msg)
    });
    $('page').querySelectorAll('[data-smelt-book]').forEach(b=>b.onclick=()=>{
      const y=$('page').scrollTop,res=Voyage.smeltBooks(d,+b.dataset.smeltBook||1);
      if(res){commit('日志熔炼完成 · 消耗 '+res.spent+' 本 → 星砂 +'+res.dust);$('page').scrollTop=y}
    });
    fa('peekDuo',()=>duetPreview(who,partner,chapter()));
    fa('makeDuo',()=>{
      if(!hired||who===partner||!d.staff.includes(partner))return;
      d.team=[who,partner];commit(person.name+'与'+crew[partner].name+'已出战')
    });
    $('page').querySelectorAll('[data-pair]').forEach(b=>b.onclick=()=>{if(+b.dataset.pair>=0){who=+b.dataset.pair;peoplePage();beep()}});
    $('page').querySelectorAll('[data-armour]').forEach((b,i)=>b.onclick=()=>{locker.pick(selected,i);gear=3;open(3)});
    fa('sortie',()=>formationPreview(who,chapter()));
    fa('crewBook',()=>book('heroes'));
    fa('heroBag',()=>open(8));fa('heroCore',()=>open(5));fa('heroTowers',()=>open(2));
    $('page').querySelectorAll('[data-crew]').forEach((b,i)=>b.onclick=()=>{who=i;peoplePage();beep()});
    fa('orderPolicy',()=>{d.autoCaptain=d.autoCaptain===false;commit(d.autoCaptain?'队长技自动释放':'队长技手动释放')});
    fa('lead',()=>{if(Voyage.lead(d,who))commit(person.name+'担任队长')});
    fa('goMap',()=>open());
    fa('hire',()=>{
      if(locked)return;
      if(!hired){if(Voyage.recruit(d,who))commit(person.name+(d.team.includes(who)?'已加入出战小队':'已加入营地'));return}
      if(d.team.length===2&&!inTeam){
        overlay('swap','<div class="modalhead"><h2 id="sheetTitle">让谁留在营地？</h2></div><p>'+person.name+'将接替该队员出战。</p><div class="panelactions">'+d.team.map(i=>'<button class="outline" data-out="'+i+'">'+crew[i].name+' · '+crew[i].job+'</button>').join('')+'<button id="cancel" class="textact">取消</button></div>');
        $('panel').querySelectorAll('[data-out]').forEach(b=>b.onclick=()=>{if(Voyage.deploy(d,who,+b.dataset.out)){close();commit('出战小队已更新')}});
        fa('cancel',close);
      }else if(Voyage.deploy(d,who))commit(person.name+(inTeam?'留守营地':'已出战'))
    })
  }
  function tuner(k){
    const a=lab[k],t=Voyage.tuning,level=d.up[k],rank=t.grade(level);
    if(!rank)return '<div class="tuneRow lockedTune">6 级开启专属词条</div>';
    const old=t.perk(d,k),pending=d.tuning?.[k]?.next,fee=t.fee(d,k),coin=a.currency;
    const label=old?old.name:'随机获得一条加成';
    const hint=rank<4?[6,12,18,20][rank]+' 级强化':'词条满阶';
    return '<div class="tuneRow"><div><small>'+['','Ⅰ','Ⅱ','Ⅲ','Ⅳ'][rank]+' · '+hint+'</small><b>'+label+'</b></div>'+
      (pending!=null?'<div class="proposed"><b>新 · '+t.perk(d,k,pending).name+'</b><div><button data-keep="'+k+'">留原词条</button><button data-accept="'+k+'">换新词条</button></div></div>':
      '<button data-tune="'+k+'" '+(d[coin]<fee?'disabled':'')+'>'+(old?'重调 '+item(coin,fee):'免费激活')+'</button>')+'</div>'
  }
  function upgrades(keys){
    return keys.map(k=>{
      const a=lab[k],v=d.up[k],max=a.cost.length,full=v>=max,postLocked=k==='post'&&!Voyage.postUnlocked(d),no=postLocked||full||d[a.currency]<a.cost[v];
      const bars=Array.from({length:max},(_,i)=>'<u class="'+(i<v?'on':'')+'"></u>').join('');
      const detail=postLocked?'<p>守住第 10 关或获得任意史诗装备后解锁（轻量辅助控场与破阵）</p>':'<p>'+a.desc+' · '+a.stat(v)+(full?'':' <strong>→ '+a.stat(v+1)+'</strong>')+'</p>';
      const btnText=postLocked?icon('lock')+'待解锁':cost(k)+(!full?'<small>'+(no?'不足':'升级')+'</small>':'');
      return '<section class="facilityCard"><div class="facility"><i>'+icon(a.icon)+'</i><div><h3>'+a.name+' <small>Lv.'+v+' / '+max+'</small></h3><div class="pips">'+bars+'</div>'+detail+'</div><button data-buy="'+k+'" '+(no?'disabled':'')+'>'+btnText+'</button></div>'+tuner(k)+'</section>'
    }).join('')
  }
  function trades(){
    for(const mode of ['tune','keep','accept'])$('page').querySelectorAll('[data-'+mode+']').forEach(btn=>btn.onclick=()=>{
      const k=btn.dataset[mode],t=Voyage.tuning,y=$('page').scrollTop;
      if(mode==='tune'?t.tune(d,k):t.decide(d,k,mode==='accept')){commit(d.tuning[k].next!=null?'新词条待选 · 可保留原效果':t.perk(d,k).name);$('page').scrollTop=y}
    });
    $('page').querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{
      const k=b.dataset.buy,y=$('page').scrollTop;if(Voyage.improve(d,k)){commit(lab[k].name+'升至 '+d.up[k]+' 级');$('page').scrollTop=y}
    });
    $('page').querySelectorAll('[data-smelt]').forEach(b=>b.onclick=()=>{
      const kind=b.dataset.smelt,times=+b.dataset.times||1,y=$('page').scrollTop;
      const res=Voyage.smelt(d,kind,times);
      if(res){commit('军需熔炼完成 · 消耗 '+res.spent+(kind==='parts'?' 零件':' 芯片')+' → 星砂 +'+res.dust);$('page').scrollTop=y}
    })
  }
  function fort(){
    const mock=new Harbor.Game(37,false,0,d,{preview:true});
    const active=Voyage.towers[d.tower];
    const sockets=Voyage.towers.map((t,i)=>{
      const locked=d.up.post<t.at;
      return '<button class="socket" data-core="'+i+'" aria-pressed="'+(!locked&&d.tower===i)+'" style="--cc:'+t.color+'" '+(locked?'disabled':'')+'>'+icon(locked?'lock':t.icon)+'<span>'+t.name+'<small>'+(locked?'塔 Lv.'+t.at:d.tower===i?'已装配':'装配')+'</small></span></button>'
    }).join('');
    $('page').innerHTML='<div class="workshop"><div class="heading"><h2>防线工坊</h2><span>耐久 '+mock.max+'</span></div>'+
      '<button id="towerTrial" class="trialLink">'+icon('play')+' 双塔试演 · 左 '+(crew[d.team[0]]?.name||'空位')+' / 右 '+(crew[d.team[1]]?.name||'空位')+'</button>'+
      '<canvas id="rampart" width="960" height="376"></canvas><div class="sockets">'+sockets+'</div>'+
      '<p class="coreintro">'+(!Voyage.postUnlocked(d)?'守住第 10 关或获得任意史诗装备后解锁脉冲塔（轻量辅助控场与破阵），建成后可装配塔芯。':d.up.post?active.name+'塔芯 · '+active.desc:'建造脉冲塔后可装配塔芯，达到 3 级和 5 级解锁新塔芯。')+'</p>'+
      '<div class="facilities">'+upgrades(['post','wall','strip'])+'</div>'+smeltCard('parts')+'</div>';
    fa('towerTrial',()=>formationPreview(d.team[0]??0,chapter()));
    HarborArt.fort($('rampart'),mock);trades();
    $('page').querySelectorAll('[data-core]').forEach((b,i)=>b.onclick=()=>{
      if(Voyage.setTower(d,i))commit('已装配'+Voyage.towers[i].name+'塔芯')
    })
  }
  function grade(id,q,small=false){
    const a=Voyage.grades[q],m=mods[id];
    return '<i class="gem '+(small?'compact':'')+'" style="--grade:'+a.color+'">'+icon(m.icon)+'</i>'
  }
  function lootRows(items,history=false){
    return items.map(o=>{
      const a=Voyage.grades[o.q];
      const icon=grade(o.id,o.q,true);
      const art=history?icon:Salvage.prize(o.box===15,icon,o.box*18);
      return '<div class="drop" style="--grade:'+a.color+'">'+art+'<span><strong>'+a.name+' · '+mods[o.id].name+'</strong><small>第 '+o.box+' 波　'+(o.raised?'品质提升':'重复转化')+'</small></span><b>星砂 +'+o.dust+'</b></div>'
    }).join('')
  }
  function tierButtons(i,hunt){
    const levels=hunt?d.hunts[i]:d.ranks[i];
    const more=!hunt&&d.stars[i]?'<button class="surgeTrial" data-tide="3" aria-pressed="'+(tier===3)+'">回潮试炼</button>':'';
    return '<div class="tiers">'+Voyage.tiers.map(({name},j)=>'<button data-tier="'+j+'" aria-pressed="'+(j===tier)+'" '+(!Voyage.allowed(d,i,hunt,j)?'disabled':'')+'>'+(levels>j?icon('check'):j>levels?icon('lock'):'')+name+'</button>').join('')+more+'</div>'
  }
  function tiers(fn){
    $('page').querySelectorAll('[data-tide]').forEach(b=>b.onclick=()=>{tier=3;beep();fn()});
    $('page').querySelectorAll('[data-tier]').forEach(b=>b.onclick=()=>{tier=+b.dataset.tier;beep();fn()})
  }
  function challenge(){
    const tabs='<div class="raidTabs">'+['据点首领','世界首领','无尽尸潮','深渊远征'].map((title,i)=>'<button data-op="'+['hunt','king','depth','abyss'][i]+'" aria-pressed="'+(operation===['hunt','king','depth','abyss'][i])+'">'+icon(['skull','crown','wave','rift'][i])+title+'</button>').join('')+'</div>';
    const attach=()=>$('page').querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{
      if(operation!==b.dataset.op){
        operation=b.dataset.op;
        if(operation!=='hunt'&&!d.stars[base()+4]&&progress(d)>=5)selected=Math.floor(progress(d)/5)*5-1;
        if(operation==='abyss'){open(11,base()+4);return}
        tier=0;beep();challenge()
      }
    });
    if(operation==='abyss'){
      const deepCtx={area:chapter()*5+4,tier:2,floor};
      openTrench({d,c:chapter(),f:floor,tabs,icon,stars,open,show:mutationPreview,
        extra:tacticsBox()+contractBar(deepCtx),
        select:(c,n)=>{selected=5*c+4;floor=n;beep();challenge()},
        go:(i,n)=>start(i,false,2,'',false,n),
        unlock:i=>{open(0,i);tier=Math.min(2,d.ranks[i]);map()},
        wear:c=>{if(Voyage.B.equip(d,c))commit(d.vault.keepsake===c?'已佩戴'+Voyage.B.relics[c].name:'已卸下遗珍')},
        sweep:b=>sweep(b,floor)});
      attach();bindTactics(challenge);bindContract(challenge,deepCtx);return
    }
    if(operation!=='hunt'){
      const c=chapter(),area=c*5+4,kingCtx={area,event:'king'};
      const extra=operation==='king'?tacticsBox()+contractBar(kingCtx):tacticsBox();
      $('page').innerHTML='<div class="huntlist frontierList">'+tabs+eventList(d,icon,c,operation)+'</div>'+eventCard(d,icon,c,operation,extra);
      HarborArt.sovereign($('worldThreat'),area);
      attach();bindTactics(challenge);if(operation==='king')bindContract(challenge,kingCtx);
      $('page').querySelectorAll('[data-region]').forEach(b=>b.onclick=()=>{selected=+b.dataset.region*5+4;beep();challenge()});
      fa('trialGiant',()=>duetPreview(d.team[0]??0,d.team[1]??(d.team[0]===1?0:1),c,true));
      fa('specialStart',()=>start(area,false,0,operation));fa('mainSite',()=>open(0,area));return
    }
    const i=selected,a=Voyage.hunts[i],unlocked=!!d.stars[i],r=route[i],name=Voyage.tiers[tier].name,huntCtx={area:i,tier,hunt:true};
    const cards=band().map((site,k)=>{const j=base()+k;return '<button class="huntpin" aria-pressed="'+(j===i)+'" data-hunt="'+j+'"><canvas id="faceHunt'+j+'" width="148" height="148"></canvas><span>'+site.name+'<small>'+Voyage.hunts[j].name+'</small></span>'+(d.stars[j]?'<b>'+(d.hunts[j]?Voyage.tiers[d.hunts[j]-1].name+' ✓':'挑战')+'</b>':icon('lock'))+'</button>'}).join('');
    $('page').innerHTML='<div class="huntlist">'+tabs+chapterBar()+'<div class="heading"><h2>首领挑战</h2><span>已征服 '+d.hunts.filter(Boolean).length+' / '+route.length+'</span></div><div class="huntgrid">'+cards+'</div></div>'+
      '<section class="brief"><div class="huntBanner"><div><div class="sectiontag">据点 '+num(i)+' · '+name+'</div><h2>'+a.name+'</h2><em>'+a.trait+'</em><button id="huntForecast">敌情试战 '+icon("chev")+'</button></div><canvas id="eliteFace" width="148" height="148"></canvas></div>'+
      '<p class="trait">'+a.tip+'</p><div class="bosspath">'+[a.echo,r.boss,a.name].map((label,j)=>'<div><b>'+[5,10,15][j]+' 波</b>'+label+'</div>').join('')+'</div>'+
      tierButtons(i,true)+'<p class="conditions">'+(tier?'首波生命 +'+(tier===1?'38% · 奇数波精英':'78% · 每波精英')+'。':'')+(tier===0?'倒计时期间鸣笛可打断冲击，点选首领可触发追踪增伤。':tier===1?'金盾护卫为首领减伤 72%，点选护卫集火。':'先点选金盾护卫集火，再锁定首领。半血时再召两名，推荐顾星与北岬信标。')+'</p>'+
      tacticsBox()+contractBar(huntCtx)+
      '<div class="huntPrize">'+icon('box')+'3 个首领宝箱 · 最终宝箱至少稀有</div>'+
      '<button class="primary" id="huntStart" '+(unlocked?'':'disabled')+'>'+icon(unlocked?'skull':'lock')+(unlocked?'挑战首领 · 15 波':'先守住'+r.name)+'</button>'+
      '<button id="mainSite" class="textact">'+icon('map')+'返回'+r.name+'</button></section>';
    attach();band().forEach((_,j)=>HarborArt.portrait($('faceHunt'+(base()+j)),'b',base()+j,true));chapterEvents();
    HarborArt.portrait($('eliteFace'),'b',i,true);
    $('page').querySelectorAll('[data-hunt]').forEach(b=>b.onclick=()=>{selected=+b.dataset.hunt;tier=0;challenge();beep()});
    fa('huntForecast',()=>frontPreview(selected,tier,true));tiers(challenge);bindTactics(challenge);bindContract(challenge,huntCtx);fa('huntStart',()=>start(i,true,tier));fa('mainSite',()=>open(0,i))
  }
  function equipment(){
    const n=progress(d);
    const selectedGear=mods[look],q=d.quality[look],a=Voyage.grades[q],next=Voyage.grades[q+1];
    const owned=look<=n,current=d.mod===look;
    const list=mods.map((m,i)=>{
      const level=d.quality[i],locked=i>n;
      return '<button data-gear="'+i+'" aria-pressed="'+(i===look)+'" style="--grade:'+Voyage.grades[level].color+'" class="gearTile '+(locked?'ghost':'')+'">'+grade(i,level)+'<strong>'+m.name+'</strong><small>'+(locked?'第 '+i+' 站解锁':Voyage.grades[level].name)+'</small>'+(i===d.mod?'<b>已装备</b>':locked?'<b>'+icon('lock')+'</b>':'')+'</button>'
    }).join('');
    return '<div class="armory"><div class="gearlist">'+list+'</div>'+
      '<div class="inspect" style="--grade:'+a.color+'"><div class="heading"><h3>'+selectedGear.name+'</h3><span>'+icon('dust')+d.dust+' 星砂</span></div>'+
      '<b>'+(owned?a.name+' · 全队伤害 +'+a.bonus+'%':'守住'+route[look-1].name+'后开放')+'</b>'+
      '<p>'+Voyage.gearInfo(look,q)+'</p>'+
      (next&&owned?'<div class="rankplan" style="--next:'+next.color+'"><b>升至'+next.name+' · 全队伤害 +'+next.bonus+'%</b><p>'+Voyage.gearInfo(look,q+1)+'</p></div>':'')+
      '<div class="gearBtns"><button class="outline" data-module="'+look+'" '+(!owned||current?'disabled':'')+'>'+(owned?(current?'已装备':'装备'):'未解锁')+'</button>'+
      '<button id="forge" class="primary" '+(!owned||!next||d.dust<a.cost?'disabled':'')+'>'+(next?'升品 '+icon('dust')+a.cost:'已达传说')+'</button></div></div></div>'+
      '<div class="history"><h3>战利品 <span>史诗保底 '+d.pity+' / 6</span></h3>'+
      '<p>连续 5 箱未出史诗或传说，第 6 箱必得其一。更好的装备自动升品，重复装备转为星砂。</p>'+
      (d.recent.length?'<div class="historyGrid">'+lootRows(d.recent,true)+'</div>':'<p>击退第 10、15 波首领可获得宝箱。首领挑战额外掉落第 5 波宝箱。</p>')+'</div>'
  }
  function academy(){
    const g=X.growth(d),mock=new Harbor.Game(37,false,0,d,{preview:true});
    const direct=Math.round(mock.preview('main'));
    const next=d.drill===25?'已满级':d.drill===g.max?'守住第 '+(d.drill+1)*2+' 关开放':item('parts',g.cost.parts)+item('chips',g.cost.chips)+' 升级';
    return '<div class="academy"><div class="levelband">'+
      '<div><small>守卫等级</small><strong>Lv.'+g.level+'</strong></div><div><small>基础攻击</small><strong>'+g.attack+'</strong></div>'+
      '<div><small>开局主攻</small><strong>'+direct+'</strong></div><div><small>防线耐久</small><strong>'+Voyage.maxHp(d)+'</strong></div></div>'+
      '<p class="trainingTip">每次主线首通，等级 +1，基础攻击 +2，耐久 +3，专精点 +2。基础攻击同步提高技能、塔和队长的伤害。</p>'+
      '<div class="drill"><span>'+icon('up')+'</span><div><b>基础训练　'+d.drill+' / 25</b><small>'+(d.drill<25?'基础攻击 '+g.attack+' → '+(g.attack+1):'训练完成')+'</small></div><button id="drill" '+(!g.can?'disabled':'')+'>'+next+'</button></div>'+
      '<div class="academyTools"><h3>可用专精 <b id="free">'+g.free+'</b><small> / '+g.total+' 点</small></h3>'+
      '<button id="recommend" '+(!g.free?'disabled':'')+'>推荐加点</button><button id="refund" '+(g.free===g.total?'disabled':'')+'>重置</button></div>'+
      '<div class="specGrid">'+Object.entries(X.schools).map(([key,[name,ic,col,detail]])=>{
         const v=d.spec[key],b=X.bonus(v,true)-X.bonus(v),raw=mock.preview(key);
         const label=key==='main'?'开局主攻':key==='post'?(d.up.post?'塔芯单击':'建塔后'):'1 级伤害';
         const preview=label+' '+Math.round(raw)+(v<X.cap?' → '+Math.round(raw*(100+X.bonus(v+1))/(100+X.bonus(v))):' · 已满');
         return '<div class="talent" data-school="'+key+'" title="'+detail+'" style="--hue:'+(v>=5?Voyage.A.data[key].colors[Math.floor(v/5)]:col)+'"><button class="specPlay" data-peek="'+key+'" aria-label="'+name+'觉醒试演"><i>'+(Harbor.SKILLS[key]?StarLibrary.glyph(key):icon(ic))+'</i>试演</button><div><b>'+name+' <em>Lv.'+v+'　+'+X.bonus(v)+'%</em></b>'+
           '<small>'+preview+' · '+Voyage.A.data[key].names[Math.floor(v/5)]+'</small><div class="ticks">'+[0,1,2,3].map(i=>'<u style="--fill:'+Math.min(100,Math.max(0,v-i*5)*20)+'%"></u>').join('')+'</div></div>'+
           '<div class="specButtons"><button data-take="'+key+'" aria-label="退还'+name+'专精" '+(!v?'disabled':'')+'>−</button><button data-add="'+key+'" aria-label="提升'+name+'专精" '+(!g.free||v===X.cap?'disabled':'')+'>+</button><small>首领额外 +'+b+'%</small></div></div>'
      }).join('')+'</div><p class="trainingTip">箭头右侧为再加 1 点后的普通目标伤害。每点提高 3%，每 5 级再对首领提高 5%，上限 20 级。融合技取两项专精的平均加成。退点与重置免费。</p>'+
      '<button class="primary" id="resumeMap">'+icon('map')+' 返回第 '+(selected+1)+' 关</button></div>'
  }
  function coach(){
    const change=fn=>{
      const previous={...d.spec},top=$('page').scrollTop;
      if(fn()===false)return;
      beep();save();paint();$('page').scrollTop=top;
      const levels=Voyage.A.keys.filter(k=>Voyage.A.stage(d,k)>Math.floor(previous[k]/5));
      if(levels.length){
        const k=levels[0],a=Voyage.A.data[k],n=Voyage.A.stage(d,k);
        for(const key of levels){
          const row=$('page').querySelector('[data-school="'+key+'"]');
          row.classList.add('promoted');row.style.setProperty('--hue',Voyage.A.data[key].colors[Voyage.A.stage(d,key)])
        }
        if(a.runes)astKey=k;
        const extra=a.runes&&n<=2?' · 解锁符文「'+a.runes[n-1][0]+'」':n%2===0?' · '+a.perk+' '+a.values[n/2-1]:' · '+a.look[n];
        toast(levels.length>1?levels.length+' 项专精突破 · 点击试演查看':X.schools[k][0]+'觉醒 · '+a.names[n]+extra)
      }
      if(!state.ok)toast('存档未写入，请到存档管理导出。')
    };
    $('page').querySelectorAll('[data-peek]').forEach(b=>b.onclick=()=>preview(b.dataset.peek,'',Math.max(5,Math.floor(d.spec[b.dataset.peek]/5)*5)));
    fa('resumeMap',()=>open(0,selected));
    fa('drill',()=>change(()=>X.strengthen(d)));
    fa('recommend',()=>change(()=>X.recommend(d)));
    fa('refund',()=>change(()=>{d.spec=X.empty()}));
    $('page').querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>change(()=>X.allocate(d,b.dataset.add,1)));
    $('page').querySelectorAll('[data-take]').forEach(b=>b.onclick=()=>change(()=>X.allocate(d,b.dataset.take,-1)))
  }
  function tech(){
    const n=progress(d);
    $('page').innerHTML='<div class="workshop"><div class="heading"><h2>研究所</h2><button class="quickIndex" id="labFind">'+icon('book')+' 图谱</button><button class="heroHop" id="heroHop">'+icon('team')+' 英雄 · '+(crew[d.team[0]]?.name||'出战')+icon('chev')+'</button></div>'+
      '<div class="tabs labTabs"><button id="growth" class="'+(gear===2?'chosen':'')+'">成长训练</button><button id="research" class="'+(gear?'':'chosen')+'">永久科技</button><button id="equipment" class="'+(gear===true?'chosen':'')+'">核心装备</button><button id="outfits" class="'+(gear===3?'chosen':'')+'">装备宝石</button><button id="sanctum" class="'+(gear===4?'chosen':'')+'">符文神器</button></div>'+
      (gear===4?'<div id="sanctuary"></div>':gear===3?'<div id="locker"></div>':gear===2?academy():gear?equipment():'<div class="facilities">'+upgrades(['power','echo','focus'])+'</div>'+smeltCard('chips')+'<p class="conditions">守住据点获得芯片，每颗新星额外奖励一枚。科技升级永久生效。</p>')+'</div>';
    fa('labFind',()=>catalog(gear===3||gear===4||gear===true?1:0));
    fa('heroHop',()=>{open(1);who=d.team[0]??0;peoplePage()});
    fa('sanctum',()=>sanctum());
    if(gear===4)renderSanctum($('sanctuary'),d,astKey,{open,preview,icon,save,beep,state,toast,train:key=>{
      astKey=key;gear=2;tech();$('page').querySelector('[data-school="'+key+'"]').scrollIntoView({block:'center'})
    }});
    fa('outfits',()=>open(7));if(gear===3)locker.render();
    fa('growth',()=>{gear=2;tech()});if(gear===2)coach();
    fa('research',()=>{gear=false;tech()});fa('equipment',()=>{gear=true;look=d.mod;tech()});trades();
    $('page').querySelectorAll('[data-gear]').forEach((b,i)=>b.onclick=()=>{look=i;tech();beep()});
    $('page').querySelectorAll('[data-module]').forEach(b=>b.onclick=()=>{if(Voyage.equip(d,look))commit('已装备'+mods[look].name)});
    fa('forge',()=>{if(Voyage.forge(d,look))commit(mods[look].name+'已升至'+Voyage.grades[d.quality[look]].name)})
  }
  function archive(){
    overlay('archive','<div class="modalhead"><h2 id="sheetTitle">存档管理</h2><button id="dismiss" class="icon-btn" aria-label="关闭">'+icon('close')+'</button></div><p>'+
      (state.ok?(state.pc?'电脑版自动保存到「存档」文件夹，保留上一份进度。接续网页版时，从原游戏导出 JSON 文件，再点下方「导入存档」。':'战役进度保存在当前浏览器。点「导出存档」，在电脑版首页点右上角存档图标，再导入该文件。'):'进度目前只保存在本次游戏中。退出前请导出存档。')+
      '</p><div class="stats"><section><b>'+progress(d)+'/'+route.length+'</b>已守住</section><section><b>'+d.best+'</b>最高击退</section><section><b>'+d.won+'</b>成功防守</section></div>'+
      '<div class="panelactions"><button id="export" class="primary">导出存档</button><button id="import" class="outline">导入存档</button><input type="file" id="saveFile" accept=".json,application/json" hidden><p id="saveNote"></p></div>');
    fa('dismiss',close);
    fa('export',()=>{
      if(typeof state.book?.Export==='function'){
        try{$('saveNote').textContent='已导出到 存档 / '+state.book.Export(JSON.stringify(d))}
        catch{$('saveNote').textContent='导出未成功，请检查存档目录的写入权限和磁盘空间。'}
        return
      }
      if(window.webkit?.messageHandlers?.fogMac){
        window.webkit.messageHandlers.fogMac.postMessage({type:'export',raw:JSON.stringify(d),name:'雾港尸潮_战役存档_'+Date.now()+'.json'});
        $('saveNote').textContent='请在系统保存框中选择导出位置。';
        return
      }
      const link=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));
      link.href=url;link.download='雾港尸潮_战役存档_'+Date.now()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),15000)
    });
    fa('import',()=>$('saveFile').click());
    $('saveFile').onchange=async e=>{
      const file=e.target.files[0];if(!file)return;
      try{
        if(file.size>262144)throw Error('错误文件');
        const next=Voyage.parse(await file.text());
        if(!$('saveNote'))return;
        if(!state.ok){$('saveNote').textContent='当前存档无法写入，请先导出本次进度。';return}
        $('saveNote').innerHTML='导入后将替换当前进度。此存档已守住 '+progress(next)+' 站，有 '+next.parts+' 个零件、'+next.chips+' 枚芯片。<button id="accept" class="outline">确认替换</button>';
        fa('accept',()=>{delete d.abyss;delete d.tuning;delete d.autoCaptain;delete d.currents;Object.assign(d,next);selected=-1;who=0;look=0;gear=false;save();open();if(state.ok)toast('存档已导入')})
      }catch{if($('saveNote'))$('saveNote').textContent='无法识别这份战役存档。当前进度已保留。'}
      e.target.value=''
    }
  }
  fa('archive',archive);fa('fieldBook',book);fa('back',home);
  function family(id){
    const best=d.vault.bag.filter(o=>o.school===id).sort((a,b)=>b.q-a.q||b.rank-a.rank)[0];
    if(best){locker.reset(selected<0?id:selected,true);locker.selectItem(best);gear=3;open(3,selected<0?id:selected)}
    else open(7,id)
  }
  return {open,family,sanctum,techHome:()=>{gear=false;open(3)},pane:i=>{open(7);document.querySelector('#locker [data-pane="'+i+'"]').click()},refreshGear:paint,people,stars,item,toast,lootRows,recap:locker.recap,sealDrop:locker.sealDrop}
}
