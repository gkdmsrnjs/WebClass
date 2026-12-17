/* ㈜펜테크 메인 페이지 인터랙션 */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. 상단 메뉴 그림자 ---------- */
  const nav = $('.nav');
  const onScrollNav = () => nav.classList.toggle('is-scrolled', scrollY > 4);
  addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  /* ---------- 2. 히어로 자동 슬라이드 ---------- */
  const hero = $('.hero');
  const slides = $$('.hero__slide', hero);
  const listBtns = $$('.hero__list button', hero);
  const bar = $('.hero__progress span', hero);
  const DURATION = 6000;
  let current = 0, timer = null, started = 0, remain = DURATION;

  function goSlide(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('is-active', k === current));
    listBtns.forEach((b, k) => {
      b.classList.toggle('is-active', k === current);
      b.setAttribute('aria-current', k === current ? 'true' : 'false');
    });
    // 진행 막대 다시 시작
    bar.classList.remove('is-run');
    void bar.offsetWidth;
    bar.style.setProperty('--dur', DURATION + 'ms');
    bar.classList.add('is-run');
    remain = DURATION;
    schedule();
  }
  function schedule() {
    clearTimeout(timer);
    started = performance.now();
    timer = setTimeout(() => goSlide(current + 1), remain);
  }
  listBtns.forEach((b, i) => b.addEventListener('click', () => goSlide(i)));
  // 목록에 마우스를 올리면 잠시 멈춤
  const list = $('.hero__list', hero);
  list.addEventListener('mouseenter', () => {
    clearTimeout(timer);
    remain -= performance.now() - started;
    hero.classList.add('is-paused');
  });
  list.addEventListener('mouseleave', () => {
    hero.classList.remove('is-paused');
    schedule();
  });
  goSlide(0);

  /* ---------- 3. 상담 배지: 히어로를 지나면 화면에 따라다님 ---------- */
  const badge = $('#consultBadge');
  const contact = $('#contact');
  function updateBadge() {
    const heroBottom = hero.getBoundingClientRect().bottom;
    const fixed = heroBottom < 200;
    badge.classList.toggle('is-fixed', fixed);
    const c = contact.getBoundingClientRect();
    const inContact = c.top < innerHeight * 0.6 && c.bottom > 0;
    badge.classList.toggle('is-hidden', fixed && inContact);
  }
  addEventListener('scroll', updateBadge, { passive: true });
  updateBadge();

  /* ---------- 4. 스크롤 등장 ---------- */
  // 슬로건: 단어 단위로 쪼개서 올라오게
  $$('[data-reveal-words]').forEach(line => {
    const words = line.textContent.trim().split(/\s+/);
    line.innerHTML = words.map((w, i) =>
      `<span class="word"><span style="transition-delay:${i * 90 + (line.classList.contains('slogan__line--gray') ? 260 : 0)}ms">${w}</span></span>`
    ).join(' ');
  });
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.2 });
  $$('.reveal, .slogan__text').forEach(el => io.observe(el));

  // 슬로건 회색 줄: 스크롤에 맞춰 검정으로 채워짐
  const grayLine = $('.slogan__line--gray');
  function fillSlogan() {
    const r = grayLine.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (innerHeight * 0.55)));
    grayLine.style.setProperty('--fill', p.toFixed(3));
  }
  addEventListener('scroll', fillSlogan, { passive: true });
  fillSlogan();

  /* ---------- 5. 숫자 카운트업 ---------- */
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      const el = e.target;
      const to = +el.dataset.count;
      const from = +(el.dataset.from || 0);
      const dur = reduce ? 1 : 1600;
      const t0 = performance.now();
      const step = now => {
        const k = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - k, 4);
        el.textContent = Math.round(from + (to - from) * eased);
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(el => countIO.observe(el));

  /* ---------- 6. 특허·인증 슬라이더 (필터·화살표·드래그) ---------- */
  const viewport = $('#certViewport');
  const strip = $('#certStrip');
  const cards = $$('.cert', strip);
  const prevBtn = $('#certPrev'), nextBtn = $('#certNext');
  const progress = $('#certProgress');
  const CARD = 248 + 24;
  let offset = 0; // 지금 왼쪽에 있는 카드 순서

  const visibleCards = () => cards.filter(c => !c.classList.contains('is-out'));
  function maxOffset() {
    const n = visibleCards().length;
    const fit = Math.floor((viewport.clientWidth - parseFloat(getComputedStyle(viewport).paddingLeft) + 24) / CARD);
    return Math.max(0, n - fit);
  }
  function renderCerts(animate = true) {
    offset = Math.min(Math.max(0, offset), maxOffset());
    strip.style.transition = animate ? '' : 'none';
    strip.style.transform = `translateX(${-offset * CARD}px)`;
    prevBtn.disabled = offset <= 0;
    nextBtn.disabled = offset >= maxOffset();
    const n = visibleCards().length;
    const fit = n - maxOffset();
    const w = Math.min(100, (fit / n) * 100);
    progress.style.width = w + '%';
    progress.style.left = (maxOffset() ? (offset / maxOffset()) * (100 - w) : 0) + '%';
  }
  prevBtn.addEventListener('click', () => { offset -= 2; renderCerts(); });
  nextBtn.addEventListener('click', () => { offset += 2; renderCerts(); });
  $$('.certs .chip').forEach(chip => chip.addEventListener('click', () => {
    $$('.certs .chip').forEach(c => c.classList.toggle('is-active', c === chip));
    const f = chip.dataset.filter;
    cards.forEach(c => c.classList.toggle('is-out', f !== 'all' && c.dataset.type !== f));
    offset = 0;
    setTimeout(() => renderCerts(), 20);
  }));
  // 마우스로 끌어서 넘기기
  let dragX = null, dragBase = 0, moved = 0;
  viewport.addEventListener('pointerdown', e => {
    dragX = e.clientX; dragBase = -offset * CARD; moved = 0;
    viewport.classList.add('is-dragging');
    viewport.setPointerCapture(e.pointerId);
  });
  viewport.addEventListener('pointermove', e => {
    if (dragX === null) return;
    moved = e.clientX - dragX;
    const limit = -maxOffset() * CARD;
    let x = dragBase + moved;
    if (x > 0) x *= 0.35;                      // 끝에서 살짝 버티기
    if (x < limit) x = limit + (x - limit) * 0.35;
    strip.style.transform = `translateX(${x}px)`;
  });
  const endDrag = () => {
    if (dragX === null) return;
    viewport.classList.remove('is-dragging');
    offset = Math.round(-(dragBase + moved) / CARD);
    dragX = null;
    renderCerts();
  };
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);
  addEventListener('resize', () => renderCerts(false));
  renderCerts(false);

  /* ---------- 7. 기술 공법 호버 리스트 ---------- */
  const techItems = $$('.tech__item');
  const techImgs = $$('.tech__media img');
  let techKey = 'roof', techAuto = null, techTouched = false;
  function setTech(key) {
    if (key === techKey) return;
    techItems.forEach(li => li.classList.toggle('is-active', li.dataset.key === key));
    techImgs.forEach(img => {
      img.classList.remove('is-leaving');
      if (img.dataset.key === techKey) img.classList.add('is-leaving');
      img.classList.toggle('is-active', img.dataset.key === key);
    });
    techKey = key;
  }
  techItems.forEach(li => {
    const go = () => { techTouched = true; clearInterval(techAuto); setTech(li.dataset.key); };
    li.addEventListener('mouseenter', go);
    li.querySelector('.tech__name').addEventListener('click', go);
    li.querySelector('.tech__name').addEventListener('focus', go);
    // "이 공법으로 상담하기" → 문의 폼 시공 부위 미리 선택
    li.querySelector('.tech__cta').addEventListener('click', () => presetForm({ type: 'estimate', part: li.dataset.part }));
  });
  // 처음 보일 때는 2.4초마다 저절로 넘어가며 네 가지 공법을 보여 줌 (마우스를 올리면 멈춤)
  const techIO = new IntersectionObserver(([e]) => {
    clearInterval(techAuto);
    if (e.isIntersecting && !techTouched && !reduce) {
      techAuto = setInterval(() => {
        const i = techItems.findIndex(li => li.dataset.key === techKey);
        setTech(techItems[(i + 1) % techItems.length].dataset.key);
      }, 2400);
    }
  }, { threshold: 0.5 });
  techIO.observe($('.tech'));

  /* ---------- 8. 시공 전후 비교: 드래그해서 방수막 칠하기 ---------- */
  const stage = $('#baStage');
  const status = $('#baStatus');
  const stepEl = $('#baStep');
  const chipR = $('#baChipRight');
  const hint = $('#baHint');
  let reveal = 0, painting = false;
  const MSG_START = '마우스를 드래그해 외벽 방수 시공 전후를 비교해 보세요.';
  const MSG_DONE = '방수막 형성 체험이 완료되었습니다.';

  function setReveal(p) {
    reveal = Math.max(reveal, Math.min(100, p));
    stage.style.setProperty('--reveal', reveal + '%');
    stage.setAttribute('aria-valuenow', Math.round(reveal));
    const step = reveal >= 98 ? 4 : reveal >= 66 ? 3 : reveal >= 33 ? 2 : 1;
    stepEl.textContent = `0${step} / 04`;
    if (reveal >= 98) {
      reveal = 100;
      stage.style.setProperty('--reveal', '100%');
      status.textContent = MSG_DONE;
      chipR.textContent = '방수막 형성 완료';
    }
  }
  function setCursor(e) {
    const r = stage.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    stage.style.setProperty('--cx', x + 'px');
    stage.style.setProperty('--cy', y + 'px');
    return (x / r.width) * 100;
  }
  stage.addEventListener('pointermove', e => {
    const p = setCursor(e);
    if (painting) setReveal(p);
  });
  stage.addEventListener('pointerdown', e => {
    painting = true;
    stage.classList.add('is-down');
    stage.setPointerCapture(e.pointerId);
    hint.classList.add('is-gone');
    setReveal(setCursor(e));
  });
  const stopPaint = () => { painting = false; stage.classList.remove('is-down'); };
  stage.addEventListener('pointerup', stopPaint);
  stage.addEventListener('pointercancel', stopPaint);
  stage.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { hint.classList.add('is-gone'); setReveal(reveal + 5); }
  });
  $('#baReset').addEventListener('click', () => {
    reveal = 0;
    stage.style.setProperty('--reveal', '0%');
    stepEl.textContent = '01 / 04';
    status.textContent = MSG_START;
    chipR.innerHTML = '시공 전&nbsp;&nbsp;/&nbsp;&nbsp;층간 균열, 빗물 침투 흔적';
    hint.classList.remove('is-gone');
  });

  // 빗줄기: 칠하지 않은 쪽은 빗물이 스며들고, 칠한 쪽은 흘러내림
  const canvas = $('#baRain');
  const ctx = canvas.getContext('2d');
  let drops = [], rainOn = false;
  function sizeRain() {
    const r = stage.getBoundingClientRect();
    canvas.width = r.width; canvas.height = r.height;
    drops = Array.from({ length: Math.round(r.width / 9) }, () => ({
      x: Math.random() * r.width, y: Math.random() * r.height,
      l: 10 + Math.random() * 18, v: 7 + Math.random() * 7
    }));
  }
  function rain() {
    if (!rainOn) return;
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1;
    const edge = (reveal / 100) * w;
    drops.forEach(d => {
      const coated = d.x < edge;
      ctx.strokeStyle = coated ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.28)';
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 1.5, d.y + d.l);
      ctx.stroke();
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

  /* ---------- 9. 문의 폼 ---------- */
  const form = $('#contactForm');
  const msg = $('#formMsg');
  const partSelect = $('#partSelect');
  partSelect.addEventListener('change', () => partSelect.classList.toggle('has-value', !!partSelect.value));

  function presetForm({ type, part }) {
    if (type) { const r = form.querySelector(`input[name="type"][value="${type}"]`); if (r) r.checked = true; }
    if (part) {
      partSelect.value = part;
      partSelect.classList.toggle('has-value', !!partSelect.value);
    }
    contact.classList.remove('is-flash');
    void contact.offsetWidth;
    contact.classList.add('is-flash');
  }
  // data-type이 있는 링크(프로젝트 50, 협약 문의 등)는 폼 유형을 미리 골라 둠
  $$('a[data-type]').forEach(a => a.addEventListener('click', () => presetForm({ type: a.dataset.type })));
  badge.addEventListener('click', () => presetForm({ type: 'estimate' }));

  form.addEventListener('submit', e => {
    e.preventDefault();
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
    if (!ok) {
      msg.textContent = '* 표시 항목과 개인정보 수집 동의를 확인해 주세요.';
      return;
    }
    const label = form.querySelector('input[name="type"]:checked + span').textContent;
    msg.textContent = `[${label}] 접수 화면 예시입니다. 실제 운영 시 담당자가 확인 후 연락드립니다. (시연용 화면이라 전송되지 않습니다)`;
    form.reset();
    partSelect.classList.remove('has-value');
  });
  form.addEventListener('input', e => {
    const f = e.target.closest('.field');
    if (f) f.classList.remove('is-error');
    if (e.target.name === 'agree') e.target.closest('.check').classList.remove('is-error');
  });
})();
