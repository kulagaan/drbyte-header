// Extracted header scripts; safe when loaded after Tilda's DOMContentLoaded.
function onHeaderReady(fn){ if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn, {once:true}); else fn(); }
const HEADER_ASSET_BASE = new URL('.', document.currentScript.src).href;


onHeaderReady(function () {
  const header = document.getElementById('header');
  const logo = document.getElementById('header-logo');
  const leftDivider = document.getElementById('left-divider');
  const rightDivider = document.getElementById('right-divider');
  const menu = document.getElementById('header-menu');
  const menuStart = document.getElementById('menu-start');
  const menuEnd = document.getElementById('menu-end');
  const leftGroup = document.querySelector('.left-group');
  const rightGroup = document.querySelector('.right-group');
  const headerContent = document.querySelector('.header-content');
  const phoneSvg = document.getElementById('phone-svg');
  const spacer = document.querySelector('.spacer');
  const logoWrap = document.querySelector('.logo-wrap');
  const dropdown = document.getElementById('services-dropdown');
  const trigger = dropdown ? dropdown.querySelector('.menu-trigger') : null;
  const panel = document.getElementById('services-panel');

  if (!header || !logo) return;

  const LIGHT_LOGO = HEADER_ASSET_BASE + 'assets/logo-1.png';
  const DARK_LOGO = HEADER_ASSET_BASE + 'assets/logo-2.png';
  let lastScrollY = window.scrollY;
  let rafId = null;

  function collectThemeSections() {
    const sections = [];
    const add = (node) => {
      if (node && !sections.includes(node)) sections.push(node);
    };

    const tildaSections = [];
    const addTilda = (node) => {
      if (node && !tildaSections.includes(node)) tildaSections.push(node);
    };

    document.querySelectorAll('.t-rec.uc-header-dark, .t-rec.uc-header-light, .t-rec[data-header-theme]').forEach(addTilda);

    document.querySelectorAll('.uc-header-dark, .uc-header-light, [data-header-theme]').forEach((el) => {
      addTilda(el.closest('.t-rec') || el);
    });

    if (tildaSections.length) {
      tildaSections.forEach(add);
      return sections;
    }

    document.querySelectorAll('.screen').forEach(add);
    return sections;
  }

  function getTheme(section) {
    if (!section) return 'light';

    if (section.dataset && section.dataset.headerTheme) {
      return section.dataset.headerTheme === 'dark' ? 'dark' : 'light';
    }

    if (section.classList.contains('uc-header-dark') || section.classList.contains('dark')) return 'dark';
    if (section.classList.contains('uc-header-light') || section.classList.contains('light')) return 'light';

    const darkMarker = section.querySelector('[data-header-theme="dark"], .uc-header-dark, .screen.dark');
    if (darkMarker) return 'dark';

    return 'light';
  }

  function getRelevantSection(sections) {
    if (!sections.length) return null;

    const scrollingDown = window.scrollY >= lastScrollY;
    const probeY = scrollingDown ? 112 : 1;

    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom > probeY) return section;
    }

    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      if (rect.top > probeY) return section;
    }

    return sections[sections.length - 1];
  }

  function setState(state) {
    header.classList.remove('state-top-light', 'state-top-dark', 'state-scrolled-light', 'state-scrolled-dark');
    header.classList.add(state);
  }

  const TABLET_LIGHT_LOGO = HEADER_ASSET_BASE + 'assets/logo-3.png';
  const TABLET_DARK_LOGO = HEADER_ASSET_BASE + 'assets/logo-4.png';

  function updateLogo(theme) {
    const isTablet640 = window.innerWidth >= 360 && window.innerWidth <= 959;
    const src = isTablet640
      ? (theme === 'dark' ? TABLET_DARK_LOGO : TABLET_LIGHT_LOGO)
      : (theme === 'dark' ? DARK_LOGO : LIGHT_LOGO);
    if (src && logo.getAttribute('src') !== src) {
      logo.setAttribute('src', src);
    }
  }

  function updateTheme() {
    const sections = collectThemeSections();
    if (!sections.length) return;

    const scrolled = window.scrollY > 10;
    const theme = scrolled ? getTheme(getRelevantSection(sections)) : getTheme(sections[0]);

    setState(theme === 'dark'
      ? (scrolled ? 'state-scrolled-dark' : 'state-top-dark')
      : (scrolled ? 'state-scrolled-light' : 'state-top-light'));

    updateLogo(theme);

    if (spacer) {
      spacer.style.backgroundColor = theme === 'dark' ? '#1E0E50' : '#FAF9FE';
    }
  }

  function placeDividers() {
    if (!leftDivider || !rightDivider || !menuStart || !menuEnd || !leftGroup || !rightGroup || !phoneSvg) return;

    const logoRect = logo.getBoundingClientRect();
    const startRect = menuStart.getBoundingClientRect();
    const endRect = menuEnd.getBoundingClientRect();
    const phoneRect = phoneSvg.getBoundingClientRect();
    const leftGroupRect = leftGroup.getBoundingClientRect();
    const rightGroupRect = rightGroup.getBoundingClientRect();

    leftDivider.style.left = ((logoRect.right + startRect.left) / 2 - leftGroupRect.left) + 'px';
    rightDivider.style.left = ((endRect.right + phoneRect.left) / 2 - rightGroupRect.left) + 'px';
  }

  function centerMenuExactly() {
    if (!menu || !headerContent || !phoneSvg) return;

    const headerRect = headerContent.getBoundingClientRect();
    const logoRect = logo.getBoundingClientRect();
    const phoneRect = phoneSvg.getBoundingClientRect();
    const centerX = (logoRect.right + phoneRect.left) / 2;

    menu.style.position = 'absolute';
    menu.style.left = (centerX - headerRect.left - 5) + 'px';
    menu.style.top = '50%';
    menu.style.transform = 'translate(-50%, -50%)';
  }

  function refreshLayout() {
    placeDividers();
    centerMenuExactly();
    updateTheme();
  }

  function requestRefresh() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(refreshLayout);
  }

  if (dropdown && trigger && panel) {
    function openDropdown() {
      dropdown.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
    }

    function closeDropdown() {
      dropdown.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
    }

    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      dropdown.classList.contains('is-open') ? closeDropdown() : openDropdown();
    });

    trigger.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        dropdown.classList.contains('is-open') ? closeDropdown() : openDropdown();
      }
      if (e.key === 'Escape') {
        closeDropdown();
        trigger.blur();
      }
    });

    panel.addEventListener('click', function (e) {
      e.stopPropagation();
    });

    document.addEventListener('click', function (e) {
      if (!dropdown.contains(e.target)) closeDropdown();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeDropdown();
    });
  }

  if (logoWrap) {
    logoWrap.addEventListener('click', function (e) {
      e.preventDefault();
      window.location.href = 'http://dr.byte.tilda.ws/main';
    });
  }

  refreshLayout();
  setTimeout(refreshLayout, 80);
  window.addEventListener('resize', requestRefresh);
  window.addEventListener('load', requestRefresh);
  window.addEventListener('scroll', function () {
    updateTheme();
    lastScrollY = window.scrollY;
  }, { passive: true });

  const observer = new MutationObserver(requestRefresh);
  observer.observe(document.body, { childList: true, subtree: true, attributes: true });
});

      const tabletServicesBack = document.getElementById('tablet-services-back');
      if (tabletServicesBack) {
        tabletServicesBack.addEventListener('click', function(){
          document.querySelector('.tablet-menu-panel').classList.remove('services-open');
        });
      }


