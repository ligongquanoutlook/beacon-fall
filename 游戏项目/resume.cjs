// 本机网页存档的原端口。先查页面是否为当前游戏，服务可用时不重复启动。
'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const url='http://127.0.0.1:49715/play?v=19.3';
async function check(){
  try{
    const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(4000)});
    if(!r.ok||!Buffer.from(await r.arrayBuffer()).equals(fs.readFileSync(path.join(__dirname,'雾港尸潮.html'))))throw Error('页面与本地游戏版本不符');
    return true
  }catch(e){if(e.cause?.code==='ECONNREFUSED')return false;throw e}
}
async function ready(){
  if(!await check()){
    const child=spawn(process.execPath,[path.join(__dirname,'本机试玩.cjs')],{cwd:__dirname,windowsHide:true,detached:true,stdio:'ignore'});
    child.unref();
    for(let i=0;i<12;i++){
      await new Promise(done=>setTimeout(done,250));
      if(await check())return
    }
    throw Error('未能启动本机游戏')
  }
}
ready().then(()=>{
  console.log('雾港尸潮已就绪。当前对局请先结算，再刷新原页面。\n'+url+'\n请使用原来的浏览器继续游戏。')
}).catch(e=>{console.error('无法核对本机试玩页面，请保留当前窗口。'+e.message);process.exitCode=1});
