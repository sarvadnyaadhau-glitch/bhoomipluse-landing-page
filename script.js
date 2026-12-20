(() => {
  document.documentElement.classList.add('js');

  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.primary-nav');
  const closeMenu = () => {
    if (!toggle || !nav) return;
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
  };

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeMenu();
    });
    document.addEventListener('click', event => {
      if (nav.classList.contains('open') && !nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 760) closeMenu();
    }, { passive: true });
  }


  // Keep the main navigation layered over the top story banners.
  const siteHeader = document.querySelector('.site-header');
  const storySequence = document.querySelector('.hero-story-sequence');
  if (siteHeader && storySequence && 'IntersectionObserver' in window) {
    const headerObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        siteHeader.classList.toggle('site-header--over-banner', entry.isIntersecting);
      });
    }, { threshold: 0 });
    siteHeader.classList.add('site-header--over-banner');
    headerObserver.observe(storySequence);
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Accessible interactive explainer: this is product education, not live farm data.
  const tabs = [...document.querySelectorAll('.intel-tab')];
  const panels = [...document.querySelectorAll('.intel-panel')];
  const layerNumber = document.getElementById('layer-number');

  const activateTab = (tab, moveFocus = false) => {
    const key = tab.dataset.panel;
    tabs.forEach(item => {
      const active = item === tab;
      item.classList.toggle('active', active);
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
    });
    panels.forEach(panel => {
      const active = panel.id === `panel-${key}`;
      panel.hidden = !active;
      panel.classList.toggle('active', active);
    });
    if (layerNumber) layerNumber.textContent = String(tabs.indexOf(tab) + 1).padStart(2, '0');
    if (moveFocus) tab.focus();
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', event => {
      let next = index;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      activateTab(tabs[next], true);
    });
  });

  // Scroll-led story banners: gently reveal each scene as it enters the viewport.
  const storyBanners = [...document.querySelectorAll('.story-banner')];
  if ('IntersectionObserver' in window && storyBanners.length) {
    const storyObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.target.classList.toggle('is-active', entry.isIntersecting));
    }, { threshold: 0.42 });
    storyBanners.forEach((banner, index) => {
      if (index === 0) banner.classList.add('is-active');
      storyObserver.observe(banner);
    });
  } else {
    storyBanners.forEach(banner => banner.classList.add('is-active'));
  }

  const revealTargets = document.querySelectorAll(
    '.section-label,.manifesto-grid,.platform-showcase,.intelligence-heading,' +
    '.intelligence-layout,.accuracy-note,.field-copy,.field-note-card,.india-grid,' +
    '.founder-grid,.faq-grid,.closing-content'
  );
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        currentObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });

    revealTargets.forEach((element, index) => {
      element.classList.add('reveal-item');
      element.style.setProperty('--reveal-delay', `${(index % 3) * 75}ms`);
      observer.observe(element);
    });
  }

  const navLinks = [...document.querySelectorAll('.primary-nav a[href^="#"]')];
  const sections = navLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && navLinks.length && sections.length) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    sections.forEach(section => sectionObserver.observe(section));
  }
})();