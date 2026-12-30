/* Business UI Library behaviours. Vanilla JS, no dependencies.
   Each block is self-contained: copy only the ones your markup uses.
   Blocks are safe to include more than once. */

/* @module dropdown */
/* Markup: [data-dropdown] > button[data-dropdown-toggle][aria-expanded] + [data-dropdown-menu][hidden]
   Add data-hover to also open on mouse hover. */
(() => {
  if (window.uiDropdown) return;
  window.uiDropdown = true;
  const set = (root, open) => {
    const btn = root.querySelector(':scope > [data-dropdown-toggle]');
    const menu = root.querySelector(':scope > [data-dropdown-menu]');
    if (!btn || !menu) return;
    btn.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
  };
  const closeOthers = (keep) => document.querySelectorAll('[data-dropdown]').forEach((d) => {
    if (!keep || !d.contains(keep)) set(d, false);
  });
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-dropdown-toggle]');
    if (btn) {
      const root = btn.closest('[data-dropdown]');
      const open = btn.getAttribute('aria-expanded') !== 'true';
      closeOthers(root);
      set(root, open);
    } else if (!e.target.closest('[data-dropdown-menu]')) closeOthers();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = [...document.querySelectorAll('[data-dropdown-toggle][aria-expanded="true"]')].pop();
    if (!open) return;
    set(open.closest('[data-dropdown]'), false);
    open.focus();
  });
  document.addEventListener('focusin', (e) => closeOthers(e.target));
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('[data-dropdown][data-hover]').forEach((root) => {
      let timer;
      root.addEventListener('mouseenter', () => { clearTimeout(timer); closeOthers(root); set(root, true); });
      root.addEventListener('mouseleave', () => { timer = setTimeout(() => set(root, false), 150); });
      /* a mouse click right after hover-open must not toggle it shut */
      root.querySelector(':scope > [data-dropdown-toggle]').addEventListener('click', (e) => {
        if (e.detail > 0) { e.stopPropagation(); set(root, true); }
      });
    });
  }
})();
/* @end */

/* @module collapse */
/* Markup: button[data-collapse="targetId"][aria-expanded="false"] and #targetId[hidden] */
(() => {
  if (window.uiCollapse) return;
  window.uiCollapse = true;
  const set = (btn, open) => {
    const panel = document.getElementById(btn.dataset.collapse);
    if (!panel) return;
    btn.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
  };
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-collapse]');
    if (btn) set(btn, btn.getAttribute('aria-expanded') !== 'true');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('[data-collapse][aria-expanded="true"]').forEach((btn) => { set(btn, false); btn.focus(); });
  });
})();
/* @end */

/* @module dialog */
/* Markup: button[data-dialog-open="id"], dialog#id.ui-dialog with [data-dialog-close] inside */
(() => {
  if (window.uiDialog) return;
  window.uiDialog = true;
  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-dialog-open]');
    if (opener) {
      const dlg = document.getElementById(opener.dataset.dialogOpen);
      if (dlg && !dlg.open) dlg.showModal();
      return;
    }
    const dlg = e.target.closest('dialog.ui-dialog');
    if (!dlg) return;
    if (e.target.closest('[data-dialog-close]')) return dlg.close();
    if (e.target === dlg) {
      const r = dlg.getBoundingClientRect();
      const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if (outside) dlg.close();
    }
  });
})();
/* @end */

/* @module scroll */
/* Markup: [data-scroll] gets data-scrolled="true" after scrolling past data-offset px.
   data-scroll="hide" also sets data-hidden="true" while scrolling down.
   Style with data-[scrolled=true]:... or group-data-[scrolled=true]:... */
