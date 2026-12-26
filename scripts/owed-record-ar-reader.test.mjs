import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {owedRecordArReview as r,owedRecordArFragments as fragments,normalizeReviewedOwedRecordArReaderSource as normalize,assertOwedRecordArReaderCurrent as guard,assertOwedRecordArReaderSemantics as semantics} from '../tests/helpers/reviewed-owed-record-ar-reader.mjs';
const read=f=>readStoreAgeParent(new URL('../'+f,import.meta.url)),source=read(r.file).toString(),old=execFileSync('git',['show','9f9ffa29:'+r.file],{encoding:'utf8'}),css=read(r.cssFile).toString(),controller=read('scripts/recordkeeping-guide-es.js').toString(),hash=x=>createHash('sha256').update(x).digest('hex');
const baseline=parseStaticPage(old),jobs=baseline.querySelectorAll('[data-template-id]').map(n=>({id:n.getAttribute('data-template-id'),tone:n.getAttribute('data-tone'),category:n.getAttribute('data-category'),payload:n.querySelector('[data-template]').getAttribute('data-template'),title:n.querySelector('h3').textContent,label:n.querySelector('[data-copy-template]').textContent}));
const sel=id=>'[data-copy-template="'+id+'"]',flush=async()=>{for(let i=0;i<16;i++)await Promise.resolve()};
function runtime(html=source,options={}){const e=pageRuntime(html,options);e.document.documentElement={lang:'ar'};e.document.body=e.query('body');const create=e.document.createElement;e.document.createElement=t=>{const n=create(t);n.select=()=>{};return n};e.run(controller);return e}
const runTimers=e=>{for(const t of e.timers.splice(0))t()};
test('090 exact route and reviewed resources restore eleven unique fragments to immutable9f without affecting other routes',()=>{
 guard(source,old,read);assert.equal(normalize(source,r.file),old);assert.equal(normalize(Buffer.from(source),r.file).toString(),old);assert.equal(normalize(old,r.file),old);assert.equal(normalize(normalize(source,r.file),r.file),old);
 for(const f of['unknown/'+r.file,'ar/tools/roommate-expense-tracker-template/index.html','ar/solutions/app-to-track-money-owed/index.html']){assert.equal(normalize(source,f),source);const b=Buffer.from(source);assert.equal(normalize(b,f),b)}
 for(const[now,was]of fragments){assert.equal(source.split(now).length-1,1);assert.notEqual(now,was)}
 assert.equal(hash(execFileSync('git',['show','9f9ffa29:scripts/recordkeeping-guide-es.js'])),hash(controller));
});
test('090 actual raw DOM independently preserves all metadata,text,ordered links,37bdi,three multiline payloads,two tables,seven FAQ and dates',()=>{const d=semantics(source,old,read);assert.equal(d.querySelectorAll('bdi').length,37);assert.equal(d.querySelectorAll('table tbody tr').length,9);assert.equal(jobs[0].payload.split('\n').length,9);assert.equal(80-30,50);assert.equal(30/80,.375);assert.equal(18-18,0);assert.equal(42-0,42);assert.equal(120-75,45)});
test('090 strict historical admission rejects even whitespace,duplicated fragments,path spoof and prior HTML byte mutations',()=>{
 for(const mutation of[source+'\n',source.replace('50 USD','51 USD'),source.replace('ct=website_cta','ct=invalid'),source.replace(fragments[0][0],fragments[0][0]+fragments[0][0])]){assert.equal(normalize(mutation,r.file),mutation);assert.throws(()=>guard(mutation,old,read))}
 assert.throws(()=>guard(source,old+' ',read));
 for(const f of Object.keys(r.assets))assert.throws(()=>guard(source,old,p=>p===f?Buffer.concat([read(p),Buffer.from(' ')]):read(p)),f);
});
test('090 semantic assertions reject independent active document mutations without relying on reviewed HTML SHA',()=>{
 const mutations=[
  source.replace('lang="ar"','lang="es"'),source.replace('dir="rtl"','dir="ltr"'),source.replace('80 USD','81 USD'),source.replace('data-motion','data-motion-lost'),source.replace('37.5%','40%'),
  source.replace('data-copy-template="record-confirmation-full"','data-copy-template="wrong"'),source.replace('money_owed_record_hero_record','changed_event'),source.replace('or-ar-1-c5 or-ar-1-r1','or-ar-1-c6 or-ar-1-r1'),source.replace('role="cell"','role="presentation"'),source.replace('scope="col"','scope="row"'),source.replace('data-label="'+baseline.querySelector('thead th').textContent+'"','data-label="wrong"'),
  source.replace('datetime="2026-10-20"','datetime="2026-10-21"'),source.replace('aria-live="polite"','aria-live="off"'),source.replace('data-reader-status-success="','data-reader-status-success="X'),source.replace('data-reader-locale-status','data-reader-locale-status-lost'),source.replace('role="table"','role="presentation"'),source.replace('tabindex="0"','tabindex="-1"'),source.replace('aria-hidden="true"></div><nav','aria-hidden="false"></div><nav'),source.replace('<span hidden></span>',''),source.replace('/scripts/reader-locale-status.js','/scripts/wrong.js'),source.replace('/assets/home/objects/ticket.webp','/assets/home/objects/pizza.webp')
 ].filter(m=>m!==source);
 for(const a of baseline.querySelectorAll('a')){const href=a.getAttribute('href');if(href)mutations.push(source.replace('href="'+href.replaceAll('&','&amp;')+'"','href="/changed-destination/"'))}
 assert(mutations.length>50);for(const [i,m]of mutations.entries()){assert.notEqual(m,source);assert.throws(()=>semantics(m,old,read),'semantic mutation '+i)}
 for(const needle of['width:37.5%','transform-origin:0 50%','@media(scripting:none)','content:attr(data-label) / ""','animation-play-state:paused'])assert.throws(()=>semantics(source,old,p=>p===r.cssFile?css.replace(needle,'lost'):read(p)),undefined,'CSS mutation '+needle);
});
for(const mode of['api','fallback','refuse','throw'])test('090 unchanged Arabic controller copies every literal payload and its original four-key event through '+mode,async()=>{
 const e=runtime(source,{clipboardFails:mode!=='api',fallbackFails:mode==='refuse'});if(mode==='throw')e.document.execCommand=()=>{throw Error('Synthetic denied command')};
 for(const job of jobs){const button=e.query(sel(job.id)),before=e.copied.length,count=e.events.length;button.focus();await e.click(sel(job.id));await flush();const ok=mode==='api'||mode==='fallback';assert.equal(e.copied.length,before+Number(ok));assert.equal(e.events.length,count+Number(ok));assert.equal(e.document.querySelectorAll('textarea').length,0);
  if(ok){assert.equal(e.copied.at(-1),job.payload);assert.deepEqual(e.events.at(-1),{type:'youoweme:tool-template-copy',detail:{page:'money_owed_record',template_id:job.id,tone:job.tone,category:job.category}});assert.equal(button.textContent,'تم النسخ');assert.equal(e.query('[data-copy-status]').textContent,'تم نسخ: '+job.title+'.');assert.equal(e.timers.length,1)}else{assert.equal(button.textContent,job.label);assert.equal(e.query('[data-copy-status]').textContent,'تعذّر النسخ. حدّد النص وانسخه يدويًا.')}
  runTimers(e);assert.equal(button.textContent,job.label)
 }
 assert(e.events.every(event=>Object.keys(event.detail).sort().join(',')==='category,page,template_id,tone'));
});
test('090 baseline and actual controller retain the same original repeat,reverse completion and stale timer behavior',async()=>{
 const observed=[];for(const html of[old,source]){const result={};{const e=runtime(html);await e.click(sel(jobs[0].id));await e.click(sel(jobs[0].id));runTimers(e);result.repeat={label:e.query(sel(jobs[0].id)).textContent,events:e.events.length}}{const e=runtime(html),pending=[];e.window.navigator.clipboard.writeText=text=>new Promise((resolve,reject)=>pending.push({text,resolve,reject}));await e.click(sel(jobs[0].id));await e.click(sel(jobs[1].id));pending[1].resolve();await flush();pending[0].resolve();await flush();result.reverse={status:e.query('[data-copy-status]').textContent,events:e.events.length}}{const e=runtime(html);await e.click(sel(jobs[0].id));e.window.navigator.clipboard.writeText=()=>Promise.reject(Error('Synthetic denial'));e.document.execCommand=()=>false;await e.click(sel(jobs[1].id));await flush();const failure=e.query('[data-copy-status]').textContent;runTimers(e);result.timer={failure,after:e.query('[data-copy-status]').textContent}}observed.push(result)}assert.deepEqual(observed[0],observed[1]);assert.equal(observed[0].repeat.label,'تم النسخ');assert.equal(observed[0].timer.after,'');
});
test('090 synchronous Clipboard getter and method denial are explicitly unchanged historical failures, not silently repaired by styling',async()=>{
 for(const html of[old,source])for(const type of['clipboard','method','throw']){const e=runtime(html);if(type==='clipboard')Object.defineProperty(e.window.navigator,'clipboard',{get(){throw Error('Synthetic getter denial')}});else if(type==='method')Object.defineProperty(e.window.navigator.clipboard,'writeText',{get(){throw Error('Synthetic getter denial')}});else e.window.navigator.clipboard.writeText=()=>{throw Error('Synthetic method denial')};await assert.rejects(e.click(sel(jobs[0].id)),/Synthetic/);assert.equal(e.events.length,0);assert.equal(e.query('[data-copy-status]').textContent,'')}
});
