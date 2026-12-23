import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {pageRuntime} from './helpers/additional-page-runtime.mjs';
const pageFile='tools/temporary-financial-support-record-template/index.html',controllerFile='scripts/temporary-financial-support-record-template.js',base='9f9ffa29e9e0e199339aa4150a39f10ab9e9047d';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),page=read(pageFile),source=read(controllerFile),original=execFileSync('git',['show',base+':'+controllerFile],{encoding:'utf8'});
const fixes=[[
`      document.body.appendChild(textarea);

      try {
        textarea.select();
        if (!document.execCommand("copy")) throw new Error("Copy did not succeed.");
        resolve();
      } catch (error) {
        reject(error);
      } finally {
        if (textarea.parentNode) textarea.parentNode.removeChild(textarea);
      }`,
`      document.body.appendChild(textarea);
      textarea.select();

      try {
        document.execCommand("copy");
        document.body.removeChild(textarea);
        resolve();
      } catch (error) {
        document.body.removeChild(textarea);
        reject(error);
      }`
],[`    els.copyStatus.textContent = message === undefined ? "Copied" : message;`,`    els.copyStatus.textContent = message || "Copied";`]];
function fixture(mode='native-ok',script=source){
 const e=pageRuntime(page);e.window.CustomEvent=e.context.CustomEvent;
 const create=e.document.createElement;e.document.createElement=tag=>{const node=create(tag);if(tag==='textarea')node.select=()=>{if(mode==='selection-throw')throw Error('local select failure');e.selections.push(node);};return node;};
 if(mode.startsWith('fallback')||mode==='selection-throw')delete e.window.navigator.clipboard;
 else e.window.navigator.clipboard.writeText=async text=>{if(mode==='native-denied')throw Error('local native denial');e.copied.push(text);};
 e.document.execCommand=command=>{assert.equal(command,'copy');if(mode==='fallback-throw')throw Error('local fallback failure');if(mode==='fallback-false')return false;const temporary=e.document.querySelector('textarea[readonly]');assert.ok(temporary);e.copied.push(temporary.value);return true;};
 e.window.matchMedia=()=>({matches:false});e.run(script);return e;
}
const status=e=>e.query('[data-copy-status]').textContent;
const events=e=>e.events.filter(v=>v.type==='youoweme:temporary-support-record-tool-event').map(v=>v.detail);
const assertManual=e=>{assert.equal(status(e),'Select the text and copy it manually.');assert.equal(e.copied.length,0);assert.equal(events(e).length,0);assert.equal(e.document.querySelectorAll('textarea[readonly]').length,0);};

test('040 controller differs from accepted9f only in two approved exact unique fixes; live script URL is current',()=>{
 assert.equal(createHash('sha256').update(original).digest('hex'),'6ccbaf711e0c75ec95899abeb40b694d5fe733ea27cebdf0dcdb293348a7d506');let restored=source;
 for(const[now,before]of fixes){assert.equal(restored.split(now).length,2);restored=restored.replace(now,()=>before)}assert.equal(restored,original);
 assert.equal((page.match(/scripts\/temporary-financial-support-record-template\.js\?v=reader040-copy-1/g)||[]).length,1);
 assert.equal(source.match(/return navigator\.clipboard\.writeText\(text\);/g).length,1);
});
for(const target of['record','message','note'])for(const mode of['native-ok','native-denied','fallback-true','fallback-false','fallback-throw','selection-throw'])test(`040 ${target} ${mode}: exact copy truth, original manual status, clean temporary textarea and event count`,async()=>{
 const e=fixture(mode),text=e.query('[data-output-'+target+']').textContent;e.events.length=0;await e.click('[data-copy-target="'+target+'"]');
 if(mode==='native-ok'||mode==='fallback-true'){
  assert.equal(status(e),'Copied');assert.deepEqual(e.copied,[text]);assert.equal(e.document.querySelectorAll('textarea[readonly]').length,0);
  const sent=events(e);assert.equal(sent.length,1);assert.equal(sent[0].eventName,'temporary_support_record_copy_'+(target==='note'?'app_note':target));assert.equal(sent[0].copy_target,target);assert.equal(sent[0].support_type,'not_selected');assert.equal(sent[0].perspective,'both');assert.deepEqual(Object.keys(sent[0]).sort(),['eventName','support_type','perspective','has_helper','has_receiver','has_amount','has_purpose','has_date','has_check_in','clarify_count','copy_target'].sort());assert.ok(!JSON.stringify(sent[0]).includes(text),'no copied/private text in analytics');
 }else assertManual(e);
});
for(const mode of['native-ok','native-denied','fallback-false','fallback-throw'])test(`040 Clear after ${mode} clears original live status immediately and never invents Copied`,async()=>{
 const e=fixture(mode),initial=e.query('[data-output-record]').textContent;await e.click('[data-copy-target="record"]');assert.equal(status(e),mode==='native-ok'?'Copied':'Select the text and copy it manually.','positive pre-clear operation status');const count=e.copied.length,eventCount=events(e).length;await e.click('[data-action="clear"]');
 assert.equal(status(e),'');assert.equal(e.copied.length,count);assert.equal(events(e).length,eventCount);assert.equal(e.query('[data-output-record]').textContent,initial);assert.equal(e.query('[data-output-context]').textContent,'Example preview shown until you add your own details.');assert.equal(e.document.querySelectorAll('textarea[readonly]').length,0);for(const timer of e.timers)timer();assert.equal(status(e),'');
});
test('040 negative controls expose both original defects instead of admitting false success',async()=>{
 const oldFalse=fixture('fallback-false',original);await oldFalse.click('[data-copy-target="record"]');assert.equal(status(oldFalse),'Copied');assert.equal(oldFalse.copied.length,0);assert.equal(events(oldFalse).length,1);assert.throws(()=>assertManual(oldFalse));
 const oldClear=fixture('native-denied',original);await oldClear.click('[data-action="clear"]');assert.equal(status(oldClear),'Copied');assert.throws(()=>assert.equal(status(oldClear),''));
 for(const[now,before]of fixes){const mutant=source.replace(now,()=>before);assert.notEqual(mutant,source);if(now.includes('execCommand')){const e=fixture('fallback-false',mutant);await e.click('[data-copy-target="record"]');assert.throws(()=>assertManual(e));}else{const e=fixture('native-ok',mutant);await e.click('[data-action="clear"]');assert.throws(()=>assert.equal(status(e),''));}}
});
