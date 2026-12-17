/* ㈜펜테크 메인 페이지 인터랙션
   - 문의 폼은 과제 요구사항에 따라 화면만 있음: 입력값을 저장하거나 어디로도 보내지 않음 */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 영문 페이지(en/)면 영어 문구. 지역 값('서울' 등)은 데이터 키라 그대로 두고 화면에 보일 때만 영어로
  const EN = document.documentElement.lang === 'en';
  const RG = { 서울: 'Seoul', 인천: 'Incheon', 경기: 'Gyeonggi', 강원: 'Gangwon', 충북: 'Chungbuk', 충남: 'Chungnam', 대전: 'Daejeon', 세종: 'Sejong', 전북: 'Jeonbuk', 전남: 'Jeonnam', 광주: 'Gwangju', 경북: 'Gyeongbuk', 경남: 'Gyeongnam', 대구: 'Daegu', 울산: 'Ulsan', 부산: 'Busan', 제주: 'Jeju', 전체: 'All' };
  const rn = r => EN ? (RG[r] || r) : r;
  const TX = {
    '기술 공법': 'Technology', '기술공법': 'Technology', '이벤트': 'Event', '특허, 인증': 'Patents', '시공 전후': 'Before and after',
    '협력 기업': 'Partners', '고객 지원': 'Support', '회사 소개': 'Company', '메인': 'Home',
    '지붕방수': 'Roof waterproofing', '외벽보수/방수': 'Exterior wall repair and waterproofing', '바닥재 (바닥 포장)': 'Floor paving',
    '에어레카 AI 외벽 진단': 'AIREKA AI exterior wall diagnosis', '에어레카 PROJECT 50 무료 AI 진단 신청': 'AIREKA PROJECT 50, apply for a free AI diagnosis',
    '특허 및 인증 21건': '21 patents and certificates', '시공 전후 비교 체험': 'Before and after comparison', '시공 전후 비교': 'Before and after comparison',
    '협약사 모집, 협약 문의': 'Partner recruitment, partnership inquiry', '협약사 리스트 92곳': 'Partner list, 92 partners',
    '시공 상담, 견적 (1599-7041)': 'Consultation and quote (1599-7041)', '회사 소개, CEO 인사말, 비전': "Company, CEO's message, vision",
    '연혁': 'History', 'ESG 경영, 사랑의 파란우산': 'ESG management, Blue Umbrella of Love', '오시는 길, 본사, 제2공장': 'Location, head office, Plant 2',
    '루프가드, 월터가드, 펜터가드, 로드가드, 폴리우레아 공법': 'Roof Guard, Wallter Guard, Penter Guard, Road Guard, Polyurea',
    '시공 영상 (옥상남TV) 유튜브': 'Videos (Oksangnam TV) on YouTube', '자주 묻는 질문 (FAQ)': 'FAQ',
    '자료 다운로드, 루프가드 시방서 (PDF)': 'Downloads, Roof Guard specification (PDF)',
    'CEO 인사말': "CEO's message", '비전': 'Vision', '루프가드 지붕방수': 'Roof Guard roof waterproofing',
    '월터가드 외벽보수/방수': 'Wallter Guard exterior wall repair and waterproofing', '펜터가드 지하주차장 바닥': 'Penter Guard underground parking floors',
    '로드가드 미끄럼방지 포장': 'Road Guard anti-slip paving', '폴리우레아 친환경 방수재': 'Polyurea eco-friendly waterproofing',
    '특허 및 인증': 'Patents and certificates', '협약 문의': 'Partnership inquiry', '무료 AI 진단 (PROJECT 50)': 'Free AI diagnosis (PROJECT 50)',
    '외벽': 'Exterior wall', '바닥재': 'Floor', '바닥': 'Floor', '에어레카': 'AIREKA', '프로젝트 50': 'PROJECT 50', '특허': 'Patent', '협약사': 'Partners', 'ESG': 'ESG'
  };
  const tx = t => EN ? (TX[t] || t) : t;
  const NO_HIT = EN ? '<li class="is-empty">No results. Call us at 1599-7041.</li>' : '<li class="is-empty">검색 결과가 없습니다. 전화 상담 1599-7041로 문의해 주세요.</li>';
  const NEED = EN ? 'Please fill in the fields marked * and agree to the collection of personal information.' : '* 표시 항목과 개인정보 수집 동의를 확인해 주세요.';
  const DONE = label => EN
    ? `[${label}] This is a sample confirmation screen. In actual operation, our team would review your request and contact you. (This is a demo, so nothing you enter is sent or stored.)`
    : `[${label}] 접수 화면 예시입니다. 실제 운영 시 담당자가 확인 후 연락드립니다. (시연용 화면이라 입력 내용은 전송되거나 저장되지 않습니다)`;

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

  // 메뉴에 마우스를 올리거나 키보드로 들어오면 하위 메뉴 패널을 펼침
  const navMenu = $('.nav__menu');
  let navCloseT;
  const openNav = () => { clearTimeout(navCloseT); nav.classList.add('is-open'); };
  const closeNav = (now) => { clearTimeout(navCloseT); navCloseT = setTimeout(() => nav.classList.remove('is-open'), now === true ? 0 : 140); };
  navMenu.addEventListener('mouseenter', openNav);
  navMenu.addEventListener('focusin', openNav);
  nav.addEventListener('mouseleave', closeNav);
  nav.addEventListener('focusout', e => { if (!nav.contains(e.relatedTarget)) closeNav(true); });
  nav.addEventListener('click', e => { if (e.target.closest('.nav__sub a')) closeNav(true); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeNav(true); });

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
    soundBtn.setAttribute('aria-label', EN ? (m ? 'Sound on' : 'Sound off') : (m ? '소리 켜기' : '소리 끄기'));
    $('.hero__sound-label', soundBtn).textContent = EN ? (m ? 'Sound on' : 'Sound off') : (m ? '소리 켜기' : '소리 끄기');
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
  const guards = () => $$('.banner, .tech__item.is-active .tech__cta, .ba__chip--right, .partner__btns, .banner .pill, .footer__menus, .footer__bottom address');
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
      `<span class="word"><span style="transition-delay:${i * 90 + extra}ms">${[...w].map((ch, k) => ch === '.' && k === w.length - 1 ? '<span class="ch ch--dot" aria-hidden="true"></span>' : `<span class="ch">${ch}</span>`).join('')}</span></span>`).join(' ');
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
    const val = el.dataset.roll, unit = EN ? ({ '초': ' sec', '%': '%' }[el.dataset.unit] || '') : (el.dataset.unit || '');   // 영문은 숫자만
    const digits = [...val];
    el.innerHTML = `<span class="sr-only">${val}${unit}</span>` +
      digits.map((d, i) => `<span class="roll" aria-hidden="true"><span class="roll__size">${d}</span><span class="roll__col">${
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
    // '자세히 보기'는 tech.html의 해당 공법으로 이동 (상담 폼 미리 선택은 하지 않음)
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

  /* ---------- 8. 시공 전후 비교: 세로선을 끌어서 비교 ---------- */
  // 선은 첫 창문 기둥 옆(16%)에 서서 '움찔움찔' 끌어 보라는 신호를 보냄.
  // 클릭한 채로 끌어야만 움직임(키보드는 ← →), 시작 지점보다 왼쪽으로는 못 감. 85% 이상 당기면 라벨이 '시공 후'로 바뀜
  const stage = $('#baStage');
  const baChip = $('#baChip');
  const BA_START = 16;
  const CHIP_BEFORE = EN ? 'Before&nbsp;&nbsp;/&nbsp;&nbsp;Cracks between floors, traces of rain seepage' : '시공 전&nbsp;&nbsp;/&nbsp;&nbsp;층간 균열, 빗물 침투 흔적';
  const CHIP_AFTER = EN ? 'After&nbsp;&nbsp;/&nbsp;&nbsp;Waterproof membrane, rain runs off' : '시공 후&nbsp;&nbsp;/&nbsp;&nbsp;방수막 형성, 빗물 흘러내림';
  let baX = BA_START, baDown = false, baTouched = false, baAfter = false, baWiggle = null, chipT;
  function setBa(x) {
    baX = Math.min(100, Math.max(BA_START, x));   // 시작 지점(16%)보다 왼쪽으로는 못 넘김
    stage.style.setProperty('--x', baX + '%');
    stage.setAttribute('aria-valuenow', Math.round(baX));
    const after = baX >= 85;                  // 85% 이상 당기면 시공 후
    if (after !== baAfter) {
      baAfter = after;
      clearTimeout(chipT);
      baChip.classList.add('is-swap');
      chipT = setTimeout(() => {
        baChip.innerHTML = after ? CHIP_AFTER : CHIP_BEFORE;
        baChip.classList.toggle('is-after', after);
        baChip.classList.remove('is-swap');
      }, 200);
    }
  }
  const pctAt = e => { const r = stage.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; };

  // 움찔움찔: 2.6초마다 오른쪽으로 두 번 톡톡 밀렸다 돌아옴 (사용자가 만지기 전까지만)
  function wiggle(now) {
    const t = now % 2600;
    const bump = t < 700 ? Math.sin(Math.PI * (t % 350) / 350) * (t < 350 ? 2.6 : 1.6) : 0;
    setBa(BA_START + bump);
    baWiggle = requestAnimationFrame(wiggle);
  }
  const stopWiggle = () => { cancelAnimationFrame(baWiggle); baWiggle = null; baTouched = true; };
  setBa(BA_START);
  if (!reduce) {
    new IntersectionObserver(([e]) => {
      if (baTouched) return;
      if (e.isIntersecting && !baWiggle) baWiggle = requestAnimationFrame(wiggle);
      if (!e.isIntersecting && baWiggle) { cancelAnimationFrame(baWiggle); baWiggle = null; setBa(BA_START); }
    }, { threshold: 0.4 }).observe(stage);
  }

  stage.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    stopWiggle(); baDown = true; stage.classList.add('is-down');
    stage.setPointerCapture(e.pointerId); setBa(pctAt(e));
  });
  stage.addEventListener('pointermove', e => { if (baDown) setBa(pctAt(e)); });
  const baUp = () => { baDown = false; stage.classList.remove('is-down'); };
  stage.addEventListener('pointerup', baUp);
  stage.addEventListener('pointercancel', baUp);
  stage.addEventListener('keydown', e => {
    const d = { ArrowLeft: -5, ArrowRight: 5, Home: -100, End: 100 }[e.key];
    if (d === undefined) return;
    e.preventDefault(); stopWiggle(); setBa(baX + d);
  });

  // 빗줄기: 선 왼쪽(시공 후)은 밝게 흘러내리고, 오른쪽(시공 전)은 흐리게 스며듦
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
    const w = canvas.width, h = canvas.height, edge = w * baX / 100;
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1;
    drops.forEach(d => {
      ctx.strokeStyle = d.x < edge ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.28)';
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

  // 협약사 띠: 배경 사진이 스크롤보다 살짝 느리게 움직임(패럴랙스)
  const partnerSec = $('.partner'), partnerBg = $('.partner__bg');
  if (partnerBg && !reduce) {
    const moveBg = () => {
      const r = partnerSec.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      partnerBg.style.setProperty('--py', ((r.top + r.height / 2 - innerHeight / 2) * -0.12).toFixed(1) + 'px');
    };
    addEventListener('scroll', moveBg, { passive: true });
    moveBg();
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
    return `<button type="button" class="chip${r === '전체' ? ' is-active' : ''}" data-region="${esc(r)}">${esc(rn(r))} ${n}</button>`;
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
    { t: '에어레카 PROJECT 50 무료 AI 진단 신청', d: '이벤트', go: () => { scrollToEl(contact); presetForm({ type: 'project50' }); } },
    { t: '특허 및 인증 21건', d: '특허, 인증', go: () => scrollToEl($('#patents')) },
    { t: '시공 전후 비교 체험', d: '시공 전후', go: () => scrollToEl($('#before-after')) },
    { t: '협약사 모집, 협약 문의', d: '협력 기업', go: () => { scrollToEl(contact); presetForm({ type: 'partner' }); } },
    { t: '협약사 리스트 92곳', d: '협력 기업', go: () => openPartners() },
    { t: '시공 상담, 견적 (1599-7041)', d: '고객 지원', go: () => scrollToEl(contact) },
    { t: '회사 소개, CEO 인사말, 비전', d: '회사 소개', go: () => { location.href = 'about.html'; } },
    { t: '연혁', d: '회사 소개', go: () => { location.href = 'about.html#history'; } },
    { t: 'ESG 경영, 사랑의 파란우산', d: '회사 소개', go: () => { location.href = 'about.html#esg'; } },
    { t: '오시는 길, 본사, 제2공장', d: '회사 소개', go: () => { location.href = 'about.html#location'; } },
    { t: '루프가드, 월터가드, 펜터가드, 로드가드, 폴리우레아 공법', d: '기술공법', go: () => { location.href = 'tech.html'; } },
    { t: '시공 영상 (옥상남TV) 유튜브', d: '기술공법', go: () => { location.href = 'tech.html#tv'; } },
    { t: '자주 묻는 질문 (FAQ)', d: '고객 지원', go: () => { location.href = 'support.html#faq'; } },
    { t: '자료 다운로드, 루프가드 시방서 (PDF)', d: '고객 지원', go: () => { location.href = 'support.html#download'; } },
    ...cards.map(c => ({ t: $('.cert__name', c).textContent, d: $('.cert__kind', c).textContent, go: () => showCert(c) })),
    ...partners.map(p => ({ t: p[1], d: EN ? `${rn(p[0])} partner` : `${p[0]} 협약사`, go: () => openPartners(p[1]) }))
  ];
  if (EN) index.forEach(x => { x.t = tx(x.t); x.d = tx(x.d); });
  const KEYS = ['지붕방수', '외벽', '바닥재', '에어레카', '프로젝트 50', '특허', '협약사'];
  $('#searchKeys').innerHTML = KEYS.map(k => `<button type="button">${tx(k)}</button>`).join('');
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
      : NO_HIT;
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
  const SUBMIT = EN ? { estimate: 'Request a consultation', project50: 'Apply for a free AI diagnosis', partner: 'Send partnership inquiry' } : { estimate: '시공 상담 신청하기', project50: '무료 AI 진단 신청하기', partner: '협약 문의 보내기' };
  const syncSubmit = () => { $('#submitLabel').textContent = SUBMIT[form.elements.type.value] || SUBMIT.estimate; };
  form.addEventListener('change', e => { if (e.target.name === 'type') syncSubmit(); });

  function presetForm({ type, part }) {
    if (type) { const r = form.querySelector(`input[name="type"][value="${type}"]`); if (r) r.checked = true; }
    syncSubmit();
    if (part) { partSelect.value = EN ? ({ 지붕: 'Roof', 외벽: 'Exterior Wall', 바닥: 'Floor' }[part] || part) : part; partSelect.classList.toggle('has-value', !!partSelect.value); }
    msg.textContent = ''; msg.className = 'form__msg';
    contact.classList.remove('is-flash');
    void contact.offsetWidth;
    contact.classList.add('is-flash');
  }
  $$('a[data-type]').forEach(a => a.addEventListener('click', () => presetForm({ type: a.dataset.type })));
  badge.addEventListener('click', () => presetForm({ type: 'estimate' }));

  // 하위 페이지에서 index.html?type=…&part=…#contact 로 들어오면 문의 유형·부위를 미리 골라 둠
  const qs = new URLSearchParams(location.search);
  if (qs.get('type') || qs.get('part')) {
    presetForm({ type: qs.get('type'), part: qs.get('part') });
    history.replaceState(null, '', location.pathname + location.hash);
  }
  if (location.hash.length > 1) {
    const t = document.getElementById(location.hash.slice(1));
    if (t) addEventListener('load', () => setTimeout(() => scrollTo({ top: t.getBoundingClientRect().top + scrollY - HEADER, behavior: 'instant' }), 60));
  }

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
    if (!ok) { msg.textContent = NEED; return; }
    const label = form.querySelector('input[name="type"]:checked + span').textContent;
    msg.textContent = DONE(label);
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
