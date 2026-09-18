/* Younes Bouskour — portfolio interactions (no dependencies).
   Everything here is progressive enhancement: the page is fully usable without it. */
(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Theme toggle ---------------------------------------------------------- */
  var themeBtn = $('[data-theme-toggle]');
  var systemDark = window.matchMedia('(prefers-color-scheme: dark)');

  function activeTheme() {
    return root.getAttribute('data-theme') || (systemDark.matches ? 'dark' : 'light');
  }

  function syncThemeButton() {
    if (!themeBtn) return;
    var dark = activeTheme() === 'dark';
    themeBtn.setAttribute('aria-label', dark ? themeBtn.dataset.labelLight : themeBtn.dataset.labelDark);
    themeBtn.setAttribute('title', themeBtn.getAttribute('aria-label'));
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = activeTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) { /* ignore */ }
      syncThemeButton();
    });
    systemDark.addEventListener('change', syncThemeButton);
    syncThemeButton();
  }

  /* Mobile navigation ----------------------------------------------------- */
  var navToggle = $('[data-nav-toggle]');
  var nav = $('#site-nav');
  var desktop = window.matchMedia('(min-width: 940px)');

  function setNav(open) {
    if (!navToggle) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? navToggle.dataset.labelClose : navToggle.dataset.labelOpen);
    root.classList.toggle('nav-open', open);
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      setNav(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && root.classList.contains('nav-open')) {
        setNav(false);
        navToggle.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (root.classList.contains('nav-open') && !e.target.closest('.site-header')) setNav(false);
    });
    desktop.addEventListener('change', function (e) { if (e.matches) setNav(false); });
  }

  /* Header border once the page scrolls ----------------------------------- */
  var header = $('.site-header');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Highlight the section currently in view ------------------------------- */
  var navLinks = $$('.nav-list a[href^="#"]');
  if ('IntersectionObserver' in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
        var link = byId[entry.target.id];
        if (link) link.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    // The hero has no nav link: observing it clears the highlight at the top of the page.
    var hero = document.getElementById('top');
    if (hero) spy.observe(hero);
    Object.keys(byId).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) spy.observe(section);
    });
  }

  /* Reveal on scroll (below-the-fold blocks only) ------------------------- */
  var revealEls = $$('.reveal');
  if (!reducedMotion && 'IntersectionObserver' in window) {
    var revealer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    revealEls.forEach(function (el) { revealer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* Copy e-mail address --------------------------------------------------- */
  var liveRegion = $('#live-status');

  function announce(message) {
    if (!liveRegion) return;
    liveRegion.textContent = '';
    window.setTimeout(function () { liveRegion.textContent = message; }, 30);
  }

  function legacyCopy(text) {
    var field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.className = 'sr-only';
    document.body.appendChild(field);
    field.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    field.remove();
    return ok;
  }

  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.dataset.copy;
      var done = function (ok) {
        announce(ok ? btn.dataset.copiedLabel : btn.dataset.failedLabel);
        if (!ok) return;
        btn.classList.add('is-copied');
        window.setTimeout(function () { btn.classList.remove('is-copied'); }, 2000);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy(text)); });
      } else {
        done(legacyCopy(text));
      }
    });
  });

  /* Screenshot lightbox --------------------------------------------------- */
  var lightbox = $('#lightbox');
  var shots = $$('[data-lightbox]');

  if (lightbox && typeof lightbox.showModal === 'function' && shots.length) {
    var img = $('.lightbox__img', lightbox);
    var caption = $('.lightbox__caption', lightbox);
    var count = $('.lightbox__count', lightbox);
    var current = 0;
    var opener = null;

    var show = function (index) {
      current = (index + shots.length) % shots.length;
      var link = shots[current];
      img.src = link.getAttribute('href');
      img.alt = link.dataset.caption;
      caption.textContent = link.dataset.caption;
      count.textContent = (current + 1) + ' / ' + shots.length;
    };

    shots.forEach(function (link, index) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        opener = link;
        show(index);
        lightbox.showModal();
      });
    });

    $('[data-lightbox-prev]', lightbox).addEventListener('click', function () { show(current - 1); });
    $('[data-lightbox-next]', lightbox).addEventListener('click', function () { show(current + 1); });
    $('[data-lightbox-close]', lightbox).addEventListener('click', function () { lightbox.close(); });

    lightbox.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); }
      // Native dialogs close on Escape, but not in every embedded browser: close explicitly.
      if (e.key === 'Escape') { e.preventDefault(); lightbox.close(); }
    });

    // A click on the backdrop (outside the dialog's content) closes it.
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) lightbox.close();
    });

    lightbox.addEventListener('close', function () {
      if (opener) opener.focus();
    });
  }

  /* ======================================================================
     Signature effects. All decorative: skipped when the visitor prefers
     reduced motion, and pointer effects need a mouse or trackpad.
     ====================================================================== */
  var motionOK = !reducedMotion;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Pause control (WCAG 2.2.2): freezes CSS animations, marquee and rotator */
  var paused = false;
  try { paused = localStorage.getItem('motion') === 'paused'; } catch (e) { /* ignore */ }
  var motionBtn = $('[data-motion-toggle]');

  function applyPaused() {
    root.classList.toggle('motion-paused', paused);
    if (!motionBtn) return;
    motionBtn.setAttribute('aria-label', paused ? motionBtn.dataset.labelPlay : motionBtn.dataset.labelPause);
    $('.motion-toggle__text', motionBtn).textContent = paused ? motionBtn.dataset.textPlay : motionBtn.dataset.textPause;
  }

  if (motionBtn && motionOK) {
    motionBtn.hidden = false;
    motionBtn.addEventListener('click', function () {
      paused = !paused;
      try { localStorage.setItem('motion', paused ? 'paused' : 'running'); } catch (e) { /* ignore */ }
      applyPaused();
    });
    applyPaused();
  }

  /* Reading progress bar under the header */
  var progressBar = $('.scroll-progress');
  if (progressBar) {
    var progressQueued = false;
    var updateProgress = function () {
      progressQueued = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.setProperty('--progress', max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : '0');
    };
    window.addEventListener('scroll', function () {
      if (progressQueued) return;
      progressQueued = true;
      window.requestAnimationFrame(updateProgress);
    }, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
  }

  if (!motionOK) return;

  /* Rotating specialty in the hero title (two full cycles, then it rests) */
  var rotator = $('.rotator');
  if (rotator) {
    var words = (rotator.dataset.words || '').split('|').filter(Boolean);
    if (words.length > 1) {
      rotator.textContent = '';
      var wordEls = words.map(function (word, i) {
        var span = document.createElement('span');
        span.className = 'rotator__word' + (i === 0 ? ' is-active' : '');
        span.textContent = word;
        rotator.appendChild(span);
        return span;
      });
      rotator.classList.add('is-ready');
      var wordIndex = 0;
      var cycles = 0;
      var rotation = window.setInterval(function () {
        if (paused || document.hidden) return;
        var previous = wordEls[wordIndex];
        wordIndex = (wordIndex + 1) % wordEls.length;
        previous.classList.remove('is-active');
        previous.classList.add('is-leaving');
        window.setTimeout(function () { previous.classList.remove('is-leaving'); }, 650);
        wordEls[wordIndex].classList.add('is-active');
        if (wordIndex === 0 && ++cycles >= 2) window.clearInterval(rotation);
      }, 2600);
    }
  }

  /* Technology marquee: duplicate the list once for a seamless loop */
  var marquee = $('[data-marquee]');
  if (marquee) {
    var track = $('.marquee__track', marquee);
    Array.prototype.slice.call(track.children).forEach(function (item) {
      var clone = item.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });
    marquee.classList.add('is-running');
  }

  /* Section titles: wrap each word so it can rise into place.
     Split on regular spaces only, so "junior&nbsp;?" stays together. */
  $$('.section-title').forEach(function (title) {
    var titleWords = title.textContent.trim().split(/[ \t\n\r]+/);
    title.textContent = '';
    titleWords.forEach(function (word, i) {
      var outer = document.createElement('span');
      var inner = document.createElement('span');
      outer.className = 'w';
      inner.textContent = word;
      inner.style.setProperty('--i', i);
      outer.appendChild(inner);
      title.appendChild(outer);
      if (i < titleWords.length - 1) title.appendChild(document.createTextNode(' '));
    });
  });

  /* Code card lines appear one by one */
  $$('.code-card .ln').forEach(function (line, i) { line.style.setProperty('--i', i); });

  /* Project figures count up the first time they are seen */
  var counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    var numberFormat = new Intl.NumberFormat(root.lang || 'fr');
    var counterObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        obs.unobserve(entry.target);
        var el = entry.target;
        var target = Number(el.dataset.count);
        var suffix = el.dataset.suffix || '';
        var finalText = el.textContent;
        var start = null;
        var step = function (now) {
          if (start === null) start = now;
          var t = Math.min(1, (now - start) / 1400);
          el.textContent = numberFormat.format(Math.round(target * (1 - Math.pow(1 - t, 3)))) + suffix;
          if (t < 1) window.requestAnimationFrame(step);
          else el.textContent = finalText;
        };
        window.requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { counterObserver.observe(el); });
  }

  if (!finePointer) return;

  /* Cursor spotlight on cards and in the hero */
  $$('.card, .strength, .skill-group, .stack-main, .contact-list, .feature').forEach(function (el) {
    el.classList.add('spotlight');
  });
  var hero = $('.hero');
  var pointerFrame = null;
  var lastPointer = null;

  document.addEventListener('pointermove', function (e) {
    lastPointer = e;
    if (pointerFrame) return;
    pointerFrame = window.requestAnimationFrame(function () {
      pointerFrame = null;
      var target = lastPointer.target;
      if (!target || !target.closest) return;
      var card = target.closest('.spotlight');
      if (card) {
        var box = card.getBoundingClientRect();
        card.style.setProperty('--mx', (lastPointer.clientX - box.left) + 'px');
        card.style.setProperty('--my', (lastPointer.clientY - box.top) + 'px');
      }
      if (hero && target.closest('.hero')) {
        var heroBox = hero.getBoundingClientRect();
        hero.style.setProperty('--hx', (lastPointer.clientX - heroBox.left) + 'px');
        hero.style.setProperty('--hy', (lastPointer.clientY - heroBox.top) + 'px');
      }
    });
  }, { passive: true });

  if (hero) {
    hero.addEventListener('pointerenter', function () { hero.classList.add('is-pointer'); });
    hero.addEventListener('pointerleave', function () { hero.classList.remove('is-pointer'); });
  }

  /* Gentle 3D tilt on the project screenshot */
  $$('.shot').forEach(function (shot) {
    shot.classList.add('tilt');
    shot.addEventListener('pointermove', function (e) {
      var box = shot.getBoundingClientRect();
      var x = (e.clientX - box.left) / box.width - 0.5;
      var y = (e.clientY - box.top) / box.height - 0.5;
      shot.classList.add('is-tilting');
      shot.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
      shot.style.setProperty('--rx', (-y * 5).toFixed(2) + 'deg');
    });
    shot.addEventListener('pointerleave', function () {
      shot.classList.remove('is-tilting');
      shot.style.setProperty('--rx', '0deg');
      shot.style.setProperty('--ry', '0deg');
    });
  });
})();
