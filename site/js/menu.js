/* 작은 화면 메뉴: 햄버거 버튼을 누르면 전체 메뉴가 화면을 덮고, 다시 누르거나 메뉴를 고르면 닫힘 */
(() => {
  const btn = document.querySelector('.nav__burger');
  if (!btn) return;
  const set = open => {
    document.body.classList.toggle('is-menu', open);
    btn.setAttribute('aria-expanded', open);
    const en = document.documentElement.lang === 'en';
    btn.setAttribute('aria-label', en ? (open ? 'Close menu' : 'Open menu') : (open ? '메뉴 닫기' : '메뉴 열기'));
  };
  btn.addEventListener('click', () => set(!document.body.classList.contains('is-menu')));
  document.querySelector('.nav__menu').addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  // 언어 버튼: 보던 섹션(#...)을 그대로 들고 다른 언어 페이지로
  document.querySelectorAll('a[data-lang]').forEach(a => a.addEventListener('click', () => { if (location.hash) a.href = a.href.split('#')[0] + location.hash; }));
  // 넓은 화면으로 돌아가면 닫아 둠
  matchMedia('(min-width: 1181px)').addEventListener('change', e => { if (e.matches) set(false); });
})();