(() => {
  if (window.uiScroll) return;
  window.uiScroll = true;
  let last = window.scrollY;
  const update = () => {
    const y = window.scrollY;
    document.querySelectorAll('[data-scroll]').forEach((el) => {
      const offset = Number(el.dataset.offset || 40);
      /* two thresholds stop flicker when the header changes height */
      if (y > offset) el.dataset.scrolled = 'true';
      else if (y < offset / 4) el.dataset.scrolled = 'false';
      if (el.dataset.scroll === 'hide' && Math.abs(y - last) > 4) {
        el.dataset.hidden = String(y > last && y > offset * 3 && !el.contains(document.activeElement));
      }
    });
    last = y;
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
})();
/* @end */

/* @module tabs */
/* Markup: [data-tabs] with [role=tab][aria-controls] buttons and [role=tabpanel] panels.
   Tabs switch on click and hover; use data-tabs="click" for click only. */
(() => {
  if (window.uiTabs) return;
  window.uiTabs = true;
  const select = (tab) => {
    tab.closest('[data-tabs]').querySelectorAll('[role="tab"]').forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  };
  ['click', 'mouseover'].forEach((type) => document.addEventListener(type, (e) => {
    const tab = e.target.closest('[data-tabs] [role="tab"]');
    if (tab && !(type === 'mouseover' && tab.closest('[data-tabs="click"]'))) select(tab);
  }));
  document.addEventListener('keydown', (e) => {
    const tab = e.target.closest('[data-tabs] [role="tab"]');
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!tab || !step) return;
    e.preventDefault();
    const all = [...tab.closest('[data-tabs]').querySelectorAll('[role="tab"]')];
    const next = all[(all.indexOf(tab) + step + all.length) % all.length];
    select(next);
    next.focus();
  });
})();
/* @end */

/* @module search */
/* Markup: form[data-search] with input, [data-search-item] entries and [data-search-empty].
   Filters the list as you type; Enter opens the first match. */
(() => {
  if (window.uiSearch) return;
  window.uiSearch = true;
  const filter = (form) => {
    const q = form.querySelector('input[type="search"]').value.trim().toLowerCase();
    const scope = form.querySelector('select')?.value || '';
    let shown = 0;
    form.querySelectorAll('[data-search-item]').forEach((item) => {
      const ok = item.textContent.toLowerCase().includes(q) && (!scope || item.dataset.group === scope);
      item.hidden = !ok;
      if (ok) shown++;
    });
    const empty = form.querySelector('[data-search-empty]');
    if (empty) empty.hidden = shown > 0;
  };
  ['input', 'change'].forEach((type) => document.addEventListener(type, (e) => {
    const form = e.target.closest('[data-search]');
    if (form) filter(form);
  }));
  document.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-search-fill]');
    if (!chip) return;
    const form = chip.closest('[data-search]');
    const input = form.querySelector('input[type="search"]');
    input.value = chip.dataset.searchFill;
    filter(form);
    input.focus();
  });
  document.addEventListener('submit', (e) => {
    const form = e.target.closest('[data-search]');
    if (!form) return;
    e.preventDefault(); /* remove this block's preventDefault to send to your search page */
    filter(form);
    form.querySelector('[data-search-item]:not([hidden]) a')?.click();
  });
})();
/* @end */

/* @module dismiss */
/* Markup: button[data-dismiss] inside [data-dismissible] */
(() => {
  if (window.uiDismiss) return;
  window.uiDismiss = true;
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-dismiss]');
    if (btn) btn.closest('[data-dismissible]').hidden = true;
  });
})();
/* @end */

/* @module slider */
/* Markup: [data-slider] > [data-slider-track] (scroll-snap row, one child per slide).
   Optional: [data-slider-prev], [data-slider-next], [data-slider-go="0"], [data-slider-current],
   data-autoplay="6000" on the root with a [data-slider-pause] button. Swipe is native scrolling.
   data-slider="multi" shows several cards at once and moves one card at a time. */
