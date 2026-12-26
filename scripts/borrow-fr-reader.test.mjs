import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["fr/blog/comment-demander-de-l-argent-a-un-ami/index.html"]);
import {normalizeReviewedFrTop10Source} from '../tests/helpers/reviewed-fr-top10.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
import {borrowFrReview as review,borrowFrFragments,normalizeReviewedBorrowFrReaderSource,assertReviewedBorrowFrReader,assertBorrowFrReaderSemantics} from '../tests/helpers/reviewed-borrow-fr-reader.mjs';
// Existing 101 guards assess the exact reviewed inverse; raw top10 guards live in fr-top10.test.mjs.
const read=file=>normalizeReviewedFrTop10Source(projectSeoQueue(readStoreAgeParent(new URL('../'+file,import.meta.url)),file),file);
const source=read(review.file).toString(),baseline=execFileSync('git',['show','9f9ffa29:'+review.file],{encoding:'utf8'});
const controller=read('scripts/borrow-fr.js').toString();
const fixture=JSON.parse(read('tests/fixtures/french-borrow-copy.json'));
const example={template:'fr_friend_borrow_sms_example',tone:'respectful',category:'friend_borrow',payload:'Salut Hugo, est-ce que tu pourrais me prêter 120 € pour réparer mon vélo ? Je te propose de te rembourser 40 € le 15 de chacun des trois prochains mois. Si ce n’est pas possible pour toi, je comprends.'};
const records=[example,...fixture.messages,{template:'fr_friend_borrow_record',tone:'clear',category:'record',payload:fixture.record}];
const select=id=>`[data-copy-template="${id}"]`;
const flush=async()=>{for(let i=0;i<20;i++)await Promise.resolve()};
function runtime(html=source,options={}){
  const env=pageRuntime(html,options);env.window.getSelection=()=>({removeAllRanges(){},addRange(){},toString:()=>env.selections.at(-1)?.textContent.trim()||''});env.run(controller);return env;
}

test('101 exact reversible fragments stay route/SHA bound, unique, idempotent and Buffer safe',()=>{
  assert.equal(normalizeReviewedBorrowFrReaderSource(source,review.file),baseline);
  assert.equal(normalizeReviewedBorrowFrReaderSource(Buffer.from(source),review.file).toString(),baseline);
  assert.equal(normalizeReviewedBorrowFrReaderSource(baseline,review.file),baseline);
  assert.equal(normalizeReviewedBorrowFrReaderSource(source,'unknown/'+review.file),source);
  let restored=source;
  for(const [current,prior] of borrowFrFragments){
    assert(current&&current.length<2500,'bounded fragment, never a document snapshot');
    assert.equal(restored.split(current).length,2);restored=restored.replace(current,()=>prior);
    for(const position of [0,Math.floor(current.length/2),current.length]){
      const changed=source.replace(current,()=>current.slice(0,position)+'UNREVIEWED101'+current.slice(position));
      assert.equal(normalizeReviewedBorrowFrReaderSource(changed,review.file),changed);
      assert.notEqual(changed,baseline);
    }
    const duplicate=source+current;assert.equal(normalizeReviewedBorrowFrReaderSource(duplicate,review.file),duplicate);
  }
  assert.equal(restored,baseline);
});

test('101 admitted inverse preserves all original copy data, metadata, links, table, handoff and controllers independently',()=>{
  const doc=assertReviewedBorrowFrReader(source,baseline,read);
  assert.equal(doc.querySelectorAll('[data-copy-template]').length,10);
  records.forEach(record=>{
    const button=doc.querySelector(select(record.template)),card=button.closest('.borrow-fr-card');
    assert.equal(card.querySelector('.template-card__message').textContent.trim(),record.payload);
    assert.equal(button.getAttribute('data-tone'),record.tone);
    assert.equal(button.getAttribute('data-category'),record.category);
  });
  assert.equal(controller,execFileSync('git',['show','9f9ffa29:scripts/borrow-fr.js'],{encoding:'utf8'}));
});

