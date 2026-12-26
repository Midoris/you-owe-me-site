import {beforeSevenLocaleConfiguration as configuration} from './reviewed-ja-es-localizations-20261226.mjs';
import {renderLocaleHtml as currentHtml,renderLocaleDiscovery as currentDiscovery,syncSiteLocales as currentSync} from '../../scripts/sync-site-locales.mjs';

// Historical assertions keep the exact configuration frame they originally
// proved. The new owning suite checks the full current config and raw pages.
export const {arabicPages,arabicShared,completedCounterparts,frenchPages,frenchShared,germanAssetVersion,germanPages,germanShared,italianPages,italianShared,japanesePages,japaneseShared,koreanPages,koreanShared,localeAssetVersion,localeOrigin,localizedRegistryEntries,localizedSourceRoute,polishPages,polishShared,portuguesePages,portugueseShared,sharedAssetVersions,siteLocales,spanishAssetVersion,spanishPages,spanishShared,spanishVersionedAssets}=configuration;
const formerlyPlain=new Set([
 '/ja/blog/how-to-keep-track-of-who-owes-you-money/',
 '/ja/solutions/personal-loan-repayment-tracker/',
 '/ja/tools/split-expense-calculator/',
 '/es/blog/como-llevar-el-control-de-quien-te-debe-dinero/',
 '/es/soluciones/seguimiento-de-prestamos-personales/',
 '/es/herramientas/calculadora-de-gastos-compartidos/',
]);
export function renderLocaleHtml(html,englishRoute,lang,locales=siteLocales){
 // Execute the real current production renderer. Only the exact new disclosure
 // wrapper on these six old routes returns to its previously plain presentation.
 let result=currentHtml(html,englishRoute,lang,locales);
 // Old inputs still reference these retired assets and their release-specific cache versions.
 result=result.replace(/(\/scripts\/(?:sales|anniversary-announcement)\.js)\?v=[^"]+/g, (_,path)=>path+'?v='+sharedAssetVersions[path]);
 const locale=locales.find(l=>l.code===lang),route=completedCounterparts(englishRoute,locales).find(c=>c.code===lang)?.route;
 if(!formerlyPlain.has(route)||!locale)return result;
 const start='<nav class="'+locale.sectionClass+'" aria-label="'+locale.shared.sectionLabel+'">',offset=result.indexOf(start);
 if(offset<0||offset!==result.lastIndexOf(start))return result;
 const end=result.indexOf('</nav>',offset);if(end<0)return result;
 const nav=result.slice(offset,end+6),wrapper='<details class="site-'+(lang==='ja'?'japanese':'spanish')+'-disclosure"><summary>'+locale.shared.sectionLabel+'</summary>'+nav+'</details>';
 if(result.split(wrapper).length!==2)return result;
 return result.replace(wrapper,()=>nav);
}
export function renderLocaleDiscovery(discovery,locales=siteLocales){return currentDiscovery(discovery,locales);}
export function syncSiteLocales(rootDir,locales=siteLocales){return currentSync(rootDir,locales);}
