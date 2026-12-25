(() => {
  document.documentElement.classList.add('js');

  const mobileLayoutQuery = window.matchMedia('(max-width: 760px)');
  const isMobileLayout = mobileLayoutQuery.matches;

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
    mobileLayoutQuery.addEventListener?.('change', closeMenu);
  }


  // Keep the main navigation layered over the top story banners.
  const siteHeader = document.querySelector('.site-header');
  const storySequence = document.querySelector('.hero-story-sequence');
  if (siteHeader && storySequence && 'IntersectionObserver' in window) {
    const headerObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        siteHeader.classList.toggle('site-header--over-banner', entry.isIntersecting);
        const progressTrack = document.querySelector('.scroll-progress');
        if (progressTrack) progressTrack.classList.toggle('scroll-progress--on-dark', entry.isIntersecting);
      });
    }, { threshold: 0 });
    siteHeader.classList.add('site-header--over-banner');
    headerObserver.observe(storySequence);
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const deferredBackgrounds = document.querySelectorAll('[data-defer-background]');
  if ('IntersectionObserver' in window) {
    const backgroundObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('background-ready');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '600px 0px' });
    deferredBackgrounds.forEach(section => backgroundObserver.observe(section));
  } else {
    deferredBackgrounds.forEach(section => section.classList.add('background-ready'));
  }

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

  // Reveal each full-screen banner and its copy continuously as the user scrolls.
  const storyBanners = [...document.querySelectorAll('.story-banner')];
  if (storyBanners.length && !isMobileLayout) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let storyFrame = 0;

    const updateStoryProgress = () => {
      storyFrame = 0;
      const viewportHeight = Math.max(window.innerHeight, 1);

      storyBanners.forEach(banner => {
        const rect = banner.getBoundingClientRect();
        const progress = reducedMotion
          ? 1
          : Math.max(0, Math.min(1, (viewportHeight - rect.top) / viewportHeight));

        banner.style.setProperty('--story-progress', progress.toFixed(3));
        banner.style.setProperty('--story-reveal-bottom', ((1 - progress) * 100).toFixed(2) + '%');
        banner.style.setProperty('--story-image-scale', (1.08 - progress * 0.08).toFixed(3));

        const copy = banner.querySelector('.story-copy');
        if (!copy || reducedMotion) return;

        [...copy.children].forEach((item, index) => {
          const startAt = Math.min(index * 0.085, 0.55);
          const itemProgress = Math.max(0, Math.min(1, (progress - startAt) / 0.34));
          item.style.setProperty('--story-item-opacity', itemProgress.toFixed(3));
          item.style.setProperty('--story-item-y', `${((1 - itemProgress) * 22).toFixed(1)}px`);
        });
      });
    };

    const scheduleStoryProgress = () => {
      if (storyFrame) return;
      storyFrame = window.requestAnimationFrame(updateStoryProgress);
    };

    updateStoryProgress();
    window.addEventListener('scroll', scheduleStoryProgress, { passive: true });
    window.addEventListener('resize', scheduleStoryProgress, { passive: true });

    if ('IntersectionObserver' in window) {
      const storyObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => entry.target.classList.toggle('is-active', entry.isIntersecting));
      }, { threshold: 0.08 });
      storyBanners.forEach(banner => storyObserver.observe(banner));
    } else {
      storyBanners.forEach(banner => banner.classList.add('is-active'));
    }
  }

  // Site-wide scroll reveals: section content enters in a deliberate sequence.
  const revealGroups = [
    { selector: '.section-label', from: 'left' },
    { selector: '.manifesto-grid > *', stagger: true },
    { selector: '.platform-showcase > *', from: 'right' },
    { selector: '.panel-list .panel-item', stagger: true },
    { selector: '.intelligence-heading > *', stagger: true },
    { selector: '.intelligence-tabs .intel-tab', stagger: true },
    { selector: '.intel-detail', from: 'right' },
    { selector: '.accuracy-note' },
    { selector: '.field-copy', from: 'left' },
    { selector: '.field-context-card', stagger: true },
    { selector: '.field-note-card', from: 'right' },
    { selector: '.gallery-heading > *', stagger: true },
    { selector: '.gallery-card', stagger: true },
    { selector: '.india-grid > *', stagger: true },
    { selector: '.india-point', stagger: true },
    { selector: '.founder-grid > *', stagger: true },
    { selector: '.founder-approach-intro', from: 'left' },
    { selector: '.founder-timeline li', stagger: true },
    { selector: '.faq-grid > *', stagger: true },
    { selector: '.faq-list details', stagger: true },
    { selector: '.closing-content > *', stagger: true },
    { selector: '.footer-top > *', stagger: true },
    { selector: '.footer-bottom > *', stagger: true }
  ];

  const revealElements = new Set();
  revealGroups.forEach(group => {
    document.querySelectorAll(group.selector).forEach((element, index) => {
      if (element.closest('.hero-story-sequence')) return;
      if (revealElements.has(element)) return;
      revealElements.add(element);
      element.classList.add('reveal-item');
      if (group.from) element.dataset.revealFrom = group.from;
      if (group.stagger && !isMobileLayout) element.style.setProperty('--reveal-delay', `${Math.min(index, 5) * 85}ms`);
    });
  });

  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (isMobileLayout) {
    revealElements.forEach(element => element.classList.add('is-visible'));
  } else if ('IntersectionObserver' in window && !reduceMotionQuery.matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -7% 0px' });
    revealElements.forEach(element => revealObserver.observe(element));
  } else {
    revealElements.forEach(element => element.classList.add('is-visible'));
  }

  // One lightweight scroll loop drives page progress and image depth effects.

  // Google Flow cinematic clip: scroll progress scrubs its 10-second timeline.
  // The visual is conceptual; the four chapter descriptions remain the explanatory source.
  const farmExperience = document.getElementById('experience');
  const farmStage = document.getElementById('experience-stage');
  const farmCanvas = document.getElementById('experience-scroll-canvas');
  const farmVisual = farmStage?.querySelector('.experience-visual');
  const farmModeLabel = document.getElementById('field-playback-mode');
  const farmSteps = [...document.querySelectorAll('.experience-step')];
  const farmLabels = [...document.querySelectorAll('[data-scene-label]')];
  let farmContext;
  const farmFrameWidth = 480, farmFrameHeight = 270, farmColumns = 4;
  const farmFramesPerSheet = 20, farmFrameCount = 100, farmSheetCount = 5;
  const farmSheets = Array(farmSheetCount).fill(null);
  const farmRequested = new Set();
  let farmLastProgress = -1, farmProgress = 0, farmDrawn = -1;
  let farmWarm = false;
  const farmStaticMode = () => mobileLayoutQuery.matches || reduceMotionQuery.matches || navigator.connection?.saveData === true;

  const paintFarmFrame = () => {
    if (farmStaticMode() || !farmContext) return;
    const frame = Math.min(farmFrameCount - 1, Math.max(0, Math.round(farmProgress * (farmFrameCount - 1))));
    const sheetIndex = Math.floor(frame / farmFramesPerSheet);
    const sheet = farmSheets[sheetIndex];
    if (!sheet) { if (farmWarm) loadFarmSheet(sheetIndex, true); return; }
    if (frame === farmDrawn) return;
    const tile = frame % farmFramesPerSheet;
    const x = (tile % farmColumns) * farmFrameWidth;
    const y = Math.floor(tile / farmColumns) * farmFrameHeight;
    farmContext.drawImage(sheet, x, y, farmFrameWidth, farmFrameHeight, 0, 0, farmFrameWidth, farmFrameHeight);
    farmDrawn = frame;
    farmExperience?.classList.add('has-frames');
  };
  const loadFarmSheet = (index, priority = false) => {
    if (index < 0 || index >= farmSheetCount || farmRequested.has(index) || farmStaticMode() || !farmContext) return;
    farmRequested.add(index);
    const image = new Image();
    image.decoding = 'async';
    image.fetchPriority = priority ? 'high' : 'low';
    image.onload = () => {
      farmSheets[index] = image;
      paintFarmFrame();
    };
    image.onerror = () => {
      // Keep the original poster/last complete frame instead of showing a blank canvas.
      farmRequested.delete(index);
    };
    image.src = '/assets/field-scroll-' + String(index + 1).padStart(2, '0') + '.webp';
  };
  const warmFarmFrames = () => {
    if (farmWarm || farmStaticMode()) return;
    farmWarm = true;
    const first = Math.min(farmSheetCount - 1, Math.floor(Math.round(farmProgress * (farmFrameCount - 1)) / farmFramesPerSheet));
    loadFarmSheet(first, true);
    for (let index = 0; index < farmSheetCount; index++) if (index !== first) loadFarmSheet(index);
  };
  const updateFarmMode = () => {
    const still = farmStaticMode() || !farmContext;
    farmExperience?.classList.toggle('is-static', still);
    if (farmModeLabel) farmModeLabel.textContent = still ? 'FIELD PREVIEW' : 'SCROLL TO EXPLORE';
  };
  const updateFarmSceneProgress = () => {
    if (farmStaticMode() || !farmContext || !farmStage || !farmSteps.length || !farmVisual) return;
    const rect = farmStage.getBoundingClientRect();
    const visualRect = farmVisual.getBoundingClientRect();
    const pinTop = parseFloat(getComputedStyle(farmVisual).top) || 0;
    const travel = Math.max(1, rect.height - visualRect.height);
    const progress = Math.max(0, Math.min(1, (pinTop - rect.top) / travel));
    farmProgress = progress;
    if (!farmStaticMode() && rect.top < window.innerHeight + 600 && rect.bottom > -600) warmFarmFrames();
    if (Math.abs(progress - farmLastProgress) >= 0.0015) {
      farmLastProgress = progress;
      const activeIndex = Math.min(farmSteps.length - 1, Math.floor(Math.min(progress, 0.9999) * farmSteps.length));
      farmSteps.forEach((step, index) => {
        const active = index === activeIndex;
        step.classList.toggle('is-active', active);
        if (active) step.setAttribute('aria-current', 'step');
        else step.removeAttribute('aria-current');
      });
      farmLabels.forEach((label, index) => label.classList.toggle('is-active', index === activeIndex));
    }
    paintFarmFrame();
  };
  if (farmExperience && farmStage && farmCanvas && farmVisual) {
    const syncFarmMode = () => {
      if (!farmStaticMode()) farmContext ??= farmCanvas.getContext('2d');
      updateFarmMode();
      updateFarmSceneProgress();
    };
    syncFarmMode();
    mobileLayoutQuery.addEventListener?.('change', syncFarmMode);
    reduceMotionQuery.addEventListener?.('change', syncFarmMode);
  }

  // Scroll-led source explorer: the pinned panel follows the source chapter in view.
  const intelScrollQuery = window.matchMedia('(min-width: 761px)');
  if (intelScrollQuery.matches && 'IntersectionObserver' in window) {
    const intelStoryObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.target.classList.contains('intel-tab')) activateTab(entry.target);
      });
    }, { rootMargin: '-38% 0px -38% 0px', threshold: 0 });
    document.querySelectorAll('[data-intel-scroll-step]').forEach(tab => intelStoryObserver.observe(tab));
  }

  // Activate field, India-principle, founder and closing chapters at the reading line.
  const editorialSelectors = [
    ['.field-context-card', 'is-current'],
    ['.india-point', 'is-current'],
    ['.founder-timeline li', 'is-current'],
    ['.closing', 'is-current']
  ];
  if ('IntersectionObserver' in window && !reduceMotionQuery.matches) {
    editorialSelectors.forEach(([selector, className]) => {
      const nodes = [...document.querySelectorAll(selector)];
      if (!nodes.length) return;
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          if (selector === '.closing') {
            entry.target.classList.add(className);
          } else {
            nodes.forEach(node => node.classList.toggle(className, node === entry.target));
          }
        });
      }, { rootMargin: '-38% 0px -38% 0px', threshold: 0 });
      nodes.forEach(node => observer.observe(node));
    });
  } else {
    editorialSelectors.forEach(([selector, className]) => document.querySelectorAll(selector).forEach(node => node.classList.add(className)));
  }


  // Keep the image-side India chapter label in sync with the reading step.
  const indiaPoints = [...document.querySelectorAll('.india-point')];
  const indiaReadout = document.querySelector('.india-focus-readout');
  const indiaProgress = document.querySelector('.india-image-progress span');
  const indiaChapterNames = ['LOCAL CONTEXT','USEFUL DESIGN','EVIDENCE FIRST'];
  if (indiaPoints.length && 'IntersectionObserver' in window && !reduceMotionQuery.matches) {
    const indiaStoryObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const index = indiaPoints.indexOf(entry.target);
        indiaPoints.forEach((node, i) => node.classList.toggle('is-current', i === index));
        if (indiaReadout) indiaReadout.textContent = String(index + 1).padStart(2,'0') + ' / ' + indiaChapterNames[index];
        if (indiaProgress) indiaProgress.style.transform = 'scaleX(' + ((index + 1) / indiaPoints.length) + ')';
      });
    }, { rootMargin: '-38% 0px -38% 0px', threshold: 0 });
    indiaPoints.forEach(node => indiaStoryObserver.observe(node));
  }

  // Desktop gallery: vertical scroll advances a pinned horizontal image story.
  const galleryStory = document.querySelector('.gallery-story');
  const galleryPin = galleryStory?.querySelector('.gallery-pin');
  const galleryTrack = galleryStory?.querySelector('.gallery-grid');
  const galleryCounter = galleryStory?.querySelector('.gallery-counter');
  const galleryRailFill = galleryStory?.querySelector('.gallery-rail-track i');
  const setGalleryMode = () => {
    if (!galleryStory) return;
    const enabled = window.innerWidth > 760 && !reduceMotionQuery.matches;
    galleryStory.classList.toggle('is-horizontal', enabled);
    if (!enabled && galleryTrack) galleryTrack.style.removeProperty('transform');
  };
  const updateGalleryScroll = () => {
    if (!galleryStory || !galleryPin || !galleryTrack || !galleryStory.classList.contains('is-horizontal')) return;
    const rect = galleryStory.getBoundingClientRect();
    const travel = Math.max(1, galleryStory.offsetHeight - galleryPin.offsetHeight);
    const progress = Math.max(0, Math.min(1, (92 - rect.top) / travel));
    const maxShift = Math.max(0, galleryTrack.scrollWidth - galleryPin.clientWidth);
    galleryTrack.style.transform = 'translate3d(' + (-maxShift * progress) + 'px,0,0)';
    const count = Math.max(1, galleryTrack.querySelectorAll('.gallery-card').length);
    const active = Math.min(count, Math.floor(progress * count) + 1);
    if (galleryCounter) galleryCounter.textContent = String(active).padStart(2,'0') + ' / ' + String(count).padStart(2,'0');
    if (galleryRailFill) galleryRailFill.style.transform = 'scaleX(' + Math.max(.02,progress) + ')';
  };
  setGalleryMode();


  const progressFill = document.querySelector('.scroll-progress__fill');
  const parallaxNodes = (reduceMotionQuery.matches || isMobileLayout) ? [] : [
    ...document.querySelectorAll('.showcase-image img, .india-image img, .gallery-card img, .field-section-photo, .intel-panel--layer')
  ];
  parallaxNodes.forEach(node => node.classList.add('parallax-media'));

  let pageScrollFrame = 0;
  const updatePageScroll = () => {
    pageScrollFrame = 0;
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const pageProgress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    if (progressFill) progressFill.style.transform = `scaleX(${pageProgress.toFixed(4)})`;
    updateFarmSceneProgress();
    updateGalleryScroll();

    if (reduceMotionQuery.matches) return;
    const viewportHeight = Math.max(window.innerHeight, 1);
    parallaxNodes.forEach(node => {
      const rect = node.getBoundingClientRect();
      if (rect.bottom < -80 || rect.top > viewportHeight + 80) return;
      const travel = (rect.top + rect.height * 0.5 - viewportHeight * 0.5) / viewportHeight;
      const shift = Math.max(-22, Math.min(22, -travel * 22));
      node.style.setProperty('--scroll-shift', `${shift.toFixed(1)}px`);
    });
  };
  const schedulePageScroll = () => {
    if (mobileLayoutQuery.matches || pageScrollFrame) return;
    pageScrollFrame = window.requestAnimationFrame(updatePageScroll);
  };
  schedulePageScroll();
  window.addEventListener('scroll', schedulePageScroll, { passive: true });
  window.addEventListener('resize', () => { setGalleryMode(); schedulePageScroll(); }, { passive: true });

  const handleMotionPreference = event => {
    setGalleryMode();
    if (!event.matches) return;
    revealElements.forEach(element => element.classList.add('is-visible'));
    parallaxNodes.forEach(node => node.style.removeProperty('--scroll-shift'));
    if (progressFill) progressFill.style.transition = 'none';
  };
  if (reduceMotionQuery.addEventListener) reduceMotionQuery.addEventListener('change', handleMotionPreference);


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