(() => {
  if (window.uiSlider) return;
  window.uiSlider = true;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-slider]').forEach((root) => {
    const track = root.querySelector('[data-slider-track]');
    const slides = [...track.children];
    const dots = [...root.querySelectorAll('[data-slider-go]')];
    const current = root.querySelector('[data-slider-current]');
    const pause = root.querySelector('[data-slider-pause]');
    let index = 0;
    const multi = root.dataset.slider === 'multi';
    const prev = root.querySelector('[data-slider-prev]');
    const next = root.querySelector('[data-slider-next]');
    const unit = () => (multi ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth);
    const max = () => track.scrollWidth - track.clientWidth;
    const paint = () => {
      dots.forEach((d) => d.setAttribute('aria-current', String(Number(d.dataset.sliderGo) === index)));
      if (current) current.textContent = String(index + 1).padStart(2, '0');
      /* off-screen slides must not receive focus */
      if (!multi) slides.forEach((s, i) => { s.inert = i !== index; });
      else {
        prev?.toggleAttribute('disabled', track.scrollLeft <= 2);
        next?.toggleAttribute('disabled', track.scrollLeft >= max() - 2);
      }
    };
    const go = (i) => {
      index = (i + slides.length) % slides.length;
      track.scrollTo({ left: index * unit(), behavior: still ? 'auto' : 'smooth' });
      if (!multi) paint();
    };
    let settle;
    track.addEventListener('scroll', () => {
      clearTimeout(settle);
      settle = setTimeout(() => { index = Math.round(track.scrollLeft / unit()); paint(); }, 100);
    }, { passive: true });
    prev?.addEventListener('click', () => go(index - 1));
    next?.addEventListener('click', () => go(index + 1));
    dots.forEach((d) => d.addEventListener('click', () => go(Number(d.dataset.sliderGo))));
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') go(index - 1);
      if (e.key === 'ArrowRight') go(index + 1);
    });
    window.addEventListener('resize', () => { track.scrollTo({ left: index * unit() }); if (multi) paint(); });
    if (root.dataset.autoplay && !still) {
      let paused = false, hover = false;
      setInterval(() => {
        if (!paused && !hover && !document.hidden && !root.contains(document.activeElement)) go(index + 1);
      }, Number(root.dataset.autoplay));
      root.addEventListener('mouseenter', () => { hover = true; });
      root.addEventListener('mouseleave', () => { hover = false; });
      pause?.addEventListener('click', () => {
        paused = !paused;
        pause.setAttribute('aria-pressed', String(paused));
      });
    } else if (pause) pause.hidden = true;
    paint();
  });
})();
/* @end */

/* @module counter */
/* Markup: <span data-count="250">250</span>. Counts up once when visible. */
(() => {
  if (window.uiCounter) return;
  window.uiCounter = true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const run = (el) => {
    const end = Number(el.dataset.count);
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / 1400);
      el.textContent = Math.round(end * (1 - (1 - p) ** 3)).toLocaleString('en-IN');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    run(e.target);
  }), { threshold: 0.5 });
  document.querySelectorAll('[data-count]').forEach((el) => io.observe(el));
})();
/* @end */

/* @module video */
/* Pause/play: button[data-video-toggle="videoId"][aria-pressed].
   Popup: a <video> inside a dialog plays when opened and stops when closed. */
(() => {
  if (window.uiVideo) return;
  window.uiVideo = true;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-video-toggle]').forEach((btn) => {
    const video = document.getElementById(btn.dataset.videoToggle);
    if (still) { video.removeAttribute('autoplay'); video.pause(); btn.setAttribute('aria-pressed', 'true'); }
    btn.addEventListener('click', () => {
      const play = video.paused;
      if (play) video.play(); else video.pause();
      btn.setAttribute('aria-pressed', String(!play));
    });
  });
  document.querySelectorAll('dialog video').forEach((video) => {
    const dlg = video.closest('dialog');
    dlg.addEventListener('close', () => video.pause());
    new MutationObserver(() => { if (dlg.open) video.play().catch(() => {}); })
      .observe(dlg, { attributes: true, attributeFilter: ['open'] });
  });
})();
/* @end */

/* @module filter */
/* Markup: [data-filter] > button[data-filter-by="key|all"][aria-pressed] and [data-filter-item="key"].
   Optional [data-filter-status] announces the count. */
