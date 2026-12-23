import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
const html=await readFile(new URL('../blog/how-to-suggest-a-repayment-plan-to-someone-who-owes-you-money/index.html',import.meta.url),'utf8');
const controller=await readFile(new URL('./repayment-plan-conversation.js',import.meta.url),'utf8');
const failure='Couldn’t copy. Select the message and copy it manually.';
const flush=async()=>{for(let i=0;i<15;i++)await Promise.resolve()};
function fixture(source=controller){
  const env=pageRuntime(html),jobs=[],timers=[];let fallback=false,fallbackCalls=0;
  env.context.navigator.clipboard={writeText:text=>new Promise((resolve,reject)=>jobs.push({text,resolve,reject}))};
  env.document.execCommand=()=>{fallbackCalls++;return fallback};
  env.window.setTimeout=(callback,delay)=>{timers.push({callback,delay});return timers.length};
  env.run(source);
  const button=id=>env.query(`[data-copy-target="${id}"]`);
  const status=id=>button(id).parentNode.querySelector('.rp-copy-status').textContent;
  return {...env,jobs,timers,button,status,copy:async id=>{await env.click(`[data-copy-target="${id}"]`)},fallback:value=>{fallback=value},fallbackCalls:()=>fallbackCalls};
}
test('all15 original messages, including blank multiline summary, execute current copy and retain1800ms feedback',async()=>{
 const f=fixture(),buttons=f.document.querySelectorAll('[data-copy-target]');assert.equal(buttons.length,15);
 for(const b of buttons){const id=b.getAttribute('data-copy-target'),panel=b.closest('[role="tabpanel"]');if(panel)await f.click(`[aria-controls="${panel.id}"]`);const label=b.getAttribute('data-copy-label');await f.copy(id);const job=f.jobs.at(-1);assert.equal(job.text,f.query('#'+id).textContent.trim());if(id==='rp-blank-plan-summary')assert.equal(job.text.split('\n').length,9);job.resolve();await flush();assert.equal(f.status(id),'Copied');assert.equal(b.textContent,'Copied');assert.equal(f.timers.at(-1).delay,1800);f.timers.at(-1).callback();assert.equal(f.status(id),'');assert.equal(b.textContent,label)}
});
async function staleResponse(source){const f=fixture(source);await f.copy('rp-opening-message');await f.copy('rp-balance-message');f.jobs[1].resolve();await flush();f.jobs[0].reject(Error('old denial'));await flush();assert.equal(f.status('rp-opening-message'),'');assert.equal(f.status('rp-balance-message'),'Copied');assert.equal(f.selections.length,0);assert.equal(f.fallbackCalls(),0)}
test('older response cannot fallback, select an old message, overwrite current feedback or leave uncaught rejection',()=>staleResponse(controller));
async function staleTimer(source){const f=fixture(source);await f.copy('rp-opening-message');f.jobs[0].resolve();await flush();await f.copy('rp-opening-message');assert.equal(f.status('rp-opening-message'),'');f.jobs[1].reject(Error('latest denial'));await flush();assert.equal(f.status('rp-opening-message'),failure);f.timers[0].callback();assert.equal(f.status('rp-opening-message'),failure)}
test('older timer cannot clear the newer failure of the same button; another button keeps its own original timer',async()=>{await staleTimer(controller);const f=fixture();await f.copy('rp-opening-message');f.jobs[0].resolve();await flush();await f.copy('rp-balance-message');f.jobs[1].resolve();await flush();f.timers[0].callback();assert.equal(f.status('rp-opening-message'),'');assert.equal(f.status('rp-balance-message'),'Copied')});
test('synchronous getter, method getter and method throws use the original local fallback, with manual selection on refusal',async()=>{
 for(const mode of['getter','method-getter','method-throw'])for(const works of[false,true]){const f=fixture();f.fallback(works);if(mode==='getter')Object.defineProperty(f.context.navigator,'clipboard',{get(){throw Error('denied')}});else if(mode==='method-getter')Object.defineProperty(f.context.navigator.clipboard,'writeText',{get(){throw Error('denied')}});else f.context.navigator.clipboard.writeText=()=>{throw Error('denied')};await f.copy('rp-opening-message');await flush();assert.equal(f.status('rp-opening-message'),works?'Copied':failure);assert.equal(f.fallbackCalls(),1);assert.equal(f.selections.at(-1),f.query('#rp-opening-message'));assert.equal(f.button('rp-opening-message').hasAttribute('disabled'),false)}
});
async function hiddenResponse(source){const f=fixture(source);await f.copy('rp-proposed-message');await f.click('#rp-tab-agreed');await f.click('#rp-tab-proposed');f.jobs[0].reject(Error('hidden denial'));await flush();assert.equal(f.status('rp-proposed-message'),'');assert.equal(f.selections.length,0);assert.equal(f.fallbackCalls(),0)}
test('leaving an active panel permanently invalidates its reply, but same tab and unrelated visible opening keep their response',async()=>{await hiddenResponse(controller);let f=fixture();await f.copy('rp-proposed-message');await f.click('#rp-tab-proposed');f.jobs[0].resolve();await flush();assert.equal(f.status('rp-proposed-message'),'Copied');f=fixture();await f.copy('rp-opening-message');await f.click('#rp-tab-agreed');f.jobs[0].resolve();await flush();assert.equal(f.status('rp-opening-message'),'Copied')});
test('four fixed tabs retain mouse/keyboard selection, single hidden state and roving focus without auto rotation',async()=>{const f=fixture(),tabs=f.document.querySelectorAll('[role="tab"]');for(let i=0;i<4;i++){await f.click('#'+tabs[i].id);for(let j=0;j<4;j++){assert.equal(tabs[j].getAttribute('aria-selected'),i===j?'true':'false');assert.equal(f.query('#'+tabs[j].getAttribute('aria-controls')).hidden,i!==j);assert.equal(tabs[j].tabIndex,i===j?0:-1)}}let prevented=false;tabs[3].dispatchEvent({type:'keydown',key:'ArrowRight',preventDefault(){prevented=true}});assert.ok(prevented);assert.equal(f.document.activeElement,tabs[0]);tabs[0].dispatchEvent({type:'keydown',key:'End',preventDefault(){}});assert.equal(f.document.activeElement,tabs[3]);tabs[3].dispatchEvent({type:'keydown',key:'Home',preventDefault(){}});assert.equal(f.document.activeElement,tabs[0]);assert.equal(f.timers.length,0)});
test('negative controls reject removing response, timer or panel invalidation guards from the actual controller',async()=>{
 let mutant=controller.replace('if (!isCurrent()) return Promise.reject();','').replaceAll('if (!isCurrent()) return;','');assert.notEqual(mutant,controller);await assert.rejects(()=>staleResponse(mutant),assert.AssertionError);
 mutant=controller.replace('if (latestForButton.get(button) !== request) return;','');assert.notEqual(mutant,controller);await assert.rejects(()=>staleTimer(mutant),assert.AssertionError);
 mutant=controller.replace('copyRequest += 1;','');assert.notEqual(mutant,controller);await assert.rejects(()=>hiddenResponse(mutant),assert.AssertionError);
});
