import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';

// Controlled DOM/runtime error injection; native browser permissions/layout are
// verified separately. Execute the production English controller itself.
const html=readFileSync(new URL('../tools/roommate-expense-tracker-template/index.html',import.meta.url),'utf8');
const script=readFileSync(new URL('./roommate-expense-tracker-template.js',import.meta.url),'utf8');
const selector='[data-copy-target]';
const flush=async()=>{for(let i=0;i<15;i++)await Promise.resolve();};
function runtime(api='success',legacy='success'){
  const env=pageRuntime(html),calls={api:0,fallback:0},scheduled=[];
  const expected=env.query('#roommate-summary-message').textContent.trim();
  env.window.setTimeout=(callback,delay)=>{const timer={callback,delay,cancelled:false};scheduled.push(timer);return timer;};
  env.window.clearTimeout=timer=>{if(timer)timer.cancelled=true;};
  env.document.execCommand=command=>{
    calls.fallback++;assert.equal(command,'copy');
    assert.equal(env.document.querySelector('textarea').value,expected);
    if(legacy==='throw')throw Error('Legacy copy throws');
    if(legacy==='false')return false;
    env.copied.push(expected);return true;
  };
  if(api==='absent')env.context.navigator.clipboard=undefined;
  else env.context.navigator.clipboard.writeText=text=>{
    calls.api++;assert.equal(text,expected);
    if(api==='throw')throw Error('Clipboard throws synchronously');
    if(api==='reject')return Promise.reject(Error('Clipboard denied'));
    env.copied.push(text);return Promise.resolve();
  };
  env.run(script);
  return {env,calls,scheduled,expected,button:env.query(selector),status:env.query('.roommate-template-copy-status')};
}
function noSideEffects(r){
  assert.equal(r.env.document.querySelectorAll('textarea').length,0);
  assert.equal(r.env.events.length,0);
  assert.equal(r.button.hasAttribute('disabled'),false);
  assert.equal(r.button.hasAttribute('aria-busy'),false);
  assert.notEqual(r.button.disabled,true);
}
function feedback(r,success){
  assert.equal(r.button.textContent,success?'Copied':'Copy summary message');
  assert.equal(r.status.textContent,success?'Summary message copied.':'Copy did not work. Select the message and copy it manually.');
  assert.equal(r.scheduled.at(-1).delay,2400);noSideEffects(r);
}

test('English summary copies the exact visible payload twice and resets its existing result after 2400ms',async()=>{
  const r=runtime();r.button.focus();
  for(let i=0;i<2;i++){
    await r.env.click(selector);feedback(r,true);assert.equal(r.env.document.activeElement,r.button);
    r.scheduled.at(-1).callback();assert.equal(r.button.textContent,'Copy summary message');assert.equal(r.status.textContent,'');
  }
  assert.deepEqual(r.env.copied,[r.expected,r.expected]);assert.deepEqual(r.calls,{api:2,fallback:0});
});

for(const api of ['absent','throw','reject'])for(const legacy of ['success','false','throw'])test(`English ${api} API uses legacy ${legacy} with truthful feedback and cleanup/focus`,async()=>{
  const r=runtime(api,legacy);r.button.focus();await r.env.click(selector);
  feedback(r,legacy==='success');assert.equal(r.calls.api,api==='absent'?0:1);assert.equal(r.calls.fallback,1);
  assert.deepEqual(r.env.copied,legacy==='success'?[r.expected]:[]);assert.equal(r.env.document.activeElement,r.button);
});

test('absent or synchronously throwing API attempts legacy copy during the click, without deferring user activation',async()=>{
  for(const api of ['absent','throw']){
    const r=runtime(api);r.button.dispatchEvent({type:'click',preventDefault(){}});
    assert.equal(r.calls.fallback,1);await flush();feedback(r,true);
  }
});