(() => {
  if (window.uiFilter) return;
  window.uiFilter = true;
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter] [data-filter-by]');
    if (!btn) return;
    const root = btn.closest('[data-filter]');
    const key = btn.dataset.filterBy;
    let shown = 0;
    root.querySelectorAll('[data-filter-by]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    root.querySelectorAll('[data-filter-item]').forEach((item) => {
      const ok = key === 'all' || item.dataset.filterItem === key;
      item.hidden = !ok;
      if (ok) shown++;
    });
    const status = root.querySelector('[data-filter-status]');
    if (status) status.textContent = `${shown} project${shown === 1 ? '' : 's'} shown`;
  });
})();
/* @end */

/* @module lightbox */
/* Markup: [data-lightbox] containing button[data-full="image.jpg"][data-caption] thumbnails and one
   dialog.ui-dialog with img[data-lightbox-img], [data-lightbox-caption], [data-lightbox-prev/next]. */
(() => {
  if (window.uiLightbox) return;
  window.uiLightbox = true;
  document.querySelectorAll('[data-lightbox]').forEach((root) => {
    const thumbs = [...root.querySelectorAll('[data-full]')];
    const dlg = root.querySelector('dialog');
    const img = dlg.querySelector('[data-lightbox-img]');
    const caption = dlg.querySelector('[data-lightbox-caption]');
    let index = 0;
    const show = (i) => {
      index = (i + thumbs.length) % thumbs.length;
      img.src = thumbs[index].dataset.full;
      img.alt = thumbs[index].dataset.caption;
      caption.textContent = `${thumbs[index].dataset.caption} (${index + 1} of ${thumbs.length})`;
    };
    thumbs.forEach((t, i) => t.addEventListener('click', () => { show(i); dlg.showModal(); }));
    dlg.querySelector('[data-lightbox-prev]').addEventListener('click', () => show(index - 1));
    dlg.querySelector('[data-lightbox-next]').addEventListener('click', () => show(index + 1));
    dlg.querySelector('[data-dialog-close]').addEventListener('click', () => dlg.close());
    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  });
})();
/* @end */

/* @module compare */
/* Markup: [data-compare] with an input[type="range"] (0-100). It sets --pos on the wrapper. */
(() => {
  if (window.uiCompare) return;
  window.uiCompare = true;
  document.querySelectorAll('[data-compare]').forEach((root) => {
    const range = root.querySelector('input[type="range"]');
    const update = () => root.style.setProperty('--pos', `${range.value}%`);
    range.addEventListener('input', update);
    update();
  });
})();
/* @end */

/* @module progress */
/* Markup: [data-progress="75"] on an SVG circle (pathLength="100") or a bar. Fills when visible.
   The HTML already holds the final value, so it still reads correctly without JavaScript. */
(() => {
  if (window.uiProgress) return;
  window.uiProgress = true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const set = (el, v) => {
    if (el.tagName.toLowerCase() === 'circle') el.style.strokeDasharray = `${v} 100`;
    else el.style.width = `${v}%`;
  };
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const el = e.target.querySelector('[data-progress]');
    requestAnimationFrame(() => { el.style.transition = 'all 1.2s ease-out'; set(el, el.dataset.progress); });
  }), { threshold: 0.4 });
  document.querySelectorAll('[data-progress]').forEach((el) => {
    set(el, 0);
    /* watch the parent: a zero-width bar never counts as visible */
    io.observe(el.closest('svg')?.parentElement || el.parentElement);
  });
})();
/* @end */

/* @module marquee */
/* Markup: button[data-marquee-pause][aria-pressed] inside [data-marquee]. Movement is CSS (.ui-marquee). */
(() => {
  if (window.uiMarquee) return;
  window.uiMarquee = true;
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-marquee-pause]');
    if (btn) btn.setAttribute('aria-pressed', String(btn.getAttribute('aria-pressed') !== 'true'));
  });
})();
/* @end */

/* @module paginate */
/* Markup: [data-paginate="3"] (items per page) with [data-page-item] entries.
   Numbered: button[data-page-go="1"], [data-page-prev], [data-page-next], optional [data-page-status].
   Load more: button[data-page-more] adds the next group. Without JavaScript every item stays visible. */
