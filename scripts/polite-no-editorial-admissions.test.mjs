import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["blog/how-to-politely-say-no-when-people-ask-for-money/index.html"]);
import {inverse} from '../tests/helpers/reviewed-decline-top10.mjs';
import {normalizeReviewedShortRefusalReaderSource,shortRefusalReaderReview,shortRefusalReaderFragments,assertShortRefusalReaderPins,assertShortRefusalReaderSemantics} from '../tests/helpers/reviewed-short-refusal-reader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {renderLocaleHtml} from './sync-site-locales.mjs';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {normalizeReviewedReminderHeroSource,normalizeReviewedPoliteNoAcquisitionSource,normalizeReviewedRoommateWorkflowSource,normalizeReviewedPoliteNoFinancialHelpSource,normalizeReviewedPaybackEditorialSource,normalizeReviewedPoliteNoEditorialSource,normalizeReviewedSeoSource,normalizeReviewedAssetHash} from '../tests/helpers/reviewed-language-copy.mjs';
const read=file=>inverse(projectSeoQueue(readStoreAgeParent(new URL('../'+file,import.meta.url),'utf8'),file),file);
const base='2b00149fbccc6698d99cba7993043fbce0557e96';
const old=file=>execFileSync('git',['show',base+':'+file],{encoding:'utf8'});
const admissions=JSON.parse(read('tests/fixtures/polite-no-editorial-reviewed-admissions.json'));
const financialHelpAdmissions=JSON.parse(read('tests/fixtures/polite-no-financial-help-reviewed-admissions.json'));
const financialHelpBase='bc6b3701266f5871f1bdb37af73b26bb26cf7c37';
const acquisitionAdmissions=JSON.parse(read('tests/fixtures/polite-no-acquisition-reviewed-admissions.json'));
const acquisitionBase='7247917479df0cb1ef96c0c59e309340a5c2aefd';
const acquisitionPaths=['blog/how-to-politely-say-no-when-people-ask-for-money/index.html','styles/polite-money-reminder-answer.css'];
const allowed=['blog/how-to-politely-say-no-when-people-ask-for-money/index.html','styles/polite-money-reminder-answer.css','scripts/repayment-reminder-text-examples.js','content/content-registry.mjs','sitemap.xml'];
test('polite refusal reviewed fragments reverse only exact unique changes on five agreed paths',()=>{
 assert.deepEqual(Object.keys(acquisitionAdmissions).sort(),acquisitionPaths.sort());
 for(const [file,pairs]of Object.entries(acquisitionAdmissions)){
  const current=normalizeReviewedReminderHeroSource(normalizeReviewedShortRefusalReaderSource(read(file),file),file),parent=execFileSync('git',['show',acquisitionBase+':'+file],{encoding:'utf8'});let restored=current;
  for(const [now,before]of pairs){assert.notEqual(now,current);assert.ok(now.length>0);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,parent,file);
  assert.equal(normalizeReviewedPoliteNoAcquisitionSource(current,file),parent,file);
  assert.equal(normalizeReviewedPoliteNoAcquisitionSource(parent,file),parent,file+': reviewed parent remains stable');
  assert.equal(normalizeReviewedPoliteNoAcquisitionSource(Buffer.from(current),file).toString(),parent,file);
  assert.equal(normalizeReviewedPoliteNoAcquisitionSource(current,'unreviewed/'+file),current,'wrong path stays observable');
 }
 assert.deepEqual(Object.keys(financialHelpAdmissions).sort(),['blog/how-to-politely-say-no-when-people-ask-for-money/index.html','content/content-registry.mjs','sitemap.xml'].sort());
 for(const [file,pairs] of Object.entries(financialHelpAdmissions)){
  const current=normalizeReviewedRoommateWorkflowSource(normalizeReviewedShortRefusalReaderSource(read(file),file),file),previous=execFileSync('git',['show',financialHelpBase+':'+file],{encoding:'utf8'});let restored=current;
  for(const [now,before] of pairs){assert.notEqual(now,current);assert.ok(now.length>0);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,previous,file);
  assert.equal(normalizeReviewedPoliteNoFinancialHelpSource(current,file),previous,file);
  assert.equal(normalizeReviewedPoliteNoFinancialHelpSource(Buffer.from(current),file).toString(),previous,file);
 }
 assert.deepEqual(Object.keys(admissions).sort(),allowed.sort());
 for(const [file,pairs] of Object.entries(admissions)){
  const current=normalizeReviewedPaybackEditorialSource(normalizeReviewedShortRefusalReaderSource(read(file),file),file),previous=old(file);let restored=current;
  for(const [now,before] of pairs){assert.notEqual(now,current);assert.ok(now.length>0);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,previous,file);
  assert.equal(normalizeReviewedPoliteNoEditorialSource(current,file),previous,file);
  assert.equal(normalizeReviewedPoliteNoEditorialSource(Buffer.from(current),file).toString(),previous,file);
  assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(previous,file),file);
 }
});
test('refusal asset aliases admit only exact reviewed hashes and retain older reviewed versions',()=>{
 const versions=JSON.parse(read('tests/fixtures/reviewed-asset-versions.json'));
 for(const file of ['styles/polite-money-reminder-answer.css','scripts/repayment-reminder-text-examples.js']){
  const map=versions[file],hash=execFileSync('git',['hash-object',file],{encoding:'utf8'}).trim();
  assert.ok(map.additional[hash]);assert.equal(normalizeReviewedAssetHash(file,hash),map.additional[hash]);
  const sha=createHash('sha256').update(read(file)).digest('hex');assert.ok(map.additional[sha]);assert.equal(normalizeReviewedAssetHash(file,sha),map.additional[sha]);
  assert.equal(normalizeReviewedAssetHash(file,'unreviewed-'+hash),'unreviewed-'+hash);
  assert.equal(normalizeReviewedAssetHash('unreviewed/'+file,hash),hash);
  if(map.current)assert.equal(normalizeReviewedAssetHash(file,map.current),map.previous);
 }
});
test('mutations within polite refusal fragments and duplicate fragments remain observable to historical guards',()=>{
 for(const [file,pairs]of Object.entries(acquisitionAdmissions)){
  const current=normalizeReviewedReminderHeroSource(normalizeReviewedShortRefusalReaderSource(read(file),file),file),parent=execFileSync('git',['show',acquisitionBase+':'+file],{encoding:'utf8'});
  assert.equal(normalizeReviewedPoliteNoAcquisitionSource(current,file),parent,file+': unmutated positive control');
  for(const [now]of pairs){assert.equal(current.split(now).length,2,file+': calibrated unique mutation target');const middle=Math.floor(now.length/2);const changed=current.replace(now,now.slice(0,middle)+'\nUNREVIEWED CHANGE\n'+now.slice(middle));
   assert.notEqual(normalizeReviewedPoliteNoAcquisitionSource(changed,file),parent,file);
   assert.notEqual(normalizeReviewedPoliteNoAcquisitionSource(current+now,file),parent,file);
  }
 }
 for(const [fixture,normalize] of [[admissions,normalizeReviewedPaybackEditorialSource],[financialHelpAdmissions,normalizeReviewedRoommateWorkflowSource]])for(const [file,pairs] of Object.entries(fixture)){
  const current=normalize(normalizeReviewedShortRefusalReaderSource(read(file),file),file),baseline=normalizeReviewedSeoSource(old(file),file);
  for(const [now] of pairs){assert.equal(current.split(now).length,2,file+': calibrated unique mutation target');const middle=Math.floor(now.length/2);const changed=current.replace(now,now.slice(0,middle)+'\nUNREVIEWED CHANGE\n'+now.slice(middle));
   assert.notEqual(normalizeReviewedSeoSource(changed,file),baseline,file);
   assert.notEqual(normalizeReviewedSeoSource(current+now,file),baseline,file);
  }
 }
});


