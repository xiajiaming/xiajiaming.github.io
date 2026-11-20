/* ===== Plus Guide · 10-Language i18n & Google Material 3 Theme Core ===== */
(function () {
  'use strict';

  const SUPPORTED_LANGS = [
    { code: 'zh-CN', name: '简体中文', short: '中', htmlLang: 'zh-CN' },
    { code: 'zh-TW', name: '繁體中文', short: '繁', htmlLang: 'zh-TW' },
    { code: 'en', name: 'English', short: 'EN', htmlLang: 'en' },
    { code: 'es', name: 'Español', short: 'ES', htmlLang: 'es' },
    { code: 'ru', name: 'Русский', short: 'RU', htmlLang: 'ru' },
    { code: 'ja', name: '日本語', short: 'JA', htmlLang: 'ja' },
    { code: 'ko', name: '한국어', short: 'KO', htmlLang: 'ko' },
    { code: 'fr', name: 'Français', short: 'FR', htmlLang: 'fr' },
    { code: 'de', name: 'Deutsch', short: 'DE', htmlLang: 'de' },
    { code: 'pt', name: 'Português', short: 'PT', htmlLang: 'pt' }
  ];

  const LANG_MAP = Object.fromEntries(SUPPORTED_LANGS.map(l => [l.code, l]));

  // Default zh-CN UI dictionary (matches baseline HTML verbatim)
  const DEFAULT_UI_ZH = {
    'ctrl.theme_to_dark': '切换到深色模式',
    'ctrl.theme_to_light': '切换到浅色模式',
    'ctrl.lang_label': '切换语言',
    'ctrl.lang_error': '语言包加载失败，请检查网络后重新选择语言。',

    'idx.meta_title': '免费教程导航 · Plus Guide',
    'idx.meta_desc': 'Plus Guide 免费教程导航：谷歌账号注册、ChatGPT Plus 开通、Gemini 学生优惠、AI 工具和云端开发。每一步配截图，跟着做就行。',
    'idx.count_all': '共 {total} 篇，挑一篇开始',
    'idx.count_filtered': '找到 {count} 篇',
    'idx.count_reset': '清除',
    'idx.section_count': '{n} 篇',
    'idx.meter_aria': '已看过 {n} 篇，共 {total} 篇',
    'idx.meter_text': '看过 {n} / {total} 篇',
    'idx.resume_last': '上次看到',
    'idx.resume_continue': '接着看',
    'idx.resume_some': '想接着看哪篇？',
    'idx.resume_none': '还没开始？',
    'idx.resume_default_title': '先看「ChatGPT Plus 开通」',
    'idx.resume_start': '开始看',
    'idx.search_placeholder': '想搞定什么？',
    'idx.search_try_prefix': '试试：',
    'idx.search_examples': '领 Gemini 学生优惠|开通 ChatGPT Plus|支付宝付不了款|注册谷歌账号|Codex 多账号切换',
    'idx.suggest_msg_new': '希望教程帮你完成什么？',
    'idx.suggest_msg_improve': '哪里不清楚，建议怎样改？',
    'idx.suggest_err_short': '请至少写 10 个字，方便了解你的建议。',
    'idx.suggest_err_vpn': '涉及 VPN 的内容不提供教学，请提交其他教程建议。',
    'idx.suggest_sending': '正在提交…',
    'idx.suggest_submit': '提交建议',
    'idx.suggest_ref': '建议编号：{ref}',
    'idx.suggest_err_timeout': '连接有些慢，尚未确认提交结果。内容已保留，可以重试。',
    'idx.suggest_err_network': '网络连接失败，内容已保留，请稍后重试。',
    'idx.suggest_err_generic': '暂时未能提交，内容已保留，请稍后重试。',
    'idx.suggest_local_saved': '已保存在当前浏览器的本地记录中；你也可以前往 GitHub Issues 或 Telegram 交流群反馈。',

    'guide.load_err_title': '这篇的内容没加载出来',
    'guide.load_err_desc': '页面脚本可能没跑起来，刷新一次试试。',
    'guide.save_ok': '进度自动保存在这个浏览器',
    'guide.save_fail': '当前浏览器不能保存进度',
    'guide.input_err_default': '格式不对，请核对',
    'guide.todo_prefix': '待填入',
    'guide.tick_hint': '勾选只是帮你记位置，不影响继续。',
    'guide.zoom': '放大',
    'guide.zoom_aria': '放大查看：{alt}',
    'guide.ref_image': '参考图片',
    'guide.note_tip': '提示',
    'guide.note_warn': '小心',
    'guide.note_info': '注意',
    'guide.link_ext': '{host}，新标签页打开',
    'guide.link_dl': '下载到本机',
    'guide.link_internal': 'Plus Guide 站内教程',
    'guide.link_locked': '先在前面填好参数，这里会变成链接',
    'guide.copy': '复制',
    'guide.copied': '已复制',
    'guide.copy_fail': '复制没成功，请手动选择文字',
    'guide.prompt_default_title': '让 AI 助手帮你配',
    'guide.copy_prompt': '复制这段提示词',
    'guide.optional': '可留空',
    'guide.example_prefix': '示例：',
    'guide.ephemeral_hint': '参数只留在当前页面，刷新后需要重新填写。这里不填写密码或 Key。',
    'guide.recap_title': '你填过的参数',
    'guide.not_filled': '还没填',
    'guide.promo_default_badge': '邀请奖励',
    'guide.promo_default_title': '专属邀请码',
    'guide.copy_promo': '复制邀请码',
    'guide.dl_default': '下载文件',
    'guide.dl_btn': '下载',
    'guide.next_missing_checks': '还差 {n} 项没勾',
    'guide.next_check_page': '请先完成本页核对',
    'guide.next_ready': '完成，进入下一步',
    'guide.toc_here': '在这',
    'guide.toc_pending_choice': '选好路线后显示',
    'guide.prog_done': '全部完成',
    'guide.prog_step': '第 {pos} / {total} 步',
    'guide.phase_default': '开始',
    'guide.block_related': '相关',
    'guide.block_next_see': '接着看',
    'guide.block_missing_inputs': '这一步要用到{items}。还没填的话，先回「填写参数」那一步补上，下面的内容会自动替换。',
    'guide.choice_default_hint': '选择会决定后面的步骤，随时可以回来改。',
    'guide.facts_info': '开始前看一眼',
    'guide.facts_default': '先对照你的情况',
    'guide.block_follow': '跟着做',
    'guide.block_checks': '逐项核对',
    'guide.block_links': '官方说明',
    'guide.block_faq': '常见问题',
    'guide.done_burst': '搞定！',
    'guide.step_badge': '第 {n} 步',
    'guide.done_small': '这篇做完了',
    'guide.done_btn': '回到全部教程',
    'guide.btn_save_next': '保存，继续',
    'guide.btn_next': '做完了，下一步',
    'guide.prev_small': '上一步',
    'guide.keys_hint': '键盘：<kbd>←</kbd>上一步 <kbd>→</kbd>下一步',
    'guide.coach_done': '这篇走完了。问答里是大家常踩的坑，对不上的地方带着截图进群问。',
    'guide.coach_default': '这一步做完、核对过再继续。对不上号的地方，带着截图进群问。',
    'guide.toast_chosen': '选好了：{title}',
    'guide.toast_step_done': '第 {n} 步搞定！',
    'guide.toast_reset': '已从头开始',
    'guide.gate_kicker': '访问前确认',
    'guide.gate_scroll': '请先滑动到声明底部',
    'guide.gate_wait': '已读到底部，{left} 秒后可以同意',
    'guide.gate_ready': '可以点「同意」进入教程了',
    'guide.gate_agree': '同意，进入教程',
    'guide.cat_account': '账号与订阅',
    'guide.cat_tools': 'AI 工具',
    'guide.cat_coding': '云端开发',
    'guide.reset_confirm': '清除进度，从头开始',
    'guide.reset_cancel': '算了',
    'guide.reset_btn': '重新开始'
  };

  window.__PG_I18N_UI = window.__PG_I18N_UI || {};
  window.__PG_I18N_GUIDES = window.__PG_I18N_GUIDES || {};
  window.__PG_I18N_UI['zh-CN'] = Object.assign({}, DEFAULT_UI_ZH, window.__PG_I18N_UI['zh-CN'] || {});

  const scriptEl = document.currentScript;
  const ASSETS_BASE = (function () {
    if (scriptEl && scriptEl.src) {
      try { return new URL('.', scriptEl.src).href; } catch (e) {}
    }
    return window.AI_GUIDE_FILE ? '../assets/' : './assets/';
  })();

  const loadCache = new Map();
  function loadScript(src) {
    if (loadCache.has(src)) return loadCache.get(src);
    const p = new Promise(resolve => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => { s.remove(); resolve(true); };
      s.onerror = () => { loadCache.delete(src); s.remove(); resolve(false); };
      document.head.appendChild(s);
    });
    loadCache.set(src, p);
    return p;
  }

  function resolveInitialLang() {
    try {
      const q = new URLSearchParams(location.search).get('lang');
      if (q && LANG_MAP[q]) {
        return q;
      }
      const saved = localStorage.getItem('pg-lang');
      if (saved && LANG_MAP[saved]) return saved;
    } catch (e) {}
    return 'zh-CN';
  }

  const initialLang = resolveInitialLang();
  let currentLang = 'zh-CN';
  document.documentElement.lang = LANG_MAP[currentLang].htmlLang;

  function formatParams(str, params) {
    if (!params || typeof str !== 'string') return str;
    return str.replace(/\{(\w+)\}/g, (m, k) => (k in params ? String(params[k]) : m));
  }

  function tUI(key, params) {
    const dict = window.__PG_I18N_UI[currentLang];
    const raw = (dict && key in dict ? dict[key] : null) ?? DEFAULT_UI_ZH[key] ?? key;
    return formatParams(raw, params);
  }

  function registerUI(lang, dict) {
    window.__PG_I18N_UI[lang] = Object.assign({}, window.__PG_I18N_UI[lang] || {}, dict || {});
  }

  function registerGuide(stem, lang, dict) {
    if (!window.__PG_I18N_GUIDES[stem]) window.__PG_I18N_GUIDES[stem] = {};
    window.__PG_I18N_GUIDES[stem][lang] = dict || {};
  }

  async function loadUILang(lang) {
    if (lang === 'zh-CN') return true;
    if (window.__PG_I18N_UI[lang] && window.__PG_I18N_UI[lang]['__loaded']) return true;
    const ok = await loadScript(`${ASSETS_BASE}i18n/ui/${encodeURIComponent(lang)}.js?v=20261120.3`);
    if (ok && window.__PG_I18N_UI[lang]) {
      window.__PG_I18N_UI[lang]['__loaded'] = true;
      return true;
    }
    return false;
  }

  async function loadGuideLang(stem, lang) {
    if (!stem || lang === 'zh-CN') return true;
    if (window.__PG_I18N_GUIDES[stem] && window.__PG_I18N_GUIDES[stem][lang]) return true;
    const ok = await loadScript(`${ASSETS_BASE}i18n/guides/${encodeURIComponent(stem)}/${encodeURIComponent(lang)}.js?v=20261120.3`);
    return !!(ok && window.__PG_I18N_GUIDES[stem] && window.__PG_I18N_GUIDES[stem][lang]);
  }

  function applyStatic(root = document) {
    const dict = currentLang === 'zh-CN' ? null : window.__PG_I18N_UI[currentLang];
    const resolveText = (key, orig) => {
      if (currentLang === 'zh-CN') return orig;
      return (dict && key in dict ? dict[key] : null) ?? orig;
    };

    root.querySelectorAll('[data-i18n]').forEach(el => {
      if (!('origText' in el.dataset)) el.dataset.origText = el.textContent;
      el.textContent = resolveText(el.dataset.i18n, el.dataset.origText);
    });
    root.querySelectorAll('[data-i18n-html]').forEach(el => {
      if (!('origHtml' in el.dataset)) el.dataset.origHtml = el.innerHTML;
      el.innerHTML = resolveText(el.dataset.i18nHtml, el.dataset.origHtml);
    });
    root.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      if (!('origPlaceholder' in el.dataset)) el.dataset.origPlaceholder = el.getAttribute('placeholder') || '';
      el.setAttribute('placeholder', resolveText(el.dataset.i18nPlaceholder, el.dataset.origPlaceholder));
    });
    root.querySelectorAll('[data-i18n-aria]').forEach(el => {
      if (!('origAria' in el.dataset)) el.dataset.origAria = el.getAttribute('aria-label') || '';
      el.setAttribute('aria-label', resolveText(el.dataset.i18nAria, el.dataset.origAria));
    });
    root.querySelectorAll('[data-i18n-alt]').forEach(el => {
      if (!('origAlt' in el.dataset)) el.dataset.origAlt = el.getAttribute('alt') || '';
      el.setAttribute('alt', resolveText(el.dataset.i18nAlt, el.dataset.origAlt));
    });
    root.querySelectorAll('[data-i18n-title]').forEach(el => {
      if (!('origTitle' in el.dataset)) el.dataset.origTitle = el.getAttribute('title') || '';
      el.setAttribute('title', resolveText(el.dataset.i18nTitle, el.dataset.origTitle));
    });
    updateControlLabels();
  }

  // Technical keys never translated in guide objects
  const SKIP_KEYS = new Set([
    'slug', 'category', 'storageKey', 'index', 'key', 'id', 'value', 'icon', 'url', 'src',
    'next', 'kind', 'lang', 'pattern', 'layout', 'homeHref', 'href', 'filename', 'type',
    'purpose', 'deniedStorageKey', 'legacyStepIds', 'legacyStorageKeys', 'legacyStepMap',
    'entryAnswers', 'seeAlsoPosition', 'noteTone', 'wait', 'version', 'progressVersion',
    'ephemeralInputs', 'allowDirectNavigation', 'stop', 'sensitive', 'numeric', 'optional',
    'stage', 'phase', 'routes', 'os', 'width', 'height'
  ]);

  function translateValue(val, key, parentKey, dict) {
    if (val == null) return val;
    if (typeof val === 'function') {
      if (key === 'images') {
        return function (...args) {
          const out = val.apply(this, args);
          return Array.isArray(out) ? out.map(item => translateValue(item, '', 'images', dict)) : out;
        };
      }
      return val;
    }
    if (typeof val === 'string') {
      if (SKIP_KEYS.has(key)) return val;
      if (key === 'code' && parentKey === 'promo') return val; // promo.code e.g. t3ypef
      if (key === 'text' && parentKey === 'code') return val; // code[].text shell/config snippet
      return Object.prototype.hasOwnProperty.call(dict, val) ? dict[val] : val;
    }
    if (Array.isArray(val)) {
      return val.map(item => translateValue(item, '', key, dict));
    }
    if (typeof val === 'object') {
      const out = {};
      const isCodeObj = parentKey === 'code' || (typeof val.lang === 'string' && 'text' in val);
      for (const [k, v] of Object.entries(val)) {
        if (k === 'category' && typeof v === 'string') {
          out[k] = v;
        } else if (k === 'code' && typeof v === 'string') {
          out[k] = v;
        } else if (isCodeObj && k === 'text' && typeof v === 'string') {
          out[k] = v;
        } else {
          out[k] = translateValue(v, k, key, dict);
        }
      }
      return out;
    }
    return val;
  }

  function translateGuide(origGuide, stem, lang) {
    if (!origGuide || lang === 'zh-CN') return origGuide;
    const dict = window.__PG_I18N_GUIDES[stem] && window.__PG_I18N_GUIDES[stem][lang];
    if (!dict) return origGuide;
    return translateValue(origGuide, '', '', dict);
  }

  /* ---------- Theme Toggle & Language Switcher Controls ---------- */
  function isDark() {
    return document.documentElement.dataset.theme === 'dark';
  }
  function setTheme(dark) {
    if (dark) {
      document.documentElement.dataset.theme = 'dark';
      try { localStorage.setItem('pg-theme', 'dark'); } catch (e) {}
    } else {
      delete document.documentElement.dataset.theme;
      try { localStorage.setItem('pg-theme', 'light'); } catch (e) {}
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#131314' : '#1a73e8');
    updateControlLabels();
  }

  const ICON_SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>';
  const ICON_MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>';
  const ICON_GLOBE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>';
  const ICON_CHEVRON = '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:14px;height:14px"><path d="m6 9 6 6 6-6"/></svg>';
  const ICON_CHECK = '<svg class="pg-chk" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';

  let themeBtnEl = null, langBtnEl = null, langMenuEl = null;

  function updateControlLabels() {
    if (themeBtnEl) {
      const dark = isDark();
      const label = tUI(dark ? 'ctrl.theme_to_light' : 'ctrl.theme_to_dark');
      themeBtnEl.innerHTML = dark ? ICON_SUN : ICON_MOON;
      themeBtnEl.setAttribute('aria-label', label);
      themeBtnEl.setAttribute('title', label);
      themeBtnEl.setAttribute('aria-pressed', String(dark));
    }
    if (langBtnEl) {
      const info = LANG_MAP[currentLang] || SUPPORTED_LANGS[0];
      const aria = tUI('ctrl.lang_label');
      langBtnEl.setAttribute('aria-label', `${aria}: ${info.name}`);
      const fullEl = langBtnEl.querySelector('.pg-lang-full');
      const shortEl = langBtnEl.querySelector('.pg-lang-short');
      if (fullEl) fullEl.textContent = info.name;
      if (shortEl) shortEl.textContent = info.short;
    }
    if (langMenuEl) {
      langMenuEl.querySelectorAll('.pg-lang-opt').forEach(opt => {
        opt.setAttribute('aria-checked', String(opt.dataset.lang === currentLang));
      });
    }
  }

  function mountControls() {
    const slot = document.getElementById('pgControls');
    if (!slot || slot.dataset.mounted) return;
    slot.dataset.mounted = '1';

    themeBtnEl = document.createElement('button');
    themeBtnEl.type = 'button';
    themeBtnEl.className = 'pg-ctrl-btn pg-theme-btn';
    themeBtnEl.addEventListener('click', () => setTheme(!isDark()));

    const wrap = document.createElement('div');
    wrap.className = 'pg-lang-wrap';

    langBtnEl = document.createElement('button');
    langBtnEl.type = 'button';
    langBtnEl.className = 'pg-ctrl-btn pg-lang-btn';
    langBtnEl.setAttribute('aria-haspopup', 'menu');
    langBtnEl.setAttribute('aria-expanded', 'false');
    langBtnEl.innerHTML = `${ICON_GLOBE}<span class="pg-lang-full"></span><span class="pg-lang-short"></span>${ICON_CHEVRON}`;

    langMenuEl = document.createElement('div');
    langMenuEl.className = 'pg-lang-menu';
    langMenuEl.setAttribute('role', 'menu');
    langMenuEl.hidden = true;

    SUPPORTED_LANGS.forEach(l => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'pg-lang-opt';
      item.setAttribute('role', 'menuitemradio');
      item.dataset.lang = l.code;
      item.innerHTML = `<span>${l.name}</span>${ICON_CHECK}`;
      item.addEventListener('click', () => {
        closeMenu();
        setLang(l.code);
      });
      langMenuEl.appendChild(item);
    });

    function openMenu() {
      langMenuEl.hidden = false;
      langBtnEl.setAttribute('aria-expanded', 'true');
    }
    function closeMenu() {
      langMenuEl.hidden = true;
      langBtnEl.setAttribute('aria-expanded', 'false');
    }

    langBtnEl.addEventListener('click', e => {
      e.stopPropagation();
      if (langMenuEl.hidden) openMenu(); else closeMenu();
    });
    document.addEventListener('click', e => {
      if (!langMenuEl.hidden && !wrap.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !langMenuEl.hidden) {
        closeMenu();
        langBtnEl.focus();
      }
    });

    wrap.appendChild(langBtnEl);
    wrap.appendChild(langMenuEl);
    slot.appendChild(themeBtnEl);
    slot.appendChild(wrap);
    updateControlLabels();
  }

  let langSwitchSeq = 0;
  async function setLang(lang) {
    if (!LANG_MAP[lang]) return false;
    const seq = ++langSwitchSeq;
    const tasks = [loadUILang(lang)];
    if (window.AI_GUIDE_FILE) tasks.push(loadGuideLang(window.AI_GUIDE_FILE, lang));
    const results = await Promise.all(tasks);
    if (seq !== langSwitchSeq) return false;
    let status = document.getElementById('pgLangStatus');
    if (results.some(ok => !ok)) {
      if (!status) {
        status = document.createElement('p');
        status.id = 'pgLangStatus';
        status.className = 'pg-lang-status';
        status.setAttribute('role', 'status');
        const slot = document.getElementById('pgControls');
        if (slot) slot.appendChild(status);
      }
      status.textContent = tUI('ctrl.lang_error');
      status.hidden = false;
      return false;
    }
    if (status) status.hidden = true;
    currentLang = lang;
    try { localStorage.setItem('pg-lang', lang); } catch (e) {}
    try {
      const url = new URL(location.href);
      if (url.searchParams.has('lang')) {
        url.searchParams.set('lang', lang);
        history.replaceState(null, '', url.pathname + url.search + url.hash);
      }
    } catch (e) {}
    document.documentElement.lang = LANG_MAP[lang].htmlLang;

    applyStatic(document);
    if (typeof window.__pgApplyIndexLang === 'function') window.__pgApplyIndexLang(lang);
    if (typeof window.__pgApplyGuideLang === 'function') window.__pgApplyGuideLang(lang);
    return true;
  }

  async function init() {
    mountControls();
    await setLang(initialLang);
  }

  const readyPromise = (function () {
    if (document.readyState === 'loading') {
      return new Promise(resolve => {
        document.addEventListener('DOMContentLoaded', () => resolve(init()), { once: true });
      });
    }
    return init();
  })();

  window.PGI18N = {
    SUPPORTED_LANGS,
    getLang: () => currentLang,
    setLang,
    tUI,
    registerUI,
    registerGuide,
    loadUILang,
    loadGuideLang,
    applyStatic,
    translateGuide,
    ready: () => readyPromise
  };
})();