(() => {
  if (window.uiPaginate) return;
  window.uiPaginate = true;
  document.querySelectorAll('[data-paginate]').forEach((root) => {
    const size = Number(root.dataset.paginate);
    const items = [...root.querySelectorAll('[data-page-item]')];
    const pages = Math.ceil(items.length / size);
    const prev = root.querySelector('[data-page-prev]');
    const next = root.querySelector('[data-page-next]');
    const more = root.querySelector('[data-page-more]');
    const status = root.querySelector('[data-page-status]');
    let page = 1;
    const paint = () => {
      items.forEach((item, i) => {
        const n = Math.floor(i / size) + 1;
        item.hidden = more ? n > page : n !== page;
      });
      root.querySelectorAll('[data-page-go]').forEach((b) => {
        if (Number(b.dataset.pageGo) === page) b.setAttribute('aria-current', 'page');
        else b.removeAttribute('aria-current');
      });
      prev?.toggleAttribute('disabled', page === 1);
      next?.toggleAttribute('disabled', page === pages);
      if (more) more.hidden = page >= pages;
      if (status) status.textContent = more
        ? `Showing ${Math.min(page * size, items.length)} of ${items.length} articles`
        : `Page ${page} of ${pages}`;
    };
    root.addEventListener('click', (e) => {
      const go = e.target.closest('[data-page-go]');
      if (go) page = Number(go.dataset.pageGo);
      else if (e.target.closest('[data-page-prev]')) page = Math.max(1, page - 1);
      else if (e.target.closest('[data-page-next]')) page = Math.min(pages, page + 1);
      else if (e.target.closest('[data-page-more]')) {
        page += 1;
        paint();
        /* move focus to the first new item so keyboard users are not left behind */
        items[(page - 1) * size]?.querySelector('a, button')?.focus();
        return;
      } else return;
      paint();
    });
    paint();
  });
})();
/* @end */

/* @module textfilter */
/* Markup: [data-textfilter] with input[data-textfilter-input] and [data-textfilter-item] entries.
   Optional [data-textfilter-set="word"] buttons, [data-textfilter-empty] and [data-textfilter-status]. */
(() => {
  if (window.uiTextFilter) return;
  window.uiTextFilter = true;
  document.querySelectorAll('[data-textfilter]').forEach((root) => {
    const input = root.querySelector('[data-textfilter-input]');
    const items = [...root.querySelectorAll('[data-textfilter-item]')];
    const empty = root.querySelector('[data-textfilter-empty]');
    const status = root.querySelector('[data-textfilter-status]');
    const run = () => {
      const q = input.value.trim().toLowerCase();
      let shown = 0;
      items.forEach((item) => {
        const ok = item.textContent.toLowerCase().includes(q);
        item.hidden = !ok;
        if (ok) shown++;
      });
      if (empty) empty.hidden = shown > 0;
      if (status) status.textContent = q ? `${shown} result${shown === 1 ? '' : 's'}` : '';
    };
    input.addEventListener('input', run);
    input.form?.addEventListener('submit', (e) => { e.preventDefault(); run(); });
    root.querySelectorAll('[data-textfilter-set]').forEach((b) =>
      b.addEventListener('click', () => { input.value = b.dataset.textfilterSet; run(); }));
  });
})();
/* @end */

/* @module forms */
/* Markup: form[data-form][action] with [data-form-status][role="status"][hidden].
   Set action to your handler address. While it is "#" or empty, nothing is sent and the visitor is told so.
   input[type="date"][data-min-today] blocks past dates. */
