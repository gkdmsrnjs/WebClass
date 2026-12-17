/* ㈜펜테크 메인 페이지 인터랙션
   - 문의 폼은 과제 요구사항에 따라 화면만 있음: 입력값을 저장하거나 어디로도 보내지 않음 */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HEADER = 62;

  /* ---------- 0. 부드러운 이동 (고정 헤더 높이만큼 띄워서) ---------- */
  function scrollToEl(el, extra = 0) {
    const y = el === 'top' ? 0 : el.getBoundingClientRect().top + scrollY - HEADER - extra;
    scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    if (!id || id === 'top') { e.preventDefault(); scrollToEl('top'); return; }
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    scrollToEl(target);
  });

  /* ---------- 1. 상단 메뉴 ---------- */
  // 홈에서는 현재 위치(메뉴 강조) 표시를 하지 않음. 메뉴별 페이지는 따로 만들 예정
  const nav = $('.nav');
  const onScrollNav = () => {
    nav.classList.toggle('is-scrolled', scrollY > 4);
    const heroEl = document.querySelector('.hero');   // 히어로를 지나면 흰 배경으로
    nav.classList.toggle('is-solid', !heroEl || heroEl.getBoundingClientRect().bottom <= HEADER);
  };
  addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  /* ---------- 2. 히어로 영상 슬라이드 ---------- */
  const hero = $('.hero');
  const slides = $$('.hero__slide', hero);
  const listBtns = $$('.hero__list button', hero);
  const bar = $('.hero__progress span', hero);
  const soundBtn = $('#heroSound');
  const IMAGE_TIME = 6000;           // 영상 파일이 없는 슬라이드가 머무는 시간
  const missing = [];
  let current = -1, muted = true, imgStart = 0, prevTimer = null;

  slides.forEach(slide => {
    const v = $('video', slide);
    const want = v.dataset.src || v.getAttribute('src');
    const markMissing = () => {
      if (slide.dataset.missing) return;
      slide.dataset.missing = want;
      missing.push(want);
      console.warn('[펜테크] 히어로 영상 파일이 없습니다:', want);
      if (v.dataset.fallback && !$('.hero__fallback', slide)) {
        const img = new Image();
        img.className = 'hero__fallback';
        img.src = v.dataset.fallback;
        img.alt = v.getAttribute('aria-label') || '';
        v.after(img);
        slide.classList.add('is-fallback');
      }
      if (slides[current] === slide) imgStart = performance.now();
    };
    v.addEventListener('error', markMissing);
    if (v.dataset.src) {
      fetch(want, { method: 'HEAD' }).then(r => {
        if (r.ok) { v.src = want; v.load(); } else markMissing();
      }).catch(markMissing);
    }
    v.muted = true;
    v.addEventListener('ended', () => { if (slides[current] === slide) goSlide(current + 1); });
  });
  window.PENTECH_MISSING_VIDEOS = missing;

  // 여러 장면을 이어 붙인 영상은 지금 보이는 장면의 원본 유튜브로 '자세히 보기'를 연결
  $$('.hero__more[data-yt-cuts]', hero).forEach(a => {
    const cuts = JSON.parse(a.dataset.ytCuts);
    const v = $('video', a.closest('.hero__slide'));
    v.addEventListener('timeupdate', () => {
      const id = cuts.filter(([t]) => v.currentTime >= t).pop()[1];
      const url = 'https://www.youtube.com/watch?v=' + id;
      if (a.href !== url) a.href = url;
    });
  });

  const isVideo = slide => !slide.dataset.missing && !!$('video', slide).getAttribute('src');

  function goSlide(i) {
    const next = (i + slides.length) % slides.length;
    if (next === current) return;
    const old = slides[current];
    const slide = slides[next];
    current = next;

    // 이전 슬라이드는 새 슬라이드 아래에 남겨 두었다가 페이드가 끝나면 정지·숨김 (검은 화면 방지)
    slides.forEach(s => s.classList.remove('is-prev'));
    if (old) {
      old.classList.remove('is-active');
      old.classList.add('is-prev');
      const ov = $('video', old); ov.muted = true;
    }
    clearTimeout(prevTimer);
    prevTimer = setTimeout(() => {
      slides.forEach(s => {
        if (s !== slides[current]) { s.classList.remove('is-prev'); $('video', s).pause(); }
      });
    }, 1050);
    slides.forEach(s => { if (s !== slide && s !== old) { s.classList.remove('is-active'); $('video', s).pause(); } });

    void slide.offsetWidth;
    slide.classList.add('is-active');
    listBtns.forEach((b, k) => {
      b.classList.toggle('is-active', k === current);
      b.setAttribute('aria-current', k === current ? 'true' : 'false');
    });

    const v = $('video', slide);
    if (isVideo(slide)) {
      try { v.currentTime = 0; } catch (_) {}
      v.muted = muted;
      const p = v.play();
      if (p) p.catch(() => { v.muted = true; setMuted(true); v.play().catch(() => {}); });
    }
    imgStart = performance.now();
  }

  // 진행 막대: 영상의 실제 재생 시간과 연동
  function tick() {
    const slide = slides[current];
    let k = 0;
    if (slide) {
      const v = $('video', slide);
      if (isVideo(slide) && v.duration) k = v.currentTime / v.duration;
      else if (slide.dataset.missing) {
        k = (performance.now() - imgStart) / IMAGE_TIME;
        if (k >= 1) { goSlide(current + 1); k = 0; }
      }
    }
    bar.style.transform = `scaleX(${Math.min(1, Math.max(0, k))})`;
    requestAnimationFrame(tick);
  }

  function setMuted(m) {
    muted = m;
    soundBtn.setAttribute('aria-pressed', String(!m));
    soundBtn.setAttribute('aria-label', m ? '소리 켜기' : '소리 끄기');
    $('.hero__sound-label', soundBtn).textContent = m ? '소리 켜기' : '소리 끄기';
    const v = slides[current] && $('video', slides[current]);
    if (v) v.muted = m;
  }
  soundBtn.addEventListener('click', () => setMuted(!muted));
  listBtns.forEach((b, i) => b.addEventListener('click', () => goSlide(i)));

  // 히어로가 화면에서 벗어나면 일시정지, 돌아오면 이어서 재생
  new IntersectionObserver(([e]) => {
    const slide = slides[current];
    if (!slide || !isVideo(slide)) return;
    const v = $('video', slide);
    if (e.isIntersecting) v.play().catch(() => {}); else v.pause();
  }, { threshold: 0.15 }).observe(hero);

  goSlide(0);
  requestAnimationFrame(tick);

  /* ---------- 3. 무료 상담 배지 ---------- */
  const badge = $('#consultBadge');
  const contact = $('#contact');
  const guards = () => $$('.banner, .tech__item.is-active .tech__cta, .ba__ctrl, .ba__chip--right, .partner__btns, .banner .pill, .footer__menus, .footer__bottom address');
  const overlap = (a, b, pad = 16) => !(a.right + pad < b.left || a.left - pad > b.right || a.bottom + pad < b.top || a.top - pad > b.bottom);
  let badgeTick = false;
  function updateBadge() {
    badgeTick = false;
    const fixed = hero.getBoundingClientRect().bottom < 200;
    badge.classList.toggle('is-fixed', fixed);
    if (!fixed) { badge.classList.remove('is-hidden'); return; }
    const c = contact.getBoundingClientRect();
    const inContact = c.top < innerHeight * 0.7 && c.bottom > innerHeight * 0.3;
    const size = 96, gap = 24;
    const spot = { left: innerWidth - gap - size, right: innerWidth - gap, top: innerHeight - gap - size, bottom: innerHeight - gap };
    const hit = guards().some(el => {
      const r = el.getBoundingClientRect();
      return r.width && r.bottom > 0 && r.top < innerHeight && overlap(spot, r);
    });
    badge.classList.toggle('is-hidden', inContact || hit);
  }
  const reqBadge = () => { if (!badgeTick) { badgeTick = true; requestAnimationFrame(updateBadge); } };
  addEventListener('scroll', reqBadge, { passive: true });
  addEventListener('resize', reqBadge);
  updateBadge();

  /* ---------- 4. 스크롤 등장 ---------- */
  $$('[data-reveal-words]').forEach(line => {
    const words = line.textContent.trim().split(/\s+/);
    const extra = line.classList.contains('slogan__line--gray') ? 260 : 0;
    // 글자마다 감싸서, 스크롤 정도에 따라 한 글자씩 회색 → 검정으로 칠함
    line.innerHTML = words.map((w, i) =>
      `<span class="word"><span style="transition-delay:${i * 90 + extra}ms">${[...w].map(ch => `<span class="ch">${ch}</span>`).join('')}</span></span>`).join(' ');
  });
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.2 });
  $$('.reveal, .slogan__text').forEach(el => io.observe(el));

  // 슬로건: 글자 윗부분이 화면 80% 지점에 오면 칠하기 시작, 30% 지점에 오면 전부 검정
  const sloganText = $('.slogan__text');
  const sloganChars = $$('.ch', sloganText);
  function fillSlogan() {
    const top = sloganText.getBoundingClientRect().top;
    const p = reduce ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.8 - top) / (innerHeight * 0.5)));
    const n = Math.round(p * sloganChars.length);
    sloganChars.forEach((c, i) => c.classList.toggle('is-on', i < n));
  }
  addEventListener('scroll', fillSlogan, { passive: true });
  fillSlogan();

  /* ---------- 5. 숫자 롤링 (슬롯머신처럼 굴러가다 딱 멈춤) ---------- */
  $$('[data-roll]').forEach(el => {
    const val = el.dataset.roll, unit = el.dataset.unit || '';
    const digits = [...val];
    el.innerHTML = `<span class="sr-only">${val}${unit}</span>` +
      digits.map((_, i) => `<span class="roll" aria-hidden="true"><span class="roll__col">${
        Array.from({ length: (i + 2) * 10 }, (_, k) => `<span>${k % 10}</span>`).join('')}</span></span>`).join('') +   // i번째 자리는 (i+1)바퀴 + 목표 숫자
      (unit ? `<span class="stat__unit" aria-hidden="true">${unit}</span>` : '');
    el._land = () => $$('.roll__col', el).forEach((col, i) => {
      const spins = 1 + i;                         // 뒤 자리일수록 더 많이 돌고 늦게 멈춤
      col.style.setProperty('--roll-dur', `${1.1 + i * 0.25}s`);
      col.style.setProperty('--roll-delay', `${i * 0.08}s`);
      col.style.transform = `translateY(-${spins * 10 + +digits[i]}em)`;
    });
    if (reduce) el._land();
  });
  if (!reduce) {
    const rollIO = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        rollIO.unobserve(e.target);
        $$('[data-roll]', e.target).forEach(el => el._land());
      });
    }, { threshold: 0.5 });
    rollIO.observe($('.stats'));
  }

  /* ---------- 6. 특허·인증: 증서가 옆으로 계속 흐름 ---------- */
  // 같은 묶음을 두 번 이어 붙여서, 한 묶음 길이만큼 지나가면 처음으로 되돌려 끊김 없이 반복
  const viewport = $('#certViewport');
  const strip = $('#certStrip');
  const cards = $$('.cert', strip);
  const C_STEP = 248 + 24, C_SPEED = 42;               // 카드 폭+간격, 초당 42px
  let cPos = 0, cSetW = 1, cHover = false, cDragX = null, cDragPos = 0, cLastT = 0, cFilter = 'all';

  const hideCertClone = k => { k.setAttribute('aria-hidden', 'true'); $$('img', k).forEach(im => (im.alt = '')); return k; };
  const drawCerts = () => { cPos = ((cPos % cSetW) + cSetW) % cSetW; strip.style.transform = `translateX(${-cPos}px)`; };
  function buildStrip() {
    const list = cards.filter(c => cFilter === 'all' || c.dataset.type === cFilter);
    const reps = Math.max(1, Math.ceil(viewport.clientWidth / (list.length * C_STEP)));   // 한 묶음이 화면보다 길게
    const set = [];
    for (let r = 0; r < reps; r++) list.forEach(c => set.push(r === 0 ? c : hideCertClone(c.cloneNode(true))));
    const copy = set.map(c => hideCertClone(c.cloneNode(true)));
    cards.forEach(c => c.classList.toggle('is-out', !list.includes(c)));
    strip.replaceChildren(...set, ...copy, ...cards.filter(c => !list.includes(c)));
    cSetW = set.length * C_STEP;
    cPos = 0; drawCerts();
  }
  let cVisible = false;
  new IntersectionObserver(([e]) => { cVisible = e.isIntersecting; }).observe(viewport);
  function certTick(now) {
    const dt = Math.min(0.05, (now - cLastT) / 1000); cLastT = now;
    if (cVisible && !reduce && !cHover && cDragX === null) { cPos += C_SPEED * dt; drawCerts(); }
    requestAnimationFrame(certTick);
  }
  requestAnimationFrame(t => { cLastT = t; certTick(t); });

  viewport.addEventListener('mouseenter', () => (cHover = true));
  viewport.addEventListener('mouseleave', () => (cHover = false));
  viewport.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    cDragX = e.clientX; cDragPos = cPos;
    viewport.classList.add('is-dragging');
    viewport.setPointerCapture(e.pointerId);
  });
  viewport.addEventListener('pointermove', e => { if (cDragX !== null) { cPos = cDragPos - (e.clientX - cDragX); drawCerts(); } });
  const certEndDrag = () => { if (cDragX === null) return; cDragX = null; viewport.classList.remove('is-dragging'); };
  viewport.addEventListener('pointerup', certEndDrag);
  viewport.addEventListener('pointercancel', certEndDrag);

  $$('.certs .chip').forEach(chip => chip.addEventListener('click', () => {
    $$('.certs .chip').forEach(c => c.classList.toggle('is-active', c === chip));
    cFilter = chip.dataset.filter;
    strip.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450 });
    buildStrip();
  }));
  let cRebuildT;
  addEventListener('resize', () => { clearTimeout(cRebuildT); cRebuildT = setTimeout(buildStrip, 200); });
  buildStrip();

  /* ---------- 7. 기술 공법 리스트 ---------- */
  const techItems = $$('.tech__item');
  const techImgs = $$('.tech__media img');
  let techKey = 'roof', techAuto = null, techTouched = false;
  function setTech(key) {
    if (key === techKey) return;
    techItems.forEach(li => li.classList.toggle('is-active', li.dataset.key === key));
    techImgs.forEach(img => {
      img.classList.toggle('is-leaving', img.dataset.key === techKey);
      img.classList.toggle('is-active', img.dataset.key === key);
    });
    techKey = key;
    reqBadge();
  }
  const stopAuto = () => { techTouched = true; clearInterval(techAuto); };
  techItems.forEach(li => {
    const name = $('.tech__name', li);
    li.addEventListener('mouseenter', () => { stopAuto(); setTech(li.dataset.key); });
    name.addEventListener('click', () => { stopAuto(); setTech(li.dataset.key); });
    name.addEventListener('focus', () => { stopAuto(); setTech(li.dataset.key); });
    $('.tech__cta', li).addEventListener('click', () => presetForm({ type: li.dataset.type || 'estimate', part: li.dataset.part }));
  });
  $('.tech').addEventListener('mouseenter', stopAuto);
  new IntersectionObserver(([e]) => {
    clearInterval(techAuto);
    if (e.isIntersecting && !techTouched && !reduce) {
      techAuto = setInterval(() => {
        const i = techItems.findIndex(li => li.dataset.key === techKey);
        setTech(techItems[(i + 1) % techItems.length].dataset.key);
      }, 2400);
    }
  }, { threshold: 0.5 }).observe($('.tech'));
  $$('a[data-tech]').forEach(a => a.addEventListener('click', () => { stopAuto(); setTech(a.dataset.tech); }));

  /* ---------- 8. 시공 전후 비교: 드래그한 자리에 방수막 칠하기 ---------- */
  const stage = $('#baStage');
  const paint = $('#baPaint');
  const pctx = paint.getContext('2d');
  const status = $('#baStatus');
  const stepEl = $('#baStep');
  const chipR = $('#baChipRight');
  const hint = $('#baHint');
  const MSG_START = '마우스를 드래그해 외벽 방수 시공 전후를 비교해 보세요.';
  const MSG_DONE = '방수막 형성 체험이 완료되었습니다.';
  const CHIP_START = '시공 전&nbsp;&nbsp;/&nbsp;&nbsp;층간 균열, 빗물 침투 흔적';
  const GX = 72, GY = 29;                 // 칠한 면적 계산용 격자
  const BRUSH = 120;                      // 붓(커서 네모) 크기 = 실제로 칠해지는 크기
  stage.style.setProperty('--brush', BRUSH + 'px');
  let grid = new Uint8Array(GX * GY), strokes = [], painting = false, last = null, done = false, fillAnim = 0;
  const afterImg = new Image();
  afterImg.src = 'images/beforeafter.jpg';
  const ready = () => afterImg.complete && afterImg.naturalWidth > 0;

  function sizePaint() {
    const r = stage.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio || 1);
    paint.width = Math.round(r.width * dpr);
    paint.height = Math.round(r.height * dpr);
    pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redraw();
  }
  function drawAll(alpha = 1) {
    const w = stage.clientWidth, h = stage.clientHeight;
    const sw = afterImg.naturalWidth, sh = afterImg.naturalHeight / 2;
    pctx.globalAlpha = alpha;
    pctx.drawImage(afterImg, 0, sh, sw, sh, 0, 0, w, h);
    pctx.globalAlpha = 1;
  }
  // 칠한 자리에 '시공 후' 사진의 같은 위치 조각을 그림
  function stamp(fx, fy) {
    if (!ready()) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    const x = fx * w - BRUSH / 2, y = fy * h - BRUSH / 2;
    const sw = afterImg.naturalWidth, sh = afterImg.naturalHeight / 2;
    pctx.drawImage(afterImg, (x / w) * sw, sh + (y / h) * sh, (BRUSH / w) * sw, (BRUSH / h) * sh, x, y, BRUSH, BRUSH);
  }
  function mark(fx, fy) {
    const w = stage.clientWidth, h = stage.clientHeight;
    const x0 = Math.floor((fx - BRUSH / 2 / w) * GX), x1 = Math.ceil((fx + BRUSH / 2 / w) * GX);
    const y0 = Math.floor((fy - BRUSH / 2 / h) * GY), y1 = Math.ceil((fy + BRUSH / 2 / h) * GY);
    for (let y = Math.max(0, y0); y < Math.min(GY, y1); y++)
      for (let x = Math.max(0, x0); x < Math.min(GX, x1); x++) grid[y * GX + x] = 1;
  }
  function redraw() {
    pctx.clearRect(0, 0, stage.clientWidth, stage.clientHeight);
    if (!ready()) return;
    if (done) { drawAll(); return; }
    strokes.forEach(([fx, fy]) => stamp(fx, fy));
  }
  afterImg.onload = redraw;

  function coverage() { let n = 0; for (let i = 0; i < grid.length; i++) n += grid[i]; return n / grid.length; }
  function updateStep() {
    const c = coverage();
    // 01: 시작 / 02: 35% 이상 칠함 / 03: 70% 이상 / 04: 다 칠함
    const step = done ? 4 : c >= 0.7 ? 3 : c >= 0.35 ? 2 : 1;
    stepEl.textContent = `0${step} / 04`;
    stage.setAttribute('aria-valuenow', done ? 100 : Math.round(c * 100));
    if (!done && c >= 0.92) finish();     // 거의 다 칠하면 남은 틈을 마저 채워 완료
  }
  function finish() {
    done = true;
    stepEl.textContent = '04 / 04';
    status.textContent = MSG_DONE;
    chipR.textContent = '방수막 형성 완료';
    stage.setAttribute('aria-valuenow', 100);
    const t0 = performance.now();
    cancelAnimationFrame(fillAnim);
    const step = now => {
      if (!done) return;
      const k = Math.min(1, (now - t0) / 500);
      drawAll(k);
      if (k < 1) fillAnim = requestAnimationFrame(step);
    };
    fillAnim = requestAnimationFrame(step);
  }
  function paintAt(fx, fy) {
    if (done) return;
    fx = Math.min(1, Math.max(0, fx)); fy = Math.min(1, Math.max(0, fy));
    const w = stage.clientWidth, h = stage.clientHeight;
    const pts = [];
    if (last) {   // 빠르게 움직여도 빈틈이 없도록 이전 점과의 사이를 촘촘히 채움
      const n = Math.max(1, Math.ceil(Math.hypot((fx - last[0]) * w, (fy - last[1]) * h) / (BRUSH / 4)));
      for (let i = 1; i <= n; i++) pts.push([last[0] + (fx - last[0]) * i / n, last[1] + (fy - last[1]) * i / n]);
    } else pts.push([fx, fy]);
    pts.forEach(([x, y]) => { strokes.push([x, y]); stamp(x, y); mark(x, y); });
    last = [fx, fy];
    updateStep();
  }
  function pos(e) {
    const r = stage.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    stage.style.setProperty('--cx', x + 'px');
    stage.style.setProperty('--cy', y + 'px');
    return [x / r.width, y / r.height];
  }
  stage.addEventListener('pointermove', e => { const p = pos(e); if (painting) paintAt(...p); });
  stage.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    painting = true; last = null;
    stage.classList.add('is-down');
    stage.setPointerCapture(e.pointerId);
    hint.classList.add('is-gone');
    paintAt(...pos(e));
  });
  const stopPaint = () => { painting = false; last = null; stage.classList.remove('is-down'); };
  stage.addEventListener('pointerup', stopPaint);
  stage.addEventListener('pointercancel', stopPaint);
  stage.addEventListener('lostpointercapture', stopPaint);
  let kx = 0.06, ky = 0.5;
  stage.addEventListener('keydown', e => {
    const d = { ArrowRight: [0.04, 0], ArrowLeft: [-0.04, 0], ArrowDown: [0, 0.1], ArrowUp: [0, -0.1] }[e.key];
    if (!d) return;
    e.preventDefault();
    hint.classList.add('is-gone');
    last = [kx, ky];
    kx = Math.min(1, Math.max(0, kx + d[0])); ky = Math.min(1, Math.max(0, ky + d[1]));
    paintAt(kx, ky);
    last = null;
  });
  $('#baReset').addEventListener('click', () => {
    cancelAnimationFrame(fillAnim);
    grid = new Uint8Array(GX * GY); strokes = []; done = false; last = null; painting = false; kx = 0.06; ky = 0.5;
    stage.classList.remove('is-down');
    redraw();
    stepEl.textContent = '01 / 04';
    status.textContent = MSG_START;
    chipR.innerHTML = CHIP_START;
    stage.setAttribute('aria-valuenow', 0);
    hint.classList.remove('is-gone');
  });
  sizePaint();
  addEventListener('resize', sizePaint);

  // 빗줄기: 칠하지 않은 곳은 흐리게 스며들고, 칠한 곳은 밝게 흘러내림
  const canvas = $('#baRain');
  const ctx = canvas.getContext('2d');
  let drops = [], rainOn = false;
  function sizeRain() {
    const r = stage.getBoundingClientRect();
    canvas.width = r.width; canvas.height = r.height;
    drops = Array.from({ length: Math.round(r.width / 9) }, () => ({
      x: Math.random() * r.width, y: Math.random() * r.height, l: 10 + Math.random() * 18, v: 7 + Math.random() * 7
    }));
  }
  function rain() {
    if (!rainOn) return;
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1;
    drops.forEach(d => {
      const gx = Math.min(GX - 1, Math.max(0, Math.floor(d.x / w * GX)));
      const gy = Math.min(GY - 1, Math.max(0, Math.floor(d.y / h * GY)));
      ctx.strokeStyle = (done || grid[gy * GX + gx]) ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.28)';
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 1.5, d.y + d.l); ctx.stroke();
      d.y += d.v; d.x -= 0.3;
      if (d.y > h) { d.y = -d.l; d.x = Math.random() * w; }
    });
    requestAnimationFrame(rain);
  }
  if (!reduce) {
    sizeRain();
    addEventListener('resize', sizeRain);
    new IntersectionObserver(([e]) => {
      const was = rainOn;
      rainOn = e.isIntersecting;
      if (rainOn && !was) requestAnimationFrame(rain);
    }).observe(stage);
  }

  /* ---------- 9. 모달 공통 ---------- */
  let lastFocus = null;
  function openModal(m, focusEl) {
    $$('.modal').forEach(o => { if (o !== m) o.hidden = true; });
    lastFocus = document.activeElement;
    m.hidden = false;
    document.body.classList.add('is-locked');
    (focusEl || $('.modal__close', m)).focus();
  }
  function closeModal(m) {
    if (m.hidden) return;
    m.hidden = true;
    document.body.classList.remove('is-locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $$('.modal').forEach(m => m.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(m); }));
  addEventListener('keydown', e => { if (e.key === 'Escape') $$('.modal').forEach(closeModal); });

  /* ---------- 10. 협약사 리스트 (pentech.kr 공개 자료 92곳) ---------- */
  const partners = window.PENTECH_PARTNERS || [];
  const pModal = $('#partnerModal');
  const pRows = $('#partnerRows');
  const pSearch = $('#partnerSearch');
  const pChips = $('#regionChips');
  const pEmpty = $('#partnerEmpty');
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const regions = [...new Set(partners.map(p => p[0]))];
  let region = '전체';
  pChips.innerHTML = ['전체', ...regions].map(r => {
    const n = r === '전체' ? partners.length : partners.filter(p => p[0] === r).length;
    return `<button type="button" class="chip${r === '전체' ? ' is-active' : ''}" data-region="${esc(r)}">${esc(r)} ${n}</button>`;
  }).join('');
  function renderPartners() {
    const q = pSearch.value.trim();
    const list = partners.filter(p => (region === '전체' || p[0] === region) && (!q || (p[1] + ' ' + p[3]).includes(q)));
    pRows.innerHTML = list.map(p =>
      `<tr><td>${esc(p[0])}</td><td>${esc(p[1])}</td><td>${esc(p[2])}</td><td>${esc(p[3])}</td></tr>`).join('');
    $('#partnerCount').textContent = list.length;
    pEmpty.hidden = list.length > 0;
  }
  pChips.addEventListener('click', e => {
    const b = e.target.closest('[data-region]');
    if (!b) return;
    region = b.dataset.region;
    $$('.chip', pChips).forEach(c => c.classList.toggle('is-active', c === b));
    renderPartners();
  });
  pSearch.addEventListener('input', renderPartners);
  renderPartners();
  function openPartners(q = '') {
    region = '전체';
    $$('.chip', pChips).forEach(c => c.classList.toggle('is-active', c.dataset.region === '전체'));
    pSearch.value = q;
    renderPartners();
    openModal(pModal);
  }
  $('#partnerOpen').addEventListener('click', () => openPartners());
  $$('[data-open-partners]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation(); openPartners();
  }, true));

  /* ---------- 11. 검색 ---------- */
  const sModal = $('#searchModal');
  const sInput = $('#searchInput');
  const sResults = $('#searchResults');
  function goTech(key) { scrollToEl($('#expertise')); stopAuto(); setTech(key); }
  function showCert(c) {
    $('.certs .chip[data-filter="all"]').click();
    scrollToEl($('#patents'));
    cPos = c.offsetLeft - 80; drawCerts();        // 해당 증서가 화면 왼쪽 가까이 오도록
    c.animate([{ outline: '2px solid #181c61', outlineOffset: '6px' }, { outline: '2px solid transparent', outlineOffset: '6px' }], { duration: 2000 });
  }
  const index = [
    { t: '지붕방수', d: '기술 공법', go: () => goTech('roof') },
    { t: '외벽보수/방수', d: '기술 공법', go: () => goTech('wall') },
    { t: '바닥재 (바닥 포장)', d: '기술 공법', go: () => goTech('floor') },
    { t: '에어레카 AI 외벽 진단', d: '기술 공법', go: () => goTech('airreka') },
    { t: '에어레카 PROJECT 50 · 무료 AI 진단 신청', d: '이벤트', go: () => { scrollToEl(contact); presetForm({ type: 'project50' }); } },
    { t: '특허 및 인증 21건', d: '특허·인증', go: () => scrollToEl($('#patents')) },
    { t: '시공 전후 비교 체험', d: '시공 전후', go: () => scrollToEl($('#before-after')) },
    { t: '협약사 모집 · 협약 문의', d: '협력 기업', go: () => { scrollToEl(contact); presetForm({ type: 'partner' }); } },
    { t: '협약사 리스트 92곳', d: '협력 기업', go: () => openPartners() },
    { t: '시공 상담·견적 · 1599-7041', d: '상담 문의', go: () => scrollToEl(contact) },
    ...cards.map(c => ({ t: $('.cert__name', c).textContent, d: $('.cert__kind', c).textContent, go: () => showCert(c) })),
    ...partners.map(p => ({ t: p[1], d: `협약사 · ${p[0]}`, go: () => openPartners(p[1]) }))
  ];
  const KEYS = ['지붕방수', '외벽', '바닥재', '에어레카', '프로젝트 50', '특허', '협약사'];
  $('#searchKeys').innerHTML = KEYS.map(k => `<button type="button">${k}</button>`).join('');
  $('#searchKeys').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    sInput.value = b.textContent; renderSearch(); sInput.focus();
  });
  let hits = [];
  function renderSearch() {
    const q = sInput.value.trim().replace(/\s+/g, '').toLowerCase();
    if (!q) { sResults.innerHTML = ''; hits = []; return; }
    hits = index.filter(x => (x.t + x.d).replace(/\s+/g, '').toLowerCase().includes(q)).slice(0, 30);
    sResults.innerHTML = hits.length
      ? hits.map((x, i) => `<li><a href="#" data-hit="${i}"><b>${esc(x.t)}</b><small>${esc(x.d)}</small></a></li>`).join('')
      : '<li class="is-empty">검색 결과가 없습니다. 전화 상담 1599-7041로 문의해 주세요.</li>';
  }
  sInput.addEventListener('input', renderSearch);
  sInput.addEventListener('keydown', e => { if (e.key === 'Enter' && hits[0]) { e.preventDefault(); runHit(0); } });
  sResults.addEventListener('click', e => {
    const a = e.target.closest('[data-hit]'); if (!a) return;
    e.preventDefault(); e.stopPropagation(); runHit(+a.dataset.hit);
  });
  function runHit(i) { const h = hits[i]; closeModal(sModal); setTimeout(() => h.go(), 30); }
  $('#searchOpen').addEventListener('click', () => { openModal(sModal, sInput); sInput.select(); });

  /* ---------- 12. 문의 폼 (화면만, 전송·저장 없음) ---------- */
  const form = $('#contactForm');
  const msg = $('#formMsg');
  const partSelect = $('#partSelect');
  partSelect.addEventListener('change', () => partSelect.classList.toggle('has-value', !!partSelect.value));
  // 고른 문의 유형에 맞춰 보내기 버튼 문구를 바꿔서, 지금 무엇을 신청하는지 분명하게
  const SUBMIT = { estimate: '시공 상담 신청하기', project50: '무료 AI 진단 신청하기', partner: '협약 문의 보내기' };
  const syncSubmit = () => { $('#submitLabel').textContent = SUBMIT[form.elements.type.value] || SUBMIT.estimate; };
  form.addEventListener('change', e => { if (e.target.name === 'type') syncSubmit(); });

  function presetForm({ type, part }) {
    if (type) { const r = form.querySelector(`input[name="type"][value="${type}"]`); if (r) r.checked = true; }
    syncSubmit();
    if (part) { partSelect.value = part; partSelect.classList.toggle('has-value', !!partSelect.value); }
    msg.textContent = ''; msg.className = 'form__msg';
    contact.classList.remove('is-flash');
    void contact.offsetWidth;
    contact.classList.add('is-flash');
  }
  $$('a[data-type]').forEach(a => a.addEventListener('click', () => presetForm({ type: a.dataset.type })));
  badge.addEventListener('click', () => presetForm({ type: 'estimate' }));

  form.addEventListener('submit', e => {
    e.preventDefault();                  // 어디로도 전송하지 않음
    let ok = true;
    ['name', 'phone', 'org'].forEach(n => {
      const input = form.elements[n];
      const bad = !input.value.trim();
      input.closest('.field').classList.toggle('is-error', bad);
      if (bad) ok = false;
    });
    const agree = form.elements.agree;
    agree.closest('.check').classList.toggle('is-error', !agree.checked);
    if (!agree.checked) ok = false;
    msg.className = 'form__msg ' + (ok ? 'is-ok' : 'is-error');
    if (!ok) { msg.textContent = '* 표시 항목과 개인정보 수집 동의를 확인해 주세요.'; return; }
    const label = form.querySelector('input[name="type"]:checked + span').textContent;
    msg.textContent = `[${label}] 접수 화면 예시입니다. 실제 운영 시 담당자가 확인 후 연락드립니다. (시연용 화면이라 입력 내용은 전송·저장되지 않습니다)`;
    form.reset();
    syncSubmit();
    partSelect.classList.remove('has-value');
  });
  form.addEventListener('input', e => {
    const f = e.target.closest('.field');
    if (f) f.classList.remove('is-error');
    if (e.target.name === 'agree') e.target.closest('.check').classList.remove('is-error');
  });
})();
