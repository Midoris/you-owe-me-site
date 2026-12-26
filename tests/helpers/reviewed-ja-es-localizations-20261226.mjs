import {beforeStoreAge} from './store-age-history.mjs';
import {beforeHomeRefresh} from './home-locales-history.mjs';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {createSeoQueueHistoricalProjection} from './reviewed-seo-queue-20261226.mjs';
const projectSeoDates=createSeoQueueHistoricalProjection(['content/site-locales.mjs']);

// Exact outer inverse for the seven reviewed JA/ES additions and their owned
// discovery integration. Existing historical inverses and their SHAs stay intact.
export const sevenLocaleReview=Object.freeze(JSON.parse(readFileSync(new URL('../fixtures/ja-es-localizations-20261226-reviewed.json',import.meta.url),'utf8')));
const hash=value=>createHash('sha256').update(value).digest('hex');
export function normalizeReviewedSevenLocaleSource(source,file){
 source=beforeStoreAge(source,file);
 if(file==='ja/index.html'||file==='es/index.html')source=beforeHomeRefresh(source,file);
 const entry=sevenLocaleReview[file];if(!entry||hash(source)!==entry.after)return source;
 const buffer=Buffer.isBuffer(source);let restored=source.toString('utf8');
 for(const[now,was]of entry.pairs){if(!now||now===source||restored.split(now).length!==2)return source;restored=restored.replace(now,()=>was);}
 if(hash(restored)!==entry.before)return source;return buffer?Buffer.from(restored):restored;
}
const current=projectSeoDates(readFileSync(new URL('../../content/site-locales.mjs',import.meta.url),'utf8'),'content/site-locales.mjs');
const prior=normalizeReviewedSevenLocaleSource(current,'content/site-locales.mjs');
assert.equal(hash(prior),sevenLocaleReview['content/site-locales.mjs'].before,'exact pre-seven-localization configuration');
export const beforeSevenLocaleConfiguration=await import('data:text/javascript;base64,'+Buffer.from(prior).toString('base64'));
