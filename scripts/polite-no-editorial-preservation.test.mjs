import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["blog/how-to-politely-say-no-when-people-ask-for-money/index.html"]);
import {inverse} from '../tests/helpers/reviewed-decline-top10.mjs';
import {normalizeReviewedShortRefusalReaderSource} from '../tests/helpers/reviewed-short-refusal-reader.mjs';
import {normalizeReviewedPoliteNoAcquisitionSource,normalizeReviewedConfrontEditorialSource} from '../tests/helpers/reviewed-language-copy.mjs';
import test from 'node:test';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {contentRegistry} from '../content/content-registry.mjs';
import {renderBestNextStep} from './best-next-step-component.mjs';
const base='2b00149fbccc6698d99cba7993043fbce0557e96',file='blog/how-to-politely-say-no-when-people-ask-for-money/index.html';
const read=f=>inverse(projectSeoQueue(readFileSync(new URL('../'+f,import.meta.url),'utf8'),f),f);
const old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8'});
const previous=old(file),current=normalizeReviewedPoliteNoAcquisitionSource(normalizeReviewedShortRefusalReaderSource(read(file),file),file),before=parseStaticPage(previous),after=parseStaticPage(current);
const attrs=n=>Object.fromEntries([...n.attributes]);
const normalized=s=>s.replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g,' ').trim();
const expectedTemplates=[
  [
    "simple-direct-no",
    "I'm sorry, but I'm not able to lend money."
  ],
  [
    "warm-clear-no",
    "I’m sorry you’re dealing with this, but I’m not able to help with money."
  ],
  [
    "friend-no",
    "I care about you, but I'm not comfortable lending money. I hope you understand."
  ],
  [
    "family-no",
    "I understand this is important, but I'm not able to lend money. I don't want to be unclear about that."
  ],
  [
    "repeat-asker-no",
    "I've realized I need to be more careful about lending money, so I'm not doing that anymore."
  ],
  [
    "pressure-no",
    "I hear you, but my answer is still no. I'm not able to lend money."
  ],
  [
    "alternative-help-no",
    "I'm not able to lend money, but I can help you think through other options."
  ],
  [
    "gift-instead-no",
    "I can't lend money, but I can give you $25 to help a little. You don't need to pay it back."
  ],
  [
    "polite-no-pushback-urgent",
    "I understand it is urgent, but I’m still not able to lend money."
  ],
  [
    "polite-no-pushback-tomorrow",
    "I understand, but I’m not comfortable lending money even short term."
  ],
  [
    "polite-no-pushback-disappointed",
    "I’m sorry this feels disappointing. I care about you, but I’m not able to help with money."
  ],
  [
    "polite-no-pushback-finances",
    "I’m not going to discuss my finances, but I’m not able to lend money."
  ],
  [
    "polite-no-pushback-once",
    "I understand, but I’m still not comfortable lending."
  ],
  [
    "polite-no-pushback-repeated",
    "I’ve decided I’m not lending money. My answer is still no."
  ],
  [
    "polite-no-template",
    "I’m sorry you’re dealing with this, but I’m not able to lend money. [Optional: add another kind of help you want to offer, or leave this out.]"
  ]
];
const expectedFaq=[
  [
    "What is the most polite way to say no when someone asks for money?",
    "A clear, respectful answer can be simple: “I’m sorry, but I’m not able to lend money.” Add empathy if you want to."
  ],
  [
    "Can you give examples for saying no when someone asks for money?",
    "Try: “I’m not able to lend money,” “I care about you, but I’m not comfortable lending,” or “I hear you, but my answer is still no.”"
  ],
  [
    "How do I say no to lending money without sounding rude?",
    "Acknowledge the request if you want to, then state your boundary without blame."
  ],
  [
    "What should I say when someone asks for money by text?",
    "Try: “I’m sorry, but I’m not able to lend money.” You can add “I hope you understand” if that feels right."
  ],
  [
    "How do I say no when someone asks to borrow money?",
    "Say what you’re comfortable with: “I care about you, but I’m not comfortable lending money.” You don’t have to give a detailed reason."
  ],
  [
    "How do I say no to my son or daughter asking for money?",
    "If it fits your relationship, try: “I love you, but I’m not able to lend or send money this time.”"
  ],
  [
    "How do I say no when a family member asks for money?",
    "Try: “I understand this is important, but I’m not able to lend money.” If they keep asking, you can repeat your answer."
  ],
  [
    "How do I say no to a friend who wants to borrow money?",
    "Try: “I care about you, but I’m not comfortable lending money.” It states your boundary without blaming your friend."
  ],
  [
    "Do I need to explain why I cannot lend money?",
    "No. You can give a reason if you want, but you don’t need to share your financial details."
  ],
  [
    "What should I say if they keep asking after I said no?",
    "Repeat the boundary: “I hear you, but my answer is still no. I’m not able to lend money.”"
  ],
  [
    "Is it better to give money as a gift instead of lending it?",
    "A gift is an option only if you want to give it without expecting repayment. You don’t have to offer one."
  ],
  [
    "What if I decide to lend money anyway?",
    "If you choose to help, agree whether it is a gift or a loan. For a loan, discuss the amount, repayment and how you’ll keep track."
  ]
];

