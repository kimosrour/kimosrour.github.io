/* قطاراتي — مواعيد وأسعار قطارات مصر
   البيانات من واجهة الهيئة القومية لسكك حديد مصر (ENR). لا حجز، لا تذاكر. */
(function () {
  'use strict';

  var HOSTS = ['https://enr.gov.eg', 'https://obs.enr.gov.eg'];
  var CACHE_TTL = 5 * 60 * 1000;        // نتيجة طازة
  var CACHE_MAX = 24 * 60 * 60 * 1000;  // أقدم من كده تتشال
  var TIMEOUT = 20000;                  // قطع البحث بعد 20 ثانية
  var DAYS = 14;                        // من بكرة لـ 14 يوم

  var CLASSES = {
    '1210000': { ar: 'أولى مكيفة', en: 'AC 1', ac: true },
    '1210001': { ar: 'ثانية مكيفة', en: 'AC 2', ac: true },
    '1210061': { ar: 'ثالثة مكيفة', en: 'AC 3', ac: true },
    '1210002': { ar: 'أولى عادية', en: 'Norm 1' },
    '1210003': { ar: 'ثانية عادية', en: 'Norm 2' },
    '1210004': { ar: 'ثالثة عادية', en: 'Norm 3' },
    '1210005': { ar: 'ثانية مميزة', en: 'Reno 2' },
    '1210006': { ar: 'ثالثة عادية محسنة', en: 'Reno 3' },
    '1210007': { ar: 'ثالثة مطورة', en: 'Dev 3' },
    '1210008': { ar: 'ضواحي', en: 'Suburb' },
    '1210058': { ar: 'ثالثة تهوية بحري', en: 'G.A.L' },
    '1210059': { ar: 'ثالثة تهوية', en: 'GA 2' },
    '1210060': { ar: 'محسنة', en: 'Improved' },
    '1210062': { ar: 'ثالثة عادية تحيا مصر', en: 'Norm 3 Tahia' },
    '928779217255072741': { ar: 'ثالثة مكيفة بحري', en: 'AC 3 Bahri', ac: true },
    '1095805278246807309': { ar: 'ثانية مكيفة', en: 'AC 2 m', ac: true },
    '1139231738008642234': { ar: 'VIP', en: 'TOP VIP', ac: true },
    '1087711519230591973': { ar: 'بريميوم VIP', en: 'PRIMUM VIP', ac: true }
  };

  var ICON = {
    train: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.2" y="5.6" width="17.6" height="9.4" rx="3"/><path d="M3.2 11.1h17.6"/><path d="M7.4 5.6v5.5M12 5.6v5.5M16.6 5.6v5.5"/><circle cx="7.8" cy="17.8" r="1.45"/><circle cx="16.2" cy="17.8" r="1.45"/><path d="M2.2 21h19.6"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4L17 7M7 17l-1.6 1.6"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4v14M8 18l-3-3M8 18l3-3M16 20V6M16 6l-3 3M16 6l3 3"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3.4"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    go: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 1.8"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.2"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.4"/><path d="M20 20l-4.2-4.2"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 1 1 12 0c0 4 1.4 5.6 2 6.4H4c.6-.8 2-2.4 2-6.4z"/><path d="M9.6 19.2a2.6 2.6 0 0 0 4.8 0"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5.5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="18.5" r="2.6"/><path d="M8.3 10.8 15.7 6.8M8.3 13.2l7.4 4"/></svg>',
    fb: '<svg viewBox="0 0 24 24" role="img" aria-label="Facebook"><circle cx="12" cy="12" r="12" fill="#1877F2"/><g transform="translate(5.35,2.4) scale(0.0422)"><path fill="#fff" d="M279.14 288l14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06h40.42V6.26S260.43 0 225.36 0c-73.22 0-121.08 44.38-121.08 124.72v70.62H22.89V288h81.39v224h100.17V288z"/></g></svg>',
    empty: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.2" y="5.6" width="17.6" height="9.4" rx="3"/><path d="M3.2 11.1h17.6M7.4 5.6v5.5M12 5.6v5.5M16.6 5.6v5.5"/><circle cx="7.8" cy="17.8" r="1.45"/><circle cx="16.2" cy="17.8" r="1.45"/><path d="M2.2 21h19.6"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.5l8.5 15H3.5z"/><path d="M12 10v4M12 16.6v.2"/></svg>'
  };

  var AR_FIX = {
    'CAIRO': 'القاهرة', 'ALEXANDRIA': 'الإسكندرية', 'EL-GIZA': 'الجيزة', 'ASWAN': 'أسوان', 'LUXOR': 'الأقصر',
    'ASYUT': 'أسيوط', 'EL-MNSOURA': 'المنصورة', 'DAMIETTA': 'دمياط', 'PORT SAID': 'بورسعيد', 'SUEZ': 'السويس',
    'EL-MINIA': 'المنيا', 'BENI SUEF': 'بني سويف', 'QENA': 'قنا', 'ISNA': 'إسنا', 'IDFU': 'إدفو', 'KOM OMBO': 'كوم أمبو',
    'EL-ZQAZYQ': 'الزقازيق', 'BANHA': 'بنها', 'TANTA': 'طنطا', 'DAMNHOUR': 'دمنهور', 'KAFR EL-ZAIAT': 'كفر الزيات',
    'SIDI GABER': 'سيدي جابر', 'MALLAWI': 'ملوي', 'EL-BALYANA': 'البلينا', 'GIRGA': 'جرجا', 'TAHTA': 'طهطا', 'TEMA': 'طما',
    'SOHAG': 'سوهاج', 'NAG HAMMADI': 'نجع حمادي', 'ABU TISHT': 'أبوتشت', 'QUS': 'قوص', 'EL-MARAGHA': 'المراغة',
    'BANI MAZAR': 'بني مزار', 'BIRKAT EL-SABA': 'بركة السبع', 'ITAI EL-BARUD': 'إيتاي البارود',
    'QUESNA': 'قويسنا', 'EL-KANATER EL KHAYRYAH': 'القناطر الخيرية', 'SHUBRA EL-KHEIMA': 'شبرا الخيمة'
  };

  function displayAr(s) {
    if (!s) return '';
    if (AR_FIX[s.e]) return AR_FIX[s.e];
    var a = s.a || s.e || '';
    if (/ه$/.test(a)) a = a.slice(0, -1) + 'ة';
    return a;
  }

  var LINES = [
    { f: 'CAIRO', t: 'ALEXANDRIA', a: 'القاهرة', b: 'الإسكندرية', km: 208, acc: '#0A2A66' },
    { f: 'CAIRO', t: 'LUXOR', a: 'القاهرة', b: 'الأقصر', km: 671, acc: '#128A45' },
    { f: 'CAIRO', t: 'ASWAN', a: 'القاهرة', b: 'أسوان', km: 879, acc: '#D63B36' },
    { f: 'CAIRO', t: 'PORT SAID', a: 'القاهرة', b: 'بورسعيد', km: 237, acc: '#E8951A' }
  ];

  var POPULAR = ['CAIRO', 'ALEXANDRIA', 'EL-GIZA', 'ASWAN', 'LUXOR', 'TANTA', 'EL-MNSOURA', 'PORT SAID', 'SUEZ', 'DAMIETTA', 'ASYUT', 'SOHAG'];

  var state = {
    stations: [],
    byId: {},
    from: null,
    to: null,
    date: null,
    filter: 'all',
    view: 'home',
    ac: null,
    cancelled: false,
    timer: null,
    startedAt: 0
  };

  /* ---------- helpers ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var app = document.getElementById('app');
  var sheetEl = document.getElementById('sheet');
  var sheetIn = document.getElementById('sheetIn');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function norm(s) {
    return String(s || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[^\w\u0600-\u06FF]+/g, '')
      .toLowerCase();
  }

  function todayCairo() {
    var p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    var o = {};
    p.forEach(function (x) { o[x.type] = x.value; });
    return o.year + '-' + o.month + '-' + o.day;
  }

  function addDays(iso, n) {
    var d = new Date(iso + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }

  function dayList() {
    var out = [], t = todayCairo();
    for (var i = 1; i <= DAYS; i++) out.push(addDays(t, i));
    return out;
  }

  function fmtDay(iso, short) {
    var d = new Date(iso + 'T12:00:00+02:00');
    var opts = { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Cairo' };
    var s = new Intl.DateTimeFormat('ar-EG-u-nu-latn', opts).format(d).replace(/،/g, '');
    if (short) return s;
    var tomorrow = addDays(todayCairo(), 1);
    return (iso === tomorrow ? 'بكرة — ' : '') + s;
  }

  function fmtTime(iso) { return (iso || '').slice(11, 16); }

  function fmtDur(min) {
    min = Math.max(0, Math.round(min || 0));
    var h = Math.floor(min / 60), m = min % 60;
    if (!h) return m + ' د';
    return h + ' س' + (m ? ' ' + m + ' د' : '');
  }

  function money(piastres) {
    var v = piastres / 100;
    return (Math.round(v * 100) / 100).toString();
  }

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function unstore(k) { try { localStorage.removeItem(k); } catch (e) { } }

  function cacheKey(f, t, d) { return 'q1:' + f + ':' + t + ':' + d; }
  function cacheGet(f, t, d) {
    var raw = store(cacheKey(f, t, d));
    if (!raw) return null;
    try {
      var o = JSON.parse(raw);
      if (!o || !o.t || Date.now() - o.t > CACHE_MAX) { unstore(cacheKey(f, t, d)); return null; }
      return o;
    } catch (e) { return null; }
  }
  function cacheSet(f, t, d, trips) {
    try { localStorage.setItem(cacheKey(f, t, d), JSON.stringify({ t: Date.now(), trips: trips })); } catch (e) { }
  }

  /* ---------- theme ---------- */
  var THEME_KEY = 'q1:theme:user';
  function applyTheme(mode, persist) {
    document.documentElement.dataset.theme = mode;
    if (persist) store(THEME_KEY, mode);
    var m = document.querySelector('meta[name=theme-color]');
    if (m) m.setAttribute('content', mode === 'dark' ? '#080E1A' : '#021A44');
  }
  function savedTheme() {
    var v = store(THEME_KEY);
    return (v === 'dark' || v === 'light') ? v : null;
  }
  function systemDark() {
    if (typeof window.__sysDark === 'boolean') return window.__sysDark;
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }
  function themeIcon() {
    var b = document.querySelector('#themeBtn');
    if (b) b.innerHTML = document.documentElement.dataset.theme === 'dark' ? ICON.sun : ICON.moon;
  }
  function initTheme() {
    unstore('q1:theme');
    applyTheme(savedTheme() || (systemDark() ? 'dark' : 'light'), false);
  }
  window.__applySystemTheme = function () {
    if (savedTheme()) return;
    applyTheme(systemDark() ? 'dark' : 'light', false);
    themeIcon();
  };
  function toggleTheme() {
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', true);
    render();
  }
  try {
    var mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
    if (mq && mq.addEventListener) mq.addEventListener('change', function () { window.__applySystemTheme(); });
  } catch (e) { }

  /* ---------- data ---------- */
  function loadStations() {
    return fetch('stations.json').then(function (r) { return r.json(); }).then(function (list) {
      state.stations = list;
      state.byId = {};
      list.forEach(function (s) { s.d = displayAr(s); state.byId[s.i] = s; });
      return list;
    });
  }

  function byName(n) {
    for (var i = 0; i < state.stations.length; i++) if (state.stations[i].e === n) return state.stations[i];
    return null;
  }

  function searchUrl(f, t, d) {
    return HOSTS[0] + '/api/v1/tickets/search?from=' + encodeURIComponent(f) + '&to=' + encodeURIComponent(t) +
      '&departureDate=' + d + '&skip_places_information=true';
  }

  function apiSearch(f, t, d, signal) {
    var i = 0;
    function attempt() {
      return fetch(searchUrl(f, t, d).replace(HOSTS[0], HOSTS[i]), { signal: signal, headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .catch(function (e) {
          if (e && e.name === 'AbortError') throw e;
          i++;
          if (i < HOSTS.length) return attempt();
          throw e;
        });
    }
    return attempt();
  }

  function normalize(raw) {
    var out = [];
    (raw || []).forEach(function (trip) {
      var st = trip.steps && trip.steps[0];
      if (!st || !st.train || !st.train.name) return;
      if (trip.steps.length > 1) return; // v1: قطارات مباشرة بس
      var classes = [];
      var map = trip.classesCostMap || {};
      Object.keys(map).forEach(function (id) {
        var meta = CLASSES[id] || { ar: 'درجة أخرى', en: id };
        classes.push({ id: id, ar: meta.ar, en: meta.en, ac: !!meta.ac, price: map[id] });
      });
      classes.sort(function (a, b) { return a.price - b.price; });
      out.push({
        no: String(st.train.name),
        dep: fmtTime(st.fromDate),
        arr: fmtTime(st.finishDate),
        depFull: st.fromDate,
        arrFull: st.finishDate,
        dur: trip.duration || st.duration || 0,
        km: st.totalDistance || trip.distance || 0,
        seats: typeof trip.seatsAvailable === 'number' ? trip.seatsAvailable : (st.availableSeats || 0),
        classes: classes,
        from: st.from, to: st.to
      });
    });
    out.sort(function (a, b) { return a.depFull < b.depFull ? -1 : 1; });
    return out;
  }

  /* ---------- chrome ---------- */
  function header() {
    return '<div class="hdr"><div class="hdr-top">' +
      '<div class="brand"><div class="mark">' + ICON.train + '</div>' +
      '<div><h1>قطاراتي</h1><p>مواعيد وأسعار قطارات مصر</p></div></div>' +
      '<div class="hdr-btns">' +
      '<button class="dbtn" id="shareBtn" aria-label="شارك قطاراتي">' + ICON.share + '</button>' +
      '<button class="dbtn" id="themeBtn" aria-label="الوضع الليلي">' +
      (document.documentElement.dataset.theme === 'dark' ? ICON.sun : ICON.moon) + '</button>' +
      '</div>' +
      '</div>' +
      '<div class="pills">' +
      pill('all', 'كل القطارات') + pill('ac', 'مكيفة') + pill('plain', 'عادية') +
      '</div></div>';
  }

  function pill(k, label) {
    return '<button class="pill ' + (state.filter === k ? 'on' : '') + '" data-filter="' + k + '">' + label + '</button>';
  }

  function srcNote(txt) {
    return '<div class="src"><span class="ico">' + ICON.info + '</span><p>' +
      '<b>المصدر: الهيئة القومية لسكك حديد مصر.</b> ' + esc(txt) +
      ' التطبيق مش تابع للهيئة ومش بيبيع تذاكر. ممكن تحجز من خلال فوري أو خدمات الدفع المختلفة.</p></div>';
  }

  function footer() {
    return '<div class="foot"><div class="made">للتواصل مع مصمم التطبيق</div>' +
      '<a class="who" href="https://facebook.com/KimoSrOurr" target="_blank" rel="noopener">' + ICON.fb + ' Kimo SrOur</a></div>';
  }

  function shareApp() {
    var text = 'قطاراتي — مواعيد وأسعار قطارات مصر من هيئة السكة الحديد';
    var url = 'https://kimosrour.github.io/qataraty/';
    if (window.AndroidShare && typeof window.AndroidShare.share === 'function') {
      window.AndroidShare.share(text + ' ' + url);
      return;
    }
    if (navigator.share) {
      navigator.share({ title: 'قطاراتي', text: text, url: url }).catch(function () { });
      return;
    }
    var done = function () { showToast('اتنسخ اللينك — ابعته لأي حد'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text + ' ' + url).then(done, function () { showToast(url); });
    } else {
      showToast(url);
    }
  }

  function showToast(msg) {
    var d = document.getElementById('toast');
    if (!d) { d = document.createElement('div'); d.id = 'toast'; document.body.appendChild(d); }
    d.textContent = msg;
    requestAnimationFrame(function () { d.className = 'on'; });
    clearTimeout(showToast.t);
    showToast.t = setTimeout(function () { d.className = ''; }, 2600);
  }

  /* ---------- home ---------- */
  function renderHome() {
    state.view = 'home';
    var f = state.from, t = state.to;
    app.innerHTML = header() +
      '<div class="searchcard">' +
      '<button class="field" id="pickFrom">' +
      (f ? '<span class="val">' + esc(f.d || f.a) + '</span>' : '<span class="ph">من محطة؟</span>') +
      '<span class="dot o"></span></button>' +
      '<div class="swaprow"><button class="swap" id="swapBtn" aria-label="تبديل">' + ICON.swap + '</button></div>' +
      '<button class="field" id="pickTo">' +
      (t ? '<span class="val">' + esc(t.d || t.a) + '</span>' : '<span class="ph">رايح فين؟</span>') +
      '<span class="dot d"></span></button>' +
      '<button class="daterow" id="pickDate"><span class="ico">' + ICON.cal + '</span>' +
      '<span><span class="lab">تاريخ السفر</span><span class="val">' + fmtDay(state.date) + '</span></span>' +
      '<span class="win">من بكرة لـ ' + DAYS + ' يوم</span></button>' +
      '<button class="cta" id="goBtn">' + ICON.arrow + ' دوّر على القطارات</button>' +
      '<div class="hint">المواعيد والأسعار من هيئة السكة الحديد</div>' +
      '</div>' +

      '<div class="sec"><div class="sec-h"><h2>الخطوط الرئيسية</h2><span>أشهر 4 خطوط</span></div>' +
      LINES.map(function (l) {
        return '<button class="lcard" data-line="' + l.f + '|' + l.t + '" style="--acc:' + l.acc + '">' +
          '<div class="ltile">' + ICON.train + '</div>' +
          '<div class="lbody"><b>' + esc(l.a) + ' ↔ ' + esc(l.b) + '</b>' +
          '<span>' + l.km + ' كم · قطارات مباشرة</span></div>' +
          '<div class="lgo">' + ICON.go + '</div></button>';
      }).join('') + '</div>' +

      srcNote('المواعيد والأسعار بتتغير، راجعها قبل السفر.') + footer();

    $('#themeBtn').onclick = toggleTheme;
    $('#shareBtn').onclick = shareApp;
    Array.prototype.forEach.call(document.querySelectorAll('.pill'), function (b) {
      b.onclick = function () { state.filter = b.dataset.filter; render(); };
    });
    $('#pickFrom').onclick = function () { openStations('from'); };
    $('#pickTo').onclick = function () { openStations('to'); };
    $('#swapBtn').onclick = function () {
      var a = state.from; state.from = state.to; state.to = a; render();
    };
    $('#pickDate').onclick = openDates;
    $('#goBtn').onclick = startSearch;
    Array.prototype.forEach.call(document.querySelectorAll('.lcard'), function (b) {
      b.onclick = function () {
        var p = b.dataset.line.split('|');
        state.from = byName(p[0]); state.to = byName(p[1]);
        startSearch();
      };
    });
  }

  /* ---------- sheets ---------- */
  function openSheet(html, after) {
    sheetIn.innerHTML = html;
    sheetEl.hidden = false;
    document.body.style.overflow = 'hidden';
    if (after) after();
  }
  function closeSheet() {
    sheetEl.hidden = true;
    sheetIn.innerHTML = '';
    document.body.style.overflow = '';
  }
  sheetEl.addEventListener('click', function (e) { if (e.target === sheetEl) closeSheet(); });

  function openStations(which) {
    var popular = POPULAR.map(function (n) { return byName(n); }).filter(Boolean);
    var html = '<div class="sh-top"><h2>' + (which === 'from' ? 'محطة القيام' : 'محطة الوصول') + '</h2>' +
      '<button class="sh-close" id="shClose">' + ICON.close + '</button></div>' +
      '<div class="searchbox">' + ICON.search + '<input id="stq" type="search" placeholder="اكتب اسم المحطة" autocomplete="off"></div>' +
      '<div class="list" id="stList"></div>';
    openSheet(html, function () {
      var input = $('#stq');
      var list = $('#stList');
      function draw(q) {
        var items, head;
        if (!q) { items = popular; head = 'المحطات المشهورة'; }
        else {
          var nq = norm(q);
          items = state.stations.filter(function (s) { return norm(s.a).indexOf(nq) >= 0 || norm(s.e).indexOf(nq) >= 0 || norm(s.d).indexOf(nq) >= 0; }).slice(0, 60);
          head = items.length + ' محطة';
        }
        list.innerHTML = '<div class="list-h">' + head + '</div>' + (items.length ? items.map(function (s) {
          var on = (which === 'from' ? state.from : state.to);
          return '<button class="srow ' + (on && on.i === s.i ? 'on' : '') + '" data-id="' + s.i + '">' +
            '<span class="txt"><b>' + esc(s.d || s.a) + '</b><i>' + esc(s.e) + '</i></span>' +
            '<span class="go">' + ICON.go + '</span></button>';
        }).join('') : '<div class="nores">مفيش محطة بالاسم ده</div>');
        Array.prototype.forEach.call(list.querySelectorAll('.srow'), function (b) {
          b.onclick = function () {
            var s = state.byId[b.dataset.id];
            if (which === 'from') state.from = s; else state.to = s;
            closeSheet(); render();
          };
        });
      }
      input.addEventListener('input', function () { draw(input.value.trim()); });
      draw('');
      setTimeout(function () { input.focus(); }, 60);
      $('#shClose').onclick = closeSheet;
    });
  }

  function openDates() {
    var days = dayList();
    var html = '<div class="sh-top"><h2>تاريخ السفر</h2><button class="sh-close" id="shClose">' + ICON.close + '</button></div>' +
      '<div class="list">' + days.map(function (d) {
        return '<button class="drow ' + (d === state.date ? 'on' : '') + '" data-d="' + d + '">' +
          '<b>' + fmtDay(d) + '</b><span>' + esc(d) + '</span></button>';
      }).join('') + '</div>';
    openSheet(html, function () {
      $('#shClose').onclick = closeSheet;
      Array.prototype.forEach.call(sheetIn.querySelectorAll('.drow'), function (b) {
        b.onclick = function () { state.date = b.dataset.d; closeSheet(); render(); };
      });
    });
  }

  /* ---------- search flow ---------- */
  function startSearch() {
    if (!state.from || !state.to) {
      openStations(!state.from ? 'from' : 'to');
      return;
    }
    if (state.from.i === state.to.i) {
      toast('اختار محطتين مختلفتين');
      return;
    }
    runSearch();
  }

  function toast(msg) {
    var el = document.createElement('div');
    el.className = 'banner';
    el.style.textAlign = 'center';
    el.textContent = msg;
    var card = $('.searchcard');
    if (card && card.parentNode) card.parentNode.insertBefore(el, card.nextSibling);
    setTimeout(function () { el.remove(); }, 2600);
  }

  function runSearch() {
    var f = state.from, t = state.to, d = state.date;
    state.cancelled = false;
    var cached = cacheGet(f.i, t.i, d);

    if (cached && Date.now() - cached.t < CACHE_TTL) {
      renderResults(cached.trips, { fresh: true, at: cached.t });
      return;
    }

    renderLoading();
    state.ac = new AbortController();
    state.timedOut = false;
    var started = Date.now();
    state.startedAt = started;

    clearInterval(state.timer);
    state.timer = setInterval(function () {
      var el = document.getElementById('elapsed');
      if (el) el.textContent = Math.floor((Date.now() - started) / 1000) + ' ثانية';
    }, 500);

    var killer = setTimeout(function () {
      state.timedOut = true;
      if (state.ac) state.ac.abort();
    }, TIMEOUT);

    apiSearch(f.i, t.i, d, state.ac.signal).then(function (raw) {
      clearTimeout(killer); clearInterval(state.timer);
      if (state.cancelled) return;
      var trips = normalize(raw);
      cacheSet(f.i, t.i, d, trips);
      renderResults(trips, { fresh: true, at: Date.now() });
    }).catch(function (e) {
      clearTimeout(killer); clearInterval(state.timer);
      if (state.cancelled) return;
      var c = cacheGet(f.i, t.i, d);
      if (c) renderResults(c.trips, { fresh: false, at: c.t });
      else renderError(state.timedOut ? 'timeout' : 'network');
    });
  }

  function cancelSearch() {
    state.cancelled = true;
    clearInterval(state.timer);
    if (state.ac) state.ac.abort();
    renderHome();
  }

  /* ---------- results ---------- */
  function topbar(count) {
    return '<div class="topbar"><div class="tb-row">' +
      '<button class="back" id="backBtn" aria-label="رجوع">' + ICON.back + '</button>' +
      '<div class="tb-route"><b>' + esc(state.from.d || state.from.a) + ' ← ' + esc(state.to.d || state.to.a) + '</b>' +
      '<span>' + fmtDay(state.date) + '</span></div>' +
      (count != null ? '<div class="tb-count">' + count + ' قطار</div>' : '<div class="tb-count">بيدوّر…</div>') +
      '</div></div>';
  }

  function renderLoading() {
    state.view = 'loading';
    app.innerHTML = topbar(null) +
      '<div class="loadwrap"><div class="progress"><i></i></div>' +
      '<h3>بنجيب المواعيد من هيئة السكة الحديد</h3>' +
      '<p>بشوفلك قطار…</p>' +
      '<div class="loadrow"><span class="sec-count">' + ICON.clock + '<span id="elapsed">0 ثانية</span></span>' +
      '<button class="cancel" id="cancelBtn">إلغاء</button></div></div>' +
      new Array(3).join().split(',').map(function () {
        return '<div class="sk"><div class="row"><div class="l" style="width:78px"></div><div class="l" style="width:92px"></div></div>' +
          '<div class="times"><div class="big"></div><div class="bar"></div><div class="big"></div></div>' +
          '<div class="pillrow"><span></span><span></span><span></span></div></div>';
      }).join('') +
      srcNote('المواعيد والأسعار بتتغير، راجعها قبل السفر.') + footer();
    $('#backBtn').onclick = cancelSearch;
    $('#cancelBtn').onclick = cancelSearch;
  }

  function seatsBadge(n) {
    if (!n) return '<div class="seats no">مقفول</div>';
    if (n <= 48) return '<div class="seats few">آخر ' + n + ' كرسي</div>';
    return '<div class="seats ok">فاضل ' + n + ' كرسي</div>';
  }

  function tripCard(tr, idx) {
    var fares = tr.classes.length ? tr.classes.map(function (c) {
      return '<div class="fare"><em>' + esc(c.ar) + '</em><b>' + money(c.price) + '<small>ج.م</small></b></div>';
    }).join('') : '<div class="fare"><em>السعر مش متاح</em><b>—</b></div>';

    return '<div class="tcard">' +
      '<div class="tc-top"><div class="tnum">' + ICON.train + ' قطار ' + esc(tr.no) + '</div>' + seatsBadge(tr.seats) + '</div>' +
      '<div class="rail">' +
      '<div class="stop"><div class="t" dir="ltr">' + esc(tr.dep) + '</div><div class="n">' + esc(state.from.d || state.from.a) + '</div></div>' +
      '<div class="path"><div class="ln"></div><div class="mid">' + ICON.train + ' ' + fmtDur(tr.dur) + '</div></div>' +
      '<div class="stop end"><div class="t" dir="ltr">' + esc(tr.arr) + '</div><div class="n">' + esc(state.to.d || state.to.a) + '</div></div>' +
      '</div>' +
      '<div class="meta"><span>' + tr.km + ' كم</span><i>•</i><span>مباشر</span>' +
      (tr.classes.some(function (c) { return c.ac; }) ? '<i>•</i><span>مكيف</span>' : '') +
      (remindable(tr) ? '<button class="rem" data-rem="' + idx + '" aria-label="ذكّرني بقيام القطار">' + ICON.bell + 'ذكّرني</button>' : '') + '</div>' +
      '<div class="fares">' + fares + '</div></div>';
  }

  function filterTrips(trips) {
    var f = state.filter;
    if (f === 'all') return trips;
    if (f === 'after12') return trips.filter(function (t) { return parseInt(t.dep.slice(0, 2), 10) >= 12; });
    if (f === 'ac') return trips.filter(function (t) { return t.classes.some(function (c) { return c.ac; }); });
    if (f === 'plain') return trips.filter(function (t) { return t.classes.some(function (c) { return !c.ac; }); });
    return trips;
  }

  function renderResults(trips, meta) {
    state.view = 'results';
    state.lastResults = { trips: trips, meta: meta };
    var list = filterTrips(trips);
    var cheapest = null, fastest = null, firstDep = null, lastDep = null;
    trips.forEach(function (t) {
      if (t.classes.length) {
        var c = t.classes[0];
        if (!cheapest || c.price < cheapest.price) cheapest = { ar: c.ar, price: c.price };
      }
      if (!fastest || t.dur < fastest.dur) fastest = t;
      if (!firstDep || t.dep < firstDep) firstDep = t.dep;
      if (!lastDep || t.dep > lastDep) lastDep = t.dep;
    });

    var summary = trips.length ? '<div class="summary"><div class="k">' +
      '<b>' + (cheapest ? 'أرخص درجة: ' + esc(cheapest.ar) + ' ' + money(cheapest.price) + ' ج.م' : 'الأسعار مش متاحة') + '</b>' +
      '<span>أول قيام ' + firstDep + ' · آخر قيام ' + lastDep + '</span></div>' +
      '<div class="price"><b>' + fmtDur(fastest.dur) + '</b><span>أسرع رحلة</span></div></div>' : '';

    var stale = meta && !meta.fresh ? '<div class="banner">مقدرناش نجيب تحديث دلوقتي، دي آخر نتيجة محفوظة من ' +
      new Date(meta.at).toLocaleTimeString('ar-EG-u-nu-latn', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Cairo' }) + '. جرّب تاني.</div>' : '';

    var filters = '<div class="filters">' +
      ['all:الكل', 'ac:مكيفة', 'plain:عادية', 'after12:بعد 12 الظهر'].map(function (x) {
        var k = x.split(':')[0], l = x.split(':')[1];
        return '<button class="fchip ' + (state.filter === k ? 'on' : '') + '" data-f="' + k + '">' + l + '</button>';
      }).join('') + '</div>';

    state.remList = list;
    var body = list.length ? list.map(tripCard).join('') :
      '<div class="state"><div class="ic">' + ICON.empty + '</div><h3>مفيش قطارات بالفلتر ده</h3>' +
      '<p>غيّر الفلتر أو اليوم.</p><div class="acts"><button class="btn" id="allBtn">كل القطارات</button>' +
      '<button class="btn gold" id="dateBtn2">غيّر اليوم</button></div></div>';

    app.innerHTML = topbar(trips.length) + summary + stale + filters + body +
      srcNote('الأرقام دي لحظة البحث والمقاعد بتتغير بسرعة، راجع المواعيد قبل السفر.') + footer();

    $('#backBtn').onclick = renderHome;
    Array.prototype.forEach.call(document.querySelectorAll('.fchip'), function (b) {
      b.onclick = function () { state.filter = b.dataset.f; renderResults(trips, meta); };
    });
    if ($('#allBtn')) $('#allBtn').onclick = function () { state.filter = 'all'; renderResults(trips, meta); };
    if ($('#dateBtn2')) $('#dateBtn2').onclick = openDates;
    Array.prototype.forEach.call(document.querySelectorAll('.rem'), function (b) {
      b.onclick = function () { openRemind(state.remList[+b.dataset.rem]); };
    });
  }

  /* ---------- reminders (.ics) ---------- */
  function utf8len(s) { try { return unescape(encodeURIComponent(s)).length; } catch (e) { return s.length; } }

  function cairoOffsetMs(dt) {
    try {
      var p = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', timeZoneName: 'longOffset' }).formatToParts(dt);
      for (var i = 0; i < p.length; i++) {
        if (p[i].type === 'timeZoneName') {
          var m = /GMT([+-])(\d{1,2}):?(\d{2})?/.exec(p[i].value);
          if (m) return (m[1] === '-' ? -1 : 1) * ((+m[2]) * 60 + (m[3] ? +m[3] : 0)) * 60000;
        }
      }
    } catch (e) { }
    return 2 * 3600000;
  }

  function parseIso(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso || '');
    if (!m) return null;
    return { d: m[1] + '-' + m[2] + '-' + m[3], h: +m[4], mi: +m[5] };
  }

  function tripInstants(tr) {
    var dep = parseIso(tr.depFull);
    if (!dep) {
      var p = (tr.dep || '00:00').split(':');
      dep = { d: state.date, h: +p[0], mi: +p[1] };
    }
    return { dep: dep, arr: parseIso(tr.arrFull) };
  }

  function wallUTC(p) {
    var base = Date.UTC(+p.d.slice(0, 4), +p.d.slice(5, 7) - 1, +p.d.slice(8, 10), p.h, p.mi, 0);
    var off = cairoOffsetMs(new Date(base));
    var t = base - off;
    var off2 = cairoOffsetMs(new Date(t));
    if (off2 !== off) t = base - off2;
    return t;
  }

  function icsStamp(ms) {
    var d = new Date(ms);
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getUTCFullYear() + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) + 'T' +
      p(d.getUTCHours()) + p(d.getUTCMinutes()) + p(d.getUTCSeconds()) + 'Z';
  }

  function icsEsc(s) {
    return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,')
      .replace(/\r?\n/g, '\\n');
  }

  function icsFold(line) {
    var out = [], cur = '', len = 0;
    for (var i = 0; i < line.length; i++) {
      var ch = line.charAt(i), b = utf8len(ch);
      if (len + b > 73) { out.push(cur); cur = ' ' + ch; len = 1 + b; }
      else { cur += ch; len += b; }
    }
    out.push(cur);
    return out.join('\r\n');
  }

  function buildICS(tr, leadMin) {
    var inst = tripInstants(tr);
    var start = wallUTC(inst.dep);
    var end = inst.arr ? wallUTC(inst.arr) : start + (tr.dur || 0) * 60000;
    if (end <= start) end = start + 60 * 60000;
    var from = state.from.d || state.from.a, to = state.to.d || state.to.a;
    var title = 'قطار ' + tr.no + ' — ' + from + ' ← ' + to;
    var desc = 'القيام ' + tr.dep + ' من ' + from + '\nالوصول ' + tr.arr + ' إلى ' + to;
    if (tr.classes && tr.classes.length) {
      desc += '\n' + tr.classes.map(function (c) { return c.ar + ': ' + money(c.price) + ' ج.م'; }).join(' · ');
    }
    desc += '\nالمصدر: الهيئة القومية لسكك حديد مصر — قطاراتي';
    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Qataraty//Qataraty 1.0//AR',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:qataraty-' + tr.no + '-' + inst.dep.d.replace(/-/g, '') + 'T' + tr.dep.replace(':', '') + '@kimosrour.github.io',
      'DTSTAMP:' + icsStamp(Date.now()),
      'DTSTART:' + icsStamp(start),
      'DTEND:' + icsStamp(end),
      'SUMMARY:' + icsEsc(title),
      'LOCATION:' + icsEsc(from),
      'DESCRIPTION:' + icsEsc(desc),
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'TRIGGER:-PT' + leadMin + 'M',
      'DESCRIPTION:' + icsEsc(title),
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ];
    return lines.map(icsFold).join('\r\n') + '\r\n';
  }

  function downloadICS(tr, leadMin) {
    var inst = tripInstants(tr);
    var ics = buildICS(tr, leadMin);
    var name = 'qataraty-train-' + tr.no + '-' + inst.dep.d + '.ics';
    var blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 5000);
    closeSheet();
    showToast('نزّلنا ملف التقويم — افتحه وأضِفه على تقويم موبايلك');
  }

  function remindOptions(tr) {
    var inst = tripInstants(tr);
    var depMs = wallUTC(inst.dep);
    var now = Date.now();
    var all = [{ m: 30, l: 'نص ساعة قبل القيام' }, { m: 60, l: 'ساعة قبل القيام' }];
    var ok = all.filter(function (o) { return depMs - o.m * 60000 > now + 60000; });
    if (!ok.length && depMs > now + 60000) ok = [{ m: 0, l: 'في ميعاد القيام' }];
    return { depMs: depMs, now: now, opts: ok };
  }

  function remindable(tr) { return remindOptions(tr).opts.length > 0; }

  function clockCairo(ms) {
    try {
      return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Cairo' }).format(new Date(ms));
    } catch (e) { return ''; }
  }

  function openRemind(tr) {
    var r = remindOptions(tr);
    if (!r.opts.length) return;
    var from = state.from.d || state.from.a, to = state.to.d || state.to.a;
    var html = '<div class="sh-top"><h2>ذكّرني بقطار ' + esc(tr.no) + '</h2>' +
      '<button class="sh-close" id="shClose">' + ICON.close + '</button></div>' +
      '<div class="sh-sub">' + esc(from) + ' ← ' + esc(to) + ' · ' + esc(fmtDay(instDate(tr))) +
      ' · القيام ' + esc(tr.dep) + '</div>' +
      '<div class="list">' + r.opts.map(function (o) {
        var at = r.depMs - o.m * 60000;
        return '<button class="rrow" data-m="' + o.m + '">' + ICON.bell +
          '<b>' + o.l + '</b><span>' + (o.m ? clockCairo(at) : 'وقت القيام') + '</span></button>';
      }).join('') + '</div>' +
      '<div class="sh-note">هنزّل ملف تقويم صغير (.ics) تفتحه فيضيف القطار على تقويم موبايلك مع تنبيه في الوقت اللي تختاره. مش محتاج حساب ولا تسجيل.</div>';
    openSheet(html, function () {
      $('#shClose').onclick = closeSheet;
      Array.prototype.forEach.call(sheetIn.querySelectorAll('.rrow'), function (b) {
        b.onclick = function () { downloadICS(tr, +b.dataset.m); };
      });
    });
  }

  function instDate(tr) { return tripInstants(tr).dep.d; }

  function renderError(kind) {
    state.view = 'error';
    state.lastError = kind;
    var title = kind === 'timeout' ? 'خد وقت أطول من المتوقع' : 'مش عارفين نوصل للهيئة';
    var msg = kind === 'timeout'
      ? 'بعد 20 ثانية لسه مفيش رد، وقفنا البحث بدل ما تفضل مستني. جرّب تاني أو غيّر اليوم.'
      : 'الاتصال بالسيرفر فشل. اتأكد من النت وجرّب تاني.';
    app.innerHTML = topbar(0) +
      '<div class="state bad"><div class="ic">' + ICON.alert + '</div><h3>' + title + '</h3><p>' + msg + '</p>' +
      '<div class="acts"><button class="btn gold" id="retryBtn">جرّب تاني</button>' +
      '<button class="btn" id="back2">رجوع</button></div></div>' +
      srcNote('المواعيد والأسعار بتتغير، راجعها قبل السفر.') + footer();
    $('#retryBtn').onclick = runSearch;
    $('#back2').onclick = renderHome;
    $('#backBtn').onclick = renderHome;
  }

  /* ---------- render router ---------- */
  function render() {
    if (state.view === 'results' && state.lastResults) return renderResults(state.lastResults.trips, state.lastResults.meta);
    if (state.view === 'error') return renderError(state.lastError || 'network');
    if (state.view === 'loading') return;
    renderHome();
  }

  /* ---------- boot ---------- */
  function boot() {
    initTheme();
    var days = dayList();
    state.date = days[0];

    loadStations().then(function () {
      state.from = byName('CAIRO');
      var saved = store('q1:last');
      if (saved) {
        try {
          var o = JSON.parse(saved);
          if (o.from && state.byId[o.from]) state.from = state.byId[o.from];
          if (o.to && state.byId[o.to]) state.to = state.byId[o.to];
          if (o.date && days.indexOf(o.date) >= 0) state.date = o.date;
        } catch (e) { }
      }
      renderHome();
      route();
    }).catch(function () {
      app.innerHTML = '<div class="state bad" style="margin-top:40px"><div class="ic">' + ICON.alert + '</div>' +
        '<h3>مش عارفين نحمّل قائمة المحطات</h3><p>اقفل الصفحة وافتحها تاني.</p></div>';
    });

    window.addEventListener('hashchange', route);
  }

  function route() {
    var h = location.hash || '';
    var m = h.match(/^#\/r\/(\d+)-(\d+)-(\d{4}-\d{2}-\d{2})$/);
    if (!m) return;
    var f = state.byId[m[1]], t = state.byId[m[2]];
    if (!f || !t) return;
    state.from = f; state.to = t;
    if (dayList().indexOf(m[3]) >= 0) state.date = m[3];
    try { history.replaceState(null, '', location.pathname); } catch (e) { }
    runSearch();
  }

  // احفظ آخر اختيار
  var _run = runSearch;
  runSearch = function () {
    store('q1:last', JSON.stringify({ from: state.from && state.from.i, to: state.to && state.to.i, date: state.date }));
    return _run.apply(null, arguments);
  };

  var booted = false;
  function bootOnce() { if (booted) return; booted = true; boot(); }
  document.addEventListener('DOMContentLoaded', bootOnce);
  if (document.readyState !== 'loading') bootOnce();
})();
