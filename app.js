'use strict';
(() => {
const TEXT = {
  en: {idle: 'Nothing is being copied', idleS: 'You will get a message here when a copy starts to take a while, and when it has finished.',
    join: 'Connect to {pc}', joinS: 'This phone will get a message when a copy on {pc} has finished, and show how far it is.', on: 'Turn on notifications', wait: 'Connecting…',
    ok: 'Connected to {pc}', okS: 'Messages from this computer now arrive here.',
    none: 'Connect your computer', none1: 'Open CtoCopy on the computer and go to Settings.', none2: 'Press Connect a phone.', none3: 'Point this phone’s camera at the code that appears.',
    denied: 'Notifications are turned off for this page', deniedS: 'Open the menu ⋮ of the browser, then Settings, Notifications, and allow this page. Then try again.', again: 'Try again',
    old: 'This browser cannot receive messages', oldS: 'On Android, open the code in Chrome. On an iPhone, add this page to the home screen first and open it from there.',
    fail: 'The connection did not work', failS: 'Check the internet connection of this phone and try again.',
    far: 'The computer did not answer', farS: 'Is this phone on the same Wi-Fi as the computer? You can also connect with a code: copy it, send it to the computer, then press Paste a code instead in CtoCopy.', copy: 'Copy the code', copied: 'Copied',
    install: 'Add CtoCopy to the home screen', later: 'Earlier', left: 'Time left', speed: 'Speed', done: 'Copied', out: 'Sent', in: 'Received', part: 'of',
    paused: 'Paused', reconnecting: 'Connection lost, trying again', silent: 'No news since {time}. The computer may be off or without internet.', off: 'Disconnect', h: '{h} h {m} min', m: '{m} min', s: '{s} s', lang: 'العربية', clear: 'Clear', bad: 'This code is not valid any more. Make a new one in CtoCopy.'},
  ar: {idle: 'لا يوجد نسخ الآن', idleS: 'ستصلك رسالة هنا عندما يطول النسخ، وعند انتهائه.',
    join: 'الاتصال بـ {pc}', joinS: 'ستصل إلى هذا الهاتف رسالة عند انتهاء النسخ على {pc}، وسيعرض مقدار التقدّم.', on: 'تشغيل الإشعارات', wait: 'جارٍ الاتصال…',
    ok: 'تم الاتصال بـ {pc}', okS: 'تصل رسائل هذا الحاسوب إلى هنا الآن.',
    none: 'اربط حاسوبك', none1: 'افتح CtoCopy على الحاسوب وانتقل إلى الإعدادات.', none2: 'اضغط «ربط هاتف».', none3: 'وجّه كاميرا هذا الهاتف إلى الرمز الذي يظهر.',
    denied: 'الإشعارات متوقفة لهذه الصفحة', deniedS: 'افتح قائمة المتصفح ⋮ ثم الإعدادات ثم الإشعارات، واسمح لهذه الصفحة. ثم حاول مرة أخرى.', again: 'حاول مرة أخرى',
    old: 'لا يستطيع هذا المتصفح استقبال الرسائل', oldS: 'على Android، افتح الرمز في Chrome. وعلى iPhone، أضف هذه الصفحة إلى الشاشة الرئيسية أولًا ثم افتحها من هناك.',
    fail: 'لم ينجح الاتصال', failS: 'تحقّق من اتصال هذا الهاتف بالإنترنت وحاول مرة أخرى.',
    far: 'لم يستجب الحاسوب', farS: 'هل هذا الهاتف على شبكة Wi-Fi نفسها؟ يمكنك أيضًا الربط برمز: انسخه وأرسله إلى الحاسوب، ثم اضغط «لصق رمز بدلًا من ذلك» في CtoCopy.', copy: 'نسخ الرمز', copied: 'تم النسخ',
    install: 'إضافة CtoCopy إلى الشاشة الرئيسية', later: 'سابقًا', left: 'الوقت المتبقي', speed: 'السرعة', done: 'نُسخ', out: 'أُرسل', in: 'استُلم', part: 'من',
    paused: 'متوقف مؤقتًا', reconnecting: 'انقطع الاتصال، تجري المحاولة من جديد', silent: 'لا أخبار منذ {time}. قد يكون الحاسوب مغلقًا أو بلا إنترنت.', off: 'قطع الربط', h: '{h} س {m} د', m: '{m} د', s: '{s} ث', lang: 'English', clear: 'مسح', bad: 'لم يعد هذا الرمز صالحًا. أنشئ رمزًا جديدًا في CtoCopy.'},
};
const mem = {get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }};
let lang = mem.get('lang') || (navigator.language.startsWith('ar') ? 'ar' : 'en'), state = '', pair = null, code = '', offer = null, tries = 0;
const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const iso = s => '<bdi>' + esc(s) + '</bdi>';
const t = (k, v) => TEXT[lang][k].replace(/\{(\w+)\}/g, (_, n) => iso(v[n]));
const size = n => { const u = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']; let i = 0; while (n >= 1024 && i < 5) { n /= 1024; i++; } return (i ? n.toFixed(n >= 100 ? 0 : 1) : Math.round(n)) + ' ' + u[i]; };
const span = s => s >= 3600 ? t('h', {h: Math.floor(s / 3600), m: Math.floor(s % 3600 / 60)}) : s >= 90 ? t('m', {m: Math.round(s / 60)}) : t('s', {s: Math.max(1, Math.round(s))});
const loc = () => lang === 'ar' ? 'ar-AE-u-nu-latn' : undefined;
const clock = at => { const d = new Date(at * 1000), now = new Date(); return d.toDateString() === now.toDateString() ? d.toLocaleTimeString(loc(), {hour: '2-digit', minute: '2-digit'}) : now - d < 6 * 864e5 ? d.toLocaleDateString(loc(), {weekday: 'short'}) : d.toLocaleDateString(loc(), {day: 'numeric', month: 'short'}); };
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

function graph(v) {
  if (!v || v.length < 3) return '';
  const top = Math.max(1, ...v) * 1.12, pts = v.map((y, i) => (i / (v.length - 1) * 300).toFixed(1) + ' ' + (100 - y / top * 100).toFixed(1)).join('L');
  return '<div class="graph"><svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50H300M0 99.5H300" stroke="#2b3038" vector-effect="non-scaling-stroke"/><path d="M' + pts + 'L300 100L0 100Z" fill="#f0a530" fill-opacity=".14"/><path d="M' + pts + '" fill="none" stroke="#f0a530" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg></div>';
}
function jobHTML(x, many) {
  const quiet = Date.now() / 1000 - x.at > 1500, row = (k, v) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>';
  return '<section class="job"><p class="dim">' + esc(x.road) + (many ? ', ' + iso(x.pc) : '') + '</p><div class="big"><span class="num">' + Math.min(99, Math.floor(x.pct)) + '</span><span>%</span></div><div class="meter"><i style="width:' + x.pct + '%"></i></div>' +
    (quiet ? '<p class="warn">' + t('silent', {time: clock(x.at)}) + '</p>' : x.state ? '<p class="warn">' + t(x.state) + '</p>' : graph(x.hist)) +
    '<dl>' + (x.left != null && !quiet ? row(t('left'), span(x.left)) : '') + (!x.state && !quiet ? row(t('speed'), iso(size(x.speed) + '/s')) : '') + row(t(x.what === 'copy' ? 'done' : x.what), iso(size(x.done)) + ' ' + t('part') + ' ' + iso(size(x.total))) + '</dl></section>';
}
const card = (h, s, more) => '<section class="card"><h1>' + h + '</h1><p class="dim">' + s + '</p>' + (more || '') + '</section>';
const btn = (act, label, cls) => '<button data-act="' + act + '" class="' + (cls || '') + '">' + label + '</button>';

async function draw() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  let now = [], log = [], pcs = [];
  try { [now, log, pcs] = await Promise.all(['now', 'log', 'pcs'].map(all)); } catch (e) { /* private mode: nothing kept */ }
  for (const x of now) if (Date.now() / 1000 - x.at > 86400) { drop('now', x.key); now = now.filter(y => y !== x); }
  now.sort((a, b) => b.at - a.at); log.sort((a, b) => b.at - a.at);
  const me = pair && pcs.find(p => p.key === pair.id);
  if (me && me.ok && (state === 'wait' || state === 'far')) { state = 'ok'; code = ''; mem.set('code', ''); }
  let h = '<header><img src="icons/192.png" alt=""><b>CtoCopy</b>' + btn('lang', t('lang'), 'plain') + '</header>';
  if (state === 'join') h += card(t('join', {pc: pair.name}), t('joinS', {pc: pair.name}), btn('on', t('on'), 'main'));
  else if (state === 'wait') h += card(t('join', {pc: pair.name}), t('wait'));
  else if (state === 'denied') h += card(t('denied'), t('deniedS'), btn('on', t('again'), 'main'));
  else if (state === 'old') h += card(t('old'), t('oldS'));
  else if (state === 'fail') h += card(t('fail'), t('failS'), btn('on', t('again'), 'main'));
  else if (state === 'bad') h += card(t('fail'), t('bad'));
  else if (state === 'far') h += card(t('far'), t('farS'), btn('knock', t('again'), 'main') + '<textarea readonly aria-label="' + t('copy') + '">' + code + '</textarea>' + btn('copy', t('copy')));
  else {
    if (state === 'ok') h += '<section><h1 class="ok">' + t('ok', {pc: me ? me.name : ''}) + '</h1><p class="dim">' + t('okS') + '</p></section>';
    if (now.length) h += now.map(x => jobHTML(x, pcs.length > 1)).join('');
    else if (!pcs.some(p => p.ok)) h += '<section class="card"><h1>' + t('none') + '</h1><ol><li>' + t('none1') + '</li><li>' + t('none2') + '</li><li>' + t('none3') + '</li></ol></section>';
    else if (state !== 'ok') h += '<section><h1>' + t('idle') + '</h1><p class="dim">' + t('idleS') + '</p></section>';
    if (offer) h += btn('install', t('install'), state === 'ok' ? 'main' : '');
    if (log.length) h += '<section class="log"><h2>' + t('later') + '</h2>' + log.slice(0, 20).map(x => '<div><div><span class="' + ({done: '', stop: 'dim', part: 'warn', bad: 'bad'}[x.kind] || '') + '">' + iso(x.title) + '</span><small>' + esc(x.road) + '</small><small>' + esc(x.facts).replace(/[\d.,]+ [KMGTP]?B/g, '<bdi>$&</bdi>') + '</small></div><time>' + clock(x.at) + '</time></div>').join('') + '</section>';
    if (pcs.some(p => p.ok)) h += '<footer>' + pcs.filter(p => p.ok).map(p => '<div class="pc"><span>' + iso(p.name) + '</span>' + btn('off" data-id="' + esc(p.key), t('off'), 'plain') + '</div>').join('') + '</footer>';
  }
  if (app.__h !== h) { app.innerHTML = h; app.__h = h; }
}

/* ---- connecting: the code holds the computer's public key, its address on this network and a secret */
async function readCode() {
  const q = new URLSearchParams(location.hash.slice(1));
  if (location.hash === '#joined' || location.hash === '#badcode') {
    try { pair = JSON.parse(mem.get('pair')); code = mem.get('code') || ''; } catch (e) { /* nothing was under way */ }
    if (pair) { state = location.hash === '#joined' ? 'wait' : 'bad'; if (state === 'wait') watch(); }
  } else if (q.get('k') && q.get('t')) {
    const id = b64(await crypto.subtle.digest('SHA-256', unb64(q.get('k')))).slice(0, 12);
    pair = {id, k: q.get('k'), t: q.get('t'), p: (q.get('p') || '').split(',').filter(a => /^\d+\.\d+\.\d+\.\d+:\d+$/.test(a)), name: (q.get('n') || 'PC').slice(0, 30)};
    mem.set('pair', JSON.stringify(pair));
    state = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window ? 'join' : 'old';
  } else if ((pair = JSON.parse(mem.get('pair') || 'null')) && mem.get('code')) {      // came back with the Back button
    code = mem.get('code'); state = 'wait'; watch();
  }
  if (location.hash) history.replaceState(null, '', location.pathname);
}
async function turnOn() {
  if (await Notification.requestPermission() !== 'granted') { state = 'denied'; return draw(); }
  await save('pcs', {key: pair.id, name: pair.name, ok: false});
  state = 'wait'; draw();
  try {
    // one registration per computer, since each has its own key
    const reg = await navigator.serviceWorker.register('sw.js', {scope: './pc/' + pair.id + '/'}), w = reg.active || reg.waiting || reg.installing;
    if (!reg.active) await new Promise((ok, no) => { w.addEventListener('statechange', () => w.state === 'activated' ? ok() : w.state === 'redundant' && no(new Error('redundant'))); if (w.state === 'activated') ok(); });
    const old = await reg.pushManager.getSubscription(); if (old) await old.unsubscribe();
    const sub = await reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: unb64(pair.k)});
    const data = {endpoint: sub.endpoint, p256dh: b64(sub.getKey('p256dh')), auth: b64(sub.getKey('auth')), name: phoneName(await model()), lang};
    code = b64(new TextEncoder().encode(JSON.stringify(data)));
    mem.set('code', code);
    knock();
  } catch (e) { console.log('subscribe', e); state = 'fail'; draw(); }
}
async function model() { try { return (await navigator.userAgentData.getHighEntropyValues(['model'])).model; } catch (e) { return ''; } }
const phoneName = m => m || (/iPhone/.test(navigator.userAgent) ? 'iPhone' : /iPad/.test(navigator.userAgent) ? 'iPad' : /Android/.test(navigator.userAgent) ? 'Android' : 'Phone');
function knock() {                       // the computer answers by sending this phone back here
  if (!pair.p.length) { state = 'far'; return draw(); }
  const a = pair.p[tries++ % pair.p.length];
  state = 'wait'; draw(); watch();
  location.href = 'http://' + a + '/phone?t=' + encodeURIComponent(pair.t) + '&s=' + code;
}
let watching = 0;
function watch() {                       // connected once the first message is here
  const mine = ++watching;
  setTimeout(() => { if (mine === watching && state === 'wait') { state = 'far'; draw(); } }, 15000);
}

