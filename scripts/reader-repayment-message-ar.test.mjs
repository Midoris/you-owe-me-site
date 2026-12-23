import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
const script=fs.readFileSync(new URL('./reader-repayment-message-ar.js',import.meta.url),'utf8');
const html='<body><article data-reader-ar-copy-feedback><article id="a" data-template-id="a" tabindex="-1"><p class="template-card__message">First exact text</p><button data-copy-template="a">Copy</button><p data-copy-feedback aria-live="polite"></p></article><article id="b" data-template-id="b" tabindex="-1"><p class="template-card__message">Second exact text</p><button data-copy-template="b">Copy</button><p data-copy-feedback aria-live="polite"></p></article><article id="record" data-template-id="record"><pre class="template-card__message">Line one\nLine two</pre><button data-copy-template="record">Copy record</button><p data-copy-feedback aria-live="polite"></p></article></article><button id="foreign">Other</button></body>';
function fixture(markup=html){
 const env=pageRuntime(markup),frames=[];let now=0,observe,observed;
 const bind=node=>{Object.defineProperty(node,'isConnected',{get:()=>env.document.contains(node)});node.focus=()=>{throw Error('Presentation must not focus')};node.classList.contains=name=>(node.getAttribute('class')||'').split(/\s+/).includes(name);return node};
 env.document.querySelectorAll('*').forEach(bind);
 env.context.performance={now:()=>now};env.context.innerHeight=640;env.context.requestAnimationFrame=fn=>frames.push(fn);
 env.context.addEventListener=env.window.addEventListener.bind(env.window);
 env.context.MutationObserver=class{constructor(callback){observe=callback}observe(root,options){observed={root,options}}};
 env.document.createRange=()=>{throw Error('Presentation must not select text')};
 env.context.navigator.clipboard={writeText(){throw Error('Presentation must not write clipboard')}};
 env.run(script);
 const root=env.document.querySelector('[data-reader-ar-copy-feedback]');
 function card(id='a'){const c=env.query('#'+id),button=c.querySelector('button'),status=c.querySelector('[data-copy-feedback]');status.getBoundingClientRect=()=>({top:620,bottom:690,width:200,height:70});return{card:c,button,status}}
 function click(id='a',focused){const c=card(id);env.document.activeElement=focused||c.button;c.button.dispatchEvent({type:'click'});return c}
 function reply(c,text='Exact controller status'){c.status.textContent=text;observe([{target:c.status}])}
 function flush(){for(let n=0;frames.length&&n<20;n++)frames.shift()();assert.equal(frames.length,0)}
 function textarea(c,value=c.card.querySelector('.template-card__message').textContent.trim()){const e=bind(env.document.createElement('textarea'));e.setAttribute('readonly','');e.value=value;env.document.body.appendChild(e);e.dispatchEvent({type:'focusin'});return e}
 return{...env,root,frames,observed,card,click,reply,flush,textarea,time:v=>now=v,notify:records=>observe(records),remove:n=>n.parentNode.removeChild(n)};
}
test('Arabic presentation is inert without explicit root and never owns clipboard, focus, selection, text or events',()=>{
 const none=fixture('<body><button data-copy-template="a">Copy</button></body>');assert.equal(none.observed,undefined);assert.equal(none.frames.length,0);
 const e=fixture(),c=e.click();assert.equal(e.observed.root,e.root);assert.deepEqual(JSON.parse(JSON.stringify(e.observed.options)),{subtree:true,childList:true,characterData:true});
 e.reply(c,'Unchanged exact reply');e.flush();assert.equal(c.status.textContent,'Unchanged exact reply');assert.equal(c.button.textContent,'Copy');assert.equal(e.document.activeElement,c.button);assert.equal(e.copied.length,0);assert.equal(e.events.length,0);assert.equal(e.selections.length,0);assert.equal(e.scrolls.length,1);assert.deepEqual(JSON.parse(JSON.stringify(e.scrolls[0].args)),[{block:'nearest',inline:'nearest',behavior:'instant'}]);
});
test('deadline is click plus 700ms, including queued work; at most two nearest corrections',()=>{
 const e=fixture(),c=e.click();e.time(701);e.reply(c);e.flush();assert.equal(e.scrolls.length,0);
 const queued=fixture(),q=queued.click();queued.time(650);queued.reply(q);queued.time(701);queued.flush();assert.equal(queued.scrolls.length,0);
 const bounded=fixture(),b=bounded.click();for(let n=0;n<4;n++){bounded.reply(b,'Reply '+n);bounded.flush()}assert.equal(bounded.scrolls.length,2);
 const visible=fixture(),v=visible.click();v.status.getBoundingClientRect=()=>({top:30,bottom:70,width:200,height:40});visible.reply(v);visible.flush();assert.equal(visible.scrolls.length,0);
});
for(const type of['pointerdown','touchmove','wheel','keydown','hashchange','popstate'])test(`user ${type} cancels even already queued correction`,()=>{
 const e=fixture(),c=e.click();e.reply(c);if(['hashchange','popstate'].includes(type))e.window.dispatchEvent({type});else e.document.body.dispatchEvent({type,key:'PageDown'});e.flush();assert.equal(e.scrolls.length,0);assert.equal(e.root.classList.contains('reader-feedback-visible'),false);
});
test('a newer card, foreign focus or changed fragment cannot revive old status; repeat begins a fresh bounded operation',()=>{
 const e=fixture(),a=e.click('a'),b=e.click('b');e.reply(a);e.flush();assert.equal(e.scrolls.length,0);e.reply(b);e.flush();assert.equal(e.scrolls.length,1);assert.equal(e.scrolls[0].node,b.status);
 const queued=fixture(),qa=queued.click('a');queued.reply(qa);queued.click('b');queued.flush();assert.equal(queued.scrolls.length,0);
 const foreign=fixture(),f=foreign.click();foreign.query('#foreign').dispatchEvent({type:'focusin'});foreign.reply(f);foreign.flush();assert.equal(foreign.scrolls.length,0);
 const repeat=fixture(),r=repeat.click();repeat.time(600);repeat.click();repeat.time(1200);repeat.reply(r);repeat.flush();assert.equal(repeat.scrolls.length,1);repeat.time(1301);repeat.reply(r);repeat.flush();assert.equal(repeat.scrolls.length,1);
});
test('only exact readonly fallback may restore its removed textarea to the originally focused own card',()=>{
 const e=fixture(),owner=e.card().card,c=e.click('a',owner),area=e.textarea(c);e.remove(area);owner.dispatchEvent({type:'focusin'});e.reply(c);e.flush();assert.equal(e.scrolls.length,1);assert.equal(e.document.activeElement,owner);
 const wrong=fixture(),wc=wrong.click('a',wrong.card().card),wa=wrong.textarea(wc,'A different payload');wrong.remove(wa);wc.card.dispatchEvent({type:'focusin'});wrong.reply(wc);wrong.flush();assert.equal(wrong.scrolls.length,0);
 const live=fixture(),lc=live.click('a',live.card().card);live.textarea(lc);lc.card.dispatchEvent({type:'focusin'});live.reply(lc);live.flush();assert.equal(live.scrolls.length,0);
 const unrelated=fixture(),uc=unrelated.click('a',unrelated.card().card),ua=unrelated.textarea(uc);unrelated.remove(ua);unrelated.query('#foreign').dispatchEvent({type:'focusin'});unrelated.reply(uc);unrelated.flush();assert.equal(unrelated.scrolls.length,0);
});
test('record without tabindex may retain only its original BODY focus after the proven fallback',()=>{
 const e=fixture(),c=e.click('record',e.document.body),area=e.textarea(c);e.remove(area);e.document.body.dispatchEvent({type:'focusin'});e.reply(c);e.flush();assert.equal(e.scrolls.length,1);assert.equal(e.document.activeElement,e.document.body);
 const noProof=fixture(),n=noProof.click('record',noProof.document.body);noProof.document.body.dispatchEvent({type:'focusin'});noProof.reply(n);noProof.flush();assert.equal(noProof.scrolls.length,0);
});
test('late response after input remains inert and exact article opt-in appears once on active 093',()=>{
 const e=fixture(),c=e.click();e.document.body.dispatchEvent({type:'touchmove'});e.time(400);e.reply(c);e.flush();assert.equal(e.scrolls.length,0);
 const page=fs.readFileSync(new URL('../ar/blog/how-to-remind-someone-they-owe-you-money-politely/index.html',import.meta.url),'utf8');const env=pageRuntime(page);assert.equal(env.document.querySelectorAll('[data-reader-ar-copy-feedback]').length,1);assert.equal(env.document.querySelectorAll('[data-copy-feedback]').length,11);assert.match(page,/<script src="\/scripts\/reader-repayment-message-ar\.js"><\/script>/);assert.doesNotMatch(page,/src="\/scripts\/reader-article-feedback\.js"/);
});
