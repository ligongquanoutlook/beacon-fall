// node 构建.cjs；仅用 Node 内置模块。原画和源码均内嵌，file:// 可以离线运行。
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const root=path.join(__dirname,'源码');
function file(n){return fs.readFileSync(path.join(root,n),'utf8')}
const css=file('ui.css').replace(/url\((\w+\.png)\)/g,(_,n)=>'url(data:image/png;base64,'+fs.readFileSync(path.join(root,n)).toString('base64')+')');
const page=file('index.html').replace('<link rel="stylesheet" href="ui.css">',()=>'<style>\n'+css+'\n</style>')
 .replace(/src="(\w+\.png)"/g,(_,n)=>'src="data:image/png;base64,'+fs.readFileSync(path.join(root,n)).toString('base64')+'"')
 .replace(/<script src="(\w+\.js)"><\/script>/g,(_,n)=>'<script>\n'+file(n)+'\n</script>');
assert.equal((page.match(/data:image\/png;base64,/g)||[]).length,7);
assert.equal((page.match(/<script>/g)||[]).length,50);
assert.ok(!/(?:href|src)="(?:http|\.\/)|<script src=/.test(page));
for(const m of page.matchAll(/<script>([\s\S]*?)<\/script>/g)) new (require('node:vm').Script)(m[1]);
const out=path.join(__dirname,process.argv.includes('--preview')?'验证/战役候选.html':'雾港尸潮.html');
// 浏览器请求与打包并行时，磁盘上始终保留可读的完整文件。
const staging=out+'.writing';
fs.writeFileSync(staging,page,{encoding:'utf8',flag:'wx'});
assert.equal(fs.readFileSync(staging,'utf8'),page);
fs.renameSync(staging,out);
assert.equal(fs.readFileSync(out,'utf8'),page);
console.log(path.basename(out), fs.statSync(out).size,require('node:crypto').createHash('sha256').update(page).digest('hex'));
