// 默认只读检查。--publish 仅在测试过候选版本后由维护者主动执行。
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process'),assert=require('node:assert/strict');
const project=path.dirname(__dirname),base=path.dirname(project),exe='雾港尸潮.exe',html='雾港尸潮.html';
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const active=path.join(base,exe),game=path.join(project,html),out=path.join(__dirname,'输出');
const dependencies=['Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll','WebView2Loader.dll','LICENSE.txt','NOTICE.txt'];
function check(file,page,root){
  const bin=fs.readFileSync(file),source=fs.readFileSync(page);
  assert.equal(bin.toString('ascii',0,2),'MZ');
  assert.ok(bin.includes(source),'内嵌游戏和 HTML 内容不符');
  for(const name of dependencies)assert.ok(fs.statSync(path.join(root,'运行库',name)).size>0);
  console.log('EXE',sha(file),'HTML',sha(page),'OK');
}
if(process.argv[2]!=='--publish'){
 check(active,game,base);process.exit(0)
}
assert.equal(path.basename(project),'游戏项目','请从实际的游戏项目目录运行');
const trial=path.join(project,'验证','战役候选.html'),tempExe=path.join(out,exe);
check(tempExe,trial,out);
for(const name of dependencies)assert.equal(sha(path.join(out,'运行库',name)),sha(path.join(base,'运行库',name)),'运行库版本不同，需单独升级');
const result=cp.spawnSync(tempExe,['--self-test'],{windowsHide:true,timeout:90000,cwd:out});
assert.equal(result.status,0,'桌面自检未通过，请查看输出目录下的验证记录');
const backup=path.join(project,'历史版本','桌面'+Date.now());
fs.mkdirSync(backup);
const handoff=process.argv.includes('--allow-running')&&process.platform==='win32';
const retained=path.join(backup,exe),oldHash=sha(active);
for(const original of handoff?[game]:[active,game]){
 const f=path.join(backup,path.basename(original));
 fs.copyFileSync(original,f,fs.constants.COPYFILE_EXCL);assert.equal(sha(original),sha(f))
}
function replace(from,to){
 const next=to+'.'+process.pid+'.new';
 fs.copyFileSync(from,next,fs.constants.COPYFILE_EXCL);
 assert.equal(sha(from),sha(next));
 // 同卷改名保留旧的映像。旧窗口仍可继续读取内嵌资源，启动路径由新版本接管。
 if(handoff&&to===active&&from===tempExe){
   assert.equal(sha(active),oldHash);
   fs.renameSync(active,retained);
   try{fs.renameSync(next,to)}catch(e){fs.renameSync(retained,active);throw e}
 }else fs.renameSync(next,to)
}
let updated=false;
try{
 replace(tempExe,active);updated=true;assert.equal(sha(retained),oldHash);replace(trial,game);
 check(active,game,base);
 console.log('更新成功，上一版保留于',backup)
}catch(e){
 if(updated){replace(path.join(backup,exe),active);replace(path.join(backup,html),game)}
 throw e
}