// Historical 073 guards consume only the exact accepted top10 inverse; raw current guards run separately.
const readerFile=shortRefusalReaderReview.file;
const actualReader=()=>inverse(projectSeoQueue(readStoreAgeParent(new URL('../'+readerFile,import.meta.url),'utf8'),readerFile),readerFile);
const originalReader=()=>execFileSync('git',['show','9f9ffa29:'+readerFile],{encoding:'utf8'});
const readerCSS=()=>inverse(readStoreAgeParent(new URL('../'+shortRefusalReaderReview.cssFile,import.meta.url),'utf8'),shortRefusalReaderReview.cssFile);
const readerAssets=()=>Object.fromEntries(Object.keys(shortRefusalReaderReview.assets).map(f=>[f,inverse(readStoreAgeParent(new URL('../'+f,import.meta.url)),f)]));
const replaceReaderOnce=(source,needle,replacement)=>{assert.equal(source.split(needle).length,2,'unique active mutation target '+needle);return source.replace(needle,()=>replacement)};

test('reviewed reader 073 pins actual bytes and independently preserves all content SEO actions scripts QR and 17 copy jobs',()=>{
 const actual=actualReader(),original=originalReader(),css=readerCSS();
 assertShortRefusalReaderPins(actual,original,css,readerAssets());
 assertShortRefusalReaderSemantics(actual,original,css);
});