(() => {
  if (window.uiForms) return;
  window.uiForms = true;
  const today = new Date();
  const iso = [today.getFullYear(), today.getMonth() + 1, today.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  document.querySelectorAll('input[type="date"][data-min-today]').forEach((i) => { i.min = iso; });
  document.addEventListener('submit', (e) => {
    const form = e.target.closest('form[data-form]');
    if (!form) return;
    const action = (form.getAttribute('action') || '').trim();
    if (action && action !== '#') return;
    e.preventDefault();
    const status = form.querySelector('[data-form-status]');
    if (!status) return;
    status.textContent = 'Not sent. This form is not connected yet: put your form handler address in its action attribute.';
    status.hidden = false;
  });
})();
/* @end */

/* @module steps */
/* Markup: form[data-steps] with several [data-step] groups, [data-step-back], [data-step-next] and [data-step-submit].
   Optional: [data-step-bar] (progress fill), [data-step-label] (one per step), [data-step-count] (text).
   Without JavaScript every step shows as one long form. */
(() => {
  if (window.uiSteps) return;
  window.uiSteps = true;
  document.querySelectorAll('form[data-steps]').forEach((form) => {
    const steps = [...form.querySelectorAll('[data-step]')];
    const back = form.querySelector('[data-step-back]');
    const next = form.querySelector('[data-step-next]');
    const send = form.querySelector('[data-step-submit]');
    let at = 0;
    const show = (i, focus) => {
      at = i;
      steps.forEach((s, n) => { s.hidden = n !== i; });
      back.hidden = i === 0;
      next.hidden = i === steps.length - 1;
      send.hidden = i !== steps.length - 1;
      const bar = form.querySelector('[data-step-bar]');
      if (bar) bar.style.width = `${((i + 1) / steps.length) * 100}%`;
      const count = form.querySelector('[data-step-count]');
      if (count) count.textContent = `Step ${i + 1} of ${steps.length}`;
      form.querySelectorAll('[data-step-label]').forEach((l, n) => {
        if (n === i) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current');
        l.toggleAttribute('data-done', n < i);
      });
      if (focus) steps[i].querySelector('input, select, textarea')?.focus();
    };
    const forward = () => {
      const bad = [...steps[at].querySelectorAll('input, select, textarea')].find((c) => !c.checkValidity());
      if (bad) bad.reportValidity(); else show(at + 1, true);
    };
    next.addEventListener('click', forward);
    back.addEventListener('click', () => show(at - 1, true));
    form.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.matches('input') && at < steps.length - 1) { e.preventDefault(); forward(); }
    });
    show(0);
  });
})();
/* @end */

/* @module map */
/* Markup: [data-map][data-map-query="address"] containing [data-map-view] and button[data-map-load].
   Google Maps is only requested after the visitor asks for it.
   button[data-map-show="address"][data-map-target="id"] points the map at another address. */
(() => {
  if (window.uiMap) return;
  window.uiMap = true;
  const load = (box) => {
    const view = box.querySelector('[data-map-view]');
    let frame = view.querySelector('iframe');
    if (!frame) {
      frame = document.createElement('iframe');
      frame.loading = 'lazy';
      frame.referrerPolicy = 'no-referrer-when-downgrade';
      frame.className = 'absolute inset-0 h-full w-full border-0';
      view.replaceChildren(frame);
    }
    frame.title = `Map of ${box.dataset.mapQuery}`;
    frame.src = `https://www.google.com/maps?q=${encodeURIComponent(box.dataset.mapQuery)}&output=embed`;
  };
  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-map-load]');
    if (opener) { load(opener.closest('[data-map]')); return; }
    const pick = e.target.closest('[data-map-show]');
    if (!pick) return;
    const box = document.getElementById(pick.dataset.mapTarget);
    if (!box) return;
    box.dataset.mapQuery = pick.dataset.mapShow;
    document.querySelectorAll(`[data-map-target="${pick.dataset.mapTarget}"]`).forEach((b) => b.setAttribute('aria-pressed', String(b === pick)));
    load(box);
  });
})();
/* @end */

/* @module backtop */
/* Markup: button[data-backtop][hidden]. Shows after data-offset px (300 by default).
   Optional circle[data-backtop-ring][pathLength="100"] inside shows reading progress. */
(() => {
  if (window.uiBackTop) return;
  window.uiBackTop = true;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    document.querySelectorAll('[data-backtop]').forEach((b) => {
      b.hidden = window.scrollY <= Number(b.dataset.offset || 300);
      const ring = b.querySelector('[data-backtop-ring]');
      if (ring) ring.style.strokeDashoffset = String(100 - (max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0));
    });
  };
  window.addEventListener('scroll', update, { passive: true });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-backtop]')) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
  });
  update();
})();
/* @end */

