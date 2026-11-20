/* Plus Guide · G 风格向导引擎 (Material 3 + 10-Language i18n)
 * 内容来自 window.AI_GUIDE；兼容旧向导的路由、参数、访问确认和本地进度。
 */
(function () {
  'use strict';
  const ORIG_GUIDE = window.AI_GUIDE;
  const FILE_STEM = window.AI_GUIDE_FILE || '';
  const slug = window.AI_GUIDE_SLUG || (ORIG_GUIDE && ORIG_GUIDE.slug) || '';
  const STORAGE_KEY = (ORIG_GUIDE && ORIG_GUIDE.storageKey) || 'aiGuideStateV1::' + slug;
  const $ = id => document.getElementById(id);
  const t = (key, params) => (window.PGI18N ? window.PGI18N.tUI(key, params) : key);

  const ICONS = {
    book: '<path d="M12 5v16m0-16C9 2 5 3 3 4v15c3-1 6-1 9 2 3-3 6-3 9-2V4c-2-1-6-2-9 1Z"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    circleCheck: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
    globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    cloud: '<path d="M7 18a4 4 0 0 1-.4-8A5.5 5.5 0 0 1 17 9.4 3.8 3.8 0 0 1 17 18Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M10 3v3m4-3v3m-4 12v3m4-3v3M3 10h3m-3 4h3m12-4h3m-3 4h3"/>',
    terminal: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3m6 0h4"/>',
    spark: '<path d="M12 3v6m0 6v6M3 12h6m6 0h6"/><circle cx="12" cy="12" r="2.5"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    back: '<path d="M19 12H5m5-5-5 5 5 5"/>',
    external: '<path d="M14 3h7v7m0-7L10 14M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/>',
    warn: '<path d="M12 4 2.8 20h18.4L12 4Z"/><path d="M12 10v5m0 3v.1"/>',
    tip: '<path d="M9 18h6m-5 3h4M8 14a6 6 0 1 1 8 0c-1 .8-1 1.5-1 2H9c0-.5 0-1.2-1-2Z"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M15 5v-.5A2.5 2.5 0 0 0 12.5 2h-8A2.5 2.5 0 0 0 2 4.5v8A2.5 2.5 0 0 0 4.5 15H5"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    cursor: '<path d="m5 3 5 17 3-7 7-3L5 3Z"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h3"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    zoom: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8 2 2-2 2 2 2-2 2-2-2-3 3"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>'
  };
  const icon = name => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.spark}</svg>`;
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const record = v => v && typeof v === 'object' && !Array.isArray(v);

  if (!ORIG_GUIDE || !Array.isArray(ORIG_GUIDE.steps) || !ORIG_GUIDE.steps.length) {
    $('step').innerHTML = `<h1 id="stepTitle" tabindex="-1">${esc(t('guide.load_err_title'))}</h1><p class="intro">${esc(t('guide.load_err_desc'))}</p>`;
    return;
  }

  let guide = ORIG_GUIDE;
  let steps = guide.steps;
  let phases = guide.phases || [{ title: t('guide.phase_default') }];
  let inputs = guide.inputs || [];

  const validIndex = i => Number.isInteger(i) && i >= 0 && i < steps.length;
  const isDone = s => s && s.kind === 'done';
  let storageOk = true;
  let accessReady = false;
  const state = load();
  let current = validIndex(state.current) ? state.current : 0;
  let hist = state.history || [];

  function syncTranslatedGuide() {
    const lang = window.PGI18N ? window.PGI18N.getLang() : 'zh-CN';
    guide = window.PGI18N ? window.PGI18N.translateGuide(ORIG_GUIDE, FILE_STEM, lang) : ORIG_GUIDE;
    steps = guide.steps;
    phases = guide.phases || [{ title: t('guide.phase_default') }];
    inputs = guide.inputs || [];
    syncChrome();
  }

  /* ---------- 状态与旧版进度 ---------- */
  function migrateIndices(value) {
    if (!Number.isInteger(ORIG_GUIDE.progressVersion) || !Array.isArray(ORIG_GUIDE.legacyStepMap) || value.progressVersion != null) return value;
    const mappedIndex = index => Number.isInteger(index) ? ORIG_GUIDE.legacyStepMap[index] : undefined;
    const mappedRecord = r => Object.fromEntries(Object.entries(record(r) ? r : {}).map(([index, item]) => [mappedIndex(Number(index)), item]).filter(([index]) => Number.isInteger(index)));
    const legacyHistory = Array.isArray(value.history) ? value.history : [];
    const hadRoute = [value.current, ...legacyHistory, ...Object.keys(record(value.done) ? value.done : {}).map(Number)].some(index => Number.isInteger(index) && index > 0);
    const mappedHistory = legacyHistory.map(mappedIndex).filter(Number.isInteger);
    const legacyAnswers = hadRoute ? ORIG_GUIDE.legacyAnswers || {} : {};
    const mappedDone = mappedRecord(value.done);
    Object.keys(legacyAnswers).map(Number).forEach(index => {
      const position = mappedHistory.findIndex(visited => visited > index);
      if (mappedIndex(value.current) > index && !mappedHistory.includes(index)) mappedHistory.splice(position >= 0 ? position : mappedHistory.length, 0, index);
      mappedDone[index] = true;
    });
    return { ...value, current: mappedIndex(value.current), history: mappedHistory, done: mappedDone, checks: mappedRecord(value.checks), ticks: mappedRecord(value.ticks), answers: { ...mappedRecord(value.answers), ...legacyAnswers } };
  }
  function sanitize(value) {
    const clean = { values: {}, done: {}, checks: {}, answers: {}, ticks: {}, history: [] };
    if (!record(value)) return clean;
    if (!ORIG_GUIDE.ephemeralInputs && record(value.values)) (ORIG_GUIDE.inputs || []).forEach(f => {
      if (typeof value.values[f.key] === 'string') clean.values[f.key] = value.values[f.key].slice(0, 300);
    });
    ORIG_GUIDE.steps.forEach((s, i) => {
      if (record(value.done) && value.done[i] === true) clean.done[i] = true;
      if (Array.isArray(s.checks) && record(value.checks) && Array.isArray(value.checks[i])) clean.checks[i] = s.checks.map((_, k) => value.checks[i][k] === true);
      if (Array.isArray(s.bullets) && record(value.ticks) && Array.isArray(value.ticks[i])) clean.ticks[i] = s.bullets.map((_, k) => value.ticks[i][k] === true);
      if (s.kind === 'choice' && record(value.answers) && (s.choices || []).some(ch => ch.value === value.answers[i])) clean.answers[i] = value.answers[i];
    });
    if (Number.isInteger(value.current) && value.current >= 0 && value.current < ORIG_GUIDE.steps.length) clean.current = value.current;
    if (Array.isArray(value.history)) clean.history = value.history.filter(i => Number.isInteger(i) && i >= 0 && i < ORIG_GUIDE.steps.length);
    return clean;
  }
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null && Array.isArray(ORIG_GUIDE.legacyStorageKeys)) {
        for (const key of ORIG_GUIDE.legacyStorageKeys) {
          if (typeof key !== 'string' || key === STORAGE_KEY) continue;
          const old = localStorage.getItem(key);
          if (old === null) continue;
          try {
            const value = JSON.parse(old);
            const migrated = typeof ORIG_GUIDE.migrateProgress === 'function' ? ORIG_GUIDE.migrateProgress(value, key) : value;
            if (record(migrated)) return sanitize(migrated);
          } catch {}
        }
      }
      const value = JSON.parse(raw || '{}');
      return sanitize(record(value) ? migrateIndices(value) : value);
    } catch (e) {
      if (!(e instanceof SyntaxError)) storageOk = false;
      return sanitize({});
    }
  }
  function save() {
    state.current = current;
    state.history = [...hist];
    if (Number.isInteger(guide.progressVersion)) state.progressVersion = guide.progressVersion;
    const stored = guide.ephemeralInputs ? { ...state, values: {} } : state;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stored)); storageOk = true; } catch { storageOk = false; }
    $('saveStatus').innerHTML = `<i aria-hidden="true"></i>${esc(t(storageOk ? 'guide.save_ok' : 'guide.save_fail'))}`;
    if (steps[current].id) {
      try { window.history.replaceState(null, '', '#' + encodeURIComponent(steps[current].id)); } catch {}
    }
  }

  /* ---------- 参数与链接 ---------- */
  const TOKEN = /\{\{\s*(\w+)\s*\}\}/g;
  const fieldOf = k => inputs.find(f => f.key === k);
  function inputError(field, raw) {
    if (!field || !field.pattern || !raw) return '';
    try { return new RegExp(field.pattern).test(raw) ? '' : field.error || t('guide.input_err_default'); }
    catch { return field.error || t('guide.input_err_default'); }
  }
  const rawValue = f => typeof state.values[f.key] === 'string' ? state.values[f.key] : String(f.default || '');
  function val(k) {
    const f = fieldOf(k);
    const raw = typeof state.values[k] === 'string' ? state.values[k].trim() : '';
    const value = raw || (f && String(f.default || '')) || '';
    return inputError(f, value) ? '' : value;
  }
  const fill = tStr => typeof tStr === 'string' ? tStr.replace(TOKEN, (m, k) => val(k) || m) : '';
  const plainFill = tStr => typeof tStr === 'string' ? tStr.replace(TOKEN, (m, k) => val(k) || (fieldOf(k) || {}).token || m) : '';
  const label = k => { const f = fieldOf(k); return f ? f.short || f.label : k; };
  const html = tStr => esc(fill(tStr)).replace(TOKEN, (m, k) => `<span class="todo">${esc(t('guide.todo_prefix'))}${esc(label(k))}</span>`);
  function safeUrl(u) {
    if (typeof u !== 'string') return '';
    const r = fill(u).trim();
    if (!r || /\{\{\s*\w+\s*\}\}/.test(r) || /[\u0000-\u0020\u007f\\]/.test(r)) return '';
    const absolute = /^[a-z][a-z\d+.-]*:/i.test(r);
    if (absolute && !/^https?:\/\//i.test(r)) return '';
    try {
      const url = new URL(r, location.href);
      if (/^https?:$/.test(url.protocol)) return absolute || r.startsWith('//') ? url.href : r;
      return !absolute && !r.startsWith('//') && url.protocol === 'file:' ? r : '';
    } catch { return ''; }
  }
  function safeImageUrl(value) {
    if (typeof value === 'string' && /^data:image\/(?:png|jpeg|webp|svg\+xml);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)) return value;
    return safeUrl(value);
  }
  const externalUrl = u => /^https?:\/\//i.test(u);
  function missingKeys(step) {
    const keys = new Set();
    (JSON.stringify(step).match(/\{\{\s*(\w+)\s*\}\}/g) || []).forEach(tok => keys.add(tok.replace(/[{}\s]/g, '')));
    return [...keys].filter(k => fieldOf(k) && !val(k));
  }

  /* ---------- 路线、步骤 ID 与直达入口 ---------- */
  function indexOfId(id) {
    if (typeof id !== 'string') return undefined;
    const aliases = record(guide.legacyStepIds) ? guide.legacyStepIds : {};
    if (Object.prototype.hasOwnProperty.call(aliases, id)) id = aliases[id];
    else {
      const prefix = Object.keys(aliases).filter(k => k.endsWith('*') && id.startsWith(k.slice(0, -1))).sort((a, b) => b.length - a.length)[0];
      if (prefix) id = aliases[prefix];
      else if (id.startsWith('register-') && steps.some(s => s.id === 'account-ready')) id = 'account-ready';
    }
    if (validIndex(id)) return id;
    const choice = steps.findIndex(s => s.id === id && s.kind === 'choice');
    const index = choice >= 0 ? choice : steps.findIndex(s => s.id === id);
    return validIndex(index) ? index : undefined;
  }
  const targetIndex = target => validIndex(target) ? target : indexOfId(target);
  function defaultNext(i, answers) {
    const s = steps[i];
    if (typeof s.route === 'function') return targetIndex(s.route(answers, state.values));
    const ch = s.kind === 'choice' ? (s.choices || []).find(c => c.value === answers[i]) : null;
    if (s.kind === 'choice' && !ch) return undefined;
    const next = ch ? ch.next : s.next;
    return next == null ? i + 1 : targetIndex(next);
  }
  function routeWith(answers) {
    let result = [];
    if (typeof guide.route === 'function') {
      const custom = guide.route(answers);
      if (Array.isArray(custom)) result = [...new Set(custom.filter(validIndex))];
    } else {
      const seen = new Set();
      let i = 0;
      while (validIndex(i) && !seen.has(i)) {
        seen.add(i); result.push(i);
        if (steps[i].stop) break;
        i = defaultNext(i, answers);
      }
    }
    if (!result.length) result = [0];
    const stopped = result.findIndex(i => steps[i].stop);
    return stopped < 0 ? result : result.slice(0, stopped + 1);
  }
  function route(estimate = false) {
    const answers = estimate ? { ...state.answers } : state.answers;
    if (estimate) {
      for (let n = 0; n < steps.length; n++) {
        const pending = routeWith(answers).find(i => steps[i].kind === 'choice' && !(steps[i].choices || []).some(c => c.value === answers[i]));
        if (pending === undefined || !steps[pending].choices.length) break;
        answers[pending] = steps[pending].choices[0].value;
      }
    }
    const result = routeWith(answers);
    const pending = result.findIndex(i => steps[i].kind === 'choice' && !(steps[i].choices || []).some(c => c.value === answers[i]));
    return pending < 0 ? result : result.slice(0, pending + 1);
  }
  function clearAfter(index) {
    const rt = route(), pos = rt.indexOf(index);
    const after = new Set(pos < 0 ? [] : rt.slice(pos + 1));
    for (const key of Object.keys(state.done)) if (after.has(+key) || +key > index) delete state.done[key];
    for (const key of Object.keys(state.answers)) if (after.has(+key) || +key > index) delete state.answers[key];
    for (const key of Object.keys(state.checks)) if (after.has(+key) || +key > index) delete state.checks[key];
    for (const key of Object.keys(state.ticks)) if (after.has(+key) || +key > index) delete state.ticks[key];
    hist = hist.filter(i => !after.has(i) && i <= index);
  }
  function enterAnswers(index) {
    if (route().includes(index)) return;
    const answers = steps[index].entryAnswers;
    if (!record(answers)) return;
    Object.keys(answers).map(Number).filter(validIndex).sort((a, b) => a - b).forEach(i => {
      const s = steps[i], value = answers[i];
      if (s.kind !== 'choice' || !s.choices.some(ch => ch.value === value)) return;
      if (state.answers[i] !== value) clearAfter(i);
      state.answers[i] = value; state.done[i] = true;
    });
  }
  function hashIndex() {
    try { return indexOfId(decodeURIComponent(location.hash.slice(1))); } catch { return undefined; }
  }
  function previous(rt) {
    for (let n = hist.length - 1; n >= 0; n--) if (hist[n] !== current && rt.includes(hist[n])) return hist[n];
    return rt[rt.indexOf(current) - 1];
  }

  /* ---------- G 样式内容组件 ---------- */
  const block = (title, inner) => inner ? `<section class="block">${title ? `<h2 class="block-title">${esc(fill(title))}</h2>` : ''}${inner}</section>` : '';
  const facts = rows => rows && rows.length ? `<div class="facts">${rows.map(r => `<div class="fact"><strong>${esc(fill(r[0]))}</strong><span>${html(r[1])}</span></div>`).join('')}</div>` : '';
  function ticks(items, idx) {
    if (!items || !items.length) return '';
    const st = state.ticks[idx] || [];
    return `<div class="list">${items.map((item, k) => `<label class="tick"><input type="checkbox" data-tick="${k}"${st[k] ? ' checked' : ''}><span class="tick-text">${html(item)}</span></label>`).join('')}</div><p class="list-hint">${esc(t('guide.tick_hint'))}</p>`;
  }
  function checks(step, idx) {
    const st = state.checks[idx] || [];
    return `<div class="list">${step.checks.map((item, k) => `<label class="tick"><input type="checkbox" data-check="${k}"${st[k] ? ' checked' : ''}><span class="tick-text">${html(item)}</span></label>`).join('')}</div>`;
  }
  function images(items) {
    if (!items || !items.length) return '';
    return `<div class="gallery">${items.map(it => {
      const src = safeImageUrl(it.src);
      if (!src) return '';
      const altText = fill(it.alt || '');
      return `<figure class="shot${it.layout === 'phone' ? ' phone' : ''}"><button type="button" data-img="${esc(src)}" data-cap="${esc(fill(it.caption || it.alt || ''))}" aria-label="${esc(t('guide.zoom_aria', { alt: altText }))}"><img src="${esc(src)}" alt="${esc(altText)}" loading="lazy" decoding="async"><span class="zoom">${icon('zoom')}${esc(t('guide.zoom'))}</span></button>${it.caption || it.alt ? `<figcaption>${html(it.caption || it.alt)}</figcaption>` : ''}</figure>`;
    }).join('')}</div>`;
  }
  function note(text, tone) {
    if (!text || (Array.isArray(text) && !text.length)) return '';
    const warning = /warn|blocked|alert/.test(tone || '');
    const name = tone === 'tip' ? t('guide.note_tip') : warning ? t('guide.note_warn') : t('guide.note_info');
    const bodyText = Array.isArray(text) ? text.map(item => `<p>${html(item)}</p>`).join('') : html(text);
    return `<div class="note${tone === 'tip' ? ' tip' : warning ? ' warn' : ''}" role="note"><span class="tag" aria-hidden="true"><span class="sticker">${esc(name)}</span></span>${bodyText}</div>`;
  }
  function links(items) {
    if (!items || !items.length) return '';
    return `<div class="links">${items.map(it => {
      const u = safeUrl(it.url), ext = externalUrl(u);
      const host = ext ? new URL(u).hostname : '';
      const sub = u ? (ext ? t('guide.link_ext', { host }) : it.download ? t('guide.link_dl') : t('guide.link_internal')) : t('guide.link_locked');
      const inner = `<span><b>${esc(fill(it.label))}</b>${it.desc ? `<small class="link-desc">${html(it.desc)}</small>` : ''}<small>${esc(sub)}</small></span>`;
      return u ? `<a class="link" href="${esc(u)}"${it.download ? ` download="${esc(typeof it.download === 'string' ? it.download : '')}"` : ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${icon(ext ? 'globe' : 'book')}${inner}<span class="ext">${icon(ext ? 'external' : 'arrow')}</span></a>` : `<span class="link">${icon('lock')}${inner}</span>`;
    }).join('')}</div>`;
  }
  function see(items) {
    if (!items || !items.length) return '';
    return `<div class="see">${items.map(it => {
      const u = safeUrl(it.url), ext = externalUrl(u);
      const inner = `<b>${esc(fill(it.title))}</b>${it.why ? `<small>${html(it.why)}</small>` : ''}`;
      return u ? `<a class="link" href="${esc(u)}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${inner}</a>` : `<span class="link">${inner}</span>`;
    }).join('')}</div>`;
  }
  function code(blocks) {
    if (!blocks || !blocks.length) return '';
    return blocks.map((b, k) => {
      const raw = Array.isArray(b.text) ? b.text.join('\n') : String(b.text || '');
      const bodyStr = esc(fill(raw)).replace(TOKEN, (m, key) => `<span class="todo">${esc(t('guide.todo_prefix'))}${esc(label(key))}</span>`).replace(/^(?!.*\{\{)(\s*)(#.*)$/gm, '$1<span class="cmt">$2</span>');
      return `<div class="code block"><div class="code-head"><span class="lang">${esc(b.lang || 'shell')}</span>${b.caption ? `<span class="cap">${esc(fill(b.caption))}</span>` : ''}<button class="btn btn-sm" type="button" data-copy="${k}">${icon('copy')}${esc(t('guide.copy'))}</button></div><pre>${bodyStr}</pre></div>${b.note ? note(b.note, 'tip') : ''}`;
    }).join('');
  }
  function prompt(p) {
    if (!p || !p.text) return '';
    return `<div class="prompt block"><h2 class="block-title">${esc(p.title || t('guide.prompt_default_title'))}</h2>${p.intro ? `<p>${html(p.intro)}</p>` : ''}<pre data-prompt>${esc(plainFill(p.text))}</pre><button class="btn btn-violet btn-sm" type="button" data-copy-prompt>${icon('copy')}${esc(t('guide.copy_prompt'))}</button>${p.hint ? `<p class="list-hint">${html(p.hint)}</p>` : ''}</div>`;
  }
  function inputsForm() {
    return `<div class="block">${inputs.map((f, i) => {
      const raw = rawValue(f), error = inputError(f, raw.trim());
      return `<label class="field"><span>${esc(f.label)}${f.optional ? ` <span class="sticker opt">${esc(t('guide.optional'))}</span>` : ''}</span><input type="${f.type === 'password' ? 'password' : 'text'}" data-input="${esc(f.key)}" value="${esc(raw)}" placeholder="${esc(f.placeholder || '')}" autocomplete="off" spellcheck="false"${f.numeric ? ' inputmode="numeric"' : ''} aria-invalid="${Boolean(error)}" aria-describedby="inputError${i}"><small class="input-error" id="inputError${i}" data-error-for="${esc(f.key)}" aria-live="polite">${esc(error)}</small>${f.hint ? `<small>${esc(f.hint)}</small>` : ''}${f.example ? `<small>${esc(t('guide.example_prefix'))}<code>${esc(f.example)}</code></small>` : ''}</label>`;
    }).join('')}${guide.ephemeralInputs ? `<p class="list-hint">${esc(t('guide.ephemeral_hint'))}</p>` : ''}</div>`;
  }
  function recap() {
    const fields = inputs.filter(f => !f.sensitive && f.type !== 'password');
    if (!fields.length || guide.ephemeralInputs) return '';
    return block(t('guide.recap_title'), `<div class="recap">${fields.map(f => `<div class="recap-row"><span>${esc(f.short || f.label)}</span>${val(f.key) ? `<code>${esc(val(f.key))}</code>` : `<em>${esc(t('guide.not_filled'))}</em>`}</div>`).join('')}</div>`);
  }
  function promo(p) {
    if (!p || !p.code) return '';
    return `<div class="promo block"><span class="tag" aria-hidden="true"><span class="sticker">${esc(p.badge || t('guide.promo_default_badge'))}</span></span><b>${esc(fill(p.title || t('guide.promo_default_title')))}</b><div class="promo-row"><code id="promoCode">${esc(p.code)}</code><button class="btn btn-sm" type="button" data-copy-promo>${icon('copy')}${esc(t('guide.copy_promo'))}</button></div>${p.reward ? `<p>${html(p.reward)}</p>` : ''}${p.hint ? `<p class="promo-hint">${html(p.hint)}</p>` : ''}</div>`;
  }
  function faqs(groups) {
    if (!groups || !groups.length) return '';
    return `<div class="faqs">${groups.map(g => `${g.label ? `<p class="faq-label">${esc(fill(g.label))}</p>` : ''}${g.items.map(it => `<details><summary>${esc(fill(it.q))}<span class="plus" aria-hidden="true">+</span></summary><p>${html(it.a)}</p></details>`).join('')}`).join('')}</div>`;
  }
  function rich(text) {
    if (!text) return '';
    const content = text.replace(TOKEN, (m, k) => val(k) ? esc(val(k)) : `<span class="todo">${esc((fieldOf(k) || {}).token || m)}</span>`);
    return `<div class="rich block">${content}</div>`;
  }
  function downloads(step) {
    return (Array.isArray(step.downloads) ? step.downloads : []).concat(step.download ? [step.download] : []);
  }
  function downloadCards(step) {
    return downloads(step).map((d, i) => {
      if (typeof d.text !== 'string' && !safeUrl(d.url)) return '';
      return `<div class="download block">${icon('book')}<div><b>${esc(d.label || t('guide.dl_default'))}</b><small>${esc(d.filename || '')}${d.note ? ' · ' + html(d.note) : ''}</small></div><button class="btn btn-sm" type="button" data-download="${i}">${icon('arrow')}${esc(t('guide.dl_btn'))}</button></div>`;
    }).join('');
  }

  /* ---------- 渲染与门槛 ---------- */
  function remaining(step) {
    return Array.isArray(step.checks) ? step.checks.filter((_, k) => !(state.checks[current] || [])[k]).length : 0;
  }
  function canContinue(step) {
    if (!accessReady || step.stop || isDone(step) || remaining(step)) return false;
    if (step.kind === 'inputs' && inputs.some(f => inputError(f, rawValue(f).trim()))) return false;
    return typeof step.gate !== 'function' || Boolean(step.gate(state.answers, state.values, state.checks[current] || []));
  }
  function syncNext(step) {
    const next = $('nextBtn');
    if (!next) return;
    next.disabled = !canContinue(step);
    const rem = remaining(step);
    $('nextHint').textContent = rem ? t('guide.next_missing_checks', { n: rem }) : next.disabled ? t('guide.next_check_page') : t('guide.next_ready');
  }
  function toc(rt, pos) {
    const furthest = Math.max(pos, ...rt.map((idx, o) => state.done[idx] ? o + 1 : 0));
    let out = '', lastPhase = -1;
    rt.forEach((idx, o) => {
      const s = steps[idx], ph = s.phase || 0;
      if (ph !== lastPhase) { out += `${lastPhase >= 0 ? '</ol>' : ''}<p class="toc-phase">${esc((phases[ph] || {}).title || '')}</p><ol>`; lastPhase = ph; }
      const cur = idx === current, done = !!state.done[idx] && !cur, reach = guide.allowDirectNavigation || o <= furthest;
      out += `<li><button type="button" class="toc-step${cur ? ' current' : done ? ' done' : ''}" data-jump="${idx}"${reach && !cur ? '' : ' disabled'}${cur ? ' aria-current="step"' : ''} style="animation-delay:${(o * 0.05).toFixed(2)}s"><span class="dot" aria-hidden="true">${done ? '✓' : ''}</span>${esc(s.short || s.title)}${cur ? `<span class="here" aria-hidden="true"><span class="sticker">${esc(t('guide.toc_here'))}</span></span>` : ''}</button></li>`;
    });
    const last = steps[rt[rt.length - 1]];
    if (last && last.kind === 'choice' && !(last.choices || []).some(ch => ch.value === state.answers[rt[rt.length - 1]])) out += `<li><span class="toc-step"><span class="dot" aria-hidden="true"></span>${esc(t('guide.toc_pending_choice'))}</span></li>`;
    return out + '</ol>';
  }
  function progress(rt, pos) {
    const finish = isDone(steps[current]);
    const total = route(true).filter(i => !isDone(steps[i])).length;
    const done = rt.filter(i => state.done[i] && !isDone(steps[i])).length;
    const pct = finish ? 100 : Math.min(99, Math.round(done / Math.max(1, total) * 100));
    const text = finish ? t('guide.prog_done') : t('guide.prog_step', { pos: pos + 1, total: Math.max(route(true).length, pos + 1) });
    $('progText').textContent = text; $('mProgText').textContent = text;
    $('fill').style.width = pct + '%'; $('mFill').style.width = pct + '%';
    $('progBar').setAttribute('aria-valuenow', pct);
  }
  function body(step, idx) {
    let out = note(step.alert, 'warn');
    if (step.seeAlsoPosition === 'before') out += block(t('guide.block_related'), see(step.seeAlso));
    const missing = missingKeys(step);
    if (step.kind !== 'inputs' && missing.length) {
      const items = missing.map(k => `「${label(k)}」`).join('、');
      out += note(t('guide.block_missing_inputs', { items }), 'blocked');
    }
    if (step.kind === 'choice') out += `<div class="choices">${(step.choices || []).map(c => `<button type="button" class="choice" data-choice="${esc(c.value)}" aria-pressed="${state.answers[idx] === c.value}"><span class="ico">${icon(c.icon || 'grid')}</span><strong>${esc(fill(c.title))}</strong><span class="copy">${esc(fill(c.copy || ''))}</span></button>`).join('')}</div><p class="choice-note">${html(step.hint || t('guide.choice_default_hint'))}</p>`;
    if (step.kind === 'inputs') out += inputsForm() + recap();
    out += promo(step.promo);
    out += block(step.kind === 'info' ? t('guide.facts_info') : t('guide.facts_default'), facts(step.facts));
    out += rich(step.html) + code(step.code);
    out += block(t('guide.block_follow'), ticks(step.bullets, idx));
    out += block('', images(step.images)) + prompt(step.agentPrompt) + downloadCards(step);
    if (Array.isArray(step.checks)) out += block(step.checksTitle || t('guide.block_checks'), checks(step, idx));
    out += (step.doneGroups || []).map(g => block(g.title, `<div class="list">${g.items.map(item => `<div class="tick static-tick">${html(item)}</div>`).join('')}</div>`)).join('');
    if (isDone(step)) out += recap();
    out += note(step.note, step.noteTone) + note(step.warn, 'warn') + note(step.tip, 'tip');
    out += block(t('guide.block_links'), links(step.links));
    if (step.seeAlsoPosition !== 'before') out += block(isDone(step) ? t('guide.block_next_see') : t('guide.block_related'), see(step.seeAlso));
    out += block(step.kind === 'faq' ? '' : t('guide.block_faq'), faqs(step.faqGroups));
    return out;
  }
  function render(entering) {
    const rt = route();
    let pos = rt.indexOf(current);
    if (pos < 0) { current = rt[rt.length - 1]; pos = rt.length - 1; }
    hist = hist.filter(i => rt.includes(i));
    const source = steps[current];
    const step = typeof source.images === 'function' ? { ...source, images: source.images(state.answers) } : source;
    const phase = phases[step.phase || 0] || {};
    const prev = previous(rt), prevStep = steps[prev];
    progress(rt, pos);
    $('toc').innerHTML = toc(rt, pos); $('mToc').innerHTML = toc(rt, pos);
    const finish = isDone(step), choice = step.kind === 'choice';
    const heading = fill(step.title).replace(/^第\s*[\d一二三四五六七八九十百]+\s*步\s*[:：、.]?\s*/, '');
    const title = finish ? `<div class="done-hero"><span class="burst" aria-hidden="true"><span class="sticker">${esc(t('guide.done_burst'))}</span></span><h1 id="stepTitle" tabindex="-1">${esc(heading)}</h1><p>${html(step.intro || '')}</p></div>` : `<div class="step-meta"><span class="sticker">${esc(t('guide.step_badge', { n: pos + 1 }))}</span><span>${esc(phase.title || '')}</span></div><h1 id="stepTitle" tabindex="-1">${esc(heading)}</h1><p class="intro">${html(step.intro || '')}</p>`;
    const next = finish ? `<a class="nav-next" href="${esc(home)}"><small>${esc(t('guide.done_small'))}</small><b>${esc(t('guide.done_btn'))}</b></a>` : choice || step.stop ? '<span></span>' : `<button class="nav-next" type="button" id="nextBtn"><small id="nextHint">${esc(t('guide.next_ready'))}</small><b>${esc(fill(step.button || (step.kind === 'inputs' ? t('guide.btn_save_next') : t('guide.btn_next'))))}</b></button>`;
    const el = $('step');
    el.innerHTML = `${title}${body(step, current)}<div class="nav"><button class="nav-prev" type="button" id="prevBtn"${prevStep ? '' : ' disabled'}><small>${esc(t('guide.prev_small'))}</small><b>${esc(prevStep ? prevStep.short || prevStep.title : '')}</b></button>${next}</div>${!choice && step.hint ? `<p class="nav-hint">${html(step.hint)}</p>` : ''}${choice || step.stop || finish ? '' : `<p class="keys">${t('guide.keys_hint')}</p>`}`;
    $('coach').textContent = fill(step.coach || (finish ? t('guide.coach_done') : t('guide.coach_default')));
    document.title = `${guide.title} · Plus Guide`;
    bind(step); syncNext(step); save();
    if (entering) {
      el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter');
      $('toc').classList.remove('first'); $('mobileToc').open = false;
      scrollTo({ top: 0, behavior: 'auto' }); $('stepTitle').focus({ preventScroll: true });
    } else el.classList.add('enter');
  }

  /* ---------- 交互 ---------- */
  function toast(text) {
    const el = $('toast');
    el.innerHTML = `<span class="sticker">${esc(text)}</span>`;
    clearTimeout(toast.timer); toast.timer = setTimeout(() => { el.innerHTML = ''; }, 1500);
  }
  function copy(text, btn) {
    const done = () => { const o = btn.innerHTML; btn.innerHTML = esc(t('guide.copied')); setTimeout(() => { btn.innerHTML = o; }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done).catch(() => toast(t('guide.copy_fail')));
    else {
      const a = document.createElement('textarea'); a.value = text; a.style.position = 'fixed'; a.style.top = '-1000px'; document.body.append(a); a.select();
      try { if (document.execCommand('copy')) done(); else toast(t('guide.copy_fail')); } catch { toast(t('guide.copy_fail')); }
      a.remove();
    }
  }
  function downloadFile(d) {
    const link = document.createElement('a');
    const generated = typeof d.text === 'string';
    const url = generated ? URL.createObjectURL(new Blob([d.text], { type: d.type || 'text/plain;charset=utf-8' })) : safeUrl(d.url);
    if (!url) return;
    link.href = url; link.download = d.filename || ''; document.body.append(link); link.click(); link.remove();
    if (generated) setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function openImage(button) {
    const img = button.querySelector('img');
    const src = safeImageUrl(button.dataset.img || button.dataset.image || (img && img.src));
    if (!src) return;
    $('imgFull').src = src; $('imgFull').alt = img ? img.alt : '';
    $('imgCaption').textContent = button.dataset.cap || button.dataset.caption || button.dataset.imageCaption || (img && img.alt) || t('guide.ref_image');
    $('imgDialog').showModal();
  }
  function bind(step) {
    const el = $('step');
    $('prevBtn').addEventListener('click', back);
    if ($('nextBtn')) $('nextBtn').addEventListener('click', () => complete(step));
    el.querySelectorAll('[data-choice]').forEach(b => b.addEventListener('click', () => choose(step, b.dataset.choice)));
    el.querySelectorAll('[data-action="goto"][data-step]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); goToId(b.dataset.step); }));
    el.querySelectorAll('[data-tick]').forEach(inp => inp.addEventListener('change', () => {
      state.ticks[current] = [...el.querySelectorAll('[data-tick]')].map(x => x.checked); syncNext(step); save();
    }));
    el.querySelectorAll('[data-check]').forEach(inp => {
      const k = Number(inp.dataset.check);
      if (Number.isInteger(k)) inp.checked = (state.checks[current] || [])[k] === true;
      inp.addEventListener('change', () => {
        if (!Number.isInteger(k) || k < 0) return;
        const values = state.checks[current] || [];
        values[k] = inp.checked;
        state.checks[current] = values;
        el.querySelectorAll('[data-check]').forEach(other => { if (Number(other.dataset.check) === k) other.checked = inp.checked; });
        syncNext(step); save();
      });
    });
    el.querySelectorAll('[data-input]').forEach(inp => inp.addEventListener('input', () => {
      const f = fieldOf(inp.dataset.input);
      if (!f) return;
      state.values[f.key] = inp.value.slice(0, 300);
      const error = inputError(f, inp.value.trim());
      inp.setAttribute('aria-invalid', String(Boolean(error)));
      const errorEl = [...el.querySelectorAll('[data-error-for]')].find(x => x.dataset.errorFor === f.key);
      if (errorEl) errorEl.textContent = error;
      syncNext(step); save();
      const r = el.querySelector('.recap'); if (r) r.closest('.block').outerHTML = recap();
    }));
    const pc = el.querySelector('[data-copy-promo]'); if (pc) pc.addEventListener('click', () => copy($('promoCode').textContent.trim(), pc));
    el.querySelectorAll('[data-img], .image-trigger, [data-image]').forEach(b => b.addEventListener('click', () => openImage(b)));
    el.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => {
      const blk = (step.code || [])[+b.dataset.copy];
      if (blk) copy(plainFill(Array.isArray(blk.text) ? blk.text.join('\n') : String(blk.text || '')), b);
    }));
    el.querySelectorAll('.rich pre').forEach(pre => {
      const text = (pre.querySelector('code') || pre).textContent.replace(/\n$/, '');
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-sm rich-copy'; b.innerHTML = `${icon('copy')}${esc(t('guide.copy'))}`;
      b.addEventListener('click', () => copy(plainFill(text), b)); pre.append(b);
    });
    el.querySelectorAll('[data-download]').forEach(b => b.addEventListener('click', () => { const d = downloads(step)[+b.dataset.download]; if (d) downloadFile(d); }));
    const cp = el.querySelector('[data-copy-prompt]'); if (cp) cp.addEventListener('click', () => copy(plainFill(step.agentPrompt.text), cp));
    document.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', () => { if (!b.disabled) moveTo(+b.dataset.jump); }));
  }
  function moveTo(i) {
    if (!accessReady || !validIndex(i) || i === current || !route().includes(i)) return;
    hist.push(current); current = i; render(true);
  }
  function goToId(id) {
    if (!accessReady) return;
    const i = indexOfId(id);
    if (!validIndex(i)) return;
    if (i > current && !canContinue(steps[current]) && steps[current].kind !== 'choice') return;
    enterAnswers(i);
    if (!route().includes(i)) return;
    if (i > current && !steps[current].stop && steps[current].kind !== 'choice') state.done[current] = true;
    moveTo(i);
  }
  function back() {
    if (!accessReady) return;
    const rt = route();
    let i;
    while (hist.length) { const candidate = hist.pop(); if (candidate !== current && rt.includes(candidate)) { i = candidate; break; } }
    if (i === undefined) i = rt[rt.indexOf(current) - 1];
    if (!validIndex(i)) return;
    current = i; render(true);
  }
  function choose(step, value) {
    if (!accessReady || step.stop) return;
    const ch = (step.choices || []).find(c => String(c.value) === String(value));
    if (!ch || !canContinue(step)) return;
    if (state.answers[current] !== ch.value) clearAfter(current);
    state.answers[current] = ch.value; state.done[current] = true;
    const rt = route(), next = rt[rt.indexOf(current) + 1];
    toast(t('guide.toast_chosen', { title: ch.title }));
    if (validIndex(next)) moveTo(next); else render(false);
  }
  function complete(step) {
    if (!canContinue(step) || step.kind === 'choice') return;
    state.done[current] = true;
    const rt = route(), pos = rt.indexOf(current), next = rt[pos + 1];
    toast(t('guide.toast_step_done', { n: pos + 1 }));
    if (validIndex(next)) moveTo(next); else render(false);
  }

  /* ---------- 访问前确认：Plus 原契约 ---------- */
  let gateTimer = null;
  function openGate(gate) {
    try { if (localStorage.getItem(gate.key)) return; } catch {}
    accessReady = false;
    clearInterval(gateTimer);
    const dialog = $('gateDialog');
    dialog.innerHTML = `<div class="gate-panel"><span class="sticker">${esc(t('guide.gate_kicker'))}</span><h2 id="gateTitle">${esc(gate.title)}</h2><p id="gateLead" class="gate-lead">${esc(gate.lead || '')}</p><div class="gate-scroll" id="gateScroll" tabindex="0">${(gate.sections || []).map(([title, text]) => `<p><b>${esc(title)}：</b>${esc(text)}</p>`).join('')}</div><p class="gate-status" id="gateStatus" role="status">${esc(t('guide.gate_scroll'))}</p><button class="btn btn-violet" id="gateAgree" type="button" disabled>${esc(t('guide.gate_agree'))}${icon('arrow')}</button><p class="gate-foot">${esc(gate.footer || '')}</p></div>`;
    if (!dialog.dataset.boundCancel) {
      dialog.dataset.boundCancel = '1';
      dialog.addEventListener('cancel', e => e.preventDefault());
    }
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    if (!dialog.open) dialog.showModal();
    const scroller = $('gateScroll'), status = $('gateStatus'), agree = $('gateAgree');
    let readyAt = null;
    const tick = () => {
      const left = Math.ceil((readyAt - Date.now()) / 1000);
      if (left > 0) { status.textContent = t('guide.gate_wait', { left }); return; }
      clearInterval(gateTimer); status.textContent = t('guide.gate_ready'); agree.disabled = false;
    };
    const check = () => {
      if (readyAt !== null || scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 4) return;
      readyAt = Date.now() + (gate.wait || 6) * 1000;
      tick(); gateTimer = setInterval(tick, 250);
    };
    scroller.addEventListener('scroll', check, { passive: true });
    requestAnimationFrame(check);
    agree.addEventListener('click', () => {
      if (agree.disabled) return;
      try { localStorage.setItem(gate.key, new Date().toISOString()); } catch {}
      clearInterval(gateTimer); dialog.close(); document.documentElement.style.overflow = overflow;
      accessReady = true; syncNext(steps[current]); $('stepTitle').focus({ preventScroll: true });
    });
    scroller.focus({ preventScroll: true });
  }

  /* ---------- IP 原访问声明：拒绝记录优先 ---------- */
  function readMarker(key) {
    try { return key && localStorage.getItem(key); } catch { return null; }
  }
  function showDenied(consent) {
    accessReady = false; $('guideShell').hidden = true; $('accessPanel').hidden = false;
    try { localStorage.setItem(consent.deniedStorageKey, JSON.stringify({ version: consent.version || 1, deniedAt: new Date().toISOString() })); } catch {}
    const denied = consent.denied || {};
    document.title = denied.documentTitle || denied.title || guide.title;
    $('accessPanel').innerHTML = `<section class="access-card denied-card" id="accessDenied" tabindex="-1"><span class="sticker">${esc(t('guide.gate_kicker'))}</span><h1>${esc(denied.title || '')}</h1><p>${esc(denied.text || '')}</p></section>`;
    $('accessDenied').focus({ preventScroll: true });
  }
  function openConsent(consent) {
    if (readMarker(consent.deniedStorageKey)) { showDenied(consent); return; }
    if (readMarker(consent.storageKey)) { showGuide(); return; }
    $('guideShell').hidden = true; $('accessPanel').hidden = false;
    const panel = $('accessPanel');
    panel.innerHTML = `<section class="access-card"><span class="sticker">${esc(consent.kicker || '')}</span><h1>${esc(consent.title || '')}</h1><p class="intro">${esc(consent.intro || '')}</p>${rich(consent.html)}<h2 class="block-title">${esc(consent.purposeTitle || '')}</h2><div class="choices">${(consent.purposes || []).map(p => `<button class="choice" type="button" data-purpose="${esc(p.value)}" aria-pressed="false"><span class="ico">${icon(p.icon || 'book')}</span><strong>${esc(p.title)}</strong><span class="copy">${esc(p.copy || '')}</span></button>`).join('')}</div><form class="consent-form" id="consentForm" hidden><label class="tick"><input type="checkbox" id="consentCheck"><span>${esc(consent.checkboxLabel || '')}</span></label><label class="field" for="consentPhrase"><span>${esc(consent.inputLabel || '')}</span><span class="consent-phrase">${esc(consent.phrase || '')}</span><input id="consentPhrase" type="text" placeholder="${esc(consent.inputPlaceholder || '')}" autocomplete="off" spellcheck="false"></label><button class="btn btn-violet" id="consentAgree" type="submit" disabled>${esc(consent.button || '')}</button>${consent.note ? `<p class="list-hint">${esc(consent.note)}</p>` : ''}</form></section>`;
    panel.querySelectorAll('[data-purpose]').forEach(button => button.addEventListener('click', () => {
      const purpose = consent.purposes.find(p => p.value === button.dataset.purpose);
      if (!purpose) return;
      if (purpose.deny || purpose.value !== consent.purpose) { showDenied(consent); return; }
      panel.querySelectorAll('[data-purpose]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      $('consentForm').hidden = false; $('consentCheck').focus({ preventScroll: true });
    }));
    const ready = () => !$('consentForm').hidden && $('consentCheck').checked && $('consentPhrase').value.trim() === consent.phrase;
    const sync = () => { $('consentAgree').disabled = !ready(); };
    $('consentCheck').addEventListener('change', sync); $('consentPhrase').addEventListener('input', sync);
    $('consentForm').addEventListener('submit', e => {
      e.preventDefault(); if (!ready()) return;
      try { localStorage.setItem(consent.storageKey, JSON.stringify({ version: consent.version || 1, purpose: consent.purpose, acceptedAt: new Date().toISOString() })); } catch {}
      showGuide(true);
    });
  }

  /* ---------- 外壳与启动 ---------- */
  const home = safeUrl(ORIG_GUIDE.homeHref || $('homeLink').getAttribute('href') || '../') || '../';
  function syncChrome() {
    $('guideTitle').textContent = guide.title;
    $('homeLink').href = home;
    const all = new URL(home, location.href); all.hash = 'tutorials'; $('allLink').href = all.href;
    const CATEGORIES = { account: t('guide.cat_account'), tools: t('guide.cat_tools'), coding: t('guide.cat_coding') };
    const cat = typeof guide.category === 'string' ? { title: CATEGORIES[guide.category] || guide.category, href: home + '#' + guide.category } : guide.category;
    if (cat && cat.title) { $('catLink').textContent = cat.title; $('catLink').href = safeUrl(cat.href || home) || home; $('catLink').parentElement.hidden = false; }
    else $('catLink').parentElement.hidden = true;
  }

  document.addEventListener('keydown', e => {
    const active = document.activeElement;
    if (!accessReady || e.altKey || e.ctrlKey || e.metaKey || (active && (/^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName) || active.isContentEditable)) || document.querySelector('dialog[open]')) return;
    if (e.key === 'ArrowLeft' && $('prevBtn') && !$('prevBtn').disabled) { e.preventDefault(); back(); }
    if (e.key === 'ArrowRight' && $('nextBtn') && !$('nextBtn').disabled) { e.preventDefault(); $('nextBtn').click(); }
  });
  $('imgClose').addEventListener('click', () => $('imgDialog').close());
  $('imgDialog').addEventListener('click', e => { if (e.target === $('imgDialog')) $('imgDialog').close(); });
  $('resetRow').addEventListener('click', e => {
    if (!accessReady) return;
    const row = $('resetRow');
    if (e.target.id === 'resetBtn') row.innerHTML = `<button class="btn btn-sm btn-ink" type="button" id="resetYes">${esc(t('guide.reset_confirm'))}</button><button class="btn btn-sm" type="button" id="resetNo">${esc(t('guide.reset_cancel'))}</button>`;
    if (e.target.id === 'resetNo' || e.target.id === 'resetYes') {
      if (e.target.id === 'resetYes') {
        Object.assign(state, { values: {}, done: {}, checks: {}, answers: {}, ticks: {} }); current = 0; hist = [];
        try { localStorage.removeItem(STORAGE_KEY); } catch {}
        render(true); toast(t('guide.toast_reset'));
      }
      row.innerHTML = `<button class="btn btn-sm" type="button" id="resetBtn">${esc(t('guide.reset_btn'))}</button>`;
    }
  });
  window.addEventListener('hashchange', () => {
    if (!accessReady) return;
    const i = hashIndex();
    if (!validIndex(i) || i === current) return;
    enterAnswers(i); moveTo(i);
  });
  function showGuide(focus = false) {
    $('guideShell').hidden = false; $('accessPanel').hidden = true;
    const i = hashIndex();
    if (validIndex(i)) { enterAnswers(i); current = i; }
    accessReady = true; render(focus);
    if (guide.gate) openGate(guide.gate);
  }

  window.__pgApplyGuideLang = function () {
    syncTranslatedGuide();
    if (!$('accessPanel').hidden && guide.consent) {
      if (readMarker(guide.consent.deniedStorageKey)) showDenied(guide.consent);
      else openConsent(guide.consent);
      return;
    }
    render(false);
    if (guide.gate && $('gateDialog').open) openGate(guide.gate);
  };

  function start() {
    syncTranslatedGuide();
    if (guide.consent) openConsent(guide.consent);
    else showGuide();
  }

  if (window.PGI18N && window.PGI18N.getLang() !== 'zh-CN') {
    window.PGI18N.ready().then(start);
  } else {
    start();
  }
})();
