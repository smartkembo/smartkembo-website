/* ═══════════════════════════════════════════════════════════════
   SKLang — tiny English/Swahili switch for customer pages
   (Pay token, Download app, Online shop). English is the default.
   The visitor's choice is remembered on their device.

   Use:
     SKLang.init({ en: {...}, sw: {...} });
     <span data-t="key"></span>            → textContent
     <span data-t-html="key"></span>       → innerHTML (trusted strings only)
     <input data-t-ph="key">               → placeholder
     <button data-t-aria="key">            → aria-label
     <div data-lang-switch></div>          → EN | SW buttons are drawn here
     SKLang.t('key', { n: 3 })             → "{n}" placeholders are filled
     SKLang.onChange(fn)                   → re-render dynamic parts
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var KEY = 'sk_lang';
  var dict = { en: {}, sw: {} }, listeners = [];
  var lang = 'en';
  try { var saved = localStorage.getItem(KEY); if (saved === 'sw' || saved === 'en') lang = saved; } catch (e) { /* storage blocked */ }
  try { var q = new URLSearchParams(location.search).get('lang'); if (q === 'sw' || q === 'en') lang = q; } catch (e) {}

  function t(key, vars) {
    var s = (dict[lang] && dict[lang][key] != null) ? dict[lang][key] : (dict.en[key] != null ? dict.en[key] : key);
    if (vars) s = String(s).replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
    return s;
  }
  function apply(root) {
    root = root || document;
    root.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = t(el.getAttribute('data-t')); });
    root.querySelectorAll('[data-t-html]').forEach(function (el) { el.innerHTML = t(el.getAttribute('data-t-html')); });
    root.querySelectorAll('[data-t-ph]').forEach(function (el) { el.setAttribute('placeholder', t(el.getAttribute('data-t-ph'))); });
    root.querySelectorAll('[data-t-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-t-aria'))); });
    document.documentElement.lang = lang;
    if (dict[lang] && dict[lang]._title) document.title = dict[lang]._title;
    drawSwitch();
  }
  function drawSwitch() {
    document.querySelectorAll('[data-lang-switch]').forEach(function (box) {
      if (!box.firstChild) {
        box.setAttribute('role', 'group');
        box.setAttribute('aria-label', 'Language');
        box.className = (box.className + ' sk-lang').trim();
        box.innerHTML = '<button type="button" data-l="en">EN</button><button type="button" data-l="sw">SW</button>';
        box.addEventListener('click', function (e) { var b = e.target.closest('[data-l]'); if (b) set(b.getAttribute('data-l')); });
      }
      box.querySelectorAll('[data-l]').forEach(function (b) {
        var on = b.getAttribute('data-l') === lang;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });
  }
  function set(l) {
    if (l !== 'en' && l !== 'sw') return;
    lang = l;
    try { localStorage.setItem(KEY, l); } catch (e) {}
    apply();
    listeners.forEach(function (fn) { try { fn(lang); } catch (e) { /* keep going */ } });
  }
  // Switch styles (works on any page background)
  var css = document.createElement('style');
  css.textContent = '.sk-lang{display:inline-flex;border:1px solid rgba(148,196,255,.35);border-radius:999px;padding:3px;gap:2px;background:rgba(0,0,0,.15)}' +
    '.sk-lang button{min-width:44px;min-height:34px;border:0;border-radius:999px;background:transparent;color:inherit;font:700 13px/1 system-ui,sans-serif;cursor:pointer;opacity:.75}' +
    '.sk-lang button[aria-pressed="true"]{background:#22D3EE;color:#032029;opacity:1}';
  document.head.appendChild(css);

  window.SKLang = {
    init: function (d) {
      dict.en = d.en || {}; dict.sw = d.sw || {};
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { apply(); });
      else apply();
    },
    t: t, apply: apply, set: set,
    get lang() { return lang; },
    onChange: function (fn) { listeners.push(fn); }
  };
})();