test('reader 073 inverse is path and SHA bound, unique, idempotent and compatible with historical strings and Buffers',()=>{
 const actual=actualReader(),original=originalReader();
 assert.equal(normalizeReviewedShortRefusalReaderSource(actual,readerFile),original);
 const buffer=normalizeReviewedShortRefusalReaderSource(Buffer.from(actual),readerFile);assert.ok(Buffer.isBuffer(buffer));assert.equal(buffer.toString(),original);
 assert.equal(normalizeReviewedShortRefusalReaderSource(original,readerFile),original);
 const oldBuffer=Buffer.from(original);assert.equal(normalizeReviewedShortRefusalReaderSource(oldBuffer,readerFile),oldBuffer);
 assert.equal(normalizeReviewedShortRefusalReaderSource(actual,'unknown/'+readerFile),actual);
 assert.equal(normalizeReviewedShortRefusalReaderSource(normalizeReviewedShortRefusalReaderSource(actual,readerFile),readerFile),original);
 for(const[now,was]of shortRefusalReaderFragments){assert.equal(actual.split(now).length,2);assert.equal(original.split(was).length,2);
  for(const position of[0,Math.floor(now.length/2),now.length]){const mutation=replaceReaderOnce(actual,now,now.slice(0,position)+'\nUNREVIEWED 073 CHANGE\n'+now.slice(position));assert.equal(normalizeReviewedShortRefusalReaderSource(mutation,readerFile),mutation);assert.throws(()=>assertShortRefusalReaderPins(mutation,original,readerCSS(),readerAssets()))}
  assert.equal(normalizeReviewedShortRefusalReaderSource(actual+now,readerFile),actual+now);
 }
});

test('reader 073 active DOM rejects independent text metadata hook destination identity QR and disclosure mutations',()=>{
 const actual=actualReader(),original=originalReader(),css=readerCSS();
 const changes=[
  ['<meta name="robots" content="index, follow" />','<meta name="robots" content="noindex" />'],
  ['<h1>How to <em>Say No</em> When Someone Asks for Money</h1>','<h1>Wrong message</h1>'],
  ['data-copy-page="polite_no_answer"','data-copy-page="unknown"'],
  ['data-template-id="polite-no-quick-text"','data-template-id="unknown-quick-text"'],
  ['data-copy-template="polite-no-quick-text"','data-copy-template="unknown-quick-text"'],
  ['data-template-id="polite-no-quick-text" data-tone="warm" data-category="clear"','data-template-id="polite-no-quick-text" data-tone="other" data-category="clear"'],
  ['data-cta-location="polite_no_balance_iphone_handoff"','data-cta-location="unreviewed"'],
  ['data-iphone-handoff-qr src="/images/shared/iphone-handoff/money-owed.png"','data-iphone-handoff-qr src="/images/shared/iphone-handoff/home.png"'],
  ['width="472" height="472"','width="471" height="472"'],
  ['data-track-location="polite_no_answer_bridge_app_store"','data-track-location="unreviewed_bridge"'],
  ['id="polite-no-balance-primary-download"','id="unreviewed-balance-primary-download"'],
  ['<time datetime="2026-12-12">December 12, 2026</time>','<time datetime="2026-12-13">December 13, 2026</time>'],
  ['<summary>Do I need to explain why I cannot lend money?</summary>','<summary>Changed question?</summary>'],
  ['class="sr-remaining motion-paused" data-motion>$75</span>','class="sr-remaining motion-paused" data-motion>$750</span>']
 ];
 for(const[needle,replacement]of changes){const mutation=replaceReaderOnce(actual,needle,replacement);assert.throws(()=>assertShortRefusalReaderSemantics(mutation,original,css),needle);assert.equal(normalizeReviewedShortRefusalReaderSource(mutation,readerFile),mutation)}
 const duplicate=replaceReaderOnce(actual,'</main>','<span id="navigation"></span></main>');assert.throws(()=>assertShortRefusalReaderSemantics(duplicate,original,css));
});

