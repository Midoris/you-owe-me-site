import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["fr/blog/comment-demander-de-l-argent-a-un-ami/index.html"]);
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
import {frTop10Review,normalizeReviewedFrTop10Source as inverse} from '../tests/helpers/reviewed-fr-top10.mjs';
const file='fr/blog/comment-demander-de-l-argent-a-un-ami/index.html',cssFile='styles/reader-borrow-message-fr.css',jsFile='scripts/borrow-fr.js';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),rawCurrent=read(file),source=projectSeoQueue(rawCurrent,file),controller=read(jsFile),css=read(cssFile);
const prior=inverse(source,file),p=parseStaticPage(prior),hash=s=>createHash('sha256').update(s).digest('hex');
const fixture=JSON.parse(read('tests/fixtures/french-borrow-copy.json'));
const sms='Salut Hugo, tu pourrais me prêter 120 € pour réparer mon vélo ? Je peux te rendre 40 € par mois, le 15, pendant trois mois. Je comprends si tu ne peux pas.';
const statusSuccess='Vérifie le prénom, la somme et les dates avant l’envoi.';
const example={template:'fr_friend_borrow_sms_example',tone:'respectful',category:'friend_borrow',payload:sms};
const records=[example,...fixture.messages,{template:'fr_friend_borrow_record',tone:'clear',category:'record',payload:fixture.record}];
const select=id=>`[data-copy-template="${id}"]`,attrs=n=>Object.fromEntries([...n.attributes]);
const snapshot=n=>({tag:n.tagName,attrs:attrs(n),text:n.tagName==='#text'?n.textContent:undefined,children:n.children.map(snapshot)});
const flush=async()=>{for(let i=0;i<20;i++)await Promise.resolve()};
function assertCurrent(html){
 const d=parseStaticPage(html);
 assert.equal(html.slice(0,html.indexOf('<body')),prior.slice(0,prior.indexOf('<body')),'all metadata, schema and head links');
 assert.deepEqual(attrs(d.querySelector('body')),attrs(p.querySelector('body')));
 for(const name of ['href','src','data-copy-template','data-tone','data-category','data-template-id','data-track-location','data-cta-location','data-iphone-handoff-mode','data-iphone-handoff-replaces','data-reserve','content','lang','hreflang','headers','data-label','aria-label','aria-labelledby','aria-live','scope','role','datetime']){const values=doc=>doc.querySelectorAll('['+name+']').map(n=>n.getAttribute(name)).sort();const expected=values(p).map(v=>name==='aria-label'&&v==='Télécharger dans l’App Store'?'Télécharger You Owe Me dans l’App Store':name==='aria-label'&&v==='Scannez avec votre iPhone ou iPad'?'Scanne avec ton iPhone ou ton iPad':v);if(name==='data-reserve'){const i=expected.indexOf('Message copié. Vérifie les informations avant de l’envoyer.');assert.notEqual(i,-1);expected[i]=statusSuccess}assert.deepEqual(values(d),expected.sort(),'all '+name+' attributes')}
 for(const sel of ['#nav','h1','#messages','#avant','#accord','table','.borrow-fr-faq','[data-module="best-next-step"]','.borrow-fr-byline','.site-french-disclosure','.borrow-fr-breadcrumb','#copyright'])assert.deepEqual(snapshot(d.querySelector(sel)),snapshot(p.querySelector(sel)),sel);
 assert.deepEqual(snapshot(d.querySelector('#app .borrow-fr-feature-grid')),snapshot(p.querySelector('#app .borrow-fr-feature-grid')),'three existing feature explanations');
 assert.equal(d.querySelector('.borrow-fr-eyebrow'),null);
 assert.equal(d.querySelector('.borrow-fr-lead').textContent,'Dis combien il te faut, pourquoi et quand tu pourras rembourser. Laisse ton ami libre de dire non.');
 assert.equal(d.querySelector('#message-preview-title').textContent,'Un SMS à adapter');
 assert.equal(d.querySelector('.borrow-fr-sms-example blockquote').textContent,sms);
 assert.equal(d.querySelector('.borrow-fr-sms-example .bmfr-date-mark').textContent,'40 € par mois');
 assert.equal(d.querySelector('.borrow-fr-sms-example').querySelectorAll('.bmfr-date-mark').length,1);
 assert.equal(d.querySelector('.borrow-fr-sms-example [data-reserve]').getAttribute('data-reserve'),statusSuccess);
 assert.equal(d.querySelector('.borrow-fr-repayment-jump a').textContent,'Tu veux récupérer ton argent ?');
 assert.equal(d.querySelector('.borrow-fr-app-jump').textContent,'Suivre tes remboursements après le prêt');
 assert.equal(d.querySelector('.borrow-fr-app-jump a').getAttribute('href'),'#app');
 assert.equal(d.querySelector('#exemple').children.find(n=>n.tagName==='p').textContent,'Hugo prête 120 € à Emma. Ils prévoient trois versements de 40 €. Après le premier, Emma doit encore 80 €.');
 assert.equal(d.querySelector('#exemple').children.filter(n=>n.tagName==='p').at(-1).textContent,'Seuls les versements effectués réduisent le solde.');
 const app=d.querySelector('#app');assert.equal(app.getAttribute('aria-labelledby'),'app-title');
 assert.equal(app.querySelectorAll('h2').length,1);assert.equal(app.querySelector('#app-title').textContent,'Combien te reste-t-il à rembourser ?');
 assert.equal(app.querySelector('.borrow-fr-handoff-copy').children.find(n=>n.tagName==='p').textContent,'Dans You Owe Me, note les 120 € reçus, puis les 40 € rendus. Tu verras les 80 € restants et tu pourras programmer un rappel pour le 15.');
 assert.equal(app.querySelector('.borrow-fr-handoff-copy').children.filter(n=>n.tagName==='p')[1].textContent,'Ton ami n’a pas besoin de l’app. Elle ne prête pas d’argent et ne fait pas de virements.');
 assert.equal(app.querySelector('.borrow-fr-guide a').textContent,'Voir comment suivre un prêt');
 assert.equal(app.querySelector('.borrow-fr-handoff h3'),null);const appLinks=app.querySelectorAll('a');assert(appLinks.indexOf(app.querySelector('#fr-borrow-app-download'))<appLinks.indexOf(app.querySelector('.borrow-fr-guide a')),'Store precedes guide in DOM and focus order');
 const links=d.querySelectorAll('a').map(attrs),beforeLinks=p.querySelectorAll('a').map(attrs);
 beforeLinks.find(a=>a.id==='fr-borrow-app-download')['aria-label']='Télécharger You Owe Me dans l’App Store';
 // The existing secondary solution link moves into the copy column; every destination and attribute is retained.
 assert.deepEqual(links.map(x=>JSON.stringify(x)).sort(),beforeLinks.map(x=>JSON.stringify(x)).sort());
 assert.deepEqual(snapshot(d.querySelector('[data-app-language-support-anchor]')),snapshot(p.querySelector('[data-app-language-support-anchor]')));
 assert.deepEqual(snapshot(d.querySelector('noscript')),snapshot(p.querySelector('noscript')),'language support no-JS fallback');
 const handoff=d.querySelector('[data-iphone-handoff]'),handoffBefore=attrs(p.querySelector('[data-iphone-handoff]'));handoffBefore['aria-label']='Scanne avec ton iPhone ou ton iPad';assert.deepEqual(attrs(handoff),handoffBefore);
 assert.equal(handoff.querySelector('[data-iphone-handoff-instruction]').textContent,'Scanne avec ton iPhone ou ton iPad');
 assert.equal(handoff.querySelector('.iphone-handoff__fallback').textContent,'Ouvrir dans l’App Store');
 assert.deepEqual(d.querySelectorAll('img').map(attrs),p.querySelectorAll('img').map(attrs),'official badge and QR bytes/dimensions unchanged');
 const scripts=s=>[...s.matchAll(/<script\b([^>]*\bsrc="[^"]+"[^>]*)>/g)].map(m=>m[1]);const scriptsBefore=scripts(prior).map(a=>a.replace('/scripts/borrow-fr.js?v=borrowfr20261212-1','/scripts/borrow-fr.js?v=borrowfr-top10-20261226-1'));assert.deepEqual(scripts(html),scriptsBefore);
 const ids=d.querySelectorAll('[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size);assert.deepEqual(ids.slice().sort(),p.querySelectorAll('[id]').map(n=>n.id).sort());
 for(const record of records){const button=d.querySelector(select(record.template)),card=button.closest('.borrow-fr-card');assert.equal(card.querySelector('.template-card__message').textContent.trim(),record.payload);assert.equal(button.getAttribute('data-tone'),record.tone);assert.equal(button.getAttribute('data-category'),record.category);assert.equal(card.querySelector('[data-copy-status]').getAttribute('aria-live'),'polite');assert.ok(button.hasAttribute('hidden'));assert.deepEqual(attrs(button),attrs(p.querySelector(select(record.template))));assert.equal(card.querySelector('[data-copy-hint]').textContent,p.querySelector(select(record.template)).closest('.borrow-fr-card').querySelector('[data-copy-hint]').textContent)}
 return d;
}
function runtime(options={}){const e=pageRuntime(rawCurrent,options);e.window.getSelection=()=>({removeAllRanges(){},addRange(){},toString:()=>e.selections.at(-1)?.textContent.trim()||''});e.run(controller);return e;}

test('FR top10 exact route and two asset inverses are bounded, unique, Buffer safe, idempotent and fail closed',()=>{
 assert.equal(hash(prior),frTop10Review[file].before);
 for(const[f,r]of Object.entries(frTop10Review)){const raw=projectSeoQueue(read(f),f),before=inverse(raw,f);assert.equal(hash(raw),r.after);assert.equal(hash(before),r.before);assert.equal(inverse(Buffer.from(raw),f).toString(),before);assert.equal(inverse(before,f),before);assert.equal(inverse(inverse(raw,f),f),before);assert.equal(inverse(raw,'unknown/'+f),raw);
  let restored=raw;for(const[now,was]of r.pairs){assert(now&&now.length<6500);assert.notEqual(now,was);assert.equal(restored.split(now).length,2);restored=restored.replace(now,()=>was);for(const i of[0,Math.floor(now.length/2),now.length]){const changed=raw.replace(now,()=>now.slice(0,i)+'UNREVIEWED'+now.slice(i));assert.equal(inverse(changed,f),changed)}const duplicate=raw+now;assert.equal(inverse(duplicate,f),duplicate)}assert.equal(restored,before);
 }
});
test('FR top10 raw semantic guard keeps authored copy, SEO, useful content, links, locale, native disclosures and events',()=>{assertCurrent(source)});
test('FR top10 independent semantic checks reject individual metadata, destination, tracking, amount, status, copy and layout-association mutations',()=>{
 assertCurrent(source);const changes=[];for(const match of source.matchAll(/(?:href|src|data-copy-template|data-tone|data-category|data-template-id|data-track-location|data-cta-location|data-iphone-handoff-mode|data-iphone-handoff-replaces|data-reserve|content|lang|hreflang|headers|data-label|aria-label|aria-labelledby|aria-live|scope|role|datetime)="([^\"]+)"/g)){const i=match.index+match[0].indexOf(match[1]);changes.push(source.slice(0,i)+'MUTATED'+source.slice(i+match[1].length))}
 for(const token of ['Salut Hugo, tu pourrais me prêter','reste-t-il','Tu veux récupérer ton argent ?','<span class="bmfr-date-mark" data-motion>40 € par mois</span>','Suivre tes remboursements après le prêt']){assert(source.includes(token));changes.push(source.replace(token,token+'MUTATED'))}
 for(const [i,changed]of changes.entries()){let pos=0;while(pos<source.length&&source[pos]===changed[pos])pos++;assert.throws(()=>assertCurrent(changed),undefined,'mutation '+i+' '+source.slice(Math.max(0,pos-55),pos+75))}assert(changes.length>200);
});
for(const mode of ['api','fallback','manual','terminal','pending','clipboard-getter','method-getter'])test(`FR top10 actual raw ten controls preserve payload and private event/focus boundaries through ${mode}`,async()=>{
 const e=runtime({clipboardFails:!['api','pending'].includes(mode),fallbackFails:['manual','terminal'].includes(mode)});
 if(mode==='terminal')e.document.createRange=()=>{throw Error('Unavailable selection')};if(mode==='clipboard-getter')Object.defineProperty(e.context.navigator,'clipboard',{get(){throw Error('Denied getter')}});if(mode==='method-getter')Object.defineProperty(e.context.navigator.clipboard,'writeText',{get(){throw Error('Denied method')}});
 for(const record of records){const button=e.query(select(record.template)),status=button.closest('.borrow-fr-card').querySelector('[data-copy-status]'),count=e.events.length;button.focus();let release;if(mode==='pending')e.context.navigator.clipboard.writeText=text=>new Promise(resolve=>{release=()=>{e.copied.push(text);resolve()}});await e.click(select(record.template));if(mode==='pending'){assert.equal(button.getAttribute('aria-busy'),'true');await e.click(select(record.template));assert.equal(e.events.length,count);release();await flush()}
 assert.equal(button.hasAttribute('aria-busy'),false);assert.equal(e.document.activeElement,button);assert.equal(e.document.querySelectorAll('textarea').length,0);
 if(!['manual','terminal'].includes(mode)){assert.equal(e.copied.at(-1),record.payload);assert.equal(button.textContent,'Copié');assert.equal(status.textContent,record.category==='record'?'Modèle copié.':record.template===example.template?statusSuccess:'Message copié. Vérifie les informations avant de l’envoyer.');assert.equal(e.events.length,count+1);assert.deepEqual(JSON.parse(JSON.stringify(e.events.at(-1))),{type:'youoweme:tool-template-copy',detail:{page:'fr_blog_demander_argent_ami',template_id:record.template,tone:record.tone,category:record.category}})}else{assert.equal(e.events.length,count);assert.equal(status.textContent,mode==='manual'?'Le texte est sélectionné. Utilise la fonction de copie de ton appareil.':'La copie automatique a échoué. Sélectionne le texte et copie-le manuellement.');if(mode==='manual')assert.equal(e.selections.at(-1).textContent.trim(),record.payload)}
 e.timers.at(-1)();assert.equal(button.textContent,record.category==='record'?'Copier le modèle':record.template===example.template?'Copier l’exemple':'Copier le message');
 }
});
test('FR top10 page-only JS change affects exactly example success and keeps all other controller bytes',()=>{
 const before=inverse(controller,jsFile);assert.equal(controller.replace('status.textContent = record ? "Modèle copié." : button.dataset.copyTemplate === "fr_friend_borrow_sms_example" ? "Vérifie le prénom, la somme et les dates avant l’envoi." : "Message copié. Vérifie les informations avant de l’envoyer.";','status.textContent = record ? "Modèle copié." : "Message copié. Vérifie les informations avant de l’envoyer.";'),before);
});
test('FR top10 compact CSS keeps 145px QR, scoped one-column fallback, manual copying and motion safety',()=>{
 for(const rule of ['grid-template-columns:minmax(0,1fr) 360px','width:145px;height:145px','font-size:17px;line-height:1.6;margin-top:14px','margin-top:20px;padding:23px','background:none;border:0;border-radius:0;box-shadow:none;padding:0','app-language-support__icon{display:none}','@media(prefers-reduced-motion:reduce),print','@media(scripting:none)','animation-play-state:paused'])assert(css.includes(rule),rule);
 assert.doesNotMatch(css,/\[data-copy-status\]:empty\)\{display:none/);assert.doesNotMatch(css,/overflow-x\s*:\s*hidden|@import|https?:\/\//);
});
