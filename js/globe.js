/* 지구본: 기울어진 회전 구의 역 정사영 렌더 (기존 사이트 render.js 포팅) */
(function () {
  function makeGlobe(n, silver, green, texture) {
    const { sin, cos, PI, asin, atan2, sqrt, abs, round, min } = Math;
    const pixels = n * n, base = new Uint32Array(pixels), index = new Uint32Array(pixels);
    const shade = new Uint8ClampedArray(pixels), north = new Float32Array(pixels);
    const axial = -0.19, tilt = 0.36, ct = cos(tilt), st = sin(tilt), ca = cos(axial), sa = sin(axial);
    for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) {
      const dx = (2 * i + 1) / n - 1, dy = 1 - (2 * j + 1) / n, r = 1 - dx * dx - dy * dy;
      if (r < 0) continue;
      const z = sqrt(r), x = dx * ca + dy * sa, y = dy * ca - dx * sa;
      const u = atan2(x, z * ct - y * st) / (PI * 2) + 0.5, v = 0.5 - asin(y * ct + z * st) / PI;
      const ring = abs(v * 12 - round(v * 12));
      shade[k] = ring < 1.8 / n ? 48 : ring < 4.9 / n ? 17 : 0;
      north[k] = Math.cos((0.5 - v) * PI);
      base[k] = (min(2047, (v * 2048) | 0) << 12);
      index[k] = ((u * 65536) | 0) + 1;
    }
    return function render(degrees, out) {
      const offset = ((degrees / 360) * 65536) | 0;
      for (let p = 0, k = 0; p < pixels; p++, k += 4) {
        if (!index[p]) continue;
        const u = (index[p] + offset) & 65535, t = (base[p] + (u >> 4)) << 2;
        const relief = texture[t + 1] - 128, f = texture[t] / 255, g = 1 - f;
        const meridian = abs(((u * 24 + 32768) & 65535) - 32768) * north[p] * (n / 65536);
        const dark = (0.00392 * texture[t + 2] * 0.83 + (meridian < 2.1 ? 0.2 : meridian < 4.9 ? 0.068 : shade[p] / 255)) * (1 - f * 0.67);
        const light = (relief > 0 ? relief : 0) * 1.25, factor = (1 - dark) * (1 - light / 256) * (1 + min(0, relief) * 0.0066);
        for (let c = k; c < k + 3; c++) out[c] = (silver[c] * g + green[c] * f) * factor + light;
        out[k + 3] = 255;
      }
    };
  }
  function loadTexture(src, n) {
    return new Promise((ok, bad) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'), ctx = c.getContext('2d', { willReadFrequently: true });
        c.width = n || img.width; c.height = n || img.height;
        ctx.drawImage(img, 0, 0, c.width, c.height);
        ok(ctx.getImageData(0, 0, c.width, c.height).data);
      };
      img.onerror = bad; img.src = src;
    });
  }
  window.mountGlobe = function (wrap) {
    const el = wrap.querySelector('canvas');
    if (!el) return;
    const ctx = el.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const n = Math.round(Math.min(820, Math.max(420, el.getBoundingClientRect().width * Math.min(1.7, devicePixelRatio + 0.22))));
    let visible = true, prev = 0, frame = 0, lastX = 0, dragging = false, spin = 0, speed = 0, tilt = 0, desiredTilt = 0, hover = 0, draw = null;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '90px' }).observe(wrap);
    const result = ctx.createImageData(n, n);
    Promise.all([loadTexture('assets/chrome.webp', n), loadTexture('assets/enamel.webp', n), loadTexture('assets/relief.png')])
      .then(([a, b, c]) => { el.width = el.height = n; draw = makeGlobe(n, a, b, c); wrap.classList.add('ready'); requestAnimationFrame(animate); })
      .catch(() => {});
    function animate(t) {
      requestAnimationFrame(animate);
      if (!visible || document.hidden || t - prev < (dragging ? 17 : 38)) return;
      const dt = Math.min(60, t - prev); prev = t;
      if (!dragging) { spin += speed; speed *= 0.9; if (!still) frame += dt * 0.00023; }
      const scroll = still ? 0 : Math.min(1, Math.max(0, window.scrollY / innerHeight));
      tilt += (desiredTilt - tilt) * 0.11;
      const angle = 112 + Math.sin(frame) * 16 + spin + scroll * 95 + tilt * 1.5;
      if (draw && Math.abs(angle - hover) > 0.032) { draw(angle, result.data); ctx.putImageData(result, 0, 0); hover = angle; }
      wrap.style.setProperty('--turn', (tilt + scroll * 12) + 'deg');
    }
    el.addEventListener('pointerdown', e => { dragging = true; el.setPointerCapture(e.pointerId); lastX = e.clientX; speed = 0; });
    el.addEventListener('pointermove', e => {
      if (dragging) { speed = Math.max(-18, Math.min(18, (lastX - e.clientX) * 180 / el.clientWidth)); spin += speed; lastX = e.clientX; }
      if (!still) { const r = el.getBoundingClientRect(); desiredTilt = (e.clientY - r.top - r.height / 2) * 10 / r.height; }
    });
    const up = () => { dragging = false; desiredTilt = 0; };
    ['pointerup', 'lostpointercapture', 'pointercancel', 'pointerleave'].forEach(ev => el.addEventListener(ev, up));
    el.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); spin += e.key === 'ArrowLeft' ? 24 : -24; } });
  };
})();