test('101 independent active guards reject every individual money, link, tracking, copy, schema, status and table mutation',()=>{
  const mutations=[];
  // Change each exact authored or active occurrence independently, including duplicate URLs/amounts.
  for(const expression of [/(?:href|src|data-copy-template|data-tone|data-category|data-template-id|data-track-location|data-cta-location|data-iphone-handoff-mode|data-iphone-handoff-replaces|data-reserve|content|lang|hreflang|headers|data-label|aria-label|aria-labelledby|aria-live|scope|role|datetime)="([^\"]+)"/g,/>((?:40|80|120) €)</g]){
    for(const match of source.matchAll(expression)){
      const offset=match.index+match[0].indexOf(match[1]);
      mutations.push({label:'individual '+match[0].slice(0,90),source:source.slice(0,offset)+'MUTATED101'+source.slice(offset+match[1].length)});
    }
  }
  for(const selector of ['title','h1','h2','h3','time']){
    const tag=new RegExp('<'+selector+'\\b[^>]*>([^<]+)','g');
    for(const match of source.matchAll(tag)){
      const offset=match.index+match[0].lastIndexOf(match[1]);mutations.push({label:selector+' text',source:source.slice(0,offset)+'MUTATED101'+source.slice(offset+match[1].length)});
    }
  }
  for(const token of ['class="bmfr-copy-action"','class="bmfr-feedback-measure"','class="bmfr-agreement-trail"','data-reader-borrow-message','aria-hidden="true" data-motion','<span hidden></span>']){
    const index=source.indexOf(token);assert.notEqual(index,-1,token);mutations.push({label:token,source:source.slice(0,index)+token.replace(/.$/,'X')+source.slice(index+token.length)});
  }
  for(const mutation of mutations){
    assert.throws(()=>assertBorrowFrReaderSemantics(mutation.source,baseline,read),undefined,mutation.label);
    assert.equal(normalizeReviewedBorrowFrReaderSource(mutation.source,review.file),mutation.source,mutation.label);
  }
  for(const [file] of Object.entries(review.assets))assert.throws(()=>assertReviewedBorrowFrReader(source,baseline,p=>p===file?Buffer.concat([read(p),Buffer.from('UNREVIEWED101')]):read(p)),undefined,file);
  assert.throws(()=>assertReviewedBorrowFrReader(source,baseline,p=>p===review.cssFile?Buffer.concat([read(p),Buffer.from('UNREVIEWED101')]):read(p)));
});

for(const mode of ['api','fallback','manual','terminal','pending'])test(`101 admitted inverse and9f execute all ten verbatim actions through ${mode}`,async()=>{
  for(const html of [baseline,source]){
    const env=runtime(html,{clipboardFails:mode!=='api'&&mode!=='pending',fallbackFails:mode==='manual'||mode==='terminal'});
    if(mode==='terminal')env.document.createRange=()=>{throw Error('Selection unavailable')};
    for(const record of records){
      const button=env.query(select(record.template)),status=button.closest('.borrow-fr-card').querySelector('[data-copy-status]');button.focus();const before=env.events.length;
      let release;if(mode==='pending')env.context.navigator.clipboard.writeText=text=>new Promise(resolve=>{release=()=>{env.copied.push(text);resolve()}});
      await env.click(select(record.template));
      if(mode==='pending'){assert.equal(button.getAttribute('aria-busy'),'true');await env.click(select(record.template));assert.equal(env.events.length,before);release();await flush()}
      assert.equal(button.hasAttribute('aria-busy'),false);
      if(['api','fallback','pending'].includes(mode)){
        assert.equal(env.copied.at(-1),record.payload);assert.equal(button.textContent,'Copié');assert.equal(status.textContent,record.category==='record'?'Modèle copié.':'Message copié. Vérifie les informations avant de l’envoyer.');
        assert.deepEqual(JSON.parse(JSON.stringify(env.events.at(-1))),{type:'youoweme:tool-template-copy',detail:{page:'fr_blog_demander_argent_ami',template_id:record.template,tone:record.tone,category:record.category}});
      }else if(mode==='manual'){
        assert.equal(button.textContent,'Texte sélectionné');assert.equal(status.textContent,'Le texte est sélectionné. Utilise la fonction de copie de ton appareil.');assert.equal(env.selections.at(-1).textContent.trim(),record.payload);assert.equal(env.events.length,before);
      }else{assert.equal(status.textContent,'La copie automatique a échoué. Sélectionne le texte et copie-le manuellement.');assert.equal(env.events.length,before)}
      env.timers.at(-1)();assert.equal(button.textContent,record.category==='record'?'Copier le modèle':record.template===example.template?'Copier l’exemple':'Copier le message');
    }
  }
});
