/* ═══════════════════════════════════════════════════════════════
   SmartKembo — shared header + footer for every page.
   Add to a page:  <link rel="stylesheet" href="/css/site.css">
                   <script src="/js/layout.js" defer></script>
   Pages that must not get the header (e.g. the AI app) set <body data-layout="none">.
   Contact details live here only — change them once, every page updates.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var CONTACT = {
    phone: '+255 767 830 319',
    phoneHref: 'tel:+255767830319',
    whatsapp: 'https://wa.me/255767830319',
    telegram: 'https://t.me/smartkembo1',
    email: 'smdsgroups@gmail.com',
    city: 'Dar es Salaam, Tanzania',
  };

  // ── SOCIAL MEDIA ─────────────────────────────────────────────
  // Paste the full link of each page between the quotes, e.g.
  //   instagram: 'https://instagram.com/smartkembo',
  // Leave a link empty ('') to hide that button. Buttons show in the
  // footer of every page and on the Contact page.
  var SOCIAL = {
    instagram: 'https://www.instagram.com/smartkembo',
    facebook:  'https://www.facebook.com/smartkemboo',
    tiktok:    'https://www.tiktok.com/@smartkembo',
    youtube:   'https://youtube.com/channel/UCr4KFnMPy1mLFRKqDAFOc6Q',
    x:         'https://twitter.com/Smartkembodisco',
    linkedin:  'https://www.linkedin.com/company/smartkembo',
  };
  var LOGIN = 'https://smartkembo-app.vercel.app/login-owner.html';
  window.SK_CONTACT = CONTACT;

  var SOCIAL_NAMES = { whatsapp: 'WhatsApp', telegram: 'Telegram', instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', youtube: 'YouTube', x: 'X (Twitter)', linkedin: 'LinkedIn' };
  var SOCIAL_ICONS = { whatsapp: '💬', telegram: '✈️', instagram: '📸', facebook: '👍', tiktok: '🎵', youtube: '▶️', x: '✖️', linkedin: '💼' };
  function socialLinks() {
    var all = { whatsapp: CONTACT.whatsapp, telegram: CONTACT.telegram };
    Object.keys(SOCIAL).forEach(function (k) { if (/^https?:\/\//.test(SOCIAL[k] || '')) all[k] = SOCIAL[k]; });
    return Object.keys(all).filter(function (k) { return all[k]; }).map(function (k) {
      return '<a class="sk-social-btn" href="' + all[k] + '" target="_blank" rel="noopener" aria-label="SmartKembo on ' + SOCIAL_NAMES[k] + '">' +
        '<span aria-hidden="true">' + SOCIAL_ICONS[k] + '</span>' + SOCIAL_NAMES[k] + '</a>';
    }).join('');
  }

  var NAV = [
    ['/', 'Home'],
    ['/wifi', 'WiFi'],
    ['/water', 'Water'],
    ['/pos-system', 'Shop & POS'],
    ['/electronics', 'Electronics'],
    ['/about', 'About'],
    ['/contact', 'Contact'],
  ];

  var LOGO = '<a href="/" class="sk-logo" aria-label="SmartKembo home">' +
    '<span class="sk-logo-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="#032029" stroke-width="2.6" stroke-linecap="round">' +
    '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg></span>' +
    '<span>Smart<b>Kembo</b></span></a>';

  function page(p) { return (String(p || '').split(/[?#]/)[0].replace(/^.*\//, '').replace(/\.html$/, '') || 'index'); }
  var here = page(location.pathname);
  var isActive = function (href) { return page(href) === here; };

  function header() {
    var links = NAV.map(function (n) {
      return '<a href="' + n[0] + '"' + (isActive(n[0]) ? ' class="active" aria-current="page"' : '') + '>' + n[1] + '</a>';
    }).join('');
    var mlinks = [['/', 'Home'], ['/wifi', 'WiFi Vending'], ['/water', 'Water Vending']].concat(NAV.slice(3)).concat([['/tutorials', 'Tutorials'], ['/shop', 'Electronics Shop']]).map(function (n) {
      return '<a class="m-link' + (isActive(n[0]) ? ' active' : '') + '" href="' + n[0] + '">' + n[1] + '</a>';
    }).join('');
    return '<a class="skip-link" href="#main">Skip to content</a>' +
      '<header class="sk-header"><div class="wrap">' + LOGO +
      '<nav class="sk-nav" aria-label="Main">' + links + '</nav>' +
      '<div class="sk-actions">' +
        '<a href="/lipa-token" class="btn btn-outline btn-sm sk-token" aria-label="Pay machine token">💧 <span class="t-long">Pay token</span><span class="t-short">Token</span></a>' +
        '<a href="' + LOGIN + '" class="btn btn-ghost btn-sm sk-login">Log in</a>' +
        '<a href="/get-started" class="btn btn-primary btn-sm hide-m">Get started</a>' +
        '<button class="sk-menu-btn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="sk-mobile">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>' +
      '</div></div></header>' +
      '<div class="sk-mobile" id="sk-mobile" role="dialog" aria-modal="true" aria-label="Menu">' +
        '<div class="m-top">' + LOGO + '<button class="sk-menu-close" type="button" aria-label="Close menu">✕</button></div>' + mlinks +
        '<div class="m-actions">' +
          '<a href="/get-started" class="btn btn-primary btn-lg">Get started</a>' +
          '<a href="' + LOGIN + '" class="btn btn-outline btn-lg">Log in</a>' +
          '<a href="/lipa-token" class="btn btn-outline btn-lg">💧 Pay token</a>' +
        '</div></div>';
  }

  function footer() {
    var y = new Date().getFullYear();
    return '<footer class="sk-footer"><div class="wrap">' +
      '<div class="sk-footer-grid">' +
        '<div class="brand">' + LOGO +
          '<p>Smart vending systems for WiFi, water and shops — built in Tanzania for business owners who want to earn without standing at the counter.</p>' +
          '<a href="/pakua-app" class="btn btn-primary btn-sm">📲 Download the Vending app</a>' +
          '<div class="sk-social" aria-label="Follow SmartKembo">' + socialLinks() + '</div></div>' +
        '<div><h4>Products</h4>' +
          '<a href="/wifi">WiFi Vending</a><a href="/water">Water Vending</a><a href="/pos-system">Shop &amp; POS</a>' +
          '<a href="/electronics">Electronics Hub</a><a href="/shop">Electronics Shop</a><a href="/ai">SmartKembo AI</a></div>' +
        '<div><h4>For customers</h4>' +
          '<a href="/lipa-token">Pay machine token</a><a href="/pakua-app">Download app</a>' +
          '<a href="/get-started">Get started</a><a href="' + LOGIN + '">Owner login</a></div>' +
        '<div><h4>Company</h4>' +
          '<a href="/about">About us</a><a href="/services">All services</a><a href="/projects">Use cases</a>' +
          '<a href="/tutorials">Tutorials</a><a href="/contact">Contact</a></div>' +
        '<div><h4>Talk to us</h4>' +
          '<a href="' + CONTACT.phoneHref + '">' + CONTACT.phone + '</a>' +
          '<a href="' + CONTACT.whatsapp + '" target="_blank" rel="noopener">WhatsApp</a>' +
          '<a href="' + CONTACT.telegram + '" target="_blank" rel="noopener">Telegram</a>' +
          '<a href="mailto:' + CONTACT.email + '">' + CONTACT.email + '</a>' +
          '<a href="/contact">' + CONTACT.city + '</a></div>' +
      '</div>' +
      '<div class="sk-footer-bottom"><span>© ' + y + ' SMDS Groups Company Limited · SmartKembo</span><span>Made in Tanzania 🇹🇿</span></div>' +
      '</div></footer>';
  }

  function mount() {
    if (document.body.getAttribute('data-layout') === 'none') return;
    if (!document.querySelector('.sk-header')) document.body.insertAdjacentHTML('afterbegin', header());
    var closeBtn = document.querySelector('.sk-menu-close');
    if (!document.querySelector('.sk-footer') && document.body.getAttribute('data-footer') !== 'none') document.body.insertAdjacentHTML('beforeend', footer());
    var btn = document.querySelector('.sk-menu-btn'), panel = document.getElementById('sk-mobile');
    if (btn && panel) {
      var set = function (open) {
        panel.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        document.body.style.overflow = open ? 'hidden' : '';
      };
      btn.addEventListener('click', function () { set(!panel.classList.contains('open')); });
      if (closeBtn) closeBtn.addEventListener('click', function () { set(false); });
      panel.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    }
    // Social media buttons wherever a page has <div data-social></div>
    document.querySelectorAll('[data-social]').forEach(function (el) { el.classList.add('sk-social'); el.innerHTML = socialLinks(); });
    // Fill any [data-contact] placeholders on the page
    document.querySelectorAll('[data-contact]').forEach(function (el) {
      var k = el.getAttribute('data-contact');
      if (k === 'phone') { el.textContent = CONTACT.phone; if (el.tagName === 'A') el.href = CONTACT.phoneHref; }
      if (k === 'email') { el.textContent = CONTACT.email; if (el.tagName === 'A') el.href = 'mailto:' + CONTACT.email; }
      if (k === 'whatsapp' && el.tagName === 'A') el.href = CONTACT.whatsapp;
      if (k === 'telegram' && el.tagName === 'A') el.href = CONTACT.telegram;
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();

  // SmartKembo AI chat bubble (not on the AI page itself)
  if (here !== 'ai') {
    var s = document.createElement('script');
    s.src = '/js/smartkembo-ai.js';
    s.defer = true;
    document.head.appendChild(s);
  }
})();
