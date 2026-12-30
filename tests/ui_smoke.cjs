// Uji antarmuka: node tests/ui_smoke.cjs [http://localhost:8765/]   (butuh Playwright)
const BASE=process.argv[2]||'http://localhost:8765/';let gagal=0;
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const mk=async(w,h,q)=>{const c=await b.newContext({viewport:{width:w,height:h},acceptDownloads:true});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log('C',m.text()));p.on('response',r=>r.status()>=400&&console.log(r.status(),r.url()));await p.goto(''+BASE+''+q);await p.waitForFunction('window.__jeda',null,{timeout:60000});return p};
const ok=(n,c,x)=>{if(!c)gagal++;console.log(c?'ok  ':'GAGAL',n,x??'')};
await Promise.all([(async()=>{const p=await mk(1440,900,'');
 const ke=(id,f)=>p.evaluate(([id,f])=>{const e=document.querySelector(id);scrollTo({top:e.offsetTop+f,behavior:'instant'})},[id,f]);
 await ke('#alat',900*2*.3);await p.waitForTimeout(700);const u=+await p.inputValue('#alat input[type=range]');ok('scroll take-apart',u>40&&u<60,u);
 await p.waitForFunction(()=>window.__cerita||document.querySelector('.datar'),null,{timeout:60000});for(const n of [1,3,5]){await ke('#alur',900*1.1*(n+.5));await p.waitForFunction(n=>{const a=document.querySelectorAll('#tahap article.ya');return a.length===1&&+a[0].dataset.s===n},n,{timeout:25000}).then(()=>ok('story'+n,true),()=>ok('story'+n,false))}
 await ke('#alat',0);await p.waitForTimeout(400);
 await p.click('#btnUrai');await p.waitForTimeout(3500);
 const o=await p.evaluate(()=>{const r=[...document.querySelectorAll('.pil-komponen')].map(b=>b.getBoundingClientRect());let n=0;for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)if(r[i].left<r[j].right&&r[j].left<r[i].right&&r[i].top<r[j].bottom&&r[j].top<r[i].bottom)n++;return n});ok('labels overlap',o===0,o);
 await p.click('.pil-komponen >> nth=3');ok('sos card',(await p.textContent('#spNama'))==='Tombol SOS');
 await p.keyboard.press('ArrowRight');ok('arrow',/LoRa/.test(await p.textContent('#spNama')));await p.keyboard.press('Escape');ok('esc',await p.isHidden('#spes'));
 await p.click('#btnPesan');await p.waitForTimeout(3500);ok('message',/1|2/.test(await p.textContent('#psKode'))&&(await p.getAttribute('#arus .isi-arus','d')).length>20,await p.textContent('#psJudul'));await p.click('#btnUlang');ok('message off',await p.isHidden('#pesan'));
 await p.click('#btnTur');for(let i=0;i<8;i++){await p.waitForTimeout(900);ok('tour'+(i+1),await p.isVisible('#tur'),await p.textContent('#turJudul'));if(i==6){await p.waitForTimeout(3000);ok('strict',/Tutup/.test(await p.textContent('#putusan h3')),await p.textContent('#putusan'));0}await p.click('#turMaju')}ok('tour end',await p.isHidden('#tur'));
 await p.click('[data-tab=matriks]');await p.waitForTimeout(300);0;await p.click('[data-tab=jejak]');await p.waitForTimeout(500);0;
 await p.click('[data-tab=lab]');for(const k of ['lemah','besar']){await p.click(`[data-p=${k}]`);await p.waitForTimeout(4500);ok(k,1,(await p.textContent('#putusan'))+' | '+await p.textContent('#asalLab'))}
 const [d]=await Promise.all([p.waitForEvent('download'),p.click('#btnUnduh')]);ok('download',1,d.suggestedFilename());await p.click('.saklar >> nth=1');ok('auth',/2,03%/.test(await p.textContent('#rincianPutusan')));
 for(let i=0;i<6;i++){await p.click(`#tabBukti button >> nth=${i}`);if(!await p.locator('#grafikBukti svg').count())ok('grafik'+i,false)}
 await p.click('#btnUlangSemua');await p.waitForFunction(()=>/detik/.test(document.querySelector('#hasilUlang').textContent),null,{timeout:90000});ok('rerun',await p.evaluate(()=>document.querySelectorAll('#kisi .ok').length===156),await p.textContent('#hasilUlang'));
 await p.click('#btnBahasa');ok('en',/What|Total|Rerun/.test(await p.textContent('#btnUlangSemua')));const left=await p.evaluate(()=>{const w=document.createTreeWalker(document.body,4),o=[];while(w.nextNode()){const t=w.currentNode.textContent.trim();if(/\b(yang|dan|jalan|tidak|atau|dengan)\b/i.test(t)&&!w.currentNode.parentElement.closest('script,style,.kaki,#grafikJejak'))o.push(t.slice(0,60))}return o});ok('untranslated',left.length===0,left.join('|'))})(),
(async()=>{for(const [w,h] of [[1100,800],[1280,720],[820,1180]]){const p=await mk(w,h,'');await p.waitForTimeout(1500);await p.evaluate(()=>__jeda.setExplode(100,true));await p.waitForTimeout(3000);ok('overflow'+w,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.close()}})()]);await b.close();process.exit(gagal?1:0)})()