/* @module share */
/* Markup: [data-share] with a[data-share-to="facebook|x|linkedin|whatsapp|email"],
   button[data-share-copy], button[data-share-native][hidden] and [data-share-status][role="status"].
   Shares the current page address and title. */
(() => {
  if (window.uiShare) return;
  window.uiShare = true;
  const url = encodeURIComponent(location.href);
  const title = encodeURIComponent(document.title);
  const to = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
    x: `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
    whatsapp: `https://wa.me/?text=${title}%20${url}`,
    email: `mailto:?subject=${title}&body=${url}`,
  };
  document.querySelectorAll('a[data-share-to]').forEach((a) => { a.href = to[a.dataset.shareTo]; });
  if (navigator.share) document.querySelectorAll('[data-share-native]').forEach((b) => { b.hidden = false; });
  document.addEventListener('click', async (e) => {
    if (e.target.closest('[data-share-native]')) {
      navigator.share({ title: document.title, url: location.href }).catch(() => {});
      return;
    }
    const btn = e.target.closest('[data-share-copy]');
    if (!btn) return;
    const status = btn.closest('[data-share]').querySelector('[data-share-status]');
    try {
      await navigator.clipboard.writeText(location.href);
      status.textContent = 'Link copied';
    } catch {
      status.textContent = 'Copy was blocked. Copy the address from your browser.';
    }
  });
})();
/* @end */

/* @module cookie */
/* Markup: [data-cookie][data-cookie-key][id][hidden] with button[data-cookie-choice="accept|reject|save"],
   optional input[data-cookie-category="analytics"], and button[data-cookie-open="id"] to reopen.
   Load analytics or marketing scripts only from the "cookie-consent" event:
   document.addEventListener('cookie-consent', (e) => { if (e.detail.analytics) { ... } }); */
(() => {
  if (window.uiCookie) return;
  window.uiCookie = true;
  const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const tell = (detail) => document.dispatchEvent(new CustomEvent('cookie-consent', { detail }));
  document.querySelectorAll('[data-cookie]').forEach((box) => {
    const saved = read(box.dataset.cookieKey);
    box.hidden = Boolean(saved);
    /* wait so that listeners added by later scripts hear the stored choice */
    if (saved) setTimeout(() => tell(saved));
  });
  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-cookie-open]');
    if (opener) { document.getElementById(opener.dataset.cookieOpen).hidden = false; return; }
    const btn = e.target.closest('[data-cookie-choice]');
    if (!btn) return;
    const box = btn.closest('[data-cookie]');
    const mode = btn.dataset.cookieChoice;
    const boxes = [...box.querySelectorAll('[data-cookie-category]')];
    if (mode !== 'save') boxes.forEach((c) => { c.checked = mode === 'accept'; });
    const choice = { analytics: mode === 'accept', marketing: mode === 'accept' };
    if (mode === 'save') boxes.forEach((c) => { choice[c.dataset.cookieCategory] = c.checked; });
    try { localStorage.setItem(box.dataset.cookieKey, JSON.stringify(choice)); } catch { /* storage blocked: ask again next visit */ }
    box.hidden = true;
    tell(choice);
  });
})();
/* @end */

/* @module popup */
/* Markup: dialog[id][data-popup="delay|scroll|exit"]. Needs the dialog module for closing.
   delay: data-popup-delay in ms. scroll: data-popup-scroll in percent.
   exit: opens when a mouse pointer leaves the top of the window (not on touch screens).
   Opens by itself once per browser session, never over another dialog. */
