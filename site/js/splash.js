/* 스플래시 (메인 첫 화면) — 모양과 시간은 css/splash.css
   - 한국어: (주)펜테크 / Paint Technology, 영문: PENTECH / PAINT TECHNOLOGY
   - 사이트 안의 다른 페이지에서 메인으로 올 때, 특정 위치(#)로 들어올 때,
     움직임 줄이기 설정일 때는 보여 주지 않음
   - <body> 바로 뒤에서 불러와야 메인 화면이 먼저 번쩍 보이지 않음 */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash) return;
  try {   // 사이트 안 다른 페이지에서 왔으면 건너뜀 (새로 열기, 새로고침은 재생)
    const ref = document.referrer && new URL(document.referrer);
    if (ref && ref.origin === location.origin && ref.pathname !== location.pathname) return;
  } catch (e) {}

  const EN = document.documentElement.lang === 'en';
  const IMG = new URL('../images/', document.currentScript.src).href;
  const SYM_W = 157.5, SYM_H = 111.304, WORD_X = 175.5;
  const WW = EN ? 418.75 : 302.7;          // 워드마크 너비 (Figma 기준 px)
  const SW = WORD_X + WW;                  // 무대 너비

  const el = document.createElement('div');
  el.className = 'splash';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML =
    '<div class="splash__stage">' +
      '<div class="splash__sym"><img src="' + IMG + 'splash_symbol.svg" width="157.5" height="111.304" alt=""></div>' +
      '<div class="splash__word"><div class="splash__wm">' +
        (EN
          ? '<img src="' + IMG + 'splash_wordmark.svg" width="415.056" height="80.772" alt="">' +
            '<img class="sub" src="' + IMG + 'splash_wordmark_sub.svg" width="418.75" height="27.149" alt="">'
          : '<img src="' + IMG + 'splash_wordmark_ko.svg" width="302.7" height="119.5" alt="">') +
      '</div><div class="splash__cover"></div></div>' +
    '</div>';
  const st = el.style;
  st.setProperty('--sw', SW + 'px');
  st.setProperty('--ww', WW + 'px');
  st.setProperty('--c', (SW / 2 - SYM_W / 2) + 'px');
  // 새로고침해도 맨 위에서 시작 (네비 로고가 히어로 위 흰색일 때 심볼과 같은 모양)
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);
  document.documentElement.classList.add('is-splash');
  document.body.prepend(el);

  // 화면 크기에 맞춰 무대를 줄이고, 심볼이 내려앉을 헤더 로고 자리를 계산
  const fit = () => {
    const k = Math.min(1, (innerWidth - 48) / SW);
    st.setProperty('--k', k);
    const logo = document.querySelector('.nav img[src*="logo.svg"], header img[src*="logo.svg"]');
    const r = logo && logo.getBoundingClientRect();
    if (!r || !r.width) { st.setProperty('--ex', '0px'); st.setProperty('--ey', '0px'); st.setProperty('--es', 1); return; }
    // 심볼 중심의 화면 위치 (변형 전)
    const sx = innerWidth / 2 + (SYM_W / 2 - SW / 2) * k;
    const sy = innerHeight / 2 + (4.1 + SYM_H / 2 - 119.5 / 2) * k;
    st.setProperty('--ex', ((r.left + r.width / 2 - sx) / k) + 'px');
    st.setProperty('--ey', ((r.top + r.height / 2 - sy) / k) + 'px');
    st.setProperty('--es', r.width / (SYM_W * k));
  };
  fit();
  document.addEventListener('DOMContentLoaded', fit);
  addEventListener('resize', fit);

  const end = () => {
    el.remove();
    document.documentElement.classList.remove('is-splash');
    removeEventListener('resize', fit);
  };
  el.addEventListener('animationend', e => {
    if (e.target === el) end();
  });
  el.addEventListener('click', () => {   // 건너뛰기: 진짜 로고를 먼저 보이고 스플래시만 사라지게
    document.documentElement.classList.remove('is-splash');
    el.classList.add('is-skip');
  });
})();
