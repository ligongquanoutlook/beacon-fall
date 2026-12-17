// 神器沿用施法系别的材质。引力井的实体在地面层和遮挡层各绘制一次。
function astralArt(c){
 function seal(e,p){
  const {x,y,k,age:t,mode}=e,r=e.r||62,rare=e.kind==='relic';
  c.globalAlpha*=Math.min(1,8*p);
  if(k==='rift'){
   if(mode==='wall')Matter.wind(c,x,y,r,t,'#ffcf92',76,4);
   return
  }
  if(k==='meteor'&&mode==='sun'){Breakwater.lava(c,x,y,r*.79,t,true);return}
  if(k==='siren'&&(mode==='echo'||mode==='bell'))Breakwater.sound(c,e.shape,p,t,true);
  else if(k==='arc'&&mode==='crown'){
   for(let j=0;j<3;j++)NightSky.lightning(c,x+47*j-94,y-324,x+Math.sin(j*4)*r*.64,y-28,t-j*.19,56+j,.72);
  }else Matter.field(c,k,x,y,r,t,rare?6:e.rank||3,rare?2:0);
  if(rare&&k!=='arc')Matter.wind(c,x,y,r,t,'#ffde97',24,71)
 }
 return {seal}
}
