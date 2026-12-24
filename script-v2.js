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
        const progressTrack = document.querySelector('.scroll-progress');
        if (progressTrack) progressTrack.classList.toggle('scroll-progress--on-dark', entry.isIntersecting);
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
  const farmVideo = document.getElementById('experience-video');
  const farmVisual = farmStage?.querySelector('.experience-visual');
  const farmPlayButton = document.getElementById('field-video-play');
  const farmModeLabel = document.getElementById('field-playback-mode');
  const farmSteps = [...document.querySelectorAll('.experience-step')];
  const farmLabels = [...document.querySelectorAll('[data-scene-label]')];
  let farmLastProgress = -1;
  let farmVideoProgress = 0;
  let farmVideoRequested = false;
  let farmVisible = false;
  const farmSaveData = navigator.connection?.saveData === true;
  const farmStaticMode = () => reduceMotionQuery.matches || farmSaveData;
  const farmMobileMode = () => mobileLayoutQuery.matches;
  const updateFarmMode = () => {
    if (farmModeLabel) farmModeLabel.textContent = farmStaticMode() ? 'FIELD PREVIEW' : farmMobileMode() ? '10 SEC · VIDEO' : 'SCROLL-SCRUBBED · 10 SEC';
    farmExperience?.classList.toggle('is-static', farmStaticMode());
  };
  const updateFarmLabels = progress => {
    const activeIndex = Math.min(farmLabels.length - 1, Math.floor(Math.min(progress, 0.9999) * farmLabels.length));
    farmLabels.forEach((label, index) => label.classList.toggle('is-active', index === activeIndex));
  };

  const syncFieldVideo = progress => {
    farmVideoProgress = Math.max(0, Math.min(1, progress));
    if (!farmVideo || farmStaticMode() || farmMobileMode() || farmVideo.readyState < 1 || !Number.isFinite(farmVideo.duration) || farmVideo.duration <= 0 || farmVideo.seeking) return;
    const targetTime = Math.min(farmVideo.duration - 0.035, farmVideoProgress * farmVideo.duration);
    if (Math.abs(farmVideo.currentTime - targetTime) > 0.075) {
      try { farmVideo.currentTime = Math.max(0, targetTime); } catch (_) {}
    }
  };

  const updateFarmSceneProgress = () => {
    if (!farmStage || !farmSteps.length) return;
    const rect = farmStage.getBoundingClientRect();
    const range = Math.max(1, rect.height - window.innerHeight * 0.48);
    const progress = Math.max(0, Math.min(1, (window.innerHeight * 0.55 - rect.top) / range));
    if (Math.abs(progress - farmLastProgress) < 0.0015) return;
    farmLastProgress = progress;
    const activeIndex = Math.min(farmSteps.length - 1, Math.floor(Math.min(progress, 0.9999) * farmSteps.length));
    farmSteps.forEach((step, index) => {
      const active = index === activeIndex;
      step.classList.toggle('is-active', active);
      if (active) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
    });
    if (!farmMobileMode() && !farmStaticMode()) updateFarmLabels(progress);
    syncFieldVideo(progress);
  };

  const playFieldVideo = () => {
    if (!farmVideo || !farmVisible || !farmMobileMode() || farmStaticMode() || document.hidden || !farmVideoRequested) return;
    farmVideo.muted = true;
    farmVideo.loop = true;
    if (!farmVideo.paused) return;
    farmVideo.play().then(() => { if (farmPlayButton) farmPlayButton.hidden = true; }).catch(() => {
      if (farmPlayButton && farmVisible && !farmStaticMode() && !farmVideo.error) farmPlayButton.hidden = false;
    });
  };
  const updateFarmPlayback = () => {
    updateFarmMode();
    if (!farmVideo) return;
    if (farmMobileMode() && !farmStaticMode() && farmVisible && !document.hidden) {
      startFieldVideo();
      playFieldVideo();
    } else {
      farmVideo.pause();
      if (farmPlayButton) farmPlayButton.hidden = true;
      if (!farmMobileMode() && !farmStaticMode()) {
        updateFarmLabels(farmVideoProgress);
        syncFieldVideo(farmVideoProgress);
      }
    }
  };

  const startFieldVideo = () => {
    if (farmVideoRequested || !farmVideo || farmStaticMode()) return;
    const streamUrl = farmVideo.dataset.streamSrc;
    if (!streamUrl) return;
    farmVideoRequested = true;
    farmVideo.preload = 'auto';
    farmVideo.muted = true;
    const showDecodedFrame = () => {
      farmExperience?.classList.add('has-video');
      farmExperience?.classList.remove('video-error');
      if (farmMobileMode()) playFieldVideo();
      else syncFieldVideo(farmVideoProgress);
    };
    farmVideo.addEventListener('loadedmetadata', () => syncFieldVideo(farmVideoProgress), { once: true });
    farmVideo.addEventListener('loadeddata', showDecodedFrame, { once: true });
    farmVideo.addEventListener('canplay', showDecodedFrame, { once: true });
    farmVideo.addEventListener('seeked', () => {
      if (!farmMobileMode() && !farmVideo.seeking && Math.abs((farmVideoProgress * farmVideo.duration) - farmVideo.currentTime) > 0.16) syncFieldVideo(farmVideoProgress);
    });
    farmVideo.addEventListener('timeupdate', () => {
      if (farmMobileMode() && Number.isFinite(farmVideo.duration) && farmVideo.duration > 0) updateFarmLabels(farmVideo.currentTime / farmVideo.duration);
    });
    farmVideo.addEventListener('error', () => {
      farmExperience?.classList.add('video-error');
      farmExperience?.classList.remove('has-video');
      if (farmPlayButton) farmPlayButton.hidden = true;
      console.warn('BHOOMIPLUSE field video could not be decoded; showing the field preview.', farmVideo.error?.code || 'unknown media error');
    }, { once: true });
    farmVideo.src = streamUrl;
    farmVideo.load();
    if (farmVideo.readyState >= 2) showDecodedFrame();
  };

  if (farmExperience && farmStage && farmVideo && farmVisual) {
    updateFarmMode();
    if ('IntersectionObserver' in window) {
      // Begin fetching well before visitors reach the field section.
      const farmLoader = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting) || farmStaticMode()) return;
        startFieldVideo();
        farmLoader.disconnect();
      }, { rootMargin: '2400px 0px' });
      farmLoader.observe(farmExperience);
      const farmVisibility = new IntersectionObserver(entries => {
        farmVisible = entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.2);
        updateFarmPlayback();
      }, { threshold: [0, 0.2] });
      farmVisibility.observe(farmVisual);
    } else {
      const checkFarmVisibility = () => {
        const rect = farmVisual.getBoundingClientRect();
        farmVisible = rect.bottom > 0 && rect.top < window.innerHeight;
        updateFarmPlayback();
      };
      window.addEventListener('scroll', checkFarmVisibility, { passive: true });
      checkFarmVisibility();
    }
    // Warm the small MP4 during an idle opportunity, not before the initial page paint.
    const warmFieldVideo = () => {
      if ('requestIdleCallback' in window) window.requestIdleCallback(startFieldVideo, { timeout: 1800 });
      else window.setTimeout(startFieldVideo, 800);
    };
    if (document.readyState === 'complete') warmFieldVideo();
    else window.addEventListener('load', warmFieldVideo, { once: true });
    farmPlayButton?.addEventListener('click', playFieldVideo);
    document.addEventListener('visibilitychange', updateFarmPlayback);
    mobileLayoutQuery.addEventListener?.('change', updateFarmPlayback);
    reduceMotionQuery.addEventListener?.('change', updateFarmPlayback);
    updateFarmSceneProgress();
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
    ...document.querySelectorAll('.showcase-image > img, .india-image > img, .gallery-card > img, .field-section-photo, .intel-panel--layer')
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
    if (pageScrollFrame) return;
    pageScrollFrame = window.requestAnimationFrame(updatePageScroll);
  };
  updatePageScroll();
  window.addEventListener('scroll', schedulePageScroll, { passive: true });
  window.addEventListener('resize', schedulePageScroll, { passive: true });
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