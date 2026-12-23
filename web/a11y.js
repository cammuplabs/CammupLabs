/* Shared accessibility behaviour. Loaded after each page's own script. */
(function () {
  const $ = (s) => document.querySelector(s);
  const body = document.body;
  const menu = $('#mobile-menu');
  const burger = $('#hamburger');
  const langBtn = $('#lang-btn');

  const skip = document.createElement('a');
  skip.className = 'skip-link';
  skip.href = '#main';
  body.prepend(skip);

  function syncLang() {
    const kr = body.classList.contains('is-kr');
    document.documentElement.lang = kr ? 'ko' : 'en';
    skip.textContent = kr ? '본문 바로가기' : 'Skip to content';
    if (langBtn) langBtn.setAttribute('aria-label', kr ? 'KR, 영어로 전환 (EN)' : 'EN, switch to Korean (KR)');
    if (burger) burger.setAttribute('aria-label', kr ? '메뉴' : 'Menu');
    const close = $('#popup-close');
    if (close) close.setAttribute('aria-label', kr ? '닫기' : 'Close');
  }
  new MutationObserver(syncLang).observe(body, { attributes: true, attributeFilter: ['class'] });
  syncLang();

  document.querySelectorAll('.nav-links a.active').forEach((a) => a.setAttribute('aria-current', 'page'));

  if (menu && burger) {
    burger.setAttribute('aria-controls', 'mobile-menu');
    const syncMenu = () => burger.setAttribute('aria-expanded', String(menu.classList.contains('open')));
    new MutationObserver(syncMenu).observe(menu, { attributes: true, attributeFilter: ['class'] });
    syncMenu();
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !menu.classList.contains('open')) return;
      menu.classList.remove('open');
      burger.classList.remove('open');
      burger.focus();
    });
  }

  // Clickable cards that are not native buttons
  document.querySelectorAll('div[onclick].ct-card').forEach((el) => {
    el.setAttribute('role', 'button');
    el.tabIndex = 0;
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); }
    });
  });

  // Home page popup behaves as a modal dialog
  const overlay = $('#popup-overlay');
  if (overlay) {
    const panel = $('#popup-panel');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', 'popup-title');
    panel.tabIndex = -1;
    const behind = ['#nav', '#mobile-menu', '#main', '#site-footer'].map($).filter(Boolean);
    let opener = null;
    let wasOpen = false;
    document.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (chip) opener = chip;
    }, true);
    new MutationObserver(() => {
      const open = overlay.classList.contains('open') && !overlay.classList.contains('closing');
      if (open === wasOpen) return;
      wasOpen = open;
      behind.forEach((el) => { el.inert = open; });
      if (open) panel.focus();
      else if (opener) opener.focus();
    }).observe(overlay, { attributes: true, attributeFilter: ['class'] });
  }
})();
