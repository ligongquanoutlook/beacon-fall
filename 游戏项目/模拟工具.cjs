const H=require('./源码/engine.js'),{Game,SKILLS}=H,V=require('./源码/campaign.js'),assert=require('node:assert/strict');
const plans=['random','arc rapid boost splash','frost splash rapid boost','drone boost rapid','meteor boost rapid','rift splash rapid boost','siren fix drone','arc frost drone meteor'];
function sim(seed,area,d,plan='random',auto=true,mode={},effects=false){
  const g=new Game(seed,effects,area,d,mode),cards=[],path=plan.split(' '),waves=new Set();
  for(let j=0;j<60*500;j++){
    waves.add(g.wave);
    if(g.status==='choosing'){
      assert.equal(new Set(g.choices).size,3);
      const k=path.find(k=>g.choices.includes(k))||g.choices[0];assert.ok(g.take(k));cards.push(k)
    }
    if(g.status!=='playing')break;
    if(auto){
      if(mode.aim&&g.boss?.hp>0){const a=g.foes.find(z=>z.guard&&z.hp>0)||g.boss;if(a.id!==g.locked&&j%18===0)g.select(a.x,a.y-a.size*26)}
      const emergency=g.foes.some(z=>z.y>=648)||g.foes.filter(z=>z.y>410).length>3||g.foes.length>=14||g.boss?.hp>0&&g.bossCD<=4;
      if(emergency&&!g.cd)g.horn();
      if(!g.heroCD&&(g.boss?.hp>0||g.foes.length>=8||g.hp/g.max<.65))g.command()
    }
    g.update(1/60);
  }
  if(!mode.allowTimeout)assert.ok(['won','lost'].includes(g.status),'simulation limit at stage '+(area+1)+' wave '+g.wave+' seed '+seed);assert.ok(Number.isFinite(g.hp));g.trail=cards;
  if(g.status==='won'){
    assert.equal(g.level,14);assert.equal(g.wonWaves,15);assert.equal(waves.size,15);
    assert.deepEqual(g.boxes,(mode.hunt||mode.floor)?[5,10,15]:[10,15]);assert.equal(g.foes.length,0)
  }
  return g
}
module.exports={plans,sim};
