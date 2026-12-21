const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------------------------------------
   Home hero carousel
   --------------------------------------------------------- */

function initHeroCarousel() {
  const root = document.querySelector('[data-hero-carousel]');
  if (!root) return;

  const slides = [...root.querySelectorAll('[data-hero-slide]')];
  const dots = [...root.querySelectorAll('[data-hero-dot]')];
  const pauseBtn = root.querySelector('[data-hero-pause]');
  if (slides.length < 2) return;

  const DELAY = 3000;

  let index = 0;
  let timer = 0;
  let paused = reduceMotion;

  const show = (next) => {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', active ? 'false' : 'true');
    });
    dots.forEach((dot, i) => {
      if (i === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    const active = slides[index];
    root.dataset.activeTone = active?.dataset.ui ?? 'light';
    root.dataset.activeToneSm = active?.dataset.uiSm ?? active?.dataset.ui ?? 'light';
  };

  const stop = () => {
    window.clearInterval(timer);
    timer = 0;
  };

  const paintPause = () => {
    if (!pauseBtn) return;
    pauseBtn.dataset.paused = String(paused);
    pauseBtn.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
  };

  const start = () => {
    stop();
    if (paused) return;
    timer = window.setInterval(() => show(index + 1), DELAY);
  };

  const setPaused = (value) => {
    paused = value;
    paintPause();
    if (paused) stop();
    else start();
  };

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      show(i);
      start();
    });
  });

  pauseBtn?.addEventListener('click', () => setPaused(!paused));

  root.addEventListener('focusin', stop);
  root.addEventListener('focusout', (event) => {
    if (!root.contains(event.relatedTarget)) start();
  });

  paintPause();
  show(0);
  start();
}

/* ---------------------------------------------------------
   Mega menu
   --------------------------------------------------------- */

function initMegaMenu() {
  const items = [...document.querySelectorAll('[data-nav-item]')];
  if (!items.length) return;

  let closeTimer;

  const panelFor = (name) => document.querySelector(`[data-nav-panel="${name}"]`);
  const triggerFor = (name) => document.querySelector(`[data-nav-trigger="${name}"]`);

  const closeAll = (except) => {
    items.forEach((item) => {
      const name = item.dataset.navItem;
      if (name === except) return;
      const panel = panelFor(name);
      const trigger = triggerFor(name);
      panel?.classList.remove('is-open');
      trigger?.setAttribute('aria-expanded', 'false');
    });
  };

  const open = (name) => {
    clearTimeout(closeTimer);
    closeAll(name);
    panelFor(name)?.classList.add('is-open');
    triggerFor(name)?.setAttribute('aria-expanded', 'true');
  };

  const scheduleClose = () => {
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => closeAll(), 160);
  };

  items.forEach((item) => {
    const name = item.dataset.navItem;
    const trigger = triggerFor(name);
    const panel = panelFor(name);
    if (!trigger || !panel) return;

    item.addEventListener('mouseenter', () => open(name));
    item.addEventListener('mouseleave', scheduleClose);
    panel.addEventListener('mouseenter', () => clearTimeout(closeTimer));
    panel.addEventListener('mouseleave', scheduleClose);

    trigger.addEventListener('click', () => {
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!isOpen));
      panel.classList.toggle('is-open', !isOpen);
      closeAll(isOpen ? name : undefined);
    });

    item.addEventListener('focusout', (event) => {
      if (!item.contains(event.relatedTarget) && !panel.contains(event.relatedTarget)) {
        scheduleClose();
      }
    });

    panel.addEventListener('focusout', (event) => {
      if (!item.contains(event.relatedTarget) && !panel.contains(event.relatedTarget)) {
        scheduleClose();
      }
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const openTrigger = document.querySelector('[data-nav-trigger][aria-expanded="true"]');
    if (openTrigger) {
      closeAll();
      openTrigger.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (!event.target.closest('[data-nav-item]') && !event.target.closest('[data-nav-panel]')) {
      closeAll();
    }
  });
}

/* ---------------------------------------------------------
   Mobile menu
   --------------------------------------------------------- */