test('a pending retry stays available and an older rejection cannot start fallback or overwrite latest success',async()=>{
  const r=runtime(),pending=[];
  r.env.context.navigator.clipboard.writeText=text=>{assert.equal(text,r.expected);return new Promise((resolve,reject)=>pending.push({resolve,reject}));};
  await r.env.click(selector);noSideEffects(r);await r.env.click(selector);assert.equal(pending.length,2);
  pending[1].resolve();await flush();feedback(r,true);
  pending[0].reject(Error('Older denial'));await flush();feedback(r,true);assert.equal(r.calls.fallback,0);
});

test('an older success cannot replace the current attempt failure',async()=>{
  const r=runtime('success','false'),pending=[];
  r.env.context.navigator.clipboard.writeText=()=>new Promise((resolve,reject)=>pending.push({resolve,reject}));
  await r.env.click(selector);await r.env.click(selector);
  pending[1].reject(Error('Current denial'));await flush();feedback(r,false);assert.equal(r.calls.fallback,1);
  pending[0].resolve();await flush();feedback(r,false);assert.equal(r.calls.fallback,1);
});

test('old reset callbacks cannot clear a new pending attempt or its later result',async()=>{
  const r=runtime();await r.env.click(selector);const old=r.scheduled.at(-1);feedback(r,true);
  let resolve;r.env.context.navigator.clipboard.writeText=()=>new Promise(done=>resolve=done);
  await r.env.click(selector);assert.equal(old.cancelled,true);assert.equal(r.button.textContent,'Copy summary message');assert.equal(r.status.textContent,'');
  old.callback();assert.equal(r.status.textContent,'');noSideEffects(r);
  resolve();await flush();feedback(r,true);old.callback();feedback(r,true);
  r.scheduled.at(-1).callback();assert.equal(r.button.textContent,'Copy summary message');assert.equal(r.status.textContent,'');
});

test('fallback restores the control focused while an API request was pending',async()=>{
  const r=runtime();let reject;r.env.context.navigator.clipboard.writeText=()=>new Promise((_,fail)=>reject=fail);
  r.button.focus();await r.env.click(selector);const other=r.env.query('a');other.focus();
  reject(Error('Denied'));await flush();feedback(r,true);assert.equal(r.env.document.activeElement,other);
});

test('fallback cleanup does not steal focus moved away during the legacy operation',async()=>{
  const r=runtime('absent');const other=r.env.query('a');
  r.env.document.execCommand=()=>{other.focus();return true;};r.button.focus();await r.env.click(selector);
  feedback(r,true);assert.equal(r.env.document.activeElement,other);
});

test('successful legacy copy remains successful when both focus-restoration calls throw',async()=>{
  const r=runtime('absent');r.button.focus();let restorationCalls=0;
  r.button.focus=()=>{restorationCalls++;throw Error('Focus restoration unavailable');};
  await r.env.click(selector);feedback(r,true);
  assert.equal(restorationCalls,2);assert.deepEqual(r.env.copied,[r.expected]);
  assert.equal(r.calls.fallback,1);
});

test('temporary legacy focus is viewport-positioned and best effort even when both focus calls throw',async()=>{
  const r=runtime('absent'),create=r.env.document.createElement,focusCalls=[],positions=[];
  r.env.document.createElement=tag=>{
    const node=create(tag);
    if(tag==='textarea')node.focus=options=>{
      focusCalls.push(options);positions.push([node.style.position,node.style.top,node.style.left]);
      throw Error('Temporary focus unavailable');
    };
    return node;
  };
  r.button.focus();await r.env.click(selector);feedback(r,true);
  assert.equal(focusCalls.length,2);assert.equal(focusCalls[0].preventScroll,true);assert.equal(focusCalls[1],undefined);
  assert.deepEqual(positions,[['fixed','0','0'],['fixed','0','0']]);assert.deepEqual(r.env.copied,[r.expected]);
  assert.equal(r.env.document.activeElement,r.button);
});
