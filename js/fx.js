/* 지구정복원정대 · 인터랙션 FX */
(function () {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* 0. 히어로: 시계 + 회전 키워드 */
  const clock = document.getElementById('hxClock');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false });
    const tickC = () => { clock.textContent = fmt.format(new Date()); };
    tickC(); setInterval(tickC, 15000);
  }
  const rot = document.getElementById('hxRot'), ko = document.getElementById('hxKo');
  if (rot) {
    const words = [['BRANDS', '브랜드를'], ['PACKAGES', '패키지를'], ['STORES', '쇼핑몰을'], ['CONTENT', '콘텐츠를'], ['LAUNCHES', '신제품 출시를']];
    rot.innerHTML = '<span>' + words[0][0] + '</span>';
    let wi = 0;
    const swap = () => {
      wi = (wi + 1) % words.length;
      const old = rot.lastElementChild, n = document.createElement('span');
      n.textContent = words[wi][0]; n.className = 'in'; rot.append(n);
      requestAnimationFrame(() => requestAnimationFrame(() => { n.className = ''; old.className = 'out'; }));
      setTimeout(() => old.remove(), 700);
      if (ko) { ko.classList.add('sw'); setTimeout(() => { ko.textContent = words[wi][1]; ko.classList.remove('sw'); }, 250); }
    };
    if (!reduce) setInterval(() => { if (!document.hidden) swap(); }, 2600);
  }
  const hxEl = document.querySelector('.hx');
  if (hxEl) new IntersectionObserver(([e]) => document.body.classList.toggle('in-hero', e.intersectionRatio > .35), { threshold: [0, .35, .6, 1] }).observe(hxEl);

  /* 1. 스크롤 진행 바 */
  const bar = document.createElement('div'); bar.className = 'fx-progress'; document.body.append(bar);
  const onScroll = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* 2. 클릭 버스트 (담기 버튼) */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-add],[data-set],.btn-g'); if (!t || reduce) return;
    const n = 8;
    for (let i = 0; i < n; i++) {
      const p = document.createElement('span'); p.className = 'fx-spark';
      const a = (Math.PI * 2 * i) / n + Math.random() * .4, d = 38 + Math.random() * 30;
      p.style.left = e.clientX + 'px'; p.style.top = e.clientY + 'px';
      p.style.setProperty('--x', Math.cos(a) * d + 'px'); p.style.setProperty('--y', Math.sin(a) * d + 'px');
      p.style.setProperty('--r', (Math.random() * 360) + 'deg');
      p.innerHTML = '<svg><use href="#i-burst"/></svg>';
      document.body.append(p); setTimeout(() => p.remove(), 700);
    }
  });

  /* 3. 디스플레이 제목 스크램블 */
  const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789✱#%&';
  function scramble(el) {
    if (el.dataset.scr) return; el.dataset.scr = 1;
    const nodes = []; const walk = n => n.childNodes.forEach(c => c.nodeType === 3 ? nodes.push([c, c.textContent]) : (c.tagName !== 'SUP' && walk(c)));
    walk(el);
    let f = 0; const total = 18;
    const tick = () => {
      f++;
      nodes.forEach(([node, txt]) => {
        node.textContent = [...txt].map((ch, i) => (/\s|'|\?/.test(ch) || i < (f / total) * txt.length) ? ch : glyphs[(Math.random() * glyphs.length) | 0]).join('');
      });
      if (f < total) requestAnimationFrame(tick); else { nodes.forEach(([node, txt]) => node.textContent = txt); delete el.dataset.scr; }
    };
    tick();
  }
  if (false) {
    const heads = $$('.big-head .display, .dl .display, .contact .display');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { scramble(e.target); io.unobserve(e.target); } }), { threshold: .5 });
    heads.forEach(h => { io.observe(h); if (fine) h.addEventListener('mouseenter', () => scramble(h)); });
  }

  /* 4. 푸터 대형 글자: 글자별 점프 */
  const big = document.querySelector('.ft-big');
  if (big) {
    big.querySelectorAll('.w').forEach(w => w.childNodes.forEach(n => {
      if (n.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      [...n.textContent].forEach(ch => { const s = document.createElement('span'); s.className = 'fx-ch'; s.textContent = ch; frag.append(s); });
      n.replaceWith(frag);
    }));
  }

  /* 5. 마키: 스크롤 속도에 반응 */
  const track = document.querySelector('.tape-track');
  if (track && !reduce) {
    track.style.animation = 'none';
    let x = 0, last = scrollY, boost = 0, dir = -1, w = 0;
    const measure = () => { w = track.scrollWidth / 2; }; measure(); addEventListener('resize', measure);
    const tape = track.parentElement; let hover = false;
    tape.addEventListener('mouseenter', () => hover = true); tape.addEventListener('mouseleave', () => hover = false);
    (function loop() {
      const dy = scrollY - last; last = scrollY;
      if (dy) { dir = dy > 0 ? -1 : 1; boost = Math.min(14, boost + Math.abs(dy) * .08); }
      boost *= .92;
      x += dir * (hover ? .35 : 1.1 + boost);
      if (w) { if (x <= -w) x += w; if (x > 0) x -= w; }
      track.style.transform = `translate3d(${x}px,0,0)`;
      requestAnimationFrame(loop);
    })();
  }

  if (!fine || reduce) return;
  document.documentElement.classList.add('fx-fine');

  /* 6. 커스텀 커서 */
  const dot = document.createElement('div'); dot.className = 'fx-dot';
  const ring = document.createElement('div'); ring.className = 'fx-ring'; ring.innerHTML = '<span></span>';
  document.body.append(ring, dot);
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px)`; document.body.classList.add('fx-on'); }, { passive: true });
  document.addEventListener('mouseleave', () => document.body.classList.remove('fx-on'));
  (function follow() { rx += (mx - rx) * .32; ry += (my - ry) * .32; ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(follow); })();
  const label = ring.querySelector('span');
  const pick = el => {
    if (!el) return '';
    if (el.closest('[data-add],[data-set]')) return 'ADD';
    if (el.closest('[data-pdf]')) return 'PDF';
    if (el.closest('[data-jump]')) return 'VIEW';
    if (el.closest('#globe canvas')) return 'DRAG';
    if (el.closest('.td-name,.pk-more summary,.faq-list summary')) return 'OPEN';
    if (el.closest('a,button,label.tag,select,summary')) return '•';
    return '';
  };
  document.addEventListener('mouseover', e => {
    const l = pick(e.target);
    ring.classList.toggle('big', !!l); ring.classList.toggle('txt', l.length > 1); label.textContent = l.length > 1 ? l : '';
    ring.classList.toggle('dark', !!e.target.closest('.dl,.tile:hover,.pk.feat,.steps li'));
  });
  addEventListener('mousedown', () => ring.classList.add('down')); addEventListener('mouseup', () => ring.classList.remove('down'));

  /* 7. 마그네틱 버튼 */
  $$('.btn, .qk-add, .cart-fab, .brand').forEach(b => {
    b.addEventListener('mousemove', e => {
      const r = b.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      b.style.translate = `${x * .18}px ${y * .28}px`;
    });
    b.addEventListener('mouseleave', () => { b.style.translate = ''; });
  });

  /* 8. 3D 틸트 + 스포트라이트 (동적 요소 포함) */
  const tiltSel = '.tile, .pk, .qk, .steps li, .fd-panel, .flag';
  document.addEventListener('mousemove', e => {
    const el = e.target.closest(tiltSel);
    $$('.fx-tilting').forEach(o => { if (o !== el) { o.classList.remove('fx-tilting'); o.style.removeProperty('--rx'); o.style.removeProperty('--ry'); } });
    if (!el) return;
    const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    const k = el.matches('.flag,.fd-panel') ? 3 : 8;
    el.classList.add('fx-tilting');
    el.style.setProperty('--rx', ((.5 - py) * k).toFixed(2) + 'deg');
    el.style.setProperty('--ry', ((px - .5) * k).toFixed(2) + 'deg');
    el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
    el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
  }, { passive: true });

  /* 9. PDF 스택 패럴랙스 */
  const stack = document.querySelector('.dl-stack');
  if (stack) {
    const imgs = $$('img', stack);
    stack.parentElement.addEventListener('mousemove', e => {
      const r = stack.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      imgs.forEach((im, i) => { const d = (i + 1) * 10; im.style.translate = `${x * d}px ${y * d}px`; });
    });
    stack.parentElement.addEventListener('mouseleave', () => imgs.forEach(im => im.style.translate = ''));
  }

  /* 10. 히어로 '지구만큼' 흔들기 */
  const em = document.querySelector('.hx h1 em');
  if (em) em.addEventListener('mouseenter', () => { em.classList.remove('fx-wobble'); void em.offsetWidth; em.classList.add('fx-wobble'); });
})();
