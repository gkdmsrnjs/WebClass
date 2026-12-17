/* ㈜펜테크 하위 페이지 공통 인터랙션 (회사 소개 / 기술공법 / 협력 기업)
   메인(main.js)과 같은 메뉴, 검색, 등장 효과를 쓰고, 페이지마다 필요한 기능은 요소가 있을 때만 켬 */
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
  const BASE = (document.querySelector('script[src*="sub.js"]') || {}).src?.replace(/js\/sub\.js.*$/, '') || '';   // en/ 안에서도 이미지 경로가 맞게
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tabsBar = $('.subtabs');
  const offset = () => 62;   // 상단 메뉴 높이(세로 메뉴는 본문 옆이라 빼지 않음)

  /* ---------- 부드러운 이동 (상단 메뉴 + 바로가기 띠 높이만큼 띄워서) ---------- */
  function scrollToEl(el) {
    const y = el === 'top' ? 0 : el.getBoundingClientRect().top + scrollY - offset() + 1;
    scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
  }
  /* ---------- 기술공법: 위에는 늘 건물, 누르면 아래 내용이 바뀌고 그 설명으로 부드럽게 내려감 ---------- */
  const layout = $('.sublayout--tech');
  const PART_OF = { roof: 'roof', polyurea: 'roof floor', wall: 'wall', floor: 'floor', road: 'floor', airreka: 'drone' };
  const setView = (id, jump) => {
    if (!layout) return;
    // 폴리우레아는 지붕, 바닥 두 곳의 공법: #polyurea-floor면 바닥에서 온 것
    if (id === 'polyurea' || id === 'polyurea-floor') { const from = id === 'polyurea-floor' ? 'floor' : 'roof'; layout.dataset.from = from; id = 'polyurea'; }
    const views = $$(':scope > .sec:not(#building)', layout);
    const v = views.find(x => x.id === id);   // 아무것도 안 고르면 아래는 비워 둠
    if (!v) return;
    if (layout.dataset.view !== v.id) {
      layout.dataset.view = v.id;
      views.forEach(x => x.classList.toggle('is-view', x === v));
    }
    // 건물에서 고른 부위 표시
    $$('.mk, .bv__drone', layout).forEach(el => el.classList.toggle('is-sel', (PART_OF[v.id] || '').split(' ').includes(el.dataset.part)));
    const tv = $('.consult-badge--tv'); if (tv) tv.classList.toggle('is-sel', v.id === 'tv');
    document.body.classList.toggle('is-tv', v.id === 'tv');   // 옥상남TV는 건물, 플로팅 없이 영상만
    dispatchEvent(new CustomEvent('techview', { detail: PART_OF[v.id] || '' }));
    // 건물에서 누르면 부드럽게, 상단 메뉴나 다른 페이지에서 오면 바로 설명 위치로
    if (jump) { let y = 0; for (let el = v; el; el = el.offsetParent) y += el.offsetTop; scrollTo({ top: y - offset(), behavior: jump === 'smooth' ? 'smooth' : 'instant' }); }   // 등장 애니메이션 중이라 offsetTop으로 계산
  };
  if (layout) {
    const isView = id => id === 'polyurea-floor' || (!!id && id !== 'building' && $$(':scope > .sec', layout).some(x => x.id === id));
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href*="#"]');
      if (!a || a.target) return;
      const url = new URL(a.href);
      const id = decodeURIComponent(url.hash.slice(1));
      if (url.pathname !== location.pathname || !isView(id)) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (a.dataset.tv) { const t = document.getElementById('tvt-' + a.dataset.tv); if (t) t.click(); }   // 공법 설명의 '시공 영상 더 보기': 그 부위 탭을 열어 둠
      if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
      setView(id, a.closest('#building') ? 'smooth' : true);
    }, true);
    // 옥상남TV 부위별 탭
    $$('.tv-tabs [role=tab]').forEach(t => t.addEventListener('click', () => {
      $$('.tv-tabs [role=tab]').forEach(x => { const on = x === t; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on); document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
    }));
    // 옥상남TV에서 '공법 보기로 돌아가기': 영상 화면을 닫고 다시 건물부터
    document.addEventListener('click', e => {
      if (!e.target.closest('[data-tech-back]')) return;
      e.preventDefault();
      layout.dataset.view = '';
      $$(':scope > .sec', layout).forEach(x => x.classList.remove('is-view'));
      document.body.classList.remove('is-tv');
      $$('.mk, .bv__drone, .consult-badge--tv').forEach(el => el.classList.remove('is-sel'));
      dispatchEvent(new CustomEvent('techview', { detail: '' }));
      history.replaceState(null, '', location.pathname);
      scrollTo({ top: 0, behavior: 'instant' });
    });
    const fromHash = jump => { const id = decodeURIComponent(location.hash.slice(1)); setView(id, jump && isView(id)); };
    if (isView(decodeURIComponent(location.hash.slice(1)))) addEventListener('load', () => setTimeout(() => fromHash(true), 60));
    fromHash(false);
    addEventListener('hashchange', () => fromHash(true));
  }


  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || a.target) return;
    const url = new URL(a.href);
    if (url.pathname !== location.pathname || url.search !== location.search || !a.getAttribute('href').includes('#')) return;
    const id = decodeURIComponent(url.hash.slice(1));
    if (!id || id === 'top') { e.preventDefault(); scrollToEl('top'); return; }
    const t = document.getElementById(id);
    if (!t) return;
    e.preventDefault();
    history.replaceState(null, '', '#' + id);
    scrollToEl(t);
  });
  // 다른 페이지에서 #주소로 들어왔을 때도 메뉴에 가리지 않게
  if (location.hash.length > 1 && !layout) {
    const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t) addEventListener('load', () => setTimeout(() => scrollTo({ top: t.getBoundingClientRect().top + scrollY - offset() + 1, behavior: 'instant' }), 60));
  }

  /* ---------- 상단 메뉴: 하위 페이지는 대표 이미지가 없어 처음부터 흰 배경 ---------- */
  const nav = $('.nav');
  const subhero = $('.subhero');
  const onScrollNav = () => {
    nav.classList.toggle('is-scrolled', scrollY > 4);
    nav.classList.toggle('is-solid', !subhero || subhero.getBoundingClientRect().bottom <= 62);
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

  // 대표 이미지·하단 띠 배경이 스크롤보다 천천히 움직임
  const layers = $$('.subhero__bg, .cta__bg');
  if (layers.length && !reduce) {
    const moveBg = () => layers.forEach(bg => {
      const r = bg.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      bg.style.setProperty('--py', ((r.top + r.height / 2 - innerHeight / 2) * -0.15).toFixed(1) + 'px');
      if (bg.classList.contains('cta__bg')) bg.style.transform = `translateY(var(--py)) scale(1.12)`;
    });
    addEventListener('scroll', moveBg, { passive: true });
    moveBg();
  }

  /* ---------- 바로가기 띠: 지금 보고 있는 섹션 표시 ---------- */
  if (tabsBar) {
    const links = $$('a[href^="#"]', tabsBar);
    const secs = links.map(a => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
    const spy = () => {
      const line = offset() + innerHeight * 0.25;
      let cur = null;
      secs.forEach(s => { if (s.offsetParent && s.getBoundingClientRect().top <= line) cur = s; });   // 숨긴 섹션(옥상남TV)은 건너뜀
      links.forEach(a => {
        const on = cur && a.getAttribute('href') === '#' + cur.id;
        a.classList.toggle('is-on', !!on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    };
    addEventListener('scroll', spy, { passive: true });
    spy();
  }

  /* ---------- 스크롤 등장 ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.2 });
  $$('.reveal, .steps').forEach(el => io.observe(el));

  /* ---------- 숫자 롤링 (메인과 같은 슬롯머신 효과) ---------- */
  $$('[data-roll]').forEach(el => {
    const val = el.dataset.roll, unit = EN ? ({ '초': ' sec', '%': '%' }[el.dataset.unit] || '') : (el.dataset.unit || '');   // 영문은 숫자만
    const digits = [...val];
    el.innerHTML = `<span class="sr-only">${val}${unit}</span>` +
      digits.map((d, i) => `<span class="roll" aria-hidden="true"><span class="roll__size">${d}</span><span class="roll__col">${
        Array.from({ length: (i + 2) * 10 }, (_, k) => `<span>${k % 10}</span>`).join('')}</span></span>`).join('') +
      (unit ? `<small aria-hidden="true">${unit}</small>` : '');
    el._land = () => $$('.roll__col', el).forEach((col, i) => {
      col.style.setProperty('--roll-dur', `${1.1 + i * 0.25}s`);
      col.style.setProperty('--roll-delay', `${i * 0.08}s`);
      col.style.transform = `translateY(-${(1 + i) * 10 + +digits[i]}em)`;
    });
    if (reduce) el._land();
  });
  if (!reduce) {
    const rollIO = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      rollIO.unobserve(e.target);
      e.target._land();
    }), { threshold: 0.6 });
    $$('[data-roll]').forEach(el => rollIO.observe(el));
  }

  /* ---------- 상담 배지 ----------
     안착 자리(#badgeDock)가 있는 페이지: 오른쪽 아래를 따라오다가, 상담 띠의 자리가
     배지 바닥선까지 올라오면 그 자리로 미끄러져 들어가 앉고, 다시 올리면 따라오기로 돌아감.
     자리가 없는 페이지: 하단 상담 띠, 푸터와 겹치면 숨김 */
  const badge = $('#consultBadge');
  const dock = $('#badgeDock');
  if (badge && dock) {
    const home = badge.parentNode, next = badge.nextSibling;
    let docked = false;
    // 옮기기 전후 위치 차이만큼 거꾸로 밀어 두었다가 풀어서 미끄러지게
    const flip = (move) => {
      const a = badge.getBoundingClientRect();
      move();
      const b = badge.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top, k = a.width / b.width;
      badge.animate([
        { transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(' + k + ')', transformOrigin: 'top left' },
        { transform: 'none', transformOrigin: 'top left' }
      ], { duration: 650, easing: 'cubic-bezier(.22,1,.36,1)' });
    };
    const upd = () => {
      const r = dock.getBoundingClientRect();
      const want = r.bottom <= innerHeight - 24;
      if (want && !docked) {
        docked = true;
        badge.classList.remove('is-hidden');
        flip(() => { badge.classList.remove('is-fixed'); dock.appendChild(badge); });
      } else if (!want && docked) {
        docked = false;
        flip(() => { badge.classList.add('is-fixed'); home.insertBefore(badge, next); });
      }
      if (!docked) badge.classList.toggle('is-hidden', scrollY < 200);
    };
    addEventListener('scroll', upd, { passive: true });
    addEventListener('resize', upd);
    upd();
  } else if (badge) {
    const guards = $$('.cta, .footer');
    const upd = () => {
      const hit = guards.some(g => g.getBoundingClientRect().top < innerHeight - 40);
      badge.classList.toggle('is-hidden', hit || (scrollY < 200 && !('always' in badge.dataset)));
    };
    addEventListener('scroll', upd, { passive: true });
    upd();
  }

  /* ---------- 기술공법 시공 영상 배지: 작업자가 마우스 쪽으로 살짝 기울어짐 ---------- */
  const tvBadge = $('.consult-badge--tv');
  if (tvBadge && !reduce) {
    tvBadge.addEventListener('pointermove', e => {
      const r = tvBadge.getBoundingClientRect();
      tvBadge.style.setProperty('--bry', ((e.clientX - r.left) / r.width - .5) * 24 + 'deg');
      tvBadge.style.setProperty('--brx', ((e.clientY - r.top) / r.height - .5) * -16 + 'deg');
    });
    tvBadge.addEventListener('pointerleave', () => { tvBadge.style.removeProperty('--bry'); tvBadge.style.removeProperty('--brx'); });
  }

  /* ---------- 연혁: 지나간 해는 진하게, 왼쪽 시기 버튼이 따라감 ---------- */
  const hList = $('.history__list');
  if (hList) {
    const years = $$('.year', hList);
    const eras = $$('.era', hList);
    const eraBtns = $$('.history__eras button');
    const fill = $('.history__line span');
    const upd = () => {
      const line = innerHeight * 0.6;
      years.forEach(y => y.classList.toggle('is-on', y.getBoundingClientRect().top < line));
      const r = hList.getBoundingClientRect();
      fill.style.setProperty('--fill', Math.min(100, Math.max(0, (line - r.top) / r.height * 100)).toFixed(1) + '%');
      let cur = 0;
      eras.forEach((e, i) => { if (e.getBoundingClientRect().top < line) cur = i; });
      eraBtns.forEach((b, i) => b.classList.toggle('is-on', i === cur));
    };
    addEventListener('scroll', upd, { passive: true });
    upd();
    eraBtns.forEach((b, i) => b.addEventListener('click', () => scrollToEl(eras[i])));
  }

  /* ---------- 자주 묻는 질문: 하나를 열면 같은 묶음의 다른 답은 닫힘 ---------- */
  $$('.faq details').forEach(d => d.addEventListener('toggle', () => {
    if (d.open) $$('details', d.parentElement).forEach(o => { if (o !== d) o.open = false; });
  }));

  /* ---------- 협력 기업: 지역 지도 + 목록 ---------- */
  const partners = window.PENTECH_PARTNERS || [];
  const pmap = $('.pmap');
  const rows = $('#plistRows');
  if (pmap && rows && partners.length) {
    const counts = {};
    partners.forEach(p => { counts[p[0]] = (counts[p[0]] || 0) + 1; });
    const areas = $$('.pmap__area', pmap);
    areas.forEach(a => { if (counts[a.dataset.area]) { a.classList.add('has'); a.dataset.region = a.dataset.area; } });
    // 협약사가 있는 지역만 네모 표시를 남기고, 많을수록 크게
    const pins = $$('.pmap__pin', pmap).filter(g => {
      const n = counts[g.dataset.region] || 0;
      if (!n) { g.style.display = 'none'; return false; }
      const h = +(9 + Math.sqrt(n) * 2.6).toFixed(1);   // 정사각형 한 변의 절반
      const sq = $('rect', g);
      sq.setAttribute('x', -h); sq.setAttribute('y', -h);
      sq.setAttribute('width', h * 2); sq.setAttribute('height', h * 2);
      $('text', g).textContent = n;
      g.setAttribute('aria-label', EN ? `${rn(g.dataset.region)}, ${n} partners` : `${g.dataset.region} 협약사 ${n}곳`);
      return true;
    });
    // 지도 확대: 고른 지역이 가운데에 꽉 차도록 지역 면은 키우고, 숫자 네모는 크기 그대로 자리만 옮김
    const svg = $('.pmap__svg', pmap), areaG = $('.pmap__areas', pmap);
    const [, , VW, VH] = svg.getAttribute('viewBox').split(/\s+/).map(Number);
    const pinXY = new Map();
    pins.forEach(g => {
      const m = g.getAttribute('transform').match(/translate\(([-\d.]+)[ ,]+([-\d.]+)\)/);
      pinXY.set(g, [+m[1], +m[2]]);
      g.removeAttribute('transform');
    });
    function zoomTo(r) {
      let k = 1, tx = 0, ty = 0;
      const shape = r !== '전체' && areas.find(a => a.dataset.area === r);
      if (shape) {
        const b = shape.getBBox(), pad = 40;
        k = Math.min(4, (VW - pad * 2) / b.width, (VH - pad * 2) / b.height);
        tx = VW / 2 - (b.x + b.width / 2) * k;
        ty = VH / 2 - (b.y + b.height / 2) * k;
      }
      areaG.style.transform = `translate(${tx}px, ${ty}px) scale(${k})`;
      pins.forEach(g => { const [x, y] = pinXY.get(g); g.style.transform = `translate(${x * k + tx}px, ${y * k + ty}px)`; });
    }
    const search = $('#plistSearch'), count = $('#plistCount'), empty = $('#plistEmpty'), pager = $('#plistPager');
    const PAGE = 7;   // 한 페이지에 7곳씩
    let region = '전체', page = 1;
    const resetBtn = $('.pmap__reset', pmap);
    const mark = (t, q) => { const s = esc(t); return q ? s.split(esc(q)).join(`<mark>${esc(q)}</mark>`) : s; };
    function render() {
      const q = search.value.trim();
      const list = partners.filter(p => (region === '전체' || p[0] === region) && (!q || (p[1] + ' ' + p[3] + ' ' + p[0] + ' ' + rn(p[0]).toLowerCase()).includes(EN ? q.toLowerCase() : q)));
      const pages = Math.max(1, Math.ceil(list.length / PAGE));
      page = Math.min(page, pages);
      rows.innerHTML = list.slice((page - 1) * PAGE, page * PAGE).map(p =>
        `<tr data-region="${esc(p[0])}"><td>${esc(rn(p[0]))}</td><td>${mark(p[1], q)}</td><td><a href="tel:${esc(p[2].replace(/[^0-9]/g, ''))}">${esc(p[2])}</a></td><td>${mark(p[3], q)}</td></tr>`).join('');
      count.innerHTML = EN ? `<b>${list.length}</b> partners${region === '전체' ? ' nationwide' : ' in ' + esc(rn(region))}` : `${region === '전체' ? '전국' : esc(region)} 협약사 <b>${list.length}</b>곳`;
      resetBtn.hidden = region === '전체';   // 확대된 지도 위에서 전국으로 돌아가는 버튼
      empty.hidden = list.length > 0;
      // 페이지 번호: 한 페이지로 끝나면 숨김
      const arrow = d => `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="${d}" stroke="currentColor" stroke-width="1.4" stroke-linecap="square"/></svg>`;
      pager.hidden = pages <= 1;
      const BLOCK = 5, first = Math.max(1, Math.min(page - 2, pages - BLOCK + 1));   // 번호 5개, 지금 페이지를 가운데에 두고 따라 움직임(5 → 3 4 5 6 7)
      pager.innerHTML = pages <= 1 ? '' :
        `<button type="button" class="plist__page plist__page--arrow" data-page="1" aria-label="${EN ? 'First page' : '맨 앞 페이지'}"${page === 1 ? ' disabled' : ''}>${arrow('M9.5 2.5L6 6l3.5 3.5M5.5 2.5L2 6l3.5 3.5')}</button>` +
        `<button type="button" class="plist__page plist__page--arrow" data-page="${page - 1}" aria-label="${EN ? 'Previous page' : '이전 페이지'}"${page === 1 ? ' disabled' : ''}>${arrow('M7.5 2.5L4 6l3.5 3.5')}</button>` +
        Array.from({ length: Math.min(BLOCK, pages - first + 1) }, (_, i) => first + i).map(n =>
          `<button type="button" class="plist__page" data-page="${n}"${n === page ? ' aria-current="page"' : ''}>${n}</button>`).join('') +
        `<button type="button" class="plist__page plist__page--arrow" data-page="${page + 1}" aria-label="${EN ? 'Next page' : '다음 페이지'}"${page === pages ? ' disabled' : ''}>${arrow('M4.5 2.5L8 6l-3.5 3.5')}</button>` +
        `<button type="button" class="plist__page plist__page--arrow" data-page="${pages}" aria-label="${EN ? 'Last page' : '맨 뒤 페이지'}"${page === pages ? ' disabled' : ''}>${arrow('M2.5 2.5L6 6l-3.5 3.5M6.5 2.5L10 6l-3.5 3.5')}</button>`;
      pmap.classList.toggle('is-filtered', region !== '전체');
      [...areas, ...pins].forEach(el => el.classList.toggle('is-on', el.dataset.region === region));
      pins.forEach(g => g.setAttribute('aria-pressed', g.dataset.region === region));
      zoomTo(region);
    }
    const pick = r => { region = region === r ? '전체' : r; page = 1; render(); };
    pmap.addEventListener('click', e => { const el = e.target.closest('[data-region]'); if (el) pick(el.dataset.region); });
    pmap.addEventListener('keydown', e => {
      const g = e.target.closest('.pmap__pin');
      if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(g.dataset.region); }
    });
    resetBtn.addEventListener('click', e => { e.stopPropagation(); region = '전체'; page = 1; render(); });
    // 지도 위 지역이나 목록의 행에 올리면 그 지역을 살짝 강조
    const hint = r => [...areas, ...pins].forEach(el => el.classList.toggle('is-hint', !!r && el.dataset.region === r));
    pmap.addEventListener('mouseover', e => { const el = e.target.closest('[data-region]'); hint(el && el.dataset.region); });
    pmap.addEventListener('mouseleave', () => hint(null));
    rows.addEventListener('mouseover', e => { const tr = e.target.closest('tr'); hint(tr && tr.dataset.region); });
    rows.addEventListener('mouseleave', () => hint(null));
    search.addEventListener('input', () => { page = 1; render(); });
    // 페이지를 넘기면 목록 머리가 화면 위로 가려져 있을 때만 그 자리로 올려 줌
    pager.addEventListener('click', e => {
      const b = e.target.closest('[data-page]');
      if (!b || b.disabled || +b.dataset.page === page) return;
      page = +b.dataset.page; render();
      const tools = $('.plist__tools');
      if (tools.getBoundingClientRect().top < offset()) scrollToEl(tools);
    });
    const q0 = new URLSearchParams(location.search).get('q');
    if (q0) search.value = q0;
    render();
    requestAnimationFrame(() => requestAnimationFrame(() => pmap.classList.add('is-ready')));   // 첫 배치 뒤부터 움직임
  }

  /* ---------- 모달 공통 ---------- */
  let lastFocus = null;
  function openModal(m, focusEl) {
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

  /* ---------- 검색 (페이지 사이를 이동) ---------- */
  const sModal = $('#searchModal');
  if (sModal) {
    const sInput = $('#searchInput'), sResults = $('#searchResults');
    const index = [
      { t: '회사 소개', d: '회사 소개', u: 'about.html' },
      { t: 'CEO 인사말', d: '회사 소개', u: 'about.html#ceo' },
      { t: '비전', d: '회사 소개', u: 'about.html#vision' },
      { t: '연혁', d: '회사 소개', u: 'about.html#history' },
      { t: 'ESG 경영, 사랑의 파란우산', d: '회사 소개', u: 'about.html#esg' },
      { t: '오시는 길, 본사, 제2공장', d: '회사 소개', u: 'about.html#location' },
      { t: '루프가드 지붕방수', d: '기술공법', u: 'tech.html#roof' },
      { t: '월터가드 외벽보수/방수', d: '기술공법', u: 'tech.html#wall' },
      { t: '펜터가드 지하주차장 바닥', d: '기술공법', u: 'tech.html#floor' },
      { t: '로드가드 미끄럼방지 포장', d: '기술공법', u: 'tech.html#road' },
      { t: '폴리우레아 친환경 방수재', d: '기술공법', u: 'tech.html#polyurea' },
      { t: '에어레카 AI 외벽 진단', d: '기술공법', u: 'tech.html#airreka' },
      { t: '시공 영상 (옥상남TV) 유튜브', d: '기술공법', u: 'tech.html#tv' },
      { t: '특허 및 인증', d: '메인', u: 'index.html#patents' },
      { t: '시공 전후 비교', d: '메인', u: 'index.html#before-after' },
      { t: '협약사 리스트 92곳', d: '협력 기업', u: 'partners.html#list' },
      { t: '협약 문의', d: '협력 기업', u: 'index.html?type=partner#contact' },
      { t: '시공 상담, 견적 (1599-7041)', d: '고객 지원', u: 'support.html#consult' },
      { t: '무료 AI 진단 (PROJECT 50)', d: '고객 지원', u: 'support.html?type=project50#form' },
      { t: '자주 묻는 질문 (FAQ)', d: '고객 지원', u: 'support.html#faq' },
      { t: '자료 다운로드, 루프가드 시방서 (PDF)', d: '고객 지원', u: 'support.html#download' },
      ...partners.map(p => ({ t: p[1], d: EN ? `${rn(p[0])} partner` : `${p[0]} 협약사`, u: 'partners.html?q=' + encodeURIComponent(p[1]) + '#list' }))
    ];
    if (EN) index.forEach(x => { x.t = tx(x.t); x.d = tx(x.d); });
    const KEYS = ['지붕방수', '외벽', '바닥', '에어레카', '연혁', 'ESG', '협약사'];
    $('#searchKeys').innerHTML = KEYS.map(k => `<button type="button">${tx(k)}</button>`).join('');
    $('#searchKeys').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      sInput.value = b.textContent; render(); sInput.focus();
    });
    let hits = [];
    function render() {
      const q = sInput.value.trim().replace(/\s+/g, '').toLowerCase();
      if (!q) { sResults.innerHTML = ''; hits = []; return; }
      hits = index.filter(x => (x.t + x.d).replace(/\s+/g, '').toLowerCase().includes(q)).slice(0, 30);
      sResults.innerHTML = hits.length
        ? hits.map(x => `<li><a href="${esc(x.u)}"><b>${esc(x.t)}</b><small>${esc(x.d)}</small></a></li>`).join('')
        : NO_HIT;
    }
    // 같은 페이지 안의 결과는 창을 닫고 그 자리로 이동
    sResults.addEventListener('click', e => {
      const a = e.target.closest('a'); if (!a) return;
      const url = new URL(a.href);
      if (url.pathname === location.pathname && !url.search && url.hash) {
        e.preventDefault(); closeModal(sModal);
        const t = document.getElementById(url.hash.slice(1));
        if (t) setTimeout(() => scrollToEl(t), 30);
      }
    });
    sInput.addEventListener('input', render);
    sInput.addEventListener('keydown', e => { if (e.key === 'Enter' && hits[0]) { e.preventDefault(); $('a', sResults).click(); } });
    $('#searchOpen').addEventListener('click', () => { openModal(sModal, sInput); sInput.select(); });
  }

  /* ---------- 기술공법: 실사 건물 사진을 깊이 지도로 움직여 입체처럼, 부위 눌러 공법으로 ---------- */
  const stage = $('.bldg__stage');
  if (stage) {
    const bv = $('.bv', stage), cv = $('.bv__gl', bv), drone = $('.bv__drone', bv);
    const mks = $$('.mk', stage);
    const PARTS = ['', 'roof', 'wall', 'floor', 'drone'];
    const S = 0.022;          // 깊이에 따른 최대 이동(그림 크기 대비)
    const FOCUS = 0.5;        // 이 깊이는 움직이지 않음
    let cur = '';             // 지금 강조된 부위
    const mark = part => {
      if (part === cur) return; cur = part;
      [...mks, drone].forEach(el => el.classList.toggle('is-h', !!part && el.dataset.part === part));
      bv.classList.toggle('is-part', !!part);
    };
    mks.forEach(m => {
      m.addEventListener('mouseenter', () => mark(m.dataset.part));
      m.addEventListener('mouseleave', () => mark(''));
    });
    drone.addEventListener('mouseenter', () => mark('drone'));
    drone.addEventListener('mouseleave', () => mark(''));
    drone.addEventListener('click', () => mks.find(m => m.dataset.part === 'drone').click());

    // 깊이(R)와 부위(G)를 담은 지도 읽기
    let map = null, MW = 0, MH = 0;
    const mapImg = new Image();
    mapImg.src = BASE + 'images/pt_tech_bldg_map.png';
    const at = (u, v) => {
      if (!map) return [0, 0];
      const x = Math.min(MW - 1, Math.max(0, Math.round(u * MW))), y = Math.min(MH - 1, Math.max(0, Math.round(v * MH)));
      const i = (y * MW + x) * 4;
      return [map[i] / 200, Math.round(map[i + 1] / 85)];
    };

    // 움직임 상태: 목표값(t)으로 부드럽게 따라감(m)
    const m = { x: 0, y: 0 }, t = { x: 0, y: 0 };
    let inside = false;

    // WebGL: 깊이만큼 픽셀을 밀어 시점이 바뀌는 것처럼
    let gl = null, uM, uH, uS;
    let sel = ($('.mk.is-sel', stage) || {}).dataset?.part || '';
    addEventListener('techview', e => { sel = e.detail; });
    const setupGL = (img) => {
      gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
      if (!gl) return;
      const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
      const pg = gl.createProgram();
      gl.attachShader(pg, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));
      gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, [
        'precision mediump float;varying vec2 uv;uniform sampler2D img,dep;uniform vec2 m;uniform float h;uniform vec2 sl;',
        'vec2 off(float d){return m*(d-' + FOCUS.toFixed(2) + ')*' + S.toFixed(3) + ';}',
        'void main(){',
        '  float d=texture2D(dep,uv).r*1.275;vec2 q=uv-off(d);',
        '  d=texture2D(dep,q).r*1.275;q=uv-off(d);',
        '  vec4 c=texture2D(img,q);float part=floor(texture2D(dep,q).g*3.+.5);',
        '  if(h>.5){',
        '    float l=dot(c.rgb,vec3(.299,.587,.114));',
        '    if(abs(part-h)<.5) c.rgb=mix(c.rgb,vec3(.094,.11,.38),.55);',
        '    else c.rgb=mix(c.rgb,vec3(l),.85)*1.06;',
        '  } else if(abs(part-sl.x)<.5||abs(part-sl.y)<.5) c.rgb=mix(c.rgb,vec3(.094,.11,.38),.32);',
        '  gl_FragColor=vec4(c.rgb*c.a,c.a);',
        '}'].join('\n')));
      gl.linkProgram(pg);
      if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) { gl = null; return; }
      gl.useProgram(pg);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pg, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      const tex = (unit, src, name) => {
        const o = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, o);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.uniform1i(gl.getUniformLocation(pg, name), unit);
      };
      tex(0, img, 'img'); tex(1, mapImg, 'dep');
      uM = gl.getUniformLocation(pg, 'm'); uH = gl.getUniformLocation(pg, 'h'); uS = gl.getUniformLocation(pg, 'sl');
      bv.classList.add('is-gl');
    };
    const draw = () => {
      if (!gl) return;
      gl.viewport(0, 0, cv.width, cv.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uM, m.x, m.y); gl.uniform1f(uH, PARTS.indexOf(cur) > 0 && cur !== 'drone' ? PARTS.indexOf(cur) : (cur === 'drone' ? 9 : 0));
      const ix = p => PARTS.indexOf(p) > 0 && p !== 'drone' ? PARTS.indexOf(p) : 0, ss = (sel || '').split(' ');   // 폴리우레아는 지붕, 바닥 둘 다
      gl.uniform2f(uS, ix(ss[0]), ix(ss[1] || ''));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    // 말풍선 위치: 점 + 그 깊이만큼의 이동
    const pts = $$('.bv__pt', bv).map(p => ({ p, u: parseFloat(p.style.left) / 100, v: parseFloat(p.style.top) / 100, d: null }));
    const pairs = mks.map(mk => [mk, pts.find(o => o.p.dataset.pt === mk.dataset.mk)]);
    const place = () => {
      const W = bv.offsetWidth, r = stage.getBoundingClientRect();
      pts.forEach(o => {
        if (o.p.dataset.pt === 'drone') return;   // 드론 안에 있어 드론과 같이 움직임
        const d = (o.d == null && map ? (o.d = at(o.u, o.v)[0]) : (o.d || FOCUS));
        o.p.style.transform = 'translate(' + (m.x * (d - FOCUS) * S * W) + 'px,' + (m.y * (d - FOCUS) * S * W) + 'px)';
      });
      pairs.forEach(([mk, o]) => { const q = o.p.getBoundingClientRect(); mk.style.transform = 'translate(' + (q.left - r.left) + 'px,' + (q.top - r.top) + 'px)'; });
    };

    // 프레임마다: 따라가기, 그리기, 말풍선
    let live = false, t0 = performance.now();
    const tick = now => {
      if (!inside && !reduce) { const k = (now - t0) / 1000; t.x = Math.sin(k * .45) * .7; t.y = Math.cos(k * .33) * .35; }
      m.x += (t.x - m.x) * .08; m.y += (t.y - m.y) * .08;
      bv.style.setProperty('--ty', (m.x * 4) + 'deg'); bv.style.setProperty('--tx', (m.y * -3) + 'deg');
      drone.style.setProperty('--dx', (m.x * (1.25 - FOCUS) * S * bv.offsetWidth) + 'px');
      drone.style.setProperty('--dy', (m.y * (1.25 - FOCUS) * S * bv.offsetWidth) + 'px');
      draw(); place();
      if (live) requestAnimationFrame(tick);
    };
    new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !live) { live = true; requestAnimationFrame(tick); } else if (!v) live = false; }).observe(stage);

    const photo = $('.bv__img', bv);
    const ready = () => {
      const c = document.createElement('canvas'); MW = c.width = mapImg.naturalWidth; MH = c.height = mapImg.naturalHeight;
      const x = c.getContext('2d'); x.drawImage(mapImg, 0, 0); map = x.getImageData(0, 0, MW, MH).data;
      try { setupGL(photo); } catch (e) { gl = null; }
    };
    let n = 0; const one = () => { if (++n === 2) ready(); };
    [mapImg, photo].forEach(im => { if (im.complete && im.naturalWidth) one(); else im.addEventListener('load', one, { once: true }); });

    // 마우스: 시점 이동 + 사진 위 부위 고르기
    const partAt = e => {
      const r = bv.getBoundingClientRect();
      const u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
      if (u < 0 || u > 1 || v < 0 || v > 1) return '';
      let d = at(u, v)[0];
      let q = [u - m.x * (d - FOCUS) * S, v - m.y * (d - FOCUS) * S];
      d = at(q[0], q[1])[0]; q = [u - m.x * (d - FOCUS) * S, v - m.y * (d - FOCUS) * S];
      return PARTS[at(q[0], q[1])[1]] || '';
    };
    stage.addEventListener('pointermove', e => {
      inside = true;
      if (!reduce) {
        const r = stage.getBoundingClientRect();
        t.x = ((e.clientX - r.left) / r.width - .5) * 2; t.y = ((e.clientY - r.top) / r.height - .5) * 2;
      }
      if (e.target.closest('.mk, .bv__drone')) return;
      mark(e.target.closest('.bv') ? partAt(e) : '');
    });
    stage.addEventListener('pointerleave', () => { inside = false; t0 = performance.now() - Math.asin(Math.max(-1, Math.min(1, m.x / .7))) / .45 * 1000; mark(''); });
    bv.addEventListener('click', e => {
      if (e.target.closest('.bv__drone')) return;
      const part = partAt(e);
      const mk = part && mks.find(x => x.dataset.part === part);
      if (mk) mk.click();
    });
  }

  /* ---------- 고객 지원 상담 신청서 (화면만, 전송·저장 없음) ---------- */
  const form = $('#contactForm');
  if (form) {
    const box = $('#form'), msg = $('#formMsg'), partSelect = $('#partSelect');
    partSelect.addEventListener('change', () => partSelect.classList.toggle('has-value', !!partSelect.value));
    const SUBMIT = EN ? { estimate: 'Request a consultation', project50: 'Apply for a free AI diagnosis' } : { estimate: '시공 상담 신청하기', project50: '무료 AI 진단 신청하기' };
    const syncSubmit = () => { $('#submitLabel').textContent = SUBMIT[form.elements.type.value] || SUBMIT.estimate; };
    form.addEventListener('change', e => { if (e.target.name === 'type') syncSubmit(); });
    const preset = ({ type, part }) => {
      if (type) { const r = form.querySelector(`input[name="type"][value="${type}"]`); if (r) r.checked = true; }
      syncSubmit();
      if (part) { partSelect.value = EN ? ({ 지붕: 'Roof', 외벽: 'Exterior Wall', 바닥: 'Floor' }[part] || part) : part; partSelect.classList.toggle('has-value', !!partSelect.value); }
      msg.textContent = ''; msg.className = 'form__msg';
      box.classList.remove('is-flash'); void box.offsetWidth; box.classList.add('is-flash');
    };
    $$('a[href="#form"][data-type]').forEach(a => a.addEventListener('click', () => preset({ type: a.dataset.type })));
    // 다른 페이지에서 support.html?type=…&part=…#form 으로 들어오면 미리 골라 둠
    const qs = new URLSearchParams(location.search);
    if (qs.get('type') || qs.get('part')) {
      preset({ type: qs.get('type'), part: qs.get('part') });
      history.replaceState(null, '', location.pathname + location.hash);
    }
    form.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      ['name', 'phone', 'org'].forEach(n => {
        const input = form.elements[n], bad = !input.value.trim();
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
      form.reset(); syncSubmit(); partSelect.classList.remove('has-value');
    });
    form.addEventListener('input', e => {
      const f = e.target.closest('.field'); if (f) f.classList.remove('is-error');
      if (e.target.name === 'agree') e.target.closest('.check').classList.remove('is-error');
    });
  }
})();
