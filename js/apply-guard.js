/* ═══════════════════════════════════════════════════════════════
 *  🛡️ ApplyGuard — kinga ya fomu za maombi (Shop + Maji)
 *   • Mtego wa roboti (sehemu iliyofichwa) + muda wa kujaza fomu
 *   • Ukaguzi wa simu ya Tanzania kabla ya kutuma
 *   • Uthibitisho wa simu kwa SMS (OTP) — dirisha lake lenyewe
 *  Matumizi:
 *    ApplyGuard.init();
 *    var res = await ApplyGuard.submit({ api: API, path: '/api/applications/shop', purpose: 'shop',
 *                                        phone: phone, payload: {...}, lang: 'en' });
 *    // res = { ok, status, data }  (data = jibu la server)
 * ═══════════════════════════════════════════════════════════════ */
(function () {
  var T0 = Date.now(), HP = null, LAST = {};
  var TX = {
    en: {
      title: 'Confirm your phone number', sub: 'We sent a 6-digit code by SMS to {p}. Enter it below.',
      ph: '6-digit code', ok: 'Confirm and send', cancel: 'Cancel', resend: 'Send a new code', wait: 'New code in {s}s',
      sending: 'Sending code…', bad: 'Enter the 6-digit code from the SMS.', change: 'Wrong number? Close and correct it.',
      phone: 'Enter a valid Tanzanian phone number — e.g. 0767830319 (10 digits).', net: 'Connection problem. Please try again.',
      nameFull: 'Enter your full name — first and last name (e.g. Given Mwaikambo).', nameNum: 'Your name should not contain numbers.',
      nameChars: 'Your name should contain letters only.', fake: '{f} does not look real — please enter the correct {f}.',
      need: 'Please enter the {f}.', fName: 'name', fBiz: 'business name', fLoc: 'location'
    },
    sw: {
      title: 'Thibitisha namba yako ya simu', sub: 'Tumekutumia namba ya tarakimu 6 kwa SMS kwenda {p}. Iweke hapa chini.',
      ph: 'Namba ya tarakimu 6', ok: 'Thibitisha na tuma', cancel: 'Ghairi', resend: 'Tuma namba mpya', wait: 'Namba mpya baada ya sekunde {s}',
      sending: 'Inatuma namba…', bad: 'Weka namba ya tarakimu 6 uliyotumiwa kwa SMS.', change: 'Namba si sahihi? Funga uirekebishe.',
      phone: 'Weka namba sahihi ya simu ya Tanzania — mf. 0767830319 (tarakimu 10).', net: 'Tatizo la mtandao. Jaribu tena.',
      nameFull: 'Andika jina kamili — jina la kwanza na la mwisho (mf. Given Mwaikambo).', nameNum: 'Jina lisiwe na namba.',
      nameChars: 'Jina liwe na herufi tu.', fake: '{f} halionekani halisi — weka {f} sahihi.',
      need: 'Weka {f}.', fName: 'jina', fBiz: 'jina la biashara', fLoc: 'mahali'
    }
  };
  function tx(lang, k, v) { var s = (TX[lang] || TX.en)[k] || k; Object.keys(v || {}).forEach(function (x) { s = s.split('{' + x + '}').join(v[x]); }); return s; }

  function normPhone(v) {
    var d = String(v || '').replace(/\D/g, '');
    if (d.indexOf('255') === 0 && d.length === 12) d = '0' + d.slice(3);
    else if (d.length === 9 && /^[67]/.test(d)) d = '0' + d;
    if (!/^0[67]\d{8}$/.test(d) || /^0[67](\d)\1{7}$/.test(d)) return null;
    return d;
  }

  // Ukaguzi wa taarifa (sawa na wa server) — kosa lionekane mara moja, kabla ya SMS
  var VOW = /[aeiouy]/, MASH = /(asdf|qwer|zxcv|sdfg|dfgh|fghj|ghjk|hjkl|xcvb|cvbn|vbnm|uiop|lkjh|poiu|mnbv)/, CONS = /[bcdfghjklmnpqrstvwxz]{5,}/;
  function lett(s) { return String(s || '').toLowerCase().replace(/[^a-zà-ÿ]/g, ''); }
  function junk(s) {
    var L = lett(s), seen = {}, n = 0;
    for (var i = 0; i < L.length; i++) if (!seen[L[i]]) { seen[L[i]] = 1; n++; }
    if (n < 2 || /(.)\1{2,}/.test(L) || (L.length >= 4 && !VOW.test(L)) || MASH.test(L)) return true;
    return String(s).toLowerCase().split(/[^a-zà-ÿ]+/).some(function (w) { return CONS.test(w); });
  }
  function checkFields(f, lang) {
    var T = function (k, v) { var r = tx(lang, k, v); return r.charAt(0).toUpperCase() + r.slice(1); };
    if (f.name !== undefined) {
      var nm = String(f.name || '').trim().replace(/\s+/g, ' ');
      if (/\d/.test(nm)) return T('nameNum');
      if (/[^a-zA-Zà-ÿÀ-ß\s.'’-]/.test(nm)) return T('nameChars');
      var ws = nm.split(' ').filter(function (w) { return lett(w).length >= 2; });
      if (ws.length < 2) return T('nameFull');
      for (var i = 0; i < ws.length; i++) if (junk(ws[i]) || (lett(ws[i]).length >= 3 && !VOW.test(lett(ws[i])))) return T('fake', { f: tx(lang, 'fName') });
    }
    if (f.business !== undefined) {
      if (!String(f.business || '').trim()) { if (f.businessRequired) return T('need', { f: tx(lang, 'fBiz') }); }
      else if (lett(f.business).length < 2 || junk(f.business)) return T('fake', { f: tx(lang, 'fBiz') });
    }
    if (f.location !== undefined) {
      if (lett(f.location).length < 3) return T('need', { f: tx(lang, 'fLoc') });
      if (junk(f.location)) return T('fake', { f: tx(lang, 'fLoc') });
    }
    return null;
  }
  function fieldsOf(o) {
    var p = o.payload || {}, f = {};
    var nm = p.applicant_name !== undefined ? p.applicant_name : p.name; if (nm !== undefined) f.name = nm;
    var bz = p.business_name !== undefined ? p.business_name : p.businessName; if (bz !== undefined) f.business = bz;
    if (p.location !== undefined) f.location = p.location;
    return f;
  }

  function init() {
    T0 = Date.now();
    if (HP) return;
    // Mtego: mtu halisi haioni wala haiwezi kuifikia kwa Tab; roboti zinazojaza kila sehemu zinaijaza
    HP = document.createElement('input');
    HP.type = 'text'; HP.name = 'website'; HP.tabIndex = -1; HP.autocomplete = 'off'; HP.setAttribute('aria-hidden', 'true');
    HP.style.cssText = 'position:absolute;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0';
    (document.querySelector('form') || document.body).appendChild(HP);
  }
  function extra() { return { website: HP ? HP.value : '', form_ms: Date.now() - T0 }; }

  // ── Dirisha la OTP ──
  var css = false;
  function ensureCss() {
    if (css) return; css = true;
    var st = document.createElement('style');
    st.textContent = '.ag-ov{position:fixed;inset:0;background:rgba(6,16,30,.6);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px}' +
      '.ag-box{background:#fff;color:#0A2540;border-radius:18px;max-width:400px;width:100%;padding:24px 22px;box-shadow:0 20px 60px rgba(0,0,0,.3);font-family:inherit}' +
      '.ag-box h3{margin:0 0 6px;font-size:19px;color:#0A2540!important;font-weight:800}.ag-box p{margin:0 0 14px;color:#475A6E!important;font-size:14px;line-height:1.5}' +
      '.ag-in{color:#0A2540!important;background:#fff!important}' +
      '.ag-in{width:100%;box-sizing:border-box;border:1.5px solid #D5DEE8;border-radius:12px;padding:13px;font-size:24px;letter-spacing:8px;text-align:center;font-weight:800;outline:0}' +
      '.ag-in:focus{border-color:#0D3D2E}.ag-in::placeholder{letter-spacing:normal;font-size:15px;font-weight:500}' +
      '.ag-err{color:#B91C1C;font-size:13.5px;min-height:18px;margin:8px 0}' +
      '.ag-ok{width:100%;border:0;border-radius:12px;padding:14px;font-size:15.5px;font-weight:800;background:#0D3D2E;color:#fff;cursor:pointer}' +
      '.ag-ok:disabled{opacity:.6}.ag-row{display:flex;justify-content:space-between;gap:10px;margin-top:12px;font-size:13.5px}' +
      '.ag-row button{background:none;border:0;color:#0D3D2E;font-weight:700;cursor:pointer;padding:4px;font-size:13.5px}.ag-row button:disabled{color:#94A3B8;cursor:default}' +
      '.ag-hint{font-size:12.5px;color:#7A8DA3;margin-top:10px}';
    document.head.appendChild(st);
  }

  async function postJson(url, body) {
    var r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    var j = {}; try { j = await r.json(); } catch (e) { /* hakuna */ }
    return { status: r.status, ok: r.ok && j.success !== false, data: j };
  }

  // Inafungua dirisha; inarudisha { otp_id, otp_code } au null (amesitisha)
  function askCode(o, st, errMsg) {
    ensureCss();
    return new Promise(function (resolve) {
      var ov = document.createElement('div'); ov.className = 'ag-ov';
      ov.innerHTML = '<div class="ag-box" role="dialog" aria-modal="true" aria-labelledby="ag-t"><h3 id="ag-t"></h3><p class="ag-sub"></p>' +
        '<input class="ag-in" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="OTP">' +
        '<div class="ag-err" role="alert"></div><button type="button" class="ag-ok"></button>' +
        '<div class="ag-row"><button type="button" class="ag-re"></button><button type="button" class="ag-x"></button></div><div class="ag-hint"></div></div>';
      document.body.appendChild(ov);
      var q = function (c) { return ov.querySelector(c); }, inp = q('.ag-in'), err = q('.ag-err'), re = q('.ag-re'), timer = null;
      q('#ag-t').textContent = tx(o.lang, 'title');
      q('.ag-sub').textContent = tx(o.lang, 'sub', { p: st.masked || o.phone });
      inp.placeholder = tx(o.lang, 'ph'); q('.ag-ok').textContent = tx(o.lang, 'ok'); q('.ag-x').textContent = tx(o.lang, 'cancel');
      q('.ag-hint').textContent = tx(o.lang, 'change');
      if (errMsg) err.textContent = errMsg;
      function tick() {
        clearInterval(timer);
        var left = Math.max(0, Math.ceil((st.nextAt - Date.now()) / 1000));
        var upd = function () {
          left = Math.max(0, Math.ceil((st.nextAt - Date.now()) / 1000));
          re.disabled = left > 0; re.textContent = left > 0 ? tx(o.lang, 'wait', { s: left }) : tx(o.lang, 'resend');
          if (!left) clearInterval(timer);
        };
        upd(); timer = setInterval(upd, 1000);
      }
      tick();
      function close(v) { clearInterval(timer); ov.remove(); resolve(v); }
      inp.addEventListener('input', function () { inp.value = inp.value.replace(/\D/g, '').slice(0, 6); err.textContent = ''; });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') q('.ag-ok').click(); });
      q('.ag-ok').onclick = function () {
        if (!/^\d{6}$/.test(inp.value)) { err.textContent = tx(o.lang, 'bad'); inp.focus(); return; }
        close({ otp_id: st.otpId, otp_code: inp.value });
      };
      q('.ag-x').onclick = function () { close(null); };
      re.onclick = async function () {
        re.disabled = true; re.textContent = tx(o.lang, 'sending');
        var r = await sendCode(o, st);
        if (r) err.textContent = r; else { err.textContent = ''; inp.value = ''; }
        tick(); inp.focus();
      };
      setTimeout(function () { inp.focus(); }, 50);
    });
  }

  // Inatuma SMS; inarudisha ujumbe wa kosa au null
  async function sendCode(o, st) {
    try {
      var r = await postJson(o.api + '/api/applications/otp', { phone: o.phone, purpose: o.purpose, email: (o.payload && (o.payload.applicant_email || o.payload.email)) || '', fields: fieldsOf(o) });
      if (!r.ok) { if (r.data.data && r.data.data.wait) st.nextAt = Date.now() + r.data.data.wait * 1000; return r.data.message || tx(o.lang, 'net'); }
      var d = r.data.data || {};
      if (!d.required) { st.notRequired = true; return null; }
      st.otpId = d.otp_id; st.masked = d.phone; st.nextAt = Date.now() + (d.resend_in || 60) * 1000; st.sentAt = Date.now();
      return null;
    } catch (e) { return tx(o.lang, 'net'); }
  }

  // Tuma ombi: thibitisha simu kwanza (kama inahitajika), kisha tuma; namba ikikosewa, uliza tena
  async function submit(o) {
    o.lang = o.lang || 'en';
    if (!normPhone(o.phone)) return { ok: false, status: 400, data: { message: tx(o.lang, 'phone') } };
    var ff = fieldsOf(o); ff.businessRequired = o.purpose !== 'wallet';
    var fe = checkFields(ff, o.lang);
    if (fe) return { ok: false, status: 400, data: { message: fe } };
    // Namba iliyotumwa karibuni kwa simu hii (mf. alifunga dirisha) — itumike tena badala ya kutuma SMS mpya
    var key = o.purpose + ':' + normPhone(o.phone), st = LAST[key];
    if (!st || !st.otpId || Date.now() - st.sentAt > 9 * 60000) {
      st = { otpId: null, nextAt: 0 };
      var e = await sendCode(o, st);
      if (e && !st.otpId) return { ok: false, status: 400, data: { message: e } };
      if (st.otpId) LAST[key] = st;
    }
    var creds = {}, errMsg = null;
    for (var i = 0; i < 6; i++) {
      if (!st.notRequired) {
        creds = await askCode(o, st, errMsg);
        if (!creds) return { ok: false, cancelled: true, status: 0, data: {} };
      }
      var body = Object.assign({}, o.payload, extra(), creds);
      var r;
      try { r = await postJson(o.api + o.path, body); } catch (x) { return { ok: false, status: 0, data: { message: tx(o.lang, 'net') } }; }
      if (r.ok) { delete LAST[key]; return r; }
      if (r.data.code === 'OTP_INVALID' || r.data.code === 'OTP_REQUIRED') {
        errMsg = r.data.message;
        if (/mpya|new code/i.test(errMsg || '')) { var e2 = await sendCode(o, st); if (e2) errMsg = e2; }
        continue;
      }
      return r;
    }
    return { ok: false, status: 400, data: { message: errMsg || tx(o.lang, 'net') } };
  }

  window.ApplyGuard = { init: init, extra: extra, normPhone: normPhone, submit: submit, checkFields: checkFields };
})();