(() => {
  if (window.uiPopup) return;
  window.uiPopup = true;
  if (document.documentElement.hasAttribute('data-preview')) return;
  document.querySelectorAll('dialog[data-popup]').forEach((dlg) => {
    const key = `ui-popup-${dlg.id}`;
    const seen = () => { try { return sessionStorage.getItem(key); } catch { return null; } };
    const mark = () => { try { sessionStorage.setItem(key, '1'); } catch { /* storage blocked */ } };
    let done = Boolean(seen());
    const open = () => {
      if (done || seen() || document.querySelector('dialog[open]')) return;
      done = true;
      mark();
      dlg.showModal();
    };
    /* if the visitor opens it themselves, don't show it again */
    document.addEventListener('click', (e) => { if (e.target.closest(`[data-dialog-open="${dlg.id}"]`)) { done = true; mark(); } });
    if (dlg.dataset.popup === 'delay') setTimeout(open, Number(dlg.dataset.popupDelay || 8000));
    if (dlg.dataset.popup === 'scroll') {
      window.addEventListener('scroll', () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (max > 0 && (window.scrollY / max) * 100 >= Number(dlg.dataset.popupScroll || 50)) open();
      }, { passive: true });
    }
    if (dlg.dataset.popup === 'exit') {
      document.addEventListener('mouseout', (e) => { if (!e.relatedTarget && e.clientY <= 0) open(); });
    }
  });
})();
/* @end */

/* @module toast */
/* Markup: button[data-toast-show="id"] and #id[hidden][data-dismissible].
   data-toast-timeout="6000" hides it again. button[data-reload] reloads the page. */
(() => {
  if (window.uiToast) return;
  window.uiToast = true;
  const timers = new Map();
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-reload]')) { location.reload(); return; }
    const btn = e.target.closest('[data-toast-show]');
    if (!btn) return;
    const toast = document.getElementById(btn.dataset.toastShow);
    clearTimeout(timers.get(toast));
    toast.hidden = false;
    const ms = Number(toast.dataset.toastTimeout || 0);
    if (ms) timers.set(toast, setTimeout(() => { if (!toast.contains(document.activeElement)) toast.hidden = true; }, ms));
  });
})();
/* @end */

/* @module loader */
/* Markup: #id[data-loader][hidden]. Call uiLoader.show('id') and uiLoader.hide('id') around slow work.
   data-loader-swap="contentId" hides that content while the placeholder shows.
   button[data-loader-demo="id"] shows it for two seconds. Esc hides an overlay. */
(() => {
  if (window.uiLoader) return;
  const set = (id, on) => {
    const el = document.getElementById(id);
    el.hidden = !on;
    const content = el.dataset.loaderSwap && document.getElementById(el.dataset.loaderSwap);
    if (content) content.hidden = on;
    el.parentElement.setAttribute('aria-busy', String(on));
  };
  window.uiLoader = { show: (id) => set(id, true), hide: (id) => set(id, false) };
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-loader-demo]');
    if (!btn) return;
    set(btn.dataset.loaderDemo, true);
    setTimeout(() => set(btn.dataset.loaderDemo, false), 2000);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') document.querySelectorAll('[data-loader]:not([hidden])').forEach((el) => set(el.id, false));
  });
})();
/* @end */

/* @module tooltip */
/* Markup: [data-tooltip] wrapping button[aria-describedby] and [data-tooltip-panel][role="tooltip"][hidden].
   Opens on hover, focus or tap. Esc closes it. The panel is kept inside the screen. */
(() => {
  if (window.uiTooltip) return;
  window.uiTooltip = true;
  document.querySelectorAll('[data-tooltip]').forEach((root) => {
    const panel = root.querySelector('[data-tooltip-panel]');
    const show = () => {
      panel.hidden = false;
      panel.style.marginLeft = '';
      const r = panel.getBoundingClientRect();
      const width = document.documentElement.clientWidth;
      if (r.left < 8) panel.style.marginLeft = `${8 - r.left}px`;
      else if (r.right > width - 8) panel.style.marginLeft = `${width - 8 - r.right}px`;
    };
    const hide = () => { panel.hidden = true; };
    root.addEventListener('mouseenter', show);
    root.addEventListener('mouseleave', () => { if (!root.contains(document.activeElement)) hide(); });
    root.addEventListener('focusin', show);
    root.addEventListener('focusout', (e) => { if (!root.contains(e.relatedTarget)) hide(); });
    root.addEventListener('click', show);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
  });
})();
/* @end */
