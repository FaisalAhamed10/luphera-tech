/* LUPHERA — core interactions: preloader, theme, nav, world languages, GSAP motion, secure form */
(() => {
  const d = document, root = d.documentElement, $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, FINE = matchMedia('(pointer:fine)').matches;
  if (RM) root.classList.add('rm');

  /* ---------- preloader ---------- */
  const pl = $('.pl');
  if (pl && getComputedStyle(pl).display !== 'none') {
    const bar = $('.pl-bar i', pl), pc = $('.pl-pc', pl), t0 = performance.now(); let p = 0, tEnd = 0, closed = false;
    const close = () => { if (closed) return; closed = true; clearInterval(iv); bar.style.width = '100%'; pc.textContent = '100%'; pl.classList.add('done'); setTimeout(() => pl.remove(), 1100); };
    const iv = setInterval(() => {
      const t = performance.now() - t0;
      p = tEnd ? Math.min(100, p + 8) : Math.min(90, t / 15);
      bar.style.width = p + '%'; pc.textContent = Math.round(p) + '%';
      if (p >= 100) close();
    }, 30);
    const fin = () => setTimeout(() => tEnd = 1, Math.max(0, 1300 - (performance.now() - t0)));
    d.readyState === 'complete' ? fin() : addEventListener('load', fin);
    setTimeout(close, 3000); // hard cap so the site is never blocked
  } else if (pl) pl.remove();

  /* ---------- theme ---------- */
  const tBtn = $('#theme'), sun = '<path d="M12 3v2M12 19v2M5 5l1.4 1.4M17.6 17.6L19 19M3 12h2M19 12h2M5 19l1.4-1.4M17.6 6.4L19 5"/><circle cx="12" cy="12" r="4"/>', moon = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';
  const setTheme = t => {
    root.dataset.theme = t; localStorage.setItem('lp-theme', t);
    tBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'); $('svg', tBtn).innerHTML = t === 'dark' ? sun : moon;
    $('meta[name=theme-color]').content = t === 'dark' ? '#0a0613' : '#faf8ff';
  };
  setTheme(root.dataset.theme || 'dark');
  tBtn.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

  /* ---------- nav / scroll ---------- */
  const menu = $('.menu'), burger = $('.burger');
  const scrim = d.createElement('div'); scrim.className = 'scrim'; d.body.append(scrim);
  const setNav = open => { d.body.classList.toggle('nav-open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); d.body.style.overflow = open ? 'hidden' : ''; };
  burger.addEventListener('click', () => setNav(!d.body.classList.contains('nav-open')));
  scrim.addEventListener('click', () => setNav(false));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setNav(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && d.body.classList.contains('nav-open')) { setNav(false); burger.focus(); } });
  addEventListener('resize', () => { if (innerWidth > 960) setNav(false); });
  const hdr = $('.hdr'), top = $('.top'), prog = $('.prog');
  const onScroll = () => { const y = scrollY, h = d.body.scrollHeight - innerHeight; hdr.classList.toggle('s', y > 30); top.classList.toggle('v', y > 600); prog.style.transform = `scaleX(${h > 0 ? y / h : 0})`; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  top.addEventListener('click', () => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }));

  /* ---------- every language (Google Translate, loaded only when needed) ---------- */
  const L = 'en:English|af:Afrikaans|sq:Shqip|am:አማርኛ|ar:العربية|hy:Հայերեն|as:অসমীয়া|ay:Aymar|az:Azərbaycan|bm:Bamanankan|eu:Euskara|be:Беларуская|bn:বাংলা|bho:भोजपुरी|bs:Bosanski|bg:Български|ca:Català|ceb:Cebuano|ny:Chichewa|zh-CN:简体中文|zh-TW:繁體中文|co:Corsu|hr:Hrvatski|cs:Čeština|da:Dansk|dv:ދިވެހި|doi:डोगरी|nl:Nederlands|eo:Esperanto|et:Eesti|ee:Eʋegbe|tl:Filipino|fi:Suomi|fr:Français|fy:Frysk|gl:Galego|ka:ქართული|de:Deutsch|el:Ελληνικά|gn:Guarani|gu:ગુજરાતી|ht:Kreyòl|ha:Hausa|haw:ʻŌlelo Hawaiʻi|iw:עברית|hi:हिन्दी|hmn:Hmong|hu:Magyar|is:Íslenska|ig:Igbo|ilo:Ilokano|id:Indonesia|ga:Gaeilge|it:Italiano|ja:日本語|jw:Jawa|kn:ಕನ್ನಡ|kk:Қазақ|km:ខ្មែរ|rw:Kinyarwanda|gom:कोंकणी|ko:한국어|kri:Krio|ku:Kurdî|ckb:کوردی|ky:Кыргызча|lo:ລາວ|la:Latina|lv:Latviešu|ln:Lingála|lt:Lietuvių|lg:Luganda|lb:Lëtzebuergesch|mk:Македонски|mai:मैथिली|mg:Malagasy|ms:Melayu|ml:മലയാളം|mt:Malti|mi:Māori|mr:मराठी|mni-Mtei:ꯃꯤꯇꯩꯂꯣꯟ|lus:Mizo|mn:Монгол|my:မြန်မာ|ne:नेपाली|no:Norsk|or:ଓଡ଼ିଆ|om:Oromoo|ps:پښتو|fa:فارسی|pl:Polski|pt:Português|pa:ਪੰਜਾਬੀ|qu:Runasimi|ro:Română|ru:Русский|sm:Samoa|sa:संस्कृतम्|gd:Gàidhlig|nso:Sepedi|sr:Српски|st:Sesotho|sn:Shona|sd:سنڌي|si:සිංහල|sk:Slovenčina|sl:Slovenščina|so:Soomaali|es:Español|su:Sunda|sw:Kiswahili|sv:Svenska|tg:Тоҷикӣ|ta:தமிழ்|tt:Татар|te:తెలుగు|th:ไทย|ti:ትግርኛ|ts:Xitsonga|tr:Türkçe|tk:Türkmen|ak:Twi|uk:Українська|ur:اردو|ug:ئۇيغۇرچە|uz:Oʻzbek|vi:Tiếng Việt|cy:Cymraeg|xh:isiXhosa|yi:ייִדיש|yo:Yorùbá|zu:isiZulu'
    .split('|').map(x => x.split(':'));
  const cur = (d.cookie.match(/googtrans=\/en\/([^;]+)/) || [])[1] || 'en';
  const setCookie = v => { const h = location.hostname, exp = v ? '' : ';expires=Thu, 01 Jan 1970 00:00:00 GMT', val = v ? `/en/${v}` : ''; d.cookie = `googtrans=${val};path=/${exp}`; if (h.includes('.')) d.cookie = `googtrans=${val};path=/;domain=.${h}${exp}`; };
  $$('.lang select').forEach(s => {
    s.innerHTML = L.map(([c, n]) => `<option value="${c}">${n}</option>`).join(''); s.value = cur;
    s.addEventListener('change', () => { setCookie(s.value === 'en' ? '' : s.value); location.reload(); });
  });
  if (cur !== 'en') {
    window.gtInit = () => new google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'gt');
    const sc = d.createElement('script'); sc.src = 'https://translate.google.com/translate_a/element.js?cb=gtInit'; sc.async = true; d.body.append(sc);
  }

  /* ---------- pointer effects: glow cursor, magnetic buttons, card tilt ---------- */
  if (FINE && !RM) {
    const c = d.createElement('div'); c.className = 'cur'; d.body.append(c);
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; }, { passive: true });
    (function f() { cx += (x - cx) * .12; cy += (y - cy) * .12; c.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(f); })();
    $$('.btn,.ic').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; });
      b.addEventListener('pointerleave', () => b.style.transform = '');
    });
  }
  $$('.card').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
      if (FINE && !RM) c.style.transform = `perspective(1000px) rotateY(${(x / r.width - .5) * 7}deg) rotateX(${(.5 - y / r.height) * 7}deg)`;
    });
    c.addEventListener('pointerleave', () => c.style.transform = '');
  });

  /* ---------- GSAP motion ---------- */
  const go = () => {
    if (!window.gsap || RM) { $$('.rv').forEach(e => { e.style.opacity = 1; e.style.transform = 'none'; }); return; }
    gsap.registerPlugin(ScrollTrigger);
    const delay = $('.pl') ? 1.4 : .1;
    gsap.from('.hero .ln, .page-hero h1', { yPercent: 70, opacity: 0, duration: 1.2, stagger: .14, ease: 'expo.out', delay });
    gsap.from('.hero .lead, .hero .cta, .hero .tag3, .hero .eyebrow', { y: 30, opacity: 0, duration: 1, stagger: .1, ease: 'power3.out', delay: delay + .3 });
    ScrollTrigger.config({ ignoreMobileResize: true });   // no jumps when the phone's address bar hides/shows
    const mobile = innerWidth <= 960, TOUCH = matchMedia('(pointer: coarse)').matches || mobile, START = mobile ? 'top 92%' : 'top 86%';
    // every reveal is triggered by the element itself, so it plays exactly when you reach it (phone, tablet, desktop)
    $$('.rv').forEach(el => gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: START } }));
    const items = '.grid>.card, .ideo-i, .tl-i, .ex-pn:not([hidden]), .svc, .areas span';
    gsap.set(items, { opacity: 0, y: 50 });
    ScrollTrigger.batch(items, { start: START, onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: .9, stagger: .1, ease: 'power3.out', overwrite: true }) });
    $$('.head h2, .eng-head h2, .band h2').forEach(h => gsap.from(h, { yPercent: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: h, start: START } }));
    $$('.frame').forEach(f => {
      gsap.fromTo(f, { clipPath: 'inset(100% 0 0 0 round 28px)' }, { clipPath: 'inset(0% 0 0 0 round 28px)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: f, start: 'top 85%' } });
      if (!TOUCH) gsap.fromTo($('img', f), { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: f, scrub: true } });
    });
    if (!TOUCH) $$('.svc .ph img').forEach(i => gsap.fromTo(i, { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: i, start: 'top bottom', end: 'center center', scrub: true } }));
    $$('[data-count]').forEach(el => { const o = { v: 0 }, end = +el.dataset.count; gsap.to(o, { v: end, duration: 2, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: () => el.textContent = Math.round(o.v) + (el.dataset.suf || '') }); });
    const hs = $('.hs'), tr = $('.hs-track');
    // pinned sideways gallery on mouse/trackpad screens; on touch screens it is a normal swipe carousel (pinning fights the finger)
    if (hs && !TOUCH) gsap.to(tr, { x: () => -(tr.scrollWidth - innerWidth + innerWidth * .08), ease: 'none', scrollTrigger: { trigger: hs, start: mobile ? 'top 10%' : 'top top', end: () => '+=' + (tr.scrollWidth - innerWidth * .5), scrub: 1, pin: true, anticipatePin: 1, invalidateOnRefresh: true } });
    if ($('.mq')) gsap.to('.mq div', { xPercent: -8, ease: 'none', scrollTrigger: { trigger: '.mq', scrub: true } });
    // how-we-work: progress line draws with scroll and lights up each step
    $$('.tl').forEach(t => {
      const its = $$('.tl-i', t), line = $('.tl-line i', t);
      ScrollTrigger.create({ trigger: t, start: 'top 75%', end: mobile ? 'bottom 70%' : 'bottom 55%', scrub: true, onUpdate: s => {
        line.style.transform = innerWidth <= 960 ? `scaleY(${s.progress})` : `scaleX(${s.progress})`;
        its.forEach((it, i) => it.classList.toggle('on', s.progress >= i / its.length));
      } });
    });
  };
  if (window.gsap) go(); else addEventListener('load', go);
  addEventListener('load', () => window.ScrollTrigger && ScrollTrigger.refresh());  // re-measure once images and fonts are in
  if (!window.gsap || RM) addEventListener('load', () => { if (!window.gsap || RM) $$('.tl-i').forEach(i => i.classList.add('on')); });

  /* ---------- services dropdown (click/tap + keyboard) ---------- */
  $$('.dd').forEach(dd => {
    const b = $('.dd-t', dd);
    b.addEventListener('click', () => b.setAttribute('aria-expanded', dd.classList.toggle('o')));
    d.addEventListener('click', e => { if (!dd.contains(e.target)) { dd.classList.remove('o'); b.setAttribute('aria-expanded', false); } });
    dd.addEventListener('keydown', e => { if (e.key === 'Escape') { dd.classList.remove('o'); b.focus(); } });
  });

  /* ---------- ideology: hover / focus expands a belief ---------- */
  $$('.ideo-g').forEach(g => $$('.ideo-i', g).forEach(it => ['pointerenter', 'focus', 'click'].forEach(ev => it.addEventListener(ev, () => { $$('.ideo-i', g).forEach(x => x.classList.toggle('on', x === it)); }))));

  /* ---------- services explorer (tabs, auto-advance, arrow keys) ---------- */
  const ex = $('.ex-tabs');
  if (ex) {
    const tabs = $$('[role=tab]', ex); let idx = 0, timer;
    const show = (i, focus) => {
      idx = (i + tabs.length) % tabs.length;
      tabs.forEach((t, n) => { const on = n === idx; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; d.getElementById(t.getAttribute('aria-controls')).hidden = !on; });
      if (focus) tabs[idx].focus();
      if (ex.scrollWidth > ex.clientWidth) { const tr = tabs[idx].getBoundingClientRect(), er = ex.getBoundingClientRect(); ex.scrollTo({ left: ex.scrollLeft + tr.left - er.left - (er.width - tr.width) / 2, behavior: 'smooth' }); }  // scroll the tab strip only, never the page
    };
    const auto = () => { clearInterval(timer); if (!RM && !ex.classList.contains('ex-paused')) timer = setInterval(() => show(idx + 1), 7000); };
    const stop = () => { ex.classList.add('ex-paused'); clearInterval(timer); };
    tabs.forEach((t, i) => t.addEventListener('click', () => { stop(); show(i); }));
    ex.addEventListener('keydown', e => { const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); stop(); show(idx + k, true); } });
    $('.ex-panels').addEventListener('pointerenter', stop);
    let vis = false; new IntersectionObserver(([e]) => { vis = e.isIntersecting; vis ? auto() : clearInterval(timer); }).observe($('.ex-g'));  // only rotate while on screen
  }

  /* ---------- 3D globe (lazy) ---------- */
  const gl = $('#gl');
  if (gl && !RM) {
    const idle = window.requestIdleCallback || (f => setTimeout(f, 200));
    const boot = () => idle(() => import('./hero3d.js').then(m => m.default(gl)).catch(() => gl.remove()));
    d.readyState === 'complete' ? boot() : addEventListener('load', boot);
  }

  /* ---------- secure forms (contact page + "Start a project" popup) ---------- */
  const clean = s => String(s).replace(/[<>`]/g, '').replace(/s+/g, ' ').trim().slice(0, 800);
  const bindForm = f => {
    const msg = $('.msg', f); f.t0 = Date.now();
    const fail = m => { msg.className = 'msg err'; msg.textContent = m; };
    f.addEventListener('submit', e => {
      e.preventDefault();
      const via = e.submitter && e.submitter.value || 'wa', fd = new FormData(f);
      if (fd.get('website')) return;                                   // honeypot → bot
      if (Date.now() - f.t0 < 3000) return fail('Please take a moment before sending.');
      if (Date.now() - (+localStorage.getItem('lp-sent') || 0) < 60000) return fail('You just sent a message. Please wait a minute.');
      const v = k => clean(fd.get(k) || '');
      const name = v('name'), email = v('email'), phone = v('phone'), svc = v('service'), budget = v('budget'), text = v('message');
      if (name.length < 2) return fail('Please enter your name.');
      if (!/^[^s@]+@[^s@]+.[a-z]{2,}$/i.test(email)) return fail('Please enter a valid email.');
      if (phone && !/^[+ds()-]{7,18}$/.test(phone)) return fail('Please enter a valid phone number.');
      if (text.length < 10) return fail('Tell us a little more about your project (10+ characters).');
      const body = [`Hi Luphera Tech, I'm ${name}.`, `Service: ${svc}`, budget && `Budget: ${budget}`, `Email: ${email}`, phone && `Phone: ${phone}`, '\n' + text].filter(Boolean).join('\n');
      localStorage.setItem('lp-sent', Date.now());
      msg.className = 'msg ok'; msg.textContent = 'Opening ' + (via === 'wa' ? 'WhatsApp' : 'your email app') + '…';
      if (via === 'wa') window.open('https://wa.me/917825992791?text=' + encodeURIComponent(body), '_blank', 'noopener');
      else location.href = 'mailto:lupheratech@gmail.com?subject=' + encodeURIComponent('Project enquiry — ' + svc) + '&body=' + encodeURIComponent(body);
      f.reset();
    });
  };
  $$('#cform, #qform').forEach(bindForm);
  const cf = $('#cform');
  if (cf) { const pre = new URLSearchParams(location.search).get('service'), sel = cf.elements.service; if (pre && [...sel.options].some(o => o.text === pre)) sel.value = pre; }

  /* ---------- "Start a project" popup ---------- */
  const modal = $('#start-modal');
  if (modal) {
    let last;
    const open = e => {
      e && e.preventDefault(); last = d.activeElement;
      if (d.body.classList.contains('nav-open')) burger.click();
      modal.hidden = false; requestAnimationFrame(() => modal.classList.add('on'));
      d.body.style.overflow = 'hidden'; $('#qform').t0 = Date.now();
      setTimeout(() => $('input[name=name]', modal).focus(), 350);
    };
    const close = () => { modal.classList.remove('on'); d.body.style.overflow = ''; setTimeout(() => { modal.hidden = true; last && last.focus(); }, 350); };
    $$('[data-modal=start]').forEach(b => b.addEventListener('click', open));
    $$('[data-close]', modal).forEach(b => b.addEventListener('click', close));
    modal.addEventListener('keydown', e => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {                                            // keep focus inside the popup
        const f = $$('button, input, select, textarea, a[href]', modal).filter(x => !x.closest('.hp'));
        if (e.shiftKey && d.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && d.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
  }
  const y = $('#yr'); if (y) y.textContent = new Date().getFullYear();
})();
