'use strict';
// 逐项点进图谱，检查新档与有装备的存档都能找到实际的功能面板。
const {open,assert,V,errors,chromium}=require('./战役测试工具.cjs');
const {save}=require('./守望校验.cjs');
const live=process.argv.includes('--live');
async function run(b,d,search){
  d.audio=false;
  const {p,click,read}=await open(b,390,844,912,d,live);
  try{
    await click('#libraryHome');
    const rows=[];
    for(let section=0;section<4;section++){
      await click('[data-section="'+section+'"]');
      const list=await p.locator('[data-go]').evaluateAll(nodes=>nodes.map(e=>[e.id,e.querySelector('span').firstChild.nodeValue]));
      for(const [id,title] of list)rows.push([section,id,title])
    }
    assert.equal(new Set(rows.map(x=>x[1])).size,29);
    const before=await read();
    for(const [section,id,title] of rows){
      await p.reload();
      await click('#libraryHome');
      if(search)await p.fill('#seek',title);
      else await click('[data-section="'+section+'"]');
      await click('#'+id);
      const dest=await p.evaluate(()=>{
        const $=id=>document.getElementById(id);
        const a=!$('layer').hidden?$('panel'):!$('camp').hidden?$('page'):null;
        if(!a||$('library')?.getClientRects().length||a.scrollWidth>a.clientWidth+3)return '';
        return a.innerText.trim().replace(/\s+/g,' ').slice(0,50)
      });
      console.log(title,dest);
      assert.ok(dest,id);
      assert.deepEqual(errors,[]);
      assert.deepEqual(await read(),before,id)
    }
    console.log('PASS',rows.length,search?'search results':'tabs','with no save edits')
  }finally{await p.close()}
}
(async()=>{
  const b=await chromium.launch({channel:'chrome',headless:true});
  try{await run(b,V.fresh(),false);await run(b,save(20),true)}
  finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
