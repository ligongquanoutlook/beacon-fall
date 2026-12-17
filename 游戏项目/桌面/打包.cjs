'use strict';
// node 桌面/打包.cjs [--preview]。开发用候选和日常游戏互相隔离。
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
const preview=process.argv.includes('--preview'),project=path.dirname(__dirname);
const exe=path.resolve(__dirname,'输出','雾港尸潮.exe'),bin=path.resolve(__dirname,'输出','运行库');
const page=path.join(project,preview?'验证/战役候选.html':'雾港尸潮.html');
const sdk=path.join(__dirname,'依赖','Microsoft.Web.WebView2.1.0.3650.58.nupkg');
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
if(hash(sdk)!=='911a472128c82ac8baa0c486c23342cc9dd6e7dc50d754e676726642ca065c60')throw Error('请核对官方 WebView2 开发包版本和内容');
function run(cmd,args){
 const child=cp.spawnSync(cmd,args,{cwd:__dirname,windowsHide:true,stdio:'inherit'});
 if(child.error)throw child.error;if(child.status!==0)throw Error(cmd+' '+child.status)
}
fs.mkdirSync(bin,{recursive:true});
run('powershell.exe',['-NoProfile','-NonInteractive','-Command',fs.readFileSync(path.join(__dirname,'资源.ps1'),'utf8')]);
const csc=path.join(process.env.SystemRoot,'Microsoft.NET','Framework64','v4.0.30319','csc.exe');
const cfg=path.join(__dirname,'release.config.json');
const temp=exe+'.new.exe';
if(fs.existsSync(temp))throw Error('请检查上次未完成的打包');
run(csc,['/nologo','/target:winexe','/platform:x64','/optimize+','/codepage:65001','/win32icon:雾港.ico','/win32manifest:game.manifest',
'/reference:System.Windows.Forms.dll','/reference:System.Drawing.dll','/reference:System.Web.Extensions.dll',
...['Core','WinForms'].map(n=>'/reference:'+path.join(bin,'Microsoft.Web.WebView2.'+n+'.dll')),
'/resource:'+page+',FogPort.html','/resource:'+cfg+',FogPort.release.json','/out:'+temp,'Program.cs']);
fs.renameSync(temp,exe);
console.log('HTML',hash(page),'EXE',hash(exe),fs.statSync(exe).size)