function initMobileMenu() {
  const menu = document.querySelector('[data-mobile-menu]');
  const openBtn = document.querySelector('[data-menu-open]');
  const closeBtn = document.querySelector('[data-menu-close]');
  if (!menu || !openBtn || !closeBtn) return;

  const open = () => {
    menu.hidden = false;
    document.body.classList.add('is-locked');
    openBtn.setAttribute('aria-expanded', 'true');
    closeBtn.focus();
  };

  const close = () => {
    menu.hidden = true;
    document.body.classList.remove('is-locked');
    openBtn.setAttribute('aria-expanded', 'false');
    if (menu.contains(document.activeElement)) openBtn.focus();
  };

  openBtn.addEventListener('click', open);
  closeBtn.addEventListener('click', close);

  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) close();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) close();
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1024 && !menu.hidden) close();
  });
}

/* ---------------------------------------------------------
   Search dialog
   --------------------------------------------------------- */

function initSearch() {
  const dialog = document.getElementById('site-search');
  const openBtn = document.querySelector('[data-search-open]');
  const closeBtn = dialog?.querySelector('[data-search-close]');
  const input = dialog?.querySelector('[data-search-input]');
  const results = dialog?.querySelector('[data-search-results]');
  const indexEl = document.getElementById('search-index');
  if (!dialog || !openBtn || !input || !results || !indexEl) return;

  let index = [];
  try {
    index = JSON.parse(indexEl.textContent || '[]');
  } catch {
    index = [];
  }

  const normalise = (value) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const escapeHtml = (value) =>
    value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  const search = (query) => {
    const q = normalise(query.trim());
    if (!q) return [];
    const tokens = q.split(/\s+/).filter(Boolean);

    return index
      .map((entry) => {
        const title = normalise(entry.title);
        const body = normalise(`${entry.description} ${entry.keywords}`);
        let score = 0;
        tokens.forEach((token) => {
          if (title.startsWith(token)) score += 60;
          else if (title.includes(token)) score += 40;
          if (body.includes(token)) score += 12;
          if (entry.type.toLowerCase().includes(token)) score += 6;
        });
        if (title === q) score += 80;
        return { entry, score };
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((r) => r.entry);
  };

  const render = (items, query) => {
    if (!query.trim()) {
      results.innerHTML = '<p class="search-empty">Start typing to search across the firm.</p>';
      return;
    }
    if (!items.length) {
      results.innerHTML = `<p class="search-empty">No results for “${escapeHtml(query)}”. Try a practice area, a name, or a topic.</p>`;
      return;
    }
    results.innerHTML =
      items
        .map(
          (item) => `
        <a class="search-result" href="${item.href}">
          <span class="search-result__type">${escapeHtml(item.type)}</span>
          <span>
            <span class="search-result__title">${escapeHtml(item.title)}</span>
            <span class="search-result__desc">${escapeHtml(item.description || '')}</span>
          </span>
          <span aria-hidden="true">↗</span>
        </a>`
        )
        .join('') +
      `<div class="search-hint"><span>${items.length} result${items.length === 1 ? '' : 's'}</span><span>↑ ↓ to navigate</span><span>Esc to close</span></div>`;
  };

  let timer;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => render(search(input.value), input.value), 90);
  });

  input.addEventListener('keydown', (event) => {
    const links = [...results.querySelectorAll('a.search-result')];
    if (!links.length) return;
    const current = links.indexOf(document.activeElement);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      links[Math.min(current + 1, links.length - 1)].focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (current <= 0) input.focus();
      else links[current - 1].focus();
    }
  });

  const open = () => {
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    document.body.classList.add('is-locked');
    requestAnimationFrame(() => input.focus());
  };

  const close = () => {
    if (dialog.open && typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    document.body.classList.remove('is-locked');
    openBtn.focus();
  };

  openBtn.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  });
  dialog.addEventListener('close', () => document.body.classList.remove('is-locked'));

  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      open();
    }
  });
}

/* ---------------------------------------------------------
   Reveal on scroll
   --------------------------------------------------------- */

