// 临时本机试玩。只读取当前正式游戏，存档保存在浏览器内。空闲 2 小时后停止监听。
'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const ip='127.0.0.1',port=49715,route='/play',game=path.join(__dirname,'雾港尸潮.html');
let timer;
function idle(){clearTimeout(timer);timer=setTimeout(()=>server.close(),2*60*60*1000).unref()}
const server=http.createServer((req,res)=>{
  res.setHeader('Cache-Control','no-store');
  if(req.headers.host!==ip+':'+port||!['GET','HEAD'].includes(req.method)||req.url.split('?')[0]!==route){
    res.writeHead(404);res.end();return
  }
  idle();
  fs.readFile(game,(error,html)=>{
    if(error){res.writeHead(503);res.end();return}
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':html.length,'X-Content-Type-Options':'nosniff'});
    res.end(req.method==='HEAD'?undefined:html)
  })
});
server.listen(port,ip,()=>{idle();console.log('http://'+ip+':'+port+route)});