onHeaderReady(function(){
  const header = document.getElementById('header');
  const burger = document.getElementById('tablet-burger');
  const panel = document.getElementById('tablet-menu');
  const closeBtn = document.getElementById('tablet-menu-close');
  const servicesLink = document.getElementById('tablet-services-link');
  let closeTimer = null;
  if(!header || !burger || !panel || !closeBtn || !servicesLink) return;
  function isTabletRange(){ return window.innerWidth >= 360 && window.innerWidth <= 959; }
  function finishClose(){
    header.classList.remove('tablet-menu-closing');
    panel.classList.remove('menu-closing');
    panel.classList.remove('services-open');
    burger.setAttribute('aria-expanded','false');
    panel.setAttribute('aria-hidden','true');
  }
  function closeTabletMenu(immediate){
    clearTimeout(closeTimer);
    if(immediate){
      header.classList.remove('tablet-menu-open');
      finishClose();
      return;
    }
    header.classList.add('tablet-menu-closing');
    panel.classList.add('menu-closing');
    header.classList.remove('tablet-menu-open');
    closeTimer = setTimeout(finishClose, 180);
  }
  function openTabletMenu(){
    clearTimeout(closeTimer);
    header.classList.remove('tablet-menu-closing');
    panel.classList.remove('menu-closing');
    header.classList.add('tablet-menu-open');
    burger.setAttribute('aria-expanded','true');
    panel.setAttribute('aria-hidden','false');
  }
  burger.addEventListener('click', function(e){
    e.preventDefault();
    if(!isTabletRange()) return;
    header.classList.contains('tablet-menu-open') ? closeTabletMenu(false) : openTabletMenu();
  });
  closeBtn.addEventListener('click', function(e){ e.preventDefault(); closeTabletMenu(false); });
  servicesLink.addEventListener('click', function(e){ e.preventDefault(); panel.classList.toggle('services-open'); });
  window.addEventListener('resize', function(){ if(!isTabletRange()) closeTabletMenu(true); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeTabletMenu(false); });
});


onHeaderReady(function(){
  var header = document.getElementById('header');
  if (!header) return;

  function startHeaderIntro(){
    requestAnimationFrame(function(){
      requestAnimationFrame(function(){
        header.classList.add('header-intro-in');
      });
    });
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(startHeaderIntro).catch(startHeaderIntro);
  } else {
    startHeaderIntro();
  }
});