test('reader 073 on-disk HTML CSS and real controller mutations outside the project cannot pass asset pins or invert',()=>{
 const actual=actualReader(),original=originalReader(),css=readerCSS(),assets=readerAssets(),temp=mkdtempSync(join(tmpdir(),'yom-reader-073-'));
 const save=(file,value)=>{mkdirSync(dirname(join(temp,file)),{recursive:true});writeFileSync(join(temp,file),value)};
 const load=()=>Object.fromEntries(Object.keys(assets).map(file=>[file,readFileSync(join(temp,file))]));
 try{save(readerFile,actual);save(shortRefusalReaderReview.cssFile,css);for(const[file,value]of Object.entries(assets))save(file,value);
  const verify=()=>assertShortRefusalReaderPins(readFileSync(join(temp,readerFile),'utf8'),original,readFileSync(join(temp,shortRefusalReaderReview.cssFile),'utf8'),load());verify();
  const mutations=[
   [readerFile,replaceReaderOnce(actual,'data-copy-page="polite_no_answer"','data-copy-page="unreviewed"'),actual],
   [shortRefusalReaderReview.cssFile,replaceReaderOnce(css,'.reader-short-refusal .sr-action-button:before{box-sizing:border-box;content:','.sr-action-button:before{box-sizing:border-box;content:'),css],
   ['scripts/repayment-reminder-text-examples.js',replaceReaderOnce(assets['scripts/repayment-reminder-text-examples.js'].toString(),'button.addEventListener("click", function () {\n        var templateId = button.getAttribute("data-copy-template");','button.addEventListener("focus", function () {\n        var templateId = button.getAttribute("data-copy-template");'),assets['scripts/repayment-reminder-text-examples.js']]
  ];
  for(const[file,mutation,restore]of mutations){save(file,mutation);assert.throws(verify,file);if(file===readerFile)assert.equal(normalizeReviewedShortRefusalReaderSource(readFileSync(join(temp,file),'utf8'),readerFile),mutation);save(file,restore);verify()}
  assert.equal(actualReader(),actual);assert.equal(readerCSS(),css);
 }finally{rmSync(temp,{recursive:true,force:true})}
});

test('actual reader 073 English render remains idempotent with the real 17 data templates and unchanged search schemas',()=>{
 const route='/blog/how-to-politely-say-no-when-people-ask-for-money/',actual=actualReader(),rendered=renderLocaleHtml(actual,route,'en');assert.equal(renderLocaleHtml(rendered,route,'en'),rendered);
 const graph=s=>JSON.parse(s.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);assert.deepEqual(graph(rendered),graph(actual));
 const jobs=s=>parseStaticPage(s).querySelectorAll('[data-template-id]').map(card=>({attributes:Object.fromEntries([...card.attributes]),template:card.querySelector('[data-template]').getAttribute('data-template'),copy:card.querySelector('[data-copy-template]').getAttribute('data-copy-template')}));assert.equal(jobs(actual).length,17);assert.deepEqual(jobs(rendered),jobs(actual));
});
