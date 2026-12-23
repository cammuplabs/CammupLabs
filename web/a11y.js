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

  const titles = {
    'index.html': '더 많은 말보다, 더 깊은 대화를', 'about.html': '회사소개', 'vision.html': '비전',
    'products.html': '제품', 'contact.html': '문의하기',
  };
  const page = location.pathname.split('/').pop() || 'index.html';
  const enTitle = document.title;
  const krTitle = titles[page] && (page === 'index.html' ? 'CAMMUPLABS — ' + titles[page] : titles[page] + ' — CAMMUPLABS');

  function syncLang() {
    const kr = body.classList.contains('is-kr');
    document.documentElement.lang = kr ? 'ko' : 'en';
    document.title = kr && krTitle ? krTitle : enTitle;
    skip.textContent = kr ? '본문 바로가기' : 'Skip to content';
    if (langBtn) langBtn.setAttribute('aria-label', kr ? 'KR, 영어로 전환 (EN)' : 'EN, switch to Korean (KR)');
    if (burger) burger.setAttribute('aria-label', kr ? '메뉴' : 'Menu');
    const close = $('#popup-close');
    if (close) close.setAttribute('aria-label', kr ? '닫기' : 'Close');
  }
  new MutationObserver(syncLang).observe(body, { attributes: true, attributeFilter: ['class'] });
  syncLang();

  // Keep the page in step with the saved choice: first visit follows the browser,
  // and Back/Forward or another tab may have changed it since this page loaded.
  function applySaved() {
    const saved = localStorage.getItem('lang') || (navigator.language.startsWith('ko') ? 'kr' : 'en');
    if ((saved === 'kr') !== body.classList.contains('is-kr')) window.toggleLang();
  }
  applySaved();
  window.addEventListener('pageshow', applySaved);
  window.addEventListener('storage', applySaved);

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
