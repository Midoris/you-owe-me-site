import {readStoreAgeParent} from './store-age-history.mjs';
import nativeFs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {normalizeReviewedSevenLocaleSource,sevenLocaleReview} from './reviewed-ja-es-localizations-20261226.mjs';
import {restoreReviewedSeoQueueSource} from './reviewed-seo-queue-20261226.mjs';
import {restoreReviewedContinuationSource} from './reviewed-seo-continuation-20261226.mjs';
const continuationLegacyPaths=new Set(["es/herramientas/calculadora-de-gastos-compartidos/index.html", "es/blog/como-pedir-que-te-devuelvan-dinero/index.html", "es/blog/como-llevar-el-control-de-quien-te-debe-dinero/index.html"]);

const root=path.resolve(fileURLToPath(new URL('../../',import.meta.url)));
function sourcePath(file){
 if(!(typeof file==='string'||file instanceof URL))return null;
 const pathname=file instanceof URL?fileURLToPath(file):path.resolve(file);
 const relative=path.relative(root,pathname).split(path.sep).join('/');
 return relative.startsWith('../')||path.isAbsolute(relative)?null:relative;
}
export function projectHistoricalRead(source,file,allowedPaths){
 const relative=sourcePath(file);
 if(relative&&allowedPaths.has(relative)&&continuationLegacyPaths.has(relative))source=restoreReviewedContinuationSource(source,relative);
 // The already explicit configuration opt-in keeps its immutable pre-seven
 // frame after the separately signed PT date-only infrastructure commit.
 if(relative==='content/site-locales.mjs'&&allowedPaths.has(relative))source=restoreReviewedSeoQueueSource(source,relative);
 return relative&&allowedPaths.has(relative)?normalizeReviewedSevenLocaleSource(source,relative):source;
}
// Explicit per-suite opt-in. Native fs stays imported in every historical suite;
// adding a future admission cannot expand one of these fixed path lists.
export function createHistoricalReader(paths,read=nativeFs.readFileSync){
 assert.ok(Array.isArray(paths));assert.equal(new Set(paths).size,paths.length);
 for(const file of paths)assert.ok(sevenLocaleReview[file],'explicit reviewed historical path: '+file);
 const allowedPaths=new Set(paths);
 return function readHistorical(file,...options){return projectHistoricalRead(read(file,...options),file,allowedPaths);};
}
// A native read from an explicit call-site file path, never from HTML identity.
// Runtime defaults use this; explicit mutated runtime inputs stay untouched.
export function readCurrentSource(file){
 assert.equal(typeof file,'string');assert.ok(file.endsWith('.html')&&!file.split('/').includes('..')&&!path.isAbsolute(file));
 return nativeFs.readFileSync(path.join(root,file),'utf8');
}

// Explicit opt-in for suites with frozen release assets. Functional tests
// continue to use readCurrentSource for the actual deployed markup.
export function createPreStoreAgeReader(paths){
 return createHistoricalReader(paths,readStoreAgeParent);
}
