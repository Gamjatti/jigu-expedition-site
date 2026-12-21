(function () {
  'use strict';
  const D = window.JIGU, ITEMS = window.JIGU_ITEMS;
  const byCode = Object.fromEntries(ITEMS.map(i => [i.c, i]));
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const won = n => Math.round(n).toLocaleString('ko-KR');
  const vatOf = it => it.v != null ? it.v : Math.round(it.p * 1.1);
  const letter = c => c[0];
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const man = n => { const m = n / 10000; return (m >= 100 ? Math.round(m) : Math.round(m * 10) / 10).toLocaleString('ko-KR') + '만'; };
  let showVat = false, cart = [];

  /* ---------- 공통: PDF, 연락처 ---------- */
  $$('[data-pdf]').forEach(a => { a.href = D.pdf.href; a.setAttribute('download', D.pdf.name); });
  $$('[data-pdf-view]').forEach(a => { a.href = D.pdf.href; });
  $$('[data-pdf-meta]').forEach(p => { p.textContent = D.pdf.meta + ' · 2026.12 VER 1.0'; });
  $$('[data-mail]').forEach(a => { a.href = 'mailto:' + D.contact.email; a.textContent = D.contact.email; });
  $$('[data-tel]').forEach(a => { a.href = 'tel:' + D.contact.phone.replace(/-/g, ''); a.textContent = D.contact.phone; });
  $$('[data-addr]').forEach(s => { s.textContent = D.contact.address; });

  /* ---------- 헤더 / 메뉴 ---------- */
  const hd = $('#hd'), burger = $('#burger'), nav = $('#nav');
  const onScroll = () => hd.classList.toggle('solid', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  burger.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기'); document.body.classList.toggle('lock', open);
  });
  nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); document.body.classList.remove('lock'); } });
  const secs = ['about', 'services', 'packages', 'pricing', 'process', 'faq'].map(id => document.getElementById(id));
  const navLinks = $$('.nav > a');
  const navObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(s => s && navObs.observe(s));

  /* ---------- 지구본 ---------- */
  if (window.mountGlobe) window.mountGlobe($('#globe'));

  /* ---------- 마키 ---------- */
  const words = ['BRANDING', 'PACKAGE', 'PRODUCT', 'COMMERCE', 'CONTENTS', 'WEBSITE', 'MARKETING', 'AI AUTOMATION'];
  const seq = words.map(w => `<span>${w}<svg class="b"><use href="#i-burst"/></svg></span>`).join('');
  $('.tape-track').innerHTML = `<div>${seq}</div><div>${seq}</div>`;

  /* ---------- 서비스 4부문 ---------- */
  const catItems = l => ITEMS.filter(i => letter(i.c) === l);
  const minP = l => Math.min(...catItems(l).map(i => i.p));
  const maxP = l => Math.max(...catItems(l).map(i => i.p));
  $('#divs').innerHTML = D.divisions.map(dv => `
    <div class="div">
      <div class="div-hd"><span class="mono">DIVISION ${dv.no}</span><h3>${dv.ko}</h3><em class="mono">${dv.en}</em></div>
      <div class="div-cards">${dv.cats.map(l => { const c = D.cats[l], its = catItems(l); return `
        <a class="cat" href="#pricing" data-jump="${l}">
          <span class="cat-l mono">${l}</span>
          <span class="cat-n"><b>${c.ko}</b><em class="mono">${c.en}</em></span>
          <span class="cat-items">${its.slice(0, 3).map(i => esc(i.n)).join(' · ')} 외</span>
          <span class="cat-f"><small class="mono">FROM</small><b>${man(minP(l))}</b><small>원 · ${its.length}개 상품</small></span>
          <svg class="i go"><use href="#i-arrow"/></svg>
        </a>`; }).join('')}</div>
    </div>`).join('');

  /* ---------- 상황별 추천 ---------- */
  const chipFor = (code, big) => { const it = byCode[code]; return `<button type="button" class="pchip${big ? ' big' : ''}" data-add="${code}"><span class="mono">${code}</span><b>${esc(it.n)}</b><em class="mono">${won(it.p)}</em><svg class="i"><use href="#i-plus"/></svg></button>`; };
  $('#fdList').innerHTML = D.finder.map((f, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-fd="${i}"><span class="mono">${String(i + 1).padStart(2, '0')}</span>${f.q}</button>`).join('');
  function showFinder(i) {
    const f = D.finder[i];
    $$('#fdList button').forEach((b, j) => b.setAttribute('aria-selected', i === j));
    const from = Math.min(...f.start.map(c => byCode[c].p));
    $('#fdPanel').innerHTML = `
      <div class="fd-top"><span class="mono">SITUATION ${String(i + 1).padStart(2, '0')}</span><h3>${f.q}</h3><p>${f.sub}</p></div>
      <div class="fd-blk"><h4 class="mono">RECOMMENDED</h4><div class="pchips">${f.pkg.map(c => chipFor(c, true)).join('')}</div></div>
      <div class="fd-blk"><h4 class="mono">START SMALL</h4><div class="pchips">${f.start.map(c => chipFor(c)).join('')}</div></div>
      <div class="fd-from"><span>공급가 기준</span><b class="mono">${won(from)}원</b><span>부터 시작할 수 있어요</span></div>`;
  }
  $('#fdList').addEventListener('click', e => { const b = e.target.closest('[data-fd]'); if (b) showFinder(+b.dataset.fd); });
  showFinder(0);

  /* ---------- 패키지 ---------- */
  $('#pkTabs').innerHTML = D.packageGroups.map((g, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-pk="${i}"><span class="mono">${g.en}</span>${g.title}</button>`).join('');
  function pkCard(p) {
    const it = byCode[p.c];
    return `<article class="pk${p.featured ? ' feat' : ''}">
      <div class="pk-top"><span class="mono tier">${p.tier}</span>${p.featured ? '<span class="badge mono">BEST</span>' : ''}</div>
      <h3><span class="mono">${p.c}</span>${esc(it.n)}</h3>
      <p class="pk-q">“${p.quote}”</p>
      <dl>${p.rows.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>
      <p class="pk-meta">${p.meta}<br><span class="ex">제외</span> ${p.excl}</p>
      <div class="pk-price">
        <div><small>공급가 · VAT 별도</small><b class="mono">${won(it.p)}<i>원</i></b><small>VAT 포함 ${won(vatOf(it))}원</small></div>
        <div class="save"><span class="mono">−${p.save.toFixed(1)}%</span><small>개별 합계 ${won(p.sum)}원 대비</small></div>
      </div>
      <button type="button" class="btn ${p.featured ? 'btn-g' : 'btn-ink'} full" data-add="${p.c}"><svg class="i"><use href="#i-plus"/></svg>견적함에 담기</button>
    </article>`;
  }
  function showPk(i) {
    const g = D.packageGroups[i];
    $$('#pkTabs button').forEach((b, j) => b.setAttribute('aria-selected', i === j));
    $('#pkBody').innerHTML = `<p class="pk-lead">${g.lead}</p><div class="pk-grid">${g.items.map(pkCard).join('')}</div>`;
  }
  $('#pkTabs').addEventListener('click', e => { const b = e.target.closest('[data-pk]'); if (b) showPk(+b.dataset.pk); });
  showPk(0);
  const F = D.flagship, fit = byCode[F.c];
  $('#flagship').innerHTML = `
    <div class="flag-l">
      <span class="mono flag-tag">FLAGSHIP PACKAGE · ${F.c}</span>
      <h3>브랜드 출시와<br>첫 4주 운영</h3>
      <p>${F.lead}</p>
      <dl class="flag-spec">${F.specs.map(s => `<div><dt class="mono">${s[0]}</dt><dd>${s[1]}</dd></div>`).join('')}</dl>
      <div class="flag-price"><small>공급가 · VAT 별도</small><b class="mono">${won(fit.p)}<i>원</i></b><small>VAT 포함 ${won(vatOf(fit))}원 · 개별 합계 ${won(F.sum)}원 대비 −${F.save.toFixed(1)}%</small></div>
      <button type="button" class="btn btn-g lg" data-add="${F.c}"><svg class="i"><use href="#i-plus"/></svg>견적함에 담기</button>
    </div>
    <ol class="flag-steps">${F.steps.map((s, i) => `<li><span class="mono">0${i + 1} · ${s[0]}</span><h4>${s[1]}</h4><p>${s[2]}</p></li>`).join('')}</ol>
    <div class="flag-note"><p>${F.note}</p><p><b>제외</b> ${F.excl}</p></div>`;

  /* ---------- 단가표 ---------- */
  const order = ['I', 'J', 'A', 'K', 'L', 'M', 'C', 'B', 'E', 'D', 'F', 'G', 'H', 'P', 'Q'];
  const chips = [['ALL', '전체'], ...order.filter(l => l !== 'Q').map(l => [l, l === 'P' ? '패키지 P·Q' : D.cats[l].ko])];
  let curCat = 'I', query = '';
  $('#chips').innerHTML = chips.map(([l, n]) => `<button type="button" role="tab" data-cat="${l}" aria-selected="${l === curCat}">${l === 'ALL' ? '' : `<span class="mono">${l === 'P' ? 'P·Q' : l}</span>`}${n}</button>`).join('');
  function row(it) {
    const main = showVat ? vatOf(it) : it.p, sub = showVat ? it.p : vatOf(it);
    return `<div class="tr" data-code="${it.c}">
      <span class="td-code mono">${it.c}${it.t ? `<em>${it.t}</em>` : ''}</span>
      <div class="td-main"><b>${esc(it.n)}</b><p>${esc(it.s)}</p><p class="ex"><span>제외</span>${esc(it.x)}</p></div>
      <span class="td-unit"><small>단위</small>${esc(it.u)}</span>
      <span class="td-time"><small>기간 · 수정</small>${esc(it.d)}<br><span>수정 ${esc(it.r)}</span></span>
      <span class="td-price"><b class="mono">${won(main)}</b><small>${showVat ? '공급가' : 'VAT 포함'} ${won(sub)}</small></span>
      <button type="button" class="add" data-add="${it.c}" aria-label="${esc(it.n)} 견적함에 담기"><svg class="i"><use href="#i-plus"/></svg><span>담기</span></button>
    </div>`;
  }
  function renderTable() {
    const q = query.trim().toLowerCase();
    const groups = order.filter(l => q || curCat === 'ALL' || l === curCat || (curCat === 'P' && l === 'Q'));
    let html = '', count = 0;
    for (const l of groups) {
      const its = catItems(l).filter(i => !q || (i.c + ' ' + i.n + ' ' + i.s + ' ' + i.u).toLowerCase().includes(q));
      if (!its.length) continue;
      count += its.length;
      const c = D.cats[l];
      html += `<div class="tg" id="cat-${l}">
        <div class="tg-hd"><span class="tg-l mono">${l}</span><div><h3>${c.ko}<em class="mono">${c.en}</em></h3><p>${c.desc}</p></div>
        <span class="tg-r mono">${catItems(l).length} ITEMS<br><b>${man(minP(l))} ~ ${man(maxP(l))}</b></span></div>
        <div class="th" aria-hidden="true"><span>CODE</span><span>서비스 · 포함 범위</span><span>단위</span><span>기간 · 수정</span><span>${showVat ? 'VAT 포함(원)' : '공급가(원)'}</span><span></span></div>
        ${its.map(row).join('')}</div>`;
    }
    $('#table').innerHTML = html || `<p class="empty">“${esc(query)}”에 맞는 상품이 없어요. 다른 단어로 찾아보거나 <a href="#contact">문의</a>로 남겨 주세요.</p>`;
    syncAdded();
  }
  $('#chips').addEventListener('click', e => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    curCat = b.dataset.cat; $$('#chips button').forEach(x => x.setAttribute('aria-selected', x === b)); renderTable();
  });
  $('#q').addEventListener('input', e => { query = e.target.value; renderTable(); });
  $$('.vat button').forEach(b => b.addEventListener('click', () => {
    showVat = b.dataset.vat === '1'; $$('.vat button').forEach(x => x.setAttribute('aria-pressed', x === b)); renderTable();
  }));
  document.addEventListener('click', e => {
    const j = e.target.closest('[data-jump]'); if (!j) return;
    e.preventDefault();
    let l = j.dataset.jump; if (l === 'Q') l = 'P';
    curCat = l; query = ''; $('#q').value = '';
    $$('#chips button').forEach(x => x.setAttribute('aria-selected', x.dataset.cat === l)); renderTable();
    $('#pricing').scrollIntoView({ behavior: 'smooth' });
  });
  renderTable();

  /* ---------- 견적 예시 ---------- */
  const sumOf = list => list.reduce((s, [c, q]) => s + byCode[c].p * q, 0);
  $('#quick').innerHTML = D.quick.map((x, i) => {
    const sup = sumOf(x.items), tot = x.items.reduce((s, [c, q]) => s + vatOf(byCode[c]) * q, 0);
    return `<article class="qk">
      <span class="mono qk-no">QUOTE EX.${String(i + 1).padStart(2, '0')}</span>
      <h3>${x.t}</h3><p>${x.d}</p>
      <ul>${x.items.map(([c, q]) => `<li><span class="mono">${c}</span><b>${esc(byCode[c].n)}${q > 1 ? ` × ${q}` : ''}</b><em class="mono">${won(byCode[c].p * q)}</em></li>`).join('')}</ul>
      <div class="qk-sum"><span>공급가 ${won(sup)} + VAT ${won(tot - sup)}</span><b class="mono">${won(tot)}<i>원</i></b></div>
      <button type="button" class="btn btn-line full" data-set="q${i}"><svg class="i"><use href="#i-plus"/></svg>견적함에 담기</button>
    </article>`;
  }).join('');
  $('#std').innerHTML = D.standard.map((s, i) => {
    const codes = s.steps.flatMap(st => st[1]), sup = codes.reduce((a, c) => a + byCode[c].p, 0), tot = codes.reduce((a, c) => a + vatOf(byCode[c]), 0);
    return `<article class="sd">
      <div class="sd-hd"><span class="mono">STANDARD ${s.no} · ${s.tag}</span><h3>${s.t}</h3><p>${s.d}</p></div>
      <ol>${s.steps.map((st, k) => `<li><span class="sd-step mono">0${k + 1} ${st[0]}</span>${st[1].map(c => { const it = byCode[c]; return `<div class="sd-it"><span class="mono">${c}</span><div><b>${esc(it.n)}</b><small>${esc(it.d)} · 수정 ${esc(it.r)}</small></div><em class="mono">${won(it.p)}</em></div>`; }).join('')}</li>`).join('')}</ol>
      <div class="sd-sum"><div><span>공급가 합계</span><b class="mono">${won(sup)}</b></div><div><span>부가세 10%</span><b class="mono">${won(tot - sup)}</b></div><div class="t"><span>VAT 포함 총액</span><b class="mono">${won(tot)}원</b></div></div>
      <p class="sd-x"><b>별도 실비</b>${s.extra}</p><p class="sd-x"><b>추가 옵션</b>${s.opt}</p>
      <button type="button" class="btn btn-ink full" data-set="s${i}"><svg class="i"><use href="#i-plus"/></svg>이 구성 견적함에 담기</button>
    </article>`;
  }).join('');

  /* ---------- 진행 / 조건 / FAQ ---------- */
  $('#steps').innerHTML = D.process.map((p, i) => `<li><span class="mono">0${i + 1}</span><em class="mono">${p[0]}</em><h3>${p[1]}</h3><p>${p[2]}</p></li>`).join('');
  $('#printFlow').innerHTML = D.printFlow.map(p => `<li><b>${p[0]}</b><span>${p[1]}</span></li>`).join('');
  $('#bring').innerHTML = D.bring.map(b => `<div><dt>${b[0]}</dt><dd>${b[1]}</dd></div>`).join('');
  $('#termsList').innerHTML = D.terms.map((t, i) => `<div><dt><span class="mono">0${i + 1}</span>${t[0]}</dt><dd>${t[1]}</dd></div>`).join('');
  $('#faqList').innerHTML = D.faqs.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary><span class="mono">Q${String(i + 1).padStart(2, '0')}</span>${q}<i aria-hidden="true"></i></summary><p>${a}</p></details>`).join('');

  /* ---------- 견적함 ---------- */
  try { cart = JSON.parse(localStorage.getItem('jigu-cart') || '[]').filter(x => byCode[x.c]); } catch (e) { cart = []; }
  const fab = $('#cartFab'), panel = $('#cart'), scrim = $('#scrim');
  const totals = () => { const sup = cart.reduce((s, x) => s + byCode[x.c].p * x.q, 0), tot = cart.reduce((s, x) => s + vatOf(byCode[x.c]) * x.q, 0); return { sup, vat: tot - sup, tot }; };
  function save() { try { localStorage.setItem('jigu-cart', JSON.stringify(cart)); } catch (e) { } renderCart(); syncAdded(); }
  function add(code, q = 1, quiet) {
    const f = cart.find(x => x.c === code); if (f) f.q += q; else cart.push({ c: code, q });
    save(); if (!quiet) toast(`${code} ${byCode[code].n} · 견적함에 담았어요`);
  }
  function syncAdded() { $$('.tr').forEach(r => r.classList.toggle('in', cart.some(x => x.c === r.dataset.code))); }
  function renderCart() {
    const n = cart.reduce((s, x) => s + x.q, 0), t = totals();
    fab.hidden = !cart.length; $('#cfN').textContent = cart.length; $('#cfP').textContent = won(t.tot) + '원';
    const pkgIn = cart.some(x => /^[PQ]/.test(x.c)) && cart.some(x => !/^[PQ]/.test(x.c));
    $('#cartBody').innerHTML = cart.length ? `<ul class="cl">${cart.map(x => { const it = byCode[x.c]; return `<li>
        <div class="cl-n"><span class="mono">${x.c}</span><b>${esc(it.n)}</b><small>${esc(it.u)} · ${won(it.p)}원</small></div>
        <div class="qty"><button type="button" data-q="-1" data-c="${x.c}" aria-label="수량 줄이기">−</button><span>${x.q}</span><button type="button" data-q="1" data-c="${x.c}" aria-label="수량 늘리기">+</button></div>
        <b class="cl-p mono">${won(it.p * x.q)}</b>
        <button type="button" class="rm" data-rm="${x.c}" aria-label="${esc(it.n)} 빼기">×</button></li>`; }).join('')}</ul>
        ${pkgIn ? '<p class="warn">패키지에 이미 포함된 단품이 있다면 중복으로 더하지 않아요. 견적서에서 정리해 드릴게요.</p>' : ''}`
      : `<div class="cart-empty"><p>아직 담은 상품이 없어요.</p><p>단가표에서 <b>담기</b>를 누르면 예상 금액을 바로 계산해 드려요.</p><a class="btn btn-ink" href="#pricing" data-close>단가표 보러 가기</a></div>`;
    $('#cartFt').innerHTML = cart.length ? `
      <dl class="ct"><div><dt>공급가 합계</dt><dd class="mono">${won(t.sup)}원</dd></div><div><dt>부가세 10%</dt><dd class="mono">${won(t.vat)}원</dd></div><div class="t"><dt>VAT 포함 총액</dt><dd class="mono">${won(t.tot)}원</dd></div></dl>
      <p class="ct-note">참고용 예상 금액입니다. 출장·인쇄·광고비 등 실비는 별도이며, 최종 금액은 상품 코드별 견적서로 확정합니다.</p>
      <div class="ct-act"><a class="btn btn-g full" href="#contact" data-close data-tocontact>이 구성으로 문의하기</a><div class="ct-sub"><button type="button" class="btn btn-line" id="cartCopy">견적 복사</button><button type="button" class="btn btn-line" id="cartClear">비우기</button></div></div>` : '';
    renderCartIn();
  }
  function cartText() {
    const t = totals();
    return ['[예상 견적] 지구정복원정대 단가표 2026.12 기준', ...cart.map(x => `- ${x.c} ${byCode[x.c].n} × ${x.q} = ${won(byCode[x.c].p * x.q)}원`),
      `공급가 합계 ${won(t.sup)}원 / 부가세 ${won(t.vat)}원 / VAT 포함 총액 ${won(t.tot)}원`].join('\n');
  }
  function renderCartIn() {
    const box = $('#cartIn'); if (!cart.length) { box.hidden = true; return; }
    const t = totals(); box.hidden = false;
    box.innerHTML = `<div><span class="mono">견적함 ${cart.length}개 항목이 함께 전송돼요</span><b class="mono">${won(t.tot)}원</b></div><p>${cart.map(x => x.c + (x.q > 1 ? '×' + x.q : '')).join(' · ')}</p>`;
  }
  function openCart(v) { panel.hidden = !v; scrim.hidden = !v; fab.setAttribute('aria-expanded', v); document.body.classList.toggle('lock', v); if (v) $('#cartX').focus(); }
  fab.addEventListener('click', () => openCart(true));
  $('#cartX').addEventListener('click', () => openCart(false)); scrim.addEventListener('click', () => openCart(false));
  addEventListener('keydown', e => { if (e.key === 'Escape') openCart(false); });
  panel.addEventListener('click', e => {
    const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
    if (q) { const x = cart.find(y => y.c === q.dataset.c); x.q = Math.max(1, Math.min(99, x.q + +q.dataset.q)); save(); }
    if (rm) { cart = cart.filter(y => y.c !== rm.dataset.rm); save(); }
    if (e.target.closest('[data-close]')) openCart(false);
    if (e.target.id === 'cartCopy') copy(cartText(), '견적 내용을 복사했어요');
    if (e.target.id === 'cartClear') { cart = []; save(); }
  });
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-add]'); if (a) { add(a.dataset.add); return; }
    const s = e.target.closest('[data-set]');
    if (s) {
      const k = s.dataset.set, list = k[0] === 'q' ? D.quick[+k.slice(1)].items : D.standard[+k.slice(1)].steps.flatMap(st => st[1]).map(c => [c, 1]);
      list.forEach(([c, q]) => add(c, q, true)); toast(`${list.length}개 항목을 견적함에 담았어요`);
    }
  });
  renderCart();
  new IntersectionObserver(([e]) => fab.classList.toggle('away', e.isIntersecting), { rootMargin: '0px 0px -30% 0px' }).observe($('#contact'));

  /* ---------- 토스트 / 복사 ---------- */
  let tt;
  function toast(m) { const el = $('#toast'); el.textContent = m; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 2200); }
  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) { const ta = document.createElement('textarea'); ta.value = text; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
    toast(msg);
  }

  /* ---------- 문의 폼 ---------- */
  const fieldNames = ['I', 'J', 'A', 'K', 'L', 'M', 'C', 'B', 'E', 'D', 'F', 'G'];
  $('#interest').innerHTML = fieldNames.map(l => `<label class="tag"><input type="checkbox" name="interest" value="${D.cats[l].ko}"><span>${D.cats[l].ko}</span></label>`).join('') + `<label class="tag"><input type="checkbox" name="interest" value="패키지"><span>패키지</span></label>`;
  const form = $('#form');
  function compose() {
    const f = new FormData(form), g = k => (f.get(k) || '').toString().trim();
    const lines = [
      '안녕하세요, 지구정복원정대 홈페이지를 보고 문의드립니다.', '',
      '■ 성함: ' + g('name'), '■ 연락처: ' + g('phone')];
    if (g('email')) lines.push('■ 이메일: ' + g('email'));
    if (g('brand')) lines.push('■ 브랜드·업체: ' + g('brand'));
    if (g('stage')) lines.push('■ 사업 단계: ' + g('stage'));
    if (g('budget')) lines.push('■ 예상 예산(VAT 별도): ' + g('budget'));
    if (g('date')) lines.push('■ 희망 일정: ' + g('date'));
    const it = f.getAll('interest'); if (it.length) lines.push('■ 관심 분야: ' + it.join(', '));
    lines.push('', '■ 프로젝트 이야기', g('content'));
    if (cart.length) lines.push('', cartText());
    return { subject: `[견적 문의] ${g('brand') || g('name')} · 홈페이지`, body: lines.join('\n') };
  }
  function check() {
    const err = $('#fErr'); err.textContent = '';
    for (const el of $$('[required]', form)) {
      if (el.type === 'checkbox' ? !el.checked : !el.value.trim()) {
        err.textContent = el.type === 'checkbox' ? '개인정보 수집·이용에 동의해 주세요.' : `${el.closest('label').querySelector('.lb').textContent.replace('*','').trim()} 항목을 입력해 주세요.`;
        el.focus(); return false;
      }
    }
    const em = form.email.value.trim(); if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { err.textContent = '이메일 형식을 확인해 주세요.'; form.email.focus(); return false; }
    return true;
  }
  form.addEventListener('submit', e => {
    e.preventDefault(); if (!check()) return;
    const m = compose();
    location.href = `mailto:${D.contact.email}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body)}`;
    toast('메일 앱에서 내용을 확인하고 보내기를 눌러 주세요');
  });
  $('#copyForm').addEventListener('click', () => { if (!check()) return; const m = compose(); copy(m.subject + '\n\n' + m.body, '문의 내용을 복사했어요. ' + D.contact.email + '로 보내주세요'); });

  /* ---------- 등장 애니메이션 ---------- */
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('motion');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.08 });
    $$('.sec-head, .div, .principles li, .pk, .flag, .qk, .sd, .steps li, .dl-stack, .about-photo').forEach(el => { el.classList.add('rv'); io.observe(el); });
  }
})();