function initReveal() {
  const nodes = [...document.querySelectorAll('[data-reveal]')];
  if (!nodes.length) return;

  if (reduceMotion || !('IntersectionObserver' in window)) {
    nodes.forEach((node) => node.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.08 }
  );

  nodes.forEach((node) => {
    if (!node.style.getPropertyValue('--reveal-delay')) {
      const group = node.closest('[data-reveal-group]');
      if (group) {
        const siblings = [...group.querySelectorAll('[data-reveal]')];
        const index = siblings.indexOf(node);
        if (index > 0) node.style.setProperty('--reveal-delay', `${Math.min(index * 70, 420)}ms`);
      }
    }
    observer.observe(node);
  });
}

/* ---------------------------------------------------------
   Testimonials
   --------------------------------------------------------- */

function initTestimonials() {
  const wrap = document.querySelector('[data-testimonials]');
  if (!wrap) return;
  const tabs = [...wrap.querySelectorAll('[data-testimonial-tab]')];
  const panels = [...wrap.querySelectorAll('[data-testimonial-panel]')];
  if (!tabs.length) return;

  const select = (index) => {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
    });
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      const next = event.key === 'ArrowDown' ? (i + 1) % tabs.length : (i - 1 + tabs.length) % tabs.length;
      tabs[next].focus();
      select(next);
    });
  });

  select(0);
}

/* ---------------------------------------------------------
   Filtering (people + insights)
   --------------------------------------------------------- */

function initFilters() {
  const roots = [...document.querySelectorAll('[data-filter-root]')];
  roots.forEach((root) => {
    const buttons = [...root.querySelectorAll('[data-filter]')];
    const input = root.querySelector('[data-filter-input]');
    const cards = [...root.querySelectorAll('[data-filter-item]')];
    const count = root.querySelector('[data-filter-count]');
    const empty = root.querySelector('[data-filter-empty]');
    const sort = root.querySelector('[data-filter-sort]');
    const grid = root.querySelector('[data-filter-grid]');
    let active = 'all';

    const apply = () => {
      const q = (input?.value || '').trim().toLowerCase();
      let visible = 0;
      cards.forEach((card) => {
        const groups = (card.dataset.groups || '').split('|').map((x) => x.trim()).filter(Boolean);
        const text = (card.dataset.text || '').toLowerCase();
        const matchesGroup = active === 'all' || groups.includes(active);
        const matchesText = !q || text.includes(q);
        const show = matchesGroup && matchesText;
        card.hidden = !show;
        if (show) visible += 1;
      });
      if (count) count.textContent = `${visible} ${visible === 1 ? 'result' : 'results'}`;
      if (empty) empty.hidden = visible !== 0;
    };

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        active = button.dataset.filter || 'all';
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
        apply();
      });
    });

    input?.addEventListener('input', apply);

    if (sort && grid) {
      sort.addEventListener('change', () => {
        const mode = sort.value;
        const sorted = [...grid.querySelectorAll('[data-filter-item]')].sort((a, b) => {
          if (mode === 'az') return (a.dataset.name || '').localeCompare(b.dataset.name || '');
          if (mode === 'za') return (b.dataset.name || '').localeCompare(a.dataset.name || '');
          const da = a.dataset.date || '';
          const db = b.dataset.date || '';
          return mode === 'oldest' ? da.localeCompare(db) : db.localeCompare(da);
        });
        sorted.forEach((card) => grid.appendChild(card));
      });
    }

    const params = new URLSearchParams(window.location.search);
    const initial = params.get('category') || params.get('group');
    if (initial) {
      const match = buttons.find((b) => (b.dataset.filter || '').toLowerCase() === initial.toLowerCase());
      if (match) {
        active = match.dataset.filter;
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === match)));
      }
    }

    apply();
  });
}

/* ---------------------------------------------------------
   Smooth anchor + copy link
   --------------------------------------------------------- */

function initCopyLinks() {
  document.querySelectorAll('[data-copy-link]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        const original = button.getAttribute('aria-label');
        button.setAttribute('aria-label', 'Link copied');
        button.classList.add('is-copied');
        setTimeout(() => {
          button.setAttribute('aria-label', original || 'Copy link');
          button.classList.remove('is-copied');
        }, 2000);
      } catch {
        /* no-op */
      }
    });
  });
}

initHeroCarousel();
initMegaMenu();
initMobileMenu();
initSearch();
initReveal();
initTestimonials();
initFilters();
initCopyLinks();