test('polite refusal keeps search identity and full head except approved zoom, date, FAQ answers and stylesheet cache',()=>{
 for(const selector of ['title','h1','link[rel="canonical"]'])assert.equal(after.querySelector(selector).textContent,before.querySelector(selector).textContent);
 assert.deepEqual(attrs(after.querySelector('link[rel="canonical"]')),attrs(before.querySelector('link[rel="canonical"]')));
 assert.equal(after.querySelectorAll('link[rel="alternate"]').length,0);
 const script=/<script type="application\/ld\+json">([\s\S]*?)<\/script>/;
 const graph=h=>JSON.parse(h.match(script)[1]);let expected=graph(previous);expected['@graph'].find(n=>n['@type']==='BlogPosting').dateModified='2026-12-07';
 expected['@graph'].find(n=>n['@type']==='FAQPage').mainEntity.forEach((n,i)=>n.acceptedAnswer.text=expectedFaq[i][1]);assert.deepEqual(graph(current),expected);
 const head=h=>h.match(/<head>[\s\S]*?<\/head>/)[0].replace(script,'JSONLD');
 const expectedHead=head(previous).replace(', user-scalable=no','').replace('2026-10-25T00:00:00+07:00','2026-12-07T00:00:00+07:00').replace('polite-money-reminder-answer.css','polite-money-reminder-answer.css?v=editorial20261130-6');
 assert.equal(head(current),expectedHead);
});
test('all59 original anchors, every original ID and both Store actions preserve complete attributes',()=>{
 const values=d=>d.querySelectorAll('a[href]').map(n=>JSON.stringify(attrs(n)));const remaining=values(after);assert.equal(values(before).length,59);
 for(const value of values(before)){const i=remaining.indexOf(value);assert.notEqual(i,-1,value);remaining.splice(i,1);}
 for(const n of before.querySelectorAll('[id]'))assert.ok(after.querySelector('[id="'+n.id+'"]'),n.id);
 const ids=after.querySelectorAll('[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size);
 const stores=d=>d.querySelectorAll('a[href]').filter(n=>n.getAttribute('href').startsWith('https://apps.apple.com')).map(attrs);
 assert.equal(stores(after).length,2);assert.deepEqual(stores(after),stores(before));
});
test('all15 copy jobs keep IDs tone category controls and exact reviewed visible/copied text',()=>{
 assert.equal(after.querySelectorAll('[data-template-id]').length,15);
 for(const [id,message] of expectedTemplates){const selector='[data-template-id="'+id+'"]',n=after.querySelector(selector),b=before.querySelector(selector);assert.deepEqual(attrs(n),attrs(b),id);const text=n.querySelector('[data-template]');assert.equal(text.getAttribute('data-template'),message,id);assert.equal(normalized(text.textContent),normalized(message),id);const expectedButton=attrs(b.querySelector('button'));if(id==='warm-clear-no')expectedButton['aria-label']='Copy a reply declining financial help';assert.deepEqual(attrs(n.querySelector('button')),expectedButton,id);assert.equal(n.querySelector('[data-copy-feedback]').getAttribute('aria-live'),'polite');}
 assert.match(expectedTemplates.find(([id])=>id==='gift-instead-no')[1],/25/);
 assert.match(expectedTemplates.find(([id])=>id==='gift-instead-no')[1],/don't need to pay it back/);
 assert.match(expectedTemplates.find(([id])=>id==='polite-no-template')[1],/\[/);
});
test('twelve FAQ questions retain their intents and exact reviewed answers agree with visible schema',()=>{
 const now=after.querySelectorAll('.faq-list details'),was=before.querySelectorAll('.faq-list details');assert.equal(now.length,12);assert.deepEqual(now.map(n=>n.querySelector('summary').textContent),was.map(n=>n.querySelector('summary').textContent));
 assert.deepEqual(now.map(n=>[n.querySelector('summary').textContent,n.querySelector('p').textContent]),expectedFaq);
 const graph=JSON.parse(current.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];assert.deepEqual(graph.find(n=>n['@type']==='FAQPage').mainEntity.map(n=>[n.name,n.acceptedAnswer.text]),expectedFaq);
});
test('only shared copy cache changes in runtime dependencies; no importer or new tracking definitions enter',()=>{
 const normalize=n=>{const a=attrs(n);if(a.src==='/scripts/repayment-reminder-text-examples.js?v=editorial20261130-6')a.src='/scripts/repayment-reminder-text-examples.js';return a;};assert.deepEqual(after.querySelectorAll('script[src]').map(normalize),before.querySelectorAll('script[src]').map(attrs));
 assert.doesNotMatch(current,/data-loan-offer|loan-import-offer|data-track-event="(?:new_|polite_no_)/);
 assert.match(current,/<noscript>[\s\S]*?Select and copy a message manually\./);
 assert.ok(current.indexOf('id="pushback"')<current.indexOf('id="decision-map-title"'));
});
test('generated four-step boundary paths preserve full measured semantics with real destination context',()=>{
 const byUrl=new Map(contentRegistry.map(e=>[e.url,e])),entry=byUrl.get('/blog/how-to-politely-say-no-when-people-ask-for-money/');assert.equal(entry.updated,'2026-12-12');
 const block=h=>h.match(/<!-- best-next-step:start -->([\s\S]*?)<!-- best-next-step:end -->/)[1].trim();assert.equal(block(current),'<!-- Generated by scripts/build-best-next-steps.mjs. Edit content/content-registry.mjs instead. -->\n'+renderBestNextStep(entry,byUrl).trim());
 const steps=d=>d.querySelectorAll('.best-next-step__card').map(n=>{const a=attrs(n);delete a.class;return a;});assert.deepEqual(steps(after),steps(before));assert.equal(steps(after).length,4);assert.doesNotMatch(block(current),/data-destination-cluster="unknown"/);
 assert.match(read('sitemap.xml'),/<loc>https:\/\/you-owe-me.com\/blog\/how-to-politely-say-no-when-people-ask-for-money\/<\/loc>\s*<lastmod>2026-12-12<\/lastmod>/);
});

test('all new shared refusal CSS is appended under the English document class', () => {
  const css = normalizeReviewedConfrontEditorialSource(read('styles/polite-money-reminder-answer.css'),'styles/polite-money-reminder-answer.css'), previousCss = old('styles/polite-money-reminder-answer.css');
  assert.ok(css.startsWith(previousCss));
  const added = css.slice(previousCss.length).replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [...added.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  assert.ok(rules.length > 0);
  const selectors = text => {
    const result = []; let depth = 0, start = 0;
    for (let index = 0; index < text.length; index++) {
      const char = text[index];
      if (char === '(' || char === '[') depth++;
      if (char === ')' || char === ']') depth--;
      if (char === ',' && depth === 0) {result.push(text.slice(start, index)); start = index + 1;}
    }
    result.push(text.slice(start)); return result;
  };
  for (const rule of rules) for (const selector of selectors(rule[1])) assert.ok(selector.trim().startsWith('html.polite-no-editorial-document[lang="en"]'), selector);
});



test('the actual qualified refusal Store offer resolves its money-owed CPP and inline surface while help keeps its original route',()=>{
 const route='/blog/how-to-politely-say-no-when-people-ask-for-money/';
 const raw=parseStaticPage(normalizeReviewedShortRefusalReaderSource(read(file),file));
 const document={readyState:'loading',title:raw.querySelector('title').textContent,addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null};
 const window={location:{pathname:route,hostname:'localhost',origin:'http://localhost',href:'http://localhost'+route},navigator:{},addEventListener(){}};
 const context=vm.createContext({window,document,URL,Set,Map,console,localizedSourceRoute:()=>null,isSiteAnalyticsHost:()=>false,isProposalSenderPath:()=>false,bindProposalSenderAnalytics(){},bindIphoneHandoffAnalytics(){},FIREBASE_CONFIG:{},createAppStoreCtaViewTracker:()=>({register(){}})});
 const analytics=read('scripts/analytics.js').replace(/^import[\s\S]*?from ["'][^"']+["'];\n/gm,'');
 vm.runInContext(analytics+'\nglobalThis.api={getPageMetadata,getAppStoreEventPayload};',context);
 const plain=value=>JSON.parse(JSON.stringify(value));
 assert.deepEqual(plain(context.api.getPageMetadata()),{page_type:'blog',cluster:'temporary_financial_support',app_store_cpp:'temporary_support'});
 const stores=raw.querySelectorAll('a[href]').filter(n=>n.getAttribute('href').startsWith('https://apps.apple.com'));
 assert.equal(stores.length,3);
 const expectedKeys=['sale_active','sale_name','sale_id','source_page_path','page_title','cta_location','cta_surface','cta_cluster','app_store_cpp','app_store_intended_cpp','app_store_button_variant','link_url','app_store_destination_url','link_text'].sort();
 for(const [location,ppid,cpp]of [['polite_no_answer_final_app_store_cta','0ad25f49-9026-4d8b-99ea-9581a98702db','money_owed_followups'],['polite_no_answer_bridge_app_store','d845bed2-b88d-47a2-854a-9aa0c35eb049','temporary_support']]){
  const node=stores.find(n=>n.getAttribute('data-track-location')===location);assert.ok(node);
  const link={href:node.getAttribute('href'),target:node.getAttribute('target')||'',textContent:node.textContent,dataset:Object.fromEntries([...node.attributes].filter(([key])=>key.startsWith('data-')).map(([key,value])=>[key.slice(5).replace(/-([a-z])/g,(_,letter)=>letter.toUpperCase()),value])),getAttribute:name=>node.getAttribute(name),querySelector:selector=>node.querySelector(selector),closest:selector=>node.closest(selector)};
  const payload=plain(context.api.getAppStoreEventPayload(link));assert.deepEqual(Object.keys(payload).sort(),expectedKeys);
  assert.equal(new URL(payload.link_url).searchParams.get('ppid'),ppid);assert.equal(payload.app_store_cpp,cpp);assert.equal(payload.app_store_intended_cpp,cpp);
  assert.equal(payload.cta_location,location);assert.equal(payload.cta_surface,'inline');assert.equal(payload.cta_cluster,'temporary_financial_support');assert.equal(payload.source_page_path,route);assert.equal(payload.app_store_destination_url,link.href);
  assert.equal(new URL(payload.link_url).searchParams.get('ct'),'website_cta');assert.equal(new URL(payload.link_url).searchParams.get('pt'),'117888502');assert.equal(new URL(payload.link_url).searchParams.get('mt'),'8');
  if(location==='polite_no_answer_final_app_store_cta'){assert.equal(payload.app_store_button_variant,'app_store_badge');assert.equal(payload.link_text,'Download You Owe Me on the App Store for tracking money owed and repayments');assert.equal(node.closest('.lt-finalCta'),null);assert.ok(node.closest('.polite-no-balance-offer'));}
 }
});
