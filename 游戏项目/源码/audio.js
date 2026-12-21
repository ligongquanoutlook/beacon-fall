// 同一份合成器供战场、试演和本机试听使用。所有声源在本地生成，不读取音频设备。
const HarborSound=(()=>{
'use strict';
const hz=32000,tau=Math.PI*2;
const tier=lv=>+(lv>=3)+ +(lv>=5)+ +(lv>=6);
const families={hail:'ice',net:'arc',thaw:'meteor',solar:'rift',orbit:'drone',abyss:'horn',plasma:'meteor',squall:'arc',rime:'ice',glaze:'horn',graviton:'drone'};
const colors=['horn','hammer','heal','dart','arc','fire'];
const pairFx={'01':'wave','02':'heal','03':'dart','04':'arc','05':'horn','12':'hammer','13':'fire','14':'rift','15':'shield','23':'heal','24':'ice','25':'bell','34':'arc','35':'dart','45':'meteor'};
const school={meteor:'meteor',frost:'ice',arc:'arc',drone:'drone',siren:'horn',rift:'rift',fix:'hammer',splash:'burst',boost:'main',rapid:'main',main:'main',post:'tower'};
const spacing={strafe:.078,main:.06,drone:.084,arrival:.078,arc:.145,crackle:.26,ice:.36,meteor:.19,fire:.36,rift:.28,burst:.20,tower:.22,chip:.21,down:.12,surge:.1};
function describe(e,g){
 const k=e.type,s=g.skills;
 let name=k,lv=0,vol=.60,slot=k;
 switch(k){
   case 'supercast':name=slot='prism'+e.a.i;lv=5;vol=.54;break;
   case 'superhit':if(!e.hits)return;name=['meteor','crackle','fire','crackle','ice','wave'][e.a.i];slot='novaBeat';vol=e.last?.39:.21;lv=e.last?5:3;break;
   case 'legendary':name='apex'+e.k;slot='legendary';lv=4;vol=.25;break;
   case 'carapace':name='shield';lv=4;vol=.36;break;
   case 'unseal':case 'fracture':name='release';lv=5;vol=.43;break;
   case 'finisher':name=slot='ultimate'+e.k;lv=e.mix?3:6;vol=e.mix?.33:.48;break;
   case 'shelter':name='shield';lv=6;vol=.65;break;
   case 'twin':name=slot='apex'+e.k;lv=6;vol=.34;break;
   case 'mutate':name=slot='morph'+e.k;lv=e.gold?6:e.t*2-1;vol=e.gold?.51:.41;break;
   case 'morphBeat':name=slot=({meteor:'ember',arc:'crackle',drone:'drone',rift:'collapse',siren:'wave'})[e.k];
     if(!name)return;lv=e.gold?5:e.t+1;vol=.22;break;
   case 'inscribe':name=['shield','ice','hammer','fire','heal','dart','chip','bell','crackle','burst'][e.k];lv=[0,1,3,6][e.rank];vol=.34;break;
   case 'disrupt':case 'shatter':name='release';lv=k==='shatter'?6:1;vol=k==='shatter'?.78:.48;break;
   case 'dent':name='chip';lv=3;vol=.48;break;
   case 'edictStart':name='warning';lv=3;vol=.73;break;
   case 'edict':name=['wave','shield','heal','meteor','rift'][e.k];lv=5;vol=.72;break;
   case 'cinder':name='incoming';lv=1;vol=.43;break;
   case 'beam':
     name=slot=e.side?'drone':'main';lv=e.side?s.drone:Math.max(s.boost,s.rapid);vol=e.side?.27:.41;break;
   case 'arrival':vol=.24;lv=s.boost;break;
   case 'burst':lv=s.splash;vol=.32;break;
   case 'incoming':case 'meteor':lv=s.meteor;vol=k==='meteor'?.91:.50;break;
   case 'arc':
     if(e.post){name=slot='tower';lv=g.up.post;vol=.38}
     else{if(e.hop>0&&!e.back)return;lv=s.arc;vol=.61}
     break;
   case 'storm':lv=Math.max(3,s.arc);vol=.82;break;
   case 'ice':lv=s.frost;vol=.66;break;
   case 'rift':case 'collapse':lv=s.rift;vol=.70;break;
   case 'horn':lv=s.siren;vol=.72;break;
   case 'hit':
     if(e.air?.actual>0){name=slot='strafe';lv=5;vol=.29;break}
     if(e.source!=='fire')return;
     name=slot='fire';lv=s.meteor;vol=.32;break;
   case 'surge':name=e.k==='meteor'?'ember':e.k==='frost'?'chip':'crackle';lv=e.lv;vol=.51;break;
   case 'resound':case 'relic':name='bell';lv=6;vol=.48;break;
   case 'upgrade':name=school[e.key];lv=s[e.key];vol=.4;break;
   case 'command':name=colors[e.id];lv=g.enhanced?5:3;vol=.65;break;
   case 'duet':name='pair'+e.q.key;lv=[1,3,5,6][e.tier];vol=.75;break;
   case 'link':name=families[e.id];lv=6;vol=.64;break;
   case 'crack':name='chip';lv=3;break;
   case 'down':
     if(e.z?.kind==='b'){name='collapse';lv=6;break}
     name=({ice:'shiver',fire:'cinder',spark:'sparkle'})[e.finish];vol=.18;break;
   case 'lob':vol=.43;break;
   case 'breach':name='hammer';vol=.62;break;
   case 'mend':name='heal';vol=.40;break;
   default:return
 }
 if(!name)return;
 const id=({ice:'frost',incoming:'meteor',storm:'arc',horn:'siren'})[name]||name;
 const n=Math.max(tier(lv),Math.max(0,(g.awake?.[id]?.n||0)-1));
 return {name,slot,n,vol,pan:Math.max(-.72,Math.min(.72,((e.z?.x??240)-240)/280)),gap:spacing[slot]??.19}
}
// 预合成短音。低频冲击、带限气流、细碎瞬态、带延迟的余响独立控制。
function sample(key,n=0,variation=0){
 let seed=32719+variation*839+(n*4371);
 for(const c of key)seed=Math.imul(seed^c.charCodeAt(0),16777619);
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const speed=.968+rand()*.064,rich=n/3;
 const data=new Float32Array(hz*3);let used=0;
 function layer(t,d,attack,amp,f0,f1,mode=0,shape=4.2){
   const a=Math.floor(t*hz),len=Math.floor(hz*d),r=Math.pow(f1/f0,1/len);
   let freq=f0*speed,p=0,x=0,y=0;
   for(let j=0;j<len;j++,freq*=r){
     const t=j/len;
     let v;
     if(mode===1||mode===2){
       const lp=1-Math.exp(-tau*freq/hz),hp=1-Math.exp(-tau*freq*(mode===2?.11:.41)/hz);
       x+=lp*(rand()*2-1-x);y+=hp*(x-y);v=(x-y)*(mode===2?2.3:3)
     }else{
       p+=tau*freq/hz;
       v=mode===3?Math.sin(p+.87*Math.sin(2.013*p)*(1-t)):mode===4?Math.sin(p+.43*Math.sin(4.82*p)*(1-t)):Math.sin(p)
     }
     data[a+j]+=v*amp*Math.min(1,j/Math.max(1,attack*hz))*Math.exp(-t*shape)*Math.min(1,(len-j)/95)
   }
   used=Math.max(used,a+len)
 }
 const hiss=(at,d,peak,lo,hi,rise=.003,m=1)=>layer(at,d,rise,peak,lo,hi,m,3.5);
 const ring=(at,d,peak,note,ratio=1)=>layer(at,d,.002,peak,note,note*ratio,4,5);
 const thud=(at,a,b,d,amp)=>layer(at,d,.003,amp,a,b,3,5);
 const sparks=(at,num,span,base)=>{for(let i=0;i<num;i++){
   const t=rand();hiss(at+t*span,.022+rand()*.062,(1-.53*t)*base,3000+rand()*6200,720+rand()*970)
 }};
 const deep=(at,gain)=>{
   hiss(at,.87+.5*rich,.38*gain,780,97,.043,2);
   thud(at,127,32,.63+.23*rich,.34*gain);
   if(n>=2){hiss(at+.11,1.04,.19*gain,370,96,.06,2);thud(at+.156,88,33,.58,.18*gain)}
 };
 const notes=(root,steps,time=.074)=>steps.forEach((v,i)=>ring(i*time,.64,.115,root*Math.pow(2,v/12)));
 const pair=key.startsWith('pair')?key.slice(4):'';
 if(pair){
    const root=[294,330,392,440,494,523];
    [root[+pair[0]],root[+pair[1]],root[+pair[0]]*2].forEach((f,i)=>ring(.052*i,.73,.16,f));
    key=pairFx[pair]
 }
 if(key.startsWith('prism')){
   const i=+key.slice(5),root=[131,392,165,110,330,220][i];
   deep(0,.48);hiss(.04,.55,.21,160,4600,.16);notes(root,[0,7,12,19],.084);
   if(i===1||i===4){sparks(.12,14,.64,.09);ring(.34,1.15,.14,root*3.02)}
   else if(i===0||i===2){thud(.24,224,43,.5,.24);hiss(.25,.84,.28,2900,170)}
   else if(i===3){sparks(.06,21,.83,.15);deep(.32,.55)}
   else for(let z=0;z<3;z++)ring(.12+z*.17,.73,.16,root*2,.73);
 }
 switch(key){
   case 'main':
     hiss(0,.065,.22,7600,1040);thud(.002,410,94,.121,.24);
     ring(.008,.079,.093,1220,.38);hiss(.01,.14,.099,460,2340,.023);
     if(n)thud(.012,218,83,.095,.16);
     if(n>1)ring(.026,.101,.105,720,1.68);
     if(n===3)hiss(.043,.108,.135,3600,400);
     break;
   case 'arrival':hiss(0,.079,.21,3770,580);thud(0,177,61,.116,.18);break;
   case 'drone':
     ring(0,.135,.16,1530+110*n,.22);hiss(.008,.08,.14,2150,6400);
     if(n)ring(.023,.117,.08,2380,.28);
     if(n>=2)layer(.03,.16,.01,.087,530,140,3);
     if(n===3)ring(.057,.1,.10,1650,.25);break;
   case 'tower':
     thud(0,730,143,.25,.25);hiss(0,.12,.15,8600,860);
     for(let j=0;j<n;j++)ring(.024*(j+1),.175,.079,930+j*225,.46);break;
   case 'incoming':
     layer(0,.47,.44,.35,450,5600,2,.12);
     layer(.052,.41,.37,.104,920,180,0,.24);
     if(n)layer(.098,.36,.33,.086,1330+n*210,286,0,.22);break;
   case 'meteor':case 'ember':case 'fire':{
     const big=key==='meteor',spark=key==='ember';
     if(big||spark){
       hiss(0,big?.36:.18,.35,6100,370,.002,2);
       thud(.004,224,47,big?.52:.26,.43);
       if(big)deep(.015,.91)
     }
     layer(.016,big?1.14:.52,.071,.28,1770,310,2,3.1);
     sparks(.03,(big?13:6)+n*4,big?.96:.44,.127+.014*n);
     if(big&&n)hiss(.087,.49,.19,3800,310,.04,2);
     if(big&&n===3){thud(.23,185,43,.43,.2);sparks(.22,7,.69,.112)}
     break
   }
   case 'storm':case 'arc':case 'crackle':{
     const storm=key==='storm',mini=key==='crackle';
     for(let i=0;i<(mini?2:2+n);i++){
       const t=i*.042+rand()*.016;
       hiss(t,.066,.31,9000,980,.001,2);
       layer(t,.064,.001,.14,2380+rand()*1770,230,3);
       thud(t+.004,370,86,.099,.18)
     }
     if(storm||n&&!mini)deep(.046,storm?1:.46+.09*n);
     if(n===3&&!mini){hiss(.152,.34,.24,6710,349,.003,2);ring(.086,.31,.077,552,.26)}
     break
   }
   case 'ice':case 'chip':{
     const ice=key==='ice';
     if(ice){hiss(0,.63,.27,1050,7800,.084,2);thud(.013,312,87,.4,.21)}
     for(let i=0;i<(ice?5+2*n:3);i++){
       const t=i*.026+rand()*.033,f=[1320,1760,1980,2640,3520,990][i%6]*(.985+rand()*.03);
       ring(t,.28+rand()*.43,.128,f,.991);hiss(t,.049,.16,6800,1700)
     }
     if(ice&&n)ring(.08,.95,.131,659);
     if(ice&&n>=2)hiss(.115,.63,.28,3720,670,.025,2);
     if(ice&&n===3){ring(.243,.8,.097,880);sparks(.31,10,.39,.087)}
     break
   }
   case 'rift':
     for(let i=0;i<2+n;i++){
       layer(i*.035,.82,.075,.118,95+i*46,540+i*88,3,2.8);
       hiss(i*.06,.58,.136,340+i*115,1700,.085,2)
     }
     thud(.28,184,43,.74,.3);break;
   case 'collapse':case 'burst':case 'hammer':
     hiss(0,.22,.28,3240,116,.002,2);thud(0,216,48,.38,.36);
     if(key==='hammer'){ring(.03,.39,.138,345,.91);ring(.11,.22,.087,651)}
     if(key==='collapse')deep(.044,1);
     if(n)sparks(.007,2+2*n,.23,.148);break;
   case 'horn':case 'wave':
     for(let j=0;j<2+n;j++)layer(j*.012,1.32,.1,.18/(1+j*.32),[130,195,261,328,392][j],[120,180,240,300,360][j],3,2.9);
     hiss(.07,.96,.18,1680,230,.08,2);break;
   case 'warning':
     for(const offset of [0,.28]){
       layer(offset,.4,.05,.21,131,185,3,2);ring(offset+.04,.44,.14,349,.8)
     }
     hiss(0,.78,.14,363,1870,.24);break;
   case 'apexmeteor':thud(.12,127,43,.41,.35);thud(.29,140,38,.4,.32);sparks(.24,10,.45,.23);break;
   case 'apexarc':sparks(.04,8,.44,.42);ring(.16,.33,.12,1860,.32);hiss(.18,.42,.15,4500,450);break;
   case 'apexfrost':notes(1046,[0,7,12,16],.048);sparks(.21,20,.33,.34);break;
   case 'apexdrone':layer(.09,.5,.14,.21,540,82,3,1.4);hiss(.06,.52,.21,170,2480);break;
   case 'apexrift':deep(.08,.6);ring(.13,.86,.28,121,2.3);ring(.25,.59,.18,189,.5);break;
   case 'apexsiren':notes(440,[7,12,16],.09);hiss(.37,.52,.18,760,5310);break;
   case 'morphmeteor':
     deep(0,.8);thud(.018,238,63,.53,.34);hiss(.07,.63,.23,450,2890,.12,2);sparks(.13,12+5*n,.68,.29);
     if(n)thud(.275,154,43,.4,.21);break;
   case 'shiver':sparks(0,7,.14,.26);for(let i=0;i<4;i++)ring(.032*i,.2,.13,1610+i*617,.88);break;
   case 'cinder':hiss(0,.29,.33,1800,170,.014,2);sparks(.04,4,.2,.17);break;
   case 'sparkle':sparks(0,7,.18,.43);layer(0,.19,.004,.26,965,120,3);break;
   case 'ultimatemeteor':deep(.05,.65);hiss(0,1.11,.49,1210,170,.15,2);sparks(.09,30,.69,.24);thud(.16,166,46,.8,.45);break;
   case 'ultimatearc':
     for(let i=0;i<3;i++){sparks(.12+i*.18,11,.1,.46);thud(.16+i*.18,311,49,.37,.44)}
     hiss(.63,.32,.4,1600,4800,.16);deep(.78,.66);break;
   case 'ultimatefrost':
     for(let j=0;j<6;j++)ring(j*.066,.6,.112,668*2**(j/5),1.04);
     sparks(.44,26,.32,.31);hiss(.43,.7,.24,6972,430);thud(.46,238,48,.47,.47);break;
   case 'strafe':
     hiss(0,.071,.26,7300,1800);thud(.003,310,63,.16,.4);hiss(.019,.14,.16,840,180);break;
   case 'ultimatedrone':
     for(const j of [0,.354]){
       layer(j,.95,.14,.16,480,94,3,2.4);hiss(j,1,.19,3950,570,.12,2);
       for(let i=0;i<11;i++){const at=j+.08+i*.081;thud(at,475,118,.096,.151);hiss(at,.05,.089,5430,1207)}
     }break;
   case 'ultimaterift':
     layer(0,1,.07,.39,158,29,3,2.2);hiss(0,1,.33,230,2500,.77,2);ring(.33,.64,.13,380,.2);deep(.96,.93);thud(.98,215,40,.37,.57);break;
   case 'ultimatesiren':
     for(const j of [0,.52]){layer(j,.93,.15,.29,j?293:196,j?329:243,4,1.9);hiss(j,.94,.33,1820,293,.15,2)}
     ring(.57,.92,.17,659,.94);break;
   case 'morpharc':
     hiss(0,.37,.27,295,5300,.12,2);sparks(.14,11+3*n,.26,.45);
     thud(.24,290,49,.55,.37);deep(.29,.5);if(n)ring(.18,.13,.08,1530,2);break;
   case 'morphfrost':
     hiss(0,.34,.26,8450,1700);sparks(0,17,.32,.37);
     for(let i=0;i<5+n;i++)ring(i*.037,.33,.104,913*(1+i*.31),1.31);break;
   case 'morphdrone':
     for(const t of [0,.14]){hiss(t,.36,.21,850,3460,.06);ring(t,.32,.125,420,2.16);thud(t+.13,244,68,.23,.19)}break;
   case 'morphrift':
     layer(0,.85,.071,.22,330,38,3,2.6);hiss(.04,.69,.26,2800,215,.09,2);
     ring(0,.53,.14,540,.26);thud(.42,214,35,.43,.3);break;
   case 'morphsiren':
     notes(294,[0,7,12,19],.115);hiss(.08,.94,.33,350,2200,.15,2);hiss(.35,.7,.31,2500,535,.09,1);break;
   case 'release':
     thud(0,310,48,.29,.53);hiss(0,.25,.29,4130,620,.001,2);
     notes(415,rich>.5?[0,7,12,16]:[0,7],.065);break;
   case 'shield':notes(294,[0,7,12]);thud(0,310,88,.46,.38);break;
   case 'bell':notes(523,[0,4,7,12]);break;
   case 'heal':notes(440,[0,7,12,16],.106);hiss(0,.55,.13,556,4500,.133);break;
   case 'dart':hiss(0,.27,.36,6600,260,.001,2);ring(.042,.34,.14,1560,.38);break;
   case 'lob':layer(0,.34,.009,.192,173,665,3);hiss(.055,.28,.17,1040,470);break
 }
 if(key.startsWith('ultimate')&&n===3)notes(494,[0,7,12,14],.05);
  if(key.startsWith('morph')&&n===3){notes(659,[0,7,12],.059);ring(.17,.72,.09,1976)}
 // 少量早期反射。短促的主攻留出下一发的空间。
 const tail=['main','arrival','drone','tower'].includes(key)?0:Math.floor(hz*(.135+.043*rich));
 for(let i=used-1;i>=0&&tail;i--){
   const v=data[i];
   data[i+Math.floor(tail*.36)]+=v*.155;data[i+tail]+=v*(.07+.05*rich)
 }
 const out=data.slice(0,used+tail);
 for(let i=0;i<out.length;i++)out[i]=.69*Math.tanh(out[i]*1.45);
 return out
}
function mix(ac){
 const master=ac.createGain(),limiter=ac.createDynamicsCompressor();
 limiter.threshold.value=-13;limiter.knee.value=10;limiter.ratio.value=5;limiter.attack.value=.004;limiter.release.value=.18;
 limiter.connect(master);master.gain.value=.79;master.connect(ac.destination);
 const cache=new Map(),last=new Map(),playing=new Set();let serial=0;
 function cut(){
   for(const src of playing)src.stop();
   playing.clear();last.clear()
 }
 function mute(off){
   if(off)cut();
   master.gain.setTargetAtTime(off?0:.79,ac.currentTime,.009)
 }
 function play(e,g){
   const a=describe(e,g);if(!a)return;
   const t=ac.currentTime;
   if((last.get(a.slot)??-1)+a.gap>t||playing.size>=23||playing.size>=15&&a.vol<.45)return;
   last.set(a.slot,t);
   const variation=serial++%3,key=a.name+'-'+a.n+'-'+variation;
   if(!cache.has(key)){
     const pcm=sample(a.name,a.n,variation);if(!pcm.length)return;
     const buf=ac.createBuffer(1,pcm.length,hz);buf.getChannelData(0).set(pcm);
     if(cache.size>71)cache.delete(cache.keys().next().value);
     cache.set(key,buf)
   }
   const src=ac.createBufferSource(),gain=ac.createGain();
   src.buffer=cache.get(key);src.playbackRate.value=.983+Math.random()*.034;
   gain.gain.value=a.vol;src.connect(gain);
   if(ac.createStereoPanner){
     const pan=ac.createStereoPanner();pan.pan.value=a.pan;gain.connect(pan);pan.connect(limiter)
   }else gain.connect(limiter);
   playing.add(src);src.onended=()=>playing.delete(src);src.start()
 }
 return {play,cut,mute,input:limiter}
}
return {mix,sample,describe,hz,tier}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=HarborSound;
