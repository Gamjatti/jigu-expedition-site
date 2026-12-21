(function () {
  'use strict';
  const D = window.JIGU, ITEMS = window.JIGU_ITEMS;
  const byCode = Object.fromEntries(ITEMS.map(i => [i.c, i]));
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const won = n => Math.round(n).toLocaleString('ko-KR');
  const vatOf = it => it.v != null ? it.v : Math.round(it.p * 1.1);
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const man = n => { const m = n / 10000; return (m >= 100 ? Math.round(m) : Math.round(m * 10) / 10).toLocaleString('ko-KR') + '만'; };
  const catItems = l => ITEMS.filter(i => i.c[0] === l);
  const minP = l => Math.min(...catItems(l).map(i => i.p));
  let showVat = false, cart = [];

  /* 공통 링크 */
  $$('[data-pdf]').forEach(a => { a.href = D.pdf.href; a.setAttribute('download', D.pdf.name); });
  $$('[data-pdf-view]').forEach(a => { a.href = D.pdf.href; });
  $$('[data-pdf-meta]').forEach(p => { p.textContent = D.pdf.meta; });
  $$('[data-mail]').forEach(a => { a.href = 'mailto:' + D.contact.email; a.textContent = D.contact.email; });
  $$('[data-tel]').forEach(a => { a.href = 'tel:' + D.contact.phone.replace(/-/g, ''); a.textContent = D.contact.phone; });
  $$('[data-addr]').forEach(s => { s.textContent = D.contact.address; });

  /* 헤더 */
  const hd = $('#hd'), burger = $('#burger'), nav = $('#nav');
  const onScroll = () => hd.classList.toggle('solid', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const setMenu = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기'); document.body.classList.toggle('lock', open); };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  const navLinks = $$('.nav > a');
  const navObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['services', 'packages', 'pricing', 'process', 'faq'].forEach(id => navObs.observe(document.getElementById(id)));

  if (window.mountGlobe) window.mountGlobe($('#globe'));

  /* 마키 */
  const words = ['BRANDING', 'PACKAGE', 'PRODUCT', 'COMMERCE', 'SHORT-FORM', 'WEBSITE', 'MARKETING', 'AI AUTOMATION'];
  const seq = words.map(w => `<span>${w}<svg class="b"><use href="#i-burst"/></svg></span>`).join('');
  $('.tape-track').innerHTML = `<div>${seq}</div><div>${seq}</div>`;

  /* 서비스 타일 */
  const tileOrder = D.divisions.flatMap(d => d.cats.map(l => [l, d]));
  $('#tiles').innerHTML = tileOrder.map(([l, dv], i) => { const c = D.cats[l]; return `
    <a class="tile" href="#pricing" data-jump="${l}" style="--d:${i % 3}">
      <span class="tile-div mono">DIV.${dv.no} ${dv.en.split(' ')[0]}</span>
      <span class="tile-l">${l}</span>
      <b>${c.ko}</b>
      <span class="tile-f mono">FROM <em>${man(minP(l))}</em></span>
      <svg class="i go"><use href="#i-arrow"/></svg>
    </a>`; }).join('');

  /* 상황별 추천 */
  const chipFor = (code, big) => { const it = byCode[code]; return `<button type="button" class="pchip${big ? ' big' : ''}" data-add="${code}"><span class="mono">${code}</span><b>${esc(it.n)}</b><em class="mono">${man(it.p)}</em><svg class="i"><use href="#i-plus"/></svg></button>`; };
  $('#fdList').innerHTML = D.finder.map((f, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-fd="${i}">${f.q}</button>`).join('');
  function showFinder(i) {
    const f = D.finder[i];
    $$('#fdList button').forEach((b, j) => b.setAttribute('aria-selected', i === j));
    const from = Math.min(...f.start.map(c => byCode[c].p));
    $('#fdPanel').innerHTML = `
      <div class="fd-blk"><h4 class="mono">RECOMMENDED</h4><div class="pchips">${f.pkg.map(c => chipFor(c, true)).join('')}</div></div>
      <div class="fd-blk"><h4 class="mono">START SMALL</h4><div class="pchips">${f.start.map(c => chipFor(c)).join('')}</div></div>
      <div class="fd-from"><span class="mono">FROM</span><b>${won(from)}원</b></div>`;
  }
  $('#fdList').addEventListener('click', e => { const b = e.target.closest('[data-fd]'); if (b) showFinder(+b.dataset.fd); });
  showFinder(0);

  /* 패키지 */
  $('#pkTabs').innerHTML = D.packageGroups.map((g, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-pk="${i}">${g.title}</button>`).join('');
  function pkCard(p) {
    const it = byCode[p.c];
    return `<article class="pk${p.featured ? ' feat' : ''}">
      <span class="save-st mono">−${p.save.toFixed(1)}%</span>
      <span class="pk-code display">${p.c}</span>
      <h3>${esc(it.n)}</h3>
      <p class="pk-q">${p.quote}</p>
      <div class="pk-price"><b class="mono">${won(it.p)}</b><small>원 · VAT 별도</small></div>
      <details class="pk-more"><summary>구성 보기</summary>
        <dl>${p.rows.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>
        <p class="pk-meta">${p.meta}<br><span class="ex">제외</span> ${p.excl}<br>VAT 포함 ${won(vatOf(it))}원 · 개별 합계 ${won(p.sum)}원 대비</p>
      </details>
      <button type="button" class="btn ${p.featured ? 'btn-g' : 'btn-ink'} full" data-add="${p.c}"><svg class="i"><use href="#i-plus"/></svg>견적함 담기</button>
    </article>`;
  }
  function showPk(i) {
    $$('#pkTabs button').forEach((b, j) => b.setAttribute('aria-selected', i === j));
    $('#pkBody').innerHTML = `<div class="pk-grid">${D.packageGroups[i].items.map(pkCard).join('')}</div>`;
  }
  $('#pkTabs').addEventListener('click', e => { const b = e.target.closest('[data-pk]'); if (b) showPk(+b.dataset.pk); });
  showPk(0);
  const F = D.flagship, fit = byCode[F.c];
  $('#flagship').innerHTML = `
    <div class="flag-l">
      <span class="sticker mono">FLAGSHIP · ${F.c}</span>
      <h3>브랜드 출시와<br>첫 4주 운영</h3>
      <p>포장 · 스토어 · SNS를 한 번에.</p>
    </div>
    <ol class="flag-steps">${F.steps.map((s, i) => `<li><span class="mono">0${i + 1}</span><b>${s[1]}</b></li>`).join('')}</ol>
    <div class="flag-r">
      <b class="mono">${won(fit.p)}<i>원</i></b>
      <small>VAT 별도 · 40영업일 + 4주</small>
      <button type="button" class="btn btn-g lg" data-add="${F.c}"><svg class="i"><use href="#i-plus"/></svg>견적함 담기</button>
    </div>`;

  /* 단가표 */
  const order = ['I', 'J', 'A', 'K', 'L', 'M', 'C', 'B', 'E', 'D', 'F', 'G', 'H', 'P', 'Q'];
  const chips = [['ALL', '전체'], ...order.filter(l => l !== 'Q').map(l => [l, l === 'P' ? '패키지' : D.cats[l].ko])];
  let curCat = 'I', query = '';
  $('#chips').innerHTML = chips.map(([l, n]) => `<button type="button" role="tab" data-cat="${l}" aria-selected="${l === curCat}">${l === 'ALL' ? '' : `<span class="mono">${l === 'P' ? 'P·Q' : l}</span>`}${n}</button>`).join('');
  function row(it) {
    const main = showVat ? vatOf(it) : it.p;
    return `<div class="tr" data-code="${it.c}">
      <span class="td-code mono">${it.c}</span>
      <button type="button" class="td-name" aria-expanded="false"><b>${esc(it.n)}</b><svg class="i chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>
      <span class="td-unit">${esc(it.u)}</span>
      <span class="td-time">${esc(it.d)}<i> · 수정 ${esc(it.r)}</i></span>
      <span class="td-price mono">${won(main)}</span>
      <button type="button" class="add" data-add="${it.c}" aria-label="${esc(it.n)} 견적함에 담기"><svg class="i"><use href="#i-plus"/></svg></button>
      <div class="td-more"><p>${esc(it.s)}</p><p class="ex"><span>제외</span>${esc(it.x)}</p><p class="vt">${showVat ? '공급가' : 'VAT 포함'} ${won(showVat ? it.p : vatOf(it))}원</p></div>
    </div>`;
  }
  function renderTable() {
    const q = query.trim().toLowerCase();
    const groups = order.filter(l => q || curCat === 'ALL' || l === curCat || (curCat === 'P' && l === 'Q'));
    let html = '';
    for (const l of groups) {
      const its = catItems(l).filter(i => !q || (i.c + ' ' + i.n + ' ' + i.s + ' ' + i.u).toLowerCase().includes(q));
      if (!its.length) continue;
      const c = D.cats[l];
      html += `<div class="tg"><div class="tg-hd"><span class="tg-l display">${l}</span><h3>${c.ko}</h3><em class="mono">${c.en}</em></div>
        <div class="th mono" aria-hidden="true"><span>CODE</span><span>SERVICE</span><span>UNIT</span><span>TIME · REV.</span><span>${showVat ? 'VAT 포함' : 'PRICE'}</span><span></span></div>
        ${its.map(row).join('')}</div>`;
    }
    $('#table').innerHTML = html || `<p class="empty">“${esc(query)}” 결과가 없어요.</p>`;
    syncAdded();
  }
  $('#table').addEventListener('click', e => {
    const n = e.target.closest('.td-name'); if (!n) return;
    const r = n.closest('.tr'), open = !r.classList.contains('open');
    r.classList.toggle('open', open); n.setAttribute('aria-expanded', open);
  });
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
    curCat = j.dataset.jump; query = ''; $('#q').value = '';
    $$('#chips button').forEach(x => x.setAttribute('aria-selected', x.dataset.cat === curCat)); renderTable();
    $('#pricing').scrollIntoView({ behavior: 'smooth' });
  });

  /* 조합 */
  $('#quick').innerHTML = D.quick.map((x, i) => {
    const tot = x.items.reduce((s, [c, q]) => s + vatOf(byCode[c]) * q, 0), sup = x.items.reduce((s, [c, q]) => s + byCode[c].p * q, 0);
    return `<article class="qk" style="--r:${[-.8, .6, -.4, .7, -.6, .4][i]}deg">
      <span class="qk-no mono">#${String(i + 1).padStart(2, '0')}</span>
      <h3>${x.t}</h3>
      <p class="qk-codes">${x.items.map(([c, q]) => `<span class="mono">${c}${q > 1 ? '×' + q : ''}</span>`).join('<i>+</i>')}</p>
      <div class="qk-sum"><b class="mono">${won(sup)}</b><small>원 · VAT 포함 ${won(tot)}원</small></div>
      <button type="button" class="qk-add" data-set="${i}" aria-label="${x.t} 견적함에 담기"><svg class="i"><use href="#i-plus"/></svg></button>
    </article>`;
  }).join('');

  /* 진행 / FAQ */
  const shortStep = ['링크·일정·예산만 알려주세요', '코드별 견적서 · 30일 유효', '확정 다음 영업일부터 시작', '의견 모아서 1회 = 수정 1회', '최종 파일 + 납품확인서'];
  $('#steps').innerHTML = D.process.map((p, i) => `<li><span class="st-n display">0${i + 1}</span><em class="mono">${p[0]}</em><h3>${p[1]}</h3><p>${shortStep[i]}</p></li>`).join('');
  const faqs = D.faqs.filter((_, i) => [0, 1, 2, 3, 5, 6].includes(i));
  $('#faqList').innerHTML = faqs.map(([q, a]) => `<details><summary>${q}<i aria-hidden="true"></i></summary><p>${a}</p></details>`).join('');

  /* 견적함 */
  try { cart = JSON.parse(localStorage.getItem('jigu-cart') || '[]').filter(x => byCode[x.c]); } catch (e) { cart = []; }
  const fab = $('#cartFab'), panel = $('#cart'), scrim = $('#scrim');
  const totals = () => { const sup = cart.reduce((s, x) => s + byCode[x.c].p * x.q, 0), tot = cart.reduce((s, x) => s + vatOf(byCode[x.c]) * x.q, 0); return { sup, vat: tot - sup, tot }; };
  function save() { try { localStorage.setItem('jigu-cart', JSON.stringify(cart)); } catch (e) { } renderCart(); syncAdded(); }
  function add(code, q = 1, quiet) {
    const f = cart.find(x => x.c === code); if (f) f.q += q; else cart.push({ c: code, q });
    save(); if (!quiet) toast(`${code} 담았어요`);
    fab.classList.remove('bump'); void fab.offsetWidth; fab.classList.add('bump');
  }
  function syncAdded() { $$('.tr').forEach(r => r.classList.toggle('in', cart.some(x => x.c === r.dataset.code))); }
  function renderCart() {
    const t = totals();
    fab.hidden = !cart.length; $('#cfN').textContent = cart.length; $('#cfP').textContent = won(t.tot) + '원';
    const pkgIn = cart.some(x => /^[PQ]/.test(x.c)) && cart.some(x => !/^[PQ]/.test(x.c));
    $('#cartBody').innerHTML = cart.length ? `<ul class="cl">${cart.map(x => { const it = byCode[x.c]; return `<li>
        <div class="cl-n"><span class="mono">${x.c}</span><b>${esc(it.n)}</b><small>${esc(it.u)} · ${won(it.p)}원</small></div>
        <div class="qty"><button type="button" data-q="-1" data-c="${x.c}" aria-label="수량 줄이기">−</button><span>${x.q}</span><button type="button" data-q="1" data-c="${x.c}" aria-label="수량 늘리기">+</button></div>
        <b class="cl-p mono">${won(it.p * x.q)}</b>
        <button type="button" class="rm" data-rm="${x.c}" aria-label="${esc(it.n)} 빼기">×</button></li>`; }).join('')}</ul>
        ${pkgIn ? '<p class="warn">패키지에 포함된 단품은 견적서에서 중복 없이 정리해 드려요.</p>' : ''}`
      : `<div class="cart-empty"><p>아직 비어 있어요.</p><a class="btn btn-ink" href="#pricing" data-close>단가표 보기</a></div>`;
    $('#cartFt').innerHTML = cart.length ? `
      <dl class="ct"><div><dt>공급가</dt><dd class="mono">${won(t.sup)}원</dd></div><div><dt>부가세 10%</dt><dd class="mono">${won(t.vat)}원</dd></div><div class="t"><dt>총액</dt><dd class="mono">${won(t.tot)}원</dd></div></dl>
      <p class="ct-note">참고용 금액이에요. 실비는 별도, 최종 금액은 견적서로 확정해요.</p>
      <div class="ct-act"><a class="btn btn-g full" href="#contact" data-close>이 구성으로 문의하기</a><div class="ct-sub"><button type="button" class="btn btn-line" id="cartCopy">복사</button><button type="button" class="btn btn-line" id="cartClear">비우기</button></div></div>` : '';
    const box = $('#cartIn');
    if (!cart.length) box.hidden = true;
    else { box.hidden = false; box.innerHTML = `<span class="mono">견적함 ${cart.length}개 함께 전송</span><b class="mono">${won(t.tot)}원</b>`; }
  }
  function cartText() {
    const t = totals();
    return ['[예상 견적] 지구정복원정대 단가표 2026.12 기준', ...cart.map(x => `- ${x.c} ${byCode[x.c].n} × ${x.q} = ${won(byCode[x.c].p * x.q)}원`),
      `공급가 ${won(t.sup)}원 / 부가세 ${won(t.vat)}원 / VAT 포함 총액 ${won(t.tot)}원`].join('\n');
  }
  function openCart(v) { panel.hidden = !v; scrim.hidden = !v; fab.setAttribute('aria-expanded', v); document.body.classList.toggle('lock', v); if (v) $('#cartX').focus(); }
  fab.addEventListener('click', () => openCart(true));
  $('#cartX').addEventListener('click', () => openCart(false)); scrim.addEventListener('click', () => openCart(false));
  addEventListener('keydown', e => { if (e.key === 'Escape') { openCart(false); setMenu(false); } });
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
    if (s) { const list = D.quick[+s.dataset.set].items; list.forEach(([c, q]) => add(c, q, true)); toast(`${list.length}개 항목을 담았어요`); }
  });
  renderTable(); renderCart();
  new IntersectionObserver(([e]) => fab.classList.toggle('away', e.isIntersecting), { rootMargin: '0px 0px -30% 0px' }).observe($('#contact'));

  let tt;
  function toast(m) { const el = $('#toast'); el.textContent = m; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 2000); }
  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) { const ta = document.createElement('textarea'); ta.value = text; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
    toast(msg);
  }

  /* 문의 폼 */
  const fieldNames = ['I', 'J', 'A', 'K', 'L', 'M', 'C', 'B', 'E', 'D', 'F', 'G'];
  $('#interest').innerHTML = fieldNames.map(l => `<label class="tag"><input type="checkbox" name="interest" value="${D.cats[l].ko}"><span>${D.cats[l].ko}</span></label>`).join('') + `<label class="tag"><input type="checkbox" name="interest" value="패키지"><span>패키지</span></label>`;
  $('#pvBtn').addEventListener('click', e => { e.preventDefault(); $('#pvTxt').hidden = !$('#pvTxt').hidden; });
  const form = $('#form');
  function compose() {
    const f = new FormData(form), g = k => (f.get(k) || '').toString().trim();
    const lines = ['안녕하세요, 지구정복원정대 홈페이지를 보고 문의드립니다.', '', '■ 성함: ' + g('name'), '■ 연락처: ' + g('phone')];
    if (g('email')) lines.push('■ 이메일: ' + g('email'));
    if (g('brand')) lines.push('■ 브랜드·업체: ' + g('brand'));
    if (g('budget')) lines.push('■ 예상 예산: ' + g('budget'));
    if (g('date')) lines.push('■ 희망 일정: ' + g('date'));
    const it = f.getAll('interest'); if (it.length) lines.push('■ 관심 분야: ' + it.join(', '));
    lines.push('', '■ 문의 내용', g('content'));
    if (cart.length) lines.push('', cartText());
    return { subject: `[견적 문의] ${g('brand') || g('name')} · 홈페이지`, body: lines.join('\n') };
  }
  function check() {
    const err = $('#fErr'); err.textContent = '';
    for (const el of $$('[required]', form)) {
      if (el.type === 'checkbox' ? !el.checked : !el.value.trim()) {
        err.textContent = el.type === 'checkbox' ? '개인정보 수집·이용에 동의해 주세요.' : `${el.closest('label').querySelector('.lb').textContent.replace('*', '').trim()} 항목을 입력해 주세요.`;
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
    toast('메일 앱에서 보내기를 눌러 주세요');
  });
  $('#copyForm').addEventListener('click', () => { if (!check()) return; const m = compose(); copy(m.subject + '\n\n' + m.body, '복사했어요. ' + D.contact.email + '로 보내주세요'); });

  /* 등장 모션 */
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('motion');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.06 });
    $$('.big-head, .tile, .pk, .flag, .qk, .steps li, .dl-stack, .mani-q').forEach(el => { el.classList.add('rv'); io.observe(el); });
  }
})();
