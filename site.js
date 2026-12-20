// Astrion.io — page behaviour. Everything degrades gracefully: without the animation libraries the page is fully readable.
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = window.gsap, ST = window.ScrollTrigger, Split = window.SplitText;
  if (G && ST && !reduce) document.documentElement.classList.add('js');

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    if (G && ST) { lenis.on('scroll', ST.update); G.ticker.add(t => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }
    else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return; const el = $(id); if (!el) return;
    e.preventDefault(); lenis ? lenis.scrollTo(el, { offset: -70 }) : el.scrollIntoView({ behavior: 'smooth' });
  }));

  /* ---------- nav ---------- */
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 20);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- star field ---------- */
  const cv = $('#stars'), cx = cv.getContext('2d');
  let W, H, stars = [];
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * d; H = cv.height = innerHeight * d; stars = Array.from({ length: Math.round(innerWidth * innerHeight / 9000) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.3 * d + .2, a: Math.random(), s: Math.random() * .015 + .003, z: Math.random() * .6 + .2 })); };
  size(); addEventListener('resize', size);
  const drawStars = () => {
    cx.clearRect(0, 0, W, H); const sy = scrollY * (devicePixelRatio || 1);
    for (const s of stars) { s.a += s.s; const o = .25 + Math.abs(Math.sin(s.a)) * .6; const y = ((s.y - sy * s.z * .15) % H + H) % H;
      cx.globalAlpha = o; cx.fillStyle = s.r > 1.2 ? '#ffd6bd' : '#fff'; cx.beginPath(); cx.arc(s.x, y, s.r, 0, 6.283); cx.fill(); }
    if (!reduce) requestAnimationFrame(drawStars);
  };
  drawStars();

  /* ---------- reveals and headings ---------- */
  if (G && ST && !reduce) {
    G.registerPlugin(ST); if (Split) G.registerPlugin(Split);
    $$('.split').forEach(h => {
      // headings with the gradient word animate as one piece (splitting letters breaks gradient text)
      if (Split && !h.querySelector('.grad')) {
        const sp = new Split(h, { type: 'words,chars', wordsClass: 'w' });
        h.querySelectorAll('.w').forEach(w => { w.style.display = 'inline-block'; w.style.overflow = 'hidden'; w.style.verticalAlign = 'top'; w.style.paddingBottom = '.12em'; w.style.marginBottom = '-.12em'; });
        G.from(sp.chars, { yPercent: 110, opacity: 0, rotate: 6, duration: .9, ease: 'power4.out', stagger: .012, scrollTrigger: { trigger: h, start: 'top 85%' } });
      } else G.from(h, { y: 40, opacity: 0, filter: 'blur(14px)', duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
    });
    ST.batch('.rv', { start: 'top 88%', onEnter: els => { G.to(els, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .08 }); els.forEach(e => e.classList.add('in')); } });
    // hero entrance
    G.from('.popwrap', { y: 80, opacity: 0, rotateX: 20, duration: 1.4, ease: 'expo.out', delay: .2 });
    G.from('.orbi', { scale: 0, rotate: -90, duration: 1.2, ease: 'back.out(1.8)', delay: .5 });
    G.from('.toast', { y: 30, opacity: 0, scale: .9, duration: .9, ease: 'back.out(1.6)', stagger: .35, delay: 1 });
    G.to('.toast', { y: i => (i % 2 ? -10 : 10), duration: 3, ease: 'sine.inOut', repeat: -1, yoyo: true, stagger: .4, delay: 2.2 });
    G.to('.herovis', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    G.to('.o1', { rotate: 360, duration: 60, repeat: -1, ease: 'none' });
    // product tour: tilt up as it enters
    // product tour: rises and straightens as it scrolls in (never hidden: explicit start and end values)
    G.fromTo('#tourwin', { y: 70, scale: .94, rotateX: 14, transformPerspective: 1400 }, { y: 0, scale: 1, rotateX: 0, transformPerspective: 1400, ease: 'none', scrollTrigger: { trigger: '#tourwin', start: 'top 95%', end: 'top 45%', scrub: true } });
    // night timeline line
    G.to('#nightfill', { height: '100%', ease: 'none', scrollTrigger: { trigger: '.night', start: 'top 70%', end: 'bottom 60%', scrub: true } });
  } else document.querySelectorAll('.rv').forEach(e => e.classList.add('in'));

  /* ---------- hero: popup follows the mouse a little ---------- */
  const pop = $('.popwrap');
  if (pop && !reduce) addEventListener('pointermove', e => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; pop.style.transform = `perspective(1200px) rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`; });
  const orbi = $('#orbi');
  orbi?.addEventListener('click', () => { if (G) G.fromTo(orbi, { scale: .8 }, { scale: 1, duration: .8, ease: 'elastic.out(1.2,.4)' }); });

  /* ---------- cards: glow follows the mouse ---------- */
  $$('.card').forEach(c => c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); }));

  /* ---------- time calculator ---------- */
  const fill = r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%');
  const lpd = $('#lpd');
  const fmt = m => { const h = Math.floor(m / 60), mm = Math.round(m % 60); return h ? `${h} h ${mm} m` : `${mm} m`; };
  const calc = () => { const n = +lpd.value, hand = n * 3, ast = Math.max(2, n * .1); $('#lpdv').textContent = n; $('#hand').textContent = fmt(hand); $('#ast').textContent = '~' + fmt(ast);
    $('#handbar').style.width = Math.min(100, hand / 1200 * 100) + '%'; $('#astbar').style.width = Math.max(2, ast / 1200 * 100) + '%'; fill(lpd); };
  lpd.addEventListener('input', calc); calc();

  /* ---------- Echo ---------- */
  const names = ['Spice Jar Organizer Tiered', 'Fridge Door Rack, Steel', 'Under Shelf Spice Basket', 'Wall Mount Seasoning Rack', 'Rotating Spice Carousel', 'Cabinet Door Spice Rack', 'Pull Out Spice Drawer', 'Magnetic Knife Strip', 'Over Sink Shelf', 'Adhesive Pantry Hooks', 'Stackable Can Rack', 'Lazy Susan Turntable', 'Drawer Spice Insert', 'Clear Pantry Bins 6 Pack', 'Floating Kitchen Shelf', 'Bamboo Tray Set', 'Wire Pantry Basket', 'Corner Shelf Riser', 'Spice Label Set', 'Shelf Liner Roll'];
  const cols = ['#c0784f', '#8a7d70', '#d49a5b', '#9b6b52', '#7c8a8e', '#b9866b'];
  const kids = $('#kids'), beams = $('#beams'), sold = $('#sold');
  const echo = () => {
    const n = +sold.value, k = Math.min(20, 5 * n); fill(sold);
    $('#soldv').textContent = n; $('#soldn').textContent = n; $('#kidn').textContent = k;
    const show = Math.min(k, innerWidth < 600 ? 6 : 10);
    kids.innerHTML = names.slice(0, show).map((t, i) => `<div class="kid" style="--c:${cols[i % cols.length]}"><div class="ph"></div><div><b>${t}</b><small>$${(11.99 + i * 1.7).toFixed(2)}</small></div></div>`).join('') + (k > show ? `<div class="kid" style="justify-content:center;color:var(--or2);font-weight:700">+${k - show} more</div>` : '');
    const st = $('.echostage').getBoundingClientRect();
    beams.innerHTML = '<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9157" stop-opacity=".9"/><stop offset="1" stop-color="#ff9157" stop-opacity="0"/></linearGradient></defs>' +
      [...kids.children].map(c => { const r = c.getBoundingClientRect(); const x = ((r.left + r.width / 2 - st.left) / st.width) * 400; const y = ((r.top - st.top - 110) / 240) * 260; return `<path d="M200 0 C200 ${y * .5} ${x} ${y * .5} ${x} ${y}"/>`; }).join('');
    if (G && !reduce) { G.fromTo('.kid', { y: -60, opacity: 0, scale: .6 }, { y: 0, opacity: 1, scale: 1, duration: .7, ease: 'back.out(1.7)', stagger: .05 });
      G.fromTo('#beams path', { strokeDasharray: 400, strokeDashoffset: 400 }, { strokeDashoffset: 0, duration: 1, ease: 'power2.out', stagger: .04 });
      G.fromTo('.sold-card', { scale: 1 }, { scale: 1.05, duration: .2, yoyo: true, repeat: 1 }); }
  };
  sold.addEventListener('input', echo);
  if (ST && !reduce) ST.create({ trigger: '#echo', start: 'top 60%', once: true, onEnter: echo }); else echo();
  addEventListener('resize', () => { clearTimeout(echo.t); echo.t = setTimeout(echo, 200); });

  /* ---------- Email scan ---------- */
  const mails = [
    ['sale', 'k-sale', 'Sale', 'You made the sale for Solar Pathway Lights 8 Pack'],
    ['msg', 'k-msg', 'Message', 'Question about item: Bamboo Drawer Divider'],
    ['warn', 'k-warn', 'Return', 'Return request: Over Door Shoe Organizer'],
    ['sale', 'k-sale', 'Sale', 'You made the sale for Magnetic Spice Rack'],
    ['off', 'k-off', 'Offer', 'You received an offer on Cordless Mini Vacuum'],
    ['warn', 'k-warn', 'Feedback', 'A buyer left you feedback'],
    ['msg', 'k-msg', 'Message', 'Buyer sent you a message about delivery']
  ];
  const ib = $('#iblist'), nl = $('#nlist'); let mi = 0, needs = 0, inboxOn = false;
  const nextMail = () => {
    const [kind, cls, label, sub] = mails[mi++ % mails.length];
    const el = document.createElement('div'); el.className = 'mail'; el.innerHTML = `<span class="from">eBay</span><span class="sub">${sub}</span><em class="${cls}">${label}</em>`;
    ib.prepend(el); while (ib.children.length > 6) ib.lastChild.remove();
    if (G && !reduce) G.from(el, { height: 0, opacity: 0, x: -20, duration: .5, ease: 'power3.out' });
    if (kind === 'sale') { if (G && !reduce) G.fromTo('#ding', { opacity: 0, y: 10, scale: .6 }, { opacity: 1, y: -10, scale: 1, duration: .45, ease: 'back.out(2)', onComplete: () => G.to('#ding', { opacity: 0, y: -30, duration: .5, delay: .6 }) }); }
    else {
      const n = document.createElement('div'); n.className = 'need'; n.innerHTML = `<span><em class="${cls}" style="font-style:normal;font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;margin-right:6px">${label}</em>${sub}</span><div class="nb"><i>Open</i><i>Done</i></div>`;
      nl.prepend(n); while (nl.children.length > 4) nl.lastChild.remove(); $('#ncount').textContent = ++needs;
      if (G && !reduce) G.from(n, { opacity: 0, x: 30, duration: .6, ease: 'power3.out', delay: .25 });
    }
  };
  const startInbox = () => { if (inboxOn) return; inboxOn = true; nextMail(); nextMail(); setInterval(nextMail, reduce ? 6000 : 2200); };
  if (ST) ST.create({ trigger: '#inbox', start: 'top 70%', once: true, onEnter: startInbox }); else startInbox();

  /* ---------- product tour tabs ---------- */
  const shot = $('#shot'), urlp = $('#urlp');
  const SHOTS = { dash: ['assets/dash.webp', 'dashboard', 'The Astrion dashboard'], profit: ['assets/profit.webp', 'dashboard#profit', 'The Profit page'], bulk: ['assets/bulk.webp', 'bulk', 'The Bulk lister with Echo'], course: ['assets/course.webp', 'guide', 'The Step by Step course'] };
  $$('.tabs button').forEach(b => b.addEventListener('click', () => {
    $$('.tabs button').forEach(x => x.setAttribute('aria-selected', x === b)); const [src, u, alt] = SHOTS[b.dataset.shot];
    shot.style.opacity = 0; setTimeout(() => { const done = () => { shot.style.opacity = 1; }; shot.onload = done; shot.onerror = done; shot.src = src; shot.alt = alt; urlp.textContent = u; setTimeout(done, 1200); }, 200);
  }));
  let auto = setInterval(() => { const bs = $$('.tabs button'), i = bs.findIndex(b => b.getAttribute('aria-selected') === 'true'); bs[(i + 1) % bs.length].click(); }, 5000);
  $('.tabs').addEventListener('pointerdown', () => clearInterval(auto));

  /* ---------- sign up (early access, nothing is sent anywhere) ---------- */
  const modal = $('#signup'), form = $('#suform'), err = $('#suerr');
  const open = () => { modal.hidden = false; requestAnimationFrame(() => modal.classList.add('open')); lenis?.stop(); setTimeout(() => form.name.focus(), 200); };
  const close = () => { modal.classList.remove('open'); lenis?.start(); setTimeout(() => { modal.hidden = true; }, 300); };
  $$('[data-signup]').forEach(b => b.addEventListener('click', open));
  modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('[data-close]')) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) close(); });
  form.addEventListener('submit', e => {
    e.preventDefault(); err.textContent = '';
    const name = form.name.value.trim(), email = form.email.value.trim();
    if (!name) return err.textContent = 'Add your first name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return err.textContent = 'That email doesn\'t look right.';
    if (!form.ok.checked) return err.textContent = 'Tick the box to continue.';
    try { sessionStorage.setItem('astrion-name', name); } catch {}
    location.href = 'download.html';
  });
})();
