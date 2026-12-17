/* 스플래시 (메인 첫 화면) — 모양과 시간은 css/splash.css
   - 한국어: (주)펜테크 / Paint Technology, 영문: PENTECH / PAINT TECHNOLOGY
   - 사이트 안의 다른 페이지에서 메인으로 올 때, 특정 위치(#)로 들어올 때,
     움직임 줄이기 설정일 때는 보여 주지 않음
   - <body> 바로 뒤에서 불러와야 메인 화면이 먼저 번쩍 보이지 않음 */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash) return;
  try {   // 펜테크 사이트(site/) 안 다른 페이지에서 왔으면 건너뜀
          // 새로 열기, 새로고침, 첫 주소(/)에서 넘어온 경우는 재생
    const root = new URL('../', document.currentScript.src).pathname;   // 예: /site/
    const page = p => p.replace(/index\.html$/, '');
    const ref = document.referrer && new URL(document.referrer);
    if (ref && ref.origin === location.origin && ref.pathname.startsWith(root) &&
        page(ref.pathname) !== page(location.pathname)) return;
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
  // 새로고침해도 맨 위에서 시작 (네비 로고가 히어로 위 흰색일 때 심볼과 같은 모양)
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);
  document.documentElement.classList.add('is-splash');
  document.body.prepend(el);

  // 심볼 움직임 (3.5초 중 비율 offset)
  //  - 0 ~ 0.62: Figma 값 그대로 (줌아웃 → 가운데 → 워드마크 옆 자리)
  //  - 0.62 ~ 0.93: 네비 로고 자리로 비행. 크기를 비율로 줄여(로그 보간) 끝에서 갑자기 작아지지 않게,
  //    부드러운 가속·감속으로 내려앉음. 배경은 그 도중(0.72~)부터 걷힘 (css/splash.css)
  const c = SW / 2 - SYM_W / 2;               // 심볼이 무대 가운데 오는 거리
  const T = (x, y, s) => `translate(${x}px, ${y}px) scale(${s})`;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const FLY_A = .62, FLY_B = .93, STEPS = 30;
  const frames = (ex, ey, es) => {
    const f = [
      { offset: 0, transform: T(c + 16, -12, 1.95) },
      { offset: .04857, transform: T(c + 8, -6, 1.8), easing: 'cubic-bezier(0.2, 0.75, 0.2, 1)' },
      { offset: .20857, transform: T(c, 0, 1.38) },
      { offset: .26857, transform: T(c, 0, 1.38), easing: 'ease-in-out' },
      { offset: .41714, transform: T(0, 0, 1) },
    ];
    for (let i = 0; i <= STEPS; i++) {
      const p = ease(i / STEPS);
      f.push({ offset: FLY_A + (FLY_B - FLY_A) * i / STEPS, transform: T(ex * p, ey * p, Math.pow(es, p)) });
    }
    f.push({ offset: 1, transform: T(ex, ey, es) });
    return f;
  };
  const sym = el.querySelector('.splash__sym');
  let anim = null;

  // 화면 크기에 맞춰 무대를 줄이고, 심볼이 내려앉을 헤더 로고 자리를 계산
  const fit = () => {
    const k = Math.min(1, (innerWidth - 48) / SW);
    st.setProperty('--k', k);
    const logo = document.querySelector('.nav img[src*="logo.svg"], header img[src*="logo.svg"]');
    const r = logo && logo.getBoundingClientRect();
    let ex = 0, ey = 0, es = 1;
    if (r && r.width) {
      // 심볼 중심의 화면 위치 (변형 전)
      const sx = innerWidth / 2 + (SYM_W / 2 - SW / 2) * k;
      const sy = innerHeight / 2 + (4.1 + SYM_H / 2 - 119.5 / 2) * k;
      ex = (r.left + r.width / 2 - sx) / k;
      ey = (r.top + r.height / 2 - sy) / k;
      es = r.width / (SYM_W * k);
    }
    if (anim) anim.effect.setKeyframes(frames(ex, ey, es));
    else anim = sym.animate(frames(ex, ey, es), { duration: 3500, fill: 'forwards' });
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