const ACT = {
  on: turnOn, knock, lang: () => { lang = lang === 'ar' ? 'en' : 'ar'; mem.set('lang', lang); draw(); },
  copy: async el => { try { await navigator.clipboard.writeText(code); } catch (e) { const a = app.querySelector('textarea'); a.select(); document.execCommand('copy'); } el.textContent = TEXT[lang].copied; },
  install: async () => { const o = offer; offer = null; await o.prompt(); draw(); },
  off: async el => {
    const id = el.dataset.id, reg = await navigator.serviceWorker.getRegistration('./pc/' + id + '/');
    if (reg) { const s = await reg.pushManager.getSubscription(); if (s) await s.unsubscribe(); await reg.unregister(); }
    await drop('pcs', id); for (const x of await all('now')) if (x.key.startsWith(id)) await drop('now', x.key);
    if (pair && pair.id === id) { pair = null; state = ''; mem.set('code', ''); }
    draw();
  },
};
app.addEventListener('click', ev => { const el = ev.target.closest('[data-act]'); if (el) ACT[el.dataset.act](el); });
addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); offer = ev; draw(); });
addEventListener('appinstalled', () => { offer = null; draw(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) draw(); });
addEventListener('pageshow', ev => { if (ev.persisted) draw(); });
addEventListener('hashchange', () => readCode().then(draw));
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('message', () => draw());
}
setInterval(() => { if (!document.hidden) draw(); }, 30000);
readCode().catch(() => {}).then(draw);
})();
