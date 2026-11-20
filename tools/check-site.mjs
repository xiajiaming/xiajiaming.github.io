import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const core = fs.readFileSync(path.join(root, 'assets/i18n-core.js'), 'utf8');
const languages = process.argv.length > 2 ? process.argv.slice(2) : ['zh-TW', 'en', 'es', 'ru', 'ja', 'ko', 'fr', 'de', 'pt'];
const files = dir => fs.readdirSync(dir, {withFileTypes:true}).flatMap(e =>
  e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]);
const scripts = files(path.join(root, 'assets')).filter(f => f.endsWith('.js'));
for (const file of scripts) new vm.Script(fs.readFileSync(file, 'utf8'), {filename:file});
for (const file of [path.join(root, 'index.html'), ...files(path.join(root, 'guides'))]) {
  const html = fs.readFileSync(file, 'utf8');
  for (const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) {
    if (match[1].trim()) new vm.Script(match[1], {filename:file});
  }
}

function runtime({stem, failure, delays={}, search=''} = {}) {
  const stored = new Map(), attempts = new Map(), elements = new Map();
  let onReady;
  const ctx = {
    window: stem ? {AI_GUIDE_FILE:stem} : {},
    document: {
      readyState:'loading', documentElement:{dataset:{}},
      currentScript:{src:'https://example.test/assets/i18n-core.js'},
      addEventListener(name, callback){if(name === 'DOMContentLoaded') onReady=callback;}, querySelector(){return null}, querySelectorAll(){return []},
      getElementById(id){return elements.get(id) || null},
      createElement(){return {dataset:{},setAttribute(){},remove(){}}},
      head:{appendChild(script){
        const url = new URL(script.src);
        attempts.set(url.pathname, (attempts.get(url.pathname) || 0) + 1);
        setTimeout(() => {
          if (failure?.(url.pathname, attempts.get(url.pathname))) {script.onerror(); return;}
          try {vm.runInContext(fs.readFileSync(path.join(root, url.pathname), 'utf8'), ctx); script.onload();}
          catch {script.onerror();}
        }, delays[url.pathname] || 0);
      }}
    },
    location:{search,href:'https://example.test/'+search}, URL, URLSearchParams,
    history:{replaceState(state,title,url){const value=new URL(url,ctx.location.href);ctx.location.href=value.href;ctx.location.search=value.search;}},
    localStorage:{getItem:k => stored.get(k) || null, setItem:(k,v) => stored.set(k,v)}
  };
  vm.createContext(ctx); vm.runInContext(core, ctx);
  return {ctx, api:ctx.window.PGI18N, stored, attempts, fireReady:()=>onReady?.()};
}

const startup = runtime();
let initialRefresh = 0;
startup.ctx.window.__pgApplyIndexLang = () => initialRefresh++;
startup.fireReady();
await startup.api.ready();
assert.equal(initialRefresh, 1, 'Default Chinese must refresh dynamic labels after startup');

// Failed downloads must preserve the active language and permit another attempt.
const retry = runtime({stem:'28-google-account', failure:(url,n) => url.includes('/guides/') && n === 1});
assert.equal(await retry.api.setLang('en'), false);
assert.equal(retry.api.getLang(), 'zh-CN');
assert.equal(retry.stored.has('pg-lang'), false);
assert.equal(await retry.api.setLang('en'), true);
assert.equal(retry.ctx.document.documentElement.lang, 'en');
assert.equal(retry.stored.get('pg-lang'), 'en');
assert.equal(retry.attempts.get('/assets/i18n/guides/28-google-account/en.js'), 2);
await retry.api.setLang('zh-CN');
assert.equal(retry.api.tUI('guide.copy'), '复制');

// A slower previous choice must not override a newer language selection.
const race = runtime({delays:{'/assets/i18n/ui/en.js':30}});
await Promise.all([race.api.setLang('en'), race.api.setLang('es')]);
assert.equal(race.api.getLang(), 'es');
const permalink = runtime({search:'?lang=en'});
assert.equal(await permalink.api.setLang('es'), true);
assert.equal(new URL(permalink.ctx.location.href).searchParams.get('lang'), 'es');

const r = runtime();
const skipped = new Set(['slug','category','storageKey','index','key','id','value','icon','url','src',
  'next','kind','lang','pattern','layout','homeHref','href','filename','type','purpose','deniedStorageKey',
  'legacyStepIds','legacyStorageKeys','legacyStepMap','entryAnswers','seeAlsoPosition','noteTone','wait',
  'version','progressVersion','ephemeralInputs','allowDirectNavigation','stop','sensitive','numeric',
  'optional','stage','phase','routes','os','width','height']);
const units = new Set(Object.values(JSON.parse(fs.readFileSync(path.join(root,'tools/i18n/source/all_units.json')))));
let objectChecks = 0;
function compare(a,b,key='',parent='',dictionary) {
  assert.equal(typeof b, typeof a);
  if (typeof a === 'function') {
    if (key === 'images') for (const answers of [{},{3:'private'},{3:'dedicated'}]) compare(a(answers),b(answers),'','images',dictionary);
    else assert.equal(a,b);
  } else if (typeof a === 'string') {
    if (skipped.has(key) || key === 'code' || key === 'text' && parent === 'code') assert.equal(b,a);
    else if (units.has(a)) assert.ok(Object.hasOwn(dictionary,a), `Runtime string missing: ${a}`);
  } else if (Array.isArray(a)) {
    assert.equal(a.length,b.length); a.forEach((v,i)=>compare(v,b[i],'',key,dictionary));
  } else if (a && typeof a === 'object') {
    assert.deepEqual(Object.keys(a),Object.keys(b));
    for (const k of Object.keys(a)) compare(a[k],b[k],k,key,dictionary);
  } else assert.equal(a,b);
}
for (const file of fs.readdirSync(path.join(root,'guides')).filter(f=>f.endsWith('.html'))) {
  const stem = file.slice(0,-5), html = fs.readFileSync(path.join(root,'guides',file),'utf8');
  const match = html.match(/window\.AI_GUIDE\s*=\s*([\s\S]*?)<\/script>/);
  vm.runInContext('window.AI_GUIDE = '+match[1],r.ctx);
  const original = r.ctx.window.AI_GUIDE;
  for (const lang of languages) {
    vm.runInContext(fs.readFileSync(path.join(root,'assets/i18n/guides',stem,lang+'.js'),'utf8'),r.ctx);
    const translated = r.api.translateGuide(original,stem,lang);
    compare(original,translated,'','',r.ctx.window.__PG_I18N_GUIDES[stem][lang]); objectChecks++;
  }
}
console.log(`PASS: ${scripts.length} JS files; all inline scripts; ${objectChecks} translated guide objects; download retry and language races.`);
