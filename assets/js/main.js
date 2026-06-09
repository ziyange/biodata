/* ============================================================
   main.js — Interactions: render, reveal, theme, expand
   ============================================================ */
(function () {
  'use strict';

  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const data = window.SITE_DATA || {};

  /* ── Reveal observer (declared up-front so the function is
       safe to call from any later render block) ───────────── */
  let revealObserver;
  function setupObserver() {
    if (revealObserver) revealObserver.disconnect();
    const targets = $$('.reveal').filter((el) => !el.classList.contains('is-visible'));
    if (!targets.length) return;
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = parseInt(entry.target.dataset.revealDelay || '0', 10);
            setTimeout(() => entry.target.classList.add('is-visible'), delay);
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.01 }
    );
    targets.forEach((el) => {
      // If the element is already (or almost) in viewport when bound,
      // don't rely solely on IntersectionObserver — reveal it on the
      // next frame so anchor-link jumps and dynamic renders don't
      // leave cards stuck at opacity:0.
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      if (r.top < vh * 0.92 && r.bottom > 0) {
        const delay = parseInt(el.dataset.revealDelay || '0', 10);
        setTimeout(() => el.classList.add('is-visible'), delay);
        return;
      }
      revealObserver.observe(el);
    });
  }

  /* ── Footer year ────────────────────────────────────────── */
  const yearEl = $('[data-current-year]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ── Profile bindings (small inline value swaps) ───────── */
  $$('[data-bind]').forEach((el) => {
    const key = el.getAttribute('data-bind');
    const path = key.split('.');
    let value = data;
    for (const p of path) value = value && value[p];
    if (typeof value === 'string') el.textContent = value;
  });

  /* ── Render: Experience timeline ────────────────────────── */
  const expList = $('[data-render="experiences"]');
  if (expList && Array.isArray(data.experiences)) {
    const COLLAPSED_AFTER = 2; // first N visible, rest hidden behind toggle
    const frag = document.createDocumentFragment();
    data.experiences.forEach((exp, i) => {
      const li = document.createElement('li');
      li.className = 'timeline__item reveal' + (i >= COLLAPSED_AFTER ? ' is-collapsed' : '');
      li.setAttribute('data-exp-index', i);
      li.innerHTML = `
        <div class="timeline__when">${exp.period || ''}</div>
        <div class="timeline__body">
          <div class="timeline__head">
            <h3 class="timeline__role">${escapeHtml(exp.role || '')}</h3>
            <span class="timeline__company">
              ${exp.companyUrl
                ? `<a href="${escapeAttr(exp.companyUrl)}" target="_blank" rel="noopener">${escapeHtml(exp.company || '')}</a>`
                : escapeHtml(exp.company || '')
              }
            </span>
            ${exp.location ? `<span class="timeline__company">· ${escapeHtml(exp.location)}</span>` : ''}
          </div>
          ${exp.bullets && exp.bullets.length
              ? `<ul class="timeline__bullets">${exp.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
              : ''
          }
          ${exp.tags && exp.tags.length
              ? `<ul class="tags" aria-label="Tech">${exp.tags.map((t) => `<li class="tag">${escapeHtml(t)}</li>`).join('')}</ul>`
              : ''
          }
        </div>
      `;
      frag.appendChild(li);
    });
    expList.appendChild(frag);

    // Toggle button
    const toggle = $('[data-toggle="more-work"]');
    if (toggle && data.experiences.length > COLLAPSED_AFTER) {
      toggle.hidden = false;
      toggle.addEventListener('click', () => {
        const collapsed = expList.querySelectorAll('.timeline__item.is-collapsed');
        const isOpen = toggle.getAttribute('data-open') === 'true';
        collapsed.forEach((el) => {
          el.classList.toggle('is-collapsed', isOpen);
        });
        toggle.setAttribute('data-open', isOpen ? 'false' : 'true');
        toggle.querySelector('[data-show]').hidden = isOpen;
        toggle.querySelector('[data-hide]').hidden = !isOpen;
        // Re-observe newly visible items
        setupObserver();
      });
    }
  }

  /* ── Render: Projects ───────────────────────────────────── */
  const projList = $('[data-render="projects"]');
  const tpl = $('#tpl-project');
  if (projList && tpl && Array.isArray(data.projects)) {
    const frag = document.createDocumentFragment();
    data.projects.forEach((p) => {
      const node = tpl.content.cloneNode(true);
      const root = node.querySelector('[data-project]');
      // Title
      const titleEl = node.querySelector('[data-bind="title"]');
      if (titleEl) {
        const num = document.createElement('span');
        num.className = 'project__num';
        num.textContent = p.num || '';
        titleEl.prepend(num);
        titleEl.appendChild(document.createTextNode(p.title || ''));
      }
      // Summary / description
      bindText(node, 'summary', p.summary);
      bindText(node, 'description', p.description);
      // Stack tags
      const tagsHost = node.querySelector('[data-bind-list="stack"]');
      if (tagsHost && Array.isArray(p.stack)) {
        tagsHost.classList.add('tags');
        p.stack.forEach((t) => {
          const li = document.createElement('li');
          li.className = 'tag';
          li.textContent = t;
          tagsHost.appendChild(li);
        });
      }
      // Bullets
      const bulletsHost = node.querySelector('[data-bind-list="bullets"]');
      if (bulletsHost && Array.isArray(p.bullets)) {
        p.bullets.forEach((b) => {
          const li = document.createElement('li');
          li.textContent = b;
          bulletsHost.appendChild(li);
        });
      }
      // Actions
      const actionsHost = node.querySelector('[data-bind-html="actions"]');
      if (actionsHost && p.links) {
        const html = Object.entries(p.links)
          .filter(([, v]) => v)
          .map(([k, v]) => {
            const labels = { demo: '在线演示', github: '查看源码', site: '官网' };
            const label = labels[k] || k;
            const arrow = '<svg class="btn__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
            return `<a class="btn btn--ghost" href="${escapeAttr(v)}" target="_blank" rel="noopener">${escapeHtml(label)}${arrow}</a>`;
          })
          .join('');
        actionsHost.innerHTML = html;
      }
      // Toggle behavior
      const toggleBtn = node.querySelector('[data-project-toggle]');
      const body = node.querySelector('[data-project-body]');
      if (toggleBtn && body) {
        toggleBtn.addEventListener('click', () => {
          const open = root.classList.toggle('is-open');
          toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
      }
      frag.appendChild(node);
    });
    projList.appendChild(frag);
    // Project cards were just added; re-bind reveal observer so the
    // IntersectionObserver picks up these new .reveal nodes.
    setupObserver();
  }

  /* ── Render: Skills ─────────────────────────────────────── */
  const skillsHost = $('[data-render="skills"]');
  if (skillsHost && data.skills) {
    const frag = document.createDocumentFragment();
    Object.entries(data.skills).forEach(([group, items]) => {
      const div = document.createElement('div');
      div.className = 'skill-group reveal';
      div.innerHTML = `
        <h3 class="skill-group__title">${escapeHtml(group)}</h3>
        <ul class="skill-group__list tags">
          ${items.map((it) => `<li class="tag">${escapeHtml(it)}</li>`).join('')}
        </ul>
      `;
      frag.appendChild(div);
    });
    skillsHost.appendChild(frag);
  }

  /* ── Render: Contact links (hero) ─────────────────────── */
  const heroLinkHost = $('[data-render="links-hero"]');
  if (heroLinkHost && Array.isArray(data.links)) {
    const frag = document.createDocumentFragment();
    data.links.forEach((l) => {
      const a = document.createElement('a');
      a.className = 'contact__link';
      a.href = encodeURI(l.href);
      if (/\.pdf$/i.test(l.href)) a.setAttribute('download', '');
      if (l.icon === 'wechat' && l.href === '#') {
        const id = (l.label.match(/[a-z0-9_-]+/i) || [''])[0];
        a.setAttribute('data-wechat-id', id);
        a.addEventListener('click', (e) => {
          e.preventDefault();
          showWeChatTip(id);
        });
      } else if (l.icon === 'document') {
        if (/\.pdf$/i.test(l.href)) a.setAttribute('download', '');
        a.target = '_blank';
        a.rel = 'noopener';
      } else {
        a.target = '_blank';
        a.rel = 'noopener';
      }
      a.innerHTML = `${iconFor(l.icon)}<span>${escapeHtml(l.label)}</span>`;
      frag.appendChild(a);
    });
    heroLinkHost.appendChild(frag);
  }

  // Backward-compat: if a "links" host still exists somewhere, also render there
  const legacyLinkHost = $('[data-render="links"]');
  if (legacyLinkHost && legacyLinkHost !== heroLinkHost && Array.isArray(data.links)) {
    const frag = document.createDocumentFragment();
    data.links.forEach((l) => {
      const a = document.createElement('a');
      a.className = 'contact__link';
      a.href = encodeURI(l.href);
      a.target = '_blank';
      a.rel = 'noopener';
      a.innerHTML = `${iconFor(l.icon)}<span>${escapeHtml(l.label)}</span>`;
      frag.appendChild(a);
    });
    legacyLinkHost.appendChild(frag);
  }

  // WeChat tip popover
  function showWeChatTip(id) {
    const old = document.querySelector('.wechat-tip');
    if (old) old.remove();
    const tip = document.createElement('div');
    tip.className = 'wechat-tip';
    tip.innerHTML = `<div class="wechat-tip__inner">
      <span class="wechat-tip__label">微信号</span>
      <span class="wechat-tip__id">${escapeHtml(id)}</span>
      <button class="wechat-tip__copy" type="button">复制</button>
    </div>`;
    document.body.appendChild(tip);
    requestAnimationFrame(() => tip.classList.add('is-visible'));
    const close = () => tip.remove();
    setTimeout(close, 6000);
    tip.addEventListener('click', (e) => {
      if (e.target.matches('.wechat-tip__copy')) {
        navigator.clipboard?.writeText(id).then(() => {
          e.target.textContent = '已复制 ✓';
          setTimeout(close, 900);
        });
      } else if (e.target === tip) {
        close();
      }
    });
  }

  /* ── Theme toggle ───────────────────────────────────────── */
  const themeBtn = $('[data-theme-toggle]');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'light';
      const next = cur === 'light' ? 'dark' : 'light';
      const change = () => {
        document.documentElement.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) {}
      };
      if (document.startViewTransition && typeof document.startViewTransition === 'function') {
        document.startViewTransition(change);
      } else {
        change();
      }
    });
  }

  /* ── Sticky nav scroll state ────────────────────────────── */
  const nav = $('.nav');
  if (nav) {
    const onScroll = () => {
      nav.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ── Active nav link tracking ───────────────────────────── */
  const navLinks = $$('.nav__link');
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = '#' + entry.target.id;
            navLinks.forEach((a) => {
              a.classList.toggle('is-active', a.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
    );
    sections.forEach((s) => navObs.observe(s));
  }

  /* ── Reveal on scroll ───────────────────────────────────── */
  // setupObserver() is declared at the top of the IIFE so it's safe
  // to call from any render block. Fire it once here after all
  // dynamic content is in the DOM.
  setupObserver();

  /* ── Helpers ────────────────────────────────────────────── */
  function bindText(node, key, value) {
    const el = node.querySelector(`[data-bind="${key}"]`);
    if (el && typeof value === 'string') el.textContent = value;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function escapeAttr(str) { return escapeHtml(str); }
  function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function iconFor(name) {
    const common = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
    const icons = {
      mail:     `<svg width="16" height="16" ${common}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>`,
      github:   `<svg width="16" height="16" ${common}><path d="M9 19c-4 1.5-4-2-6-2m12 4v-3.5a3 3 0 0 0-.9-2.2c3-.3 6.2-1.4 6.2-6.4A5 5 0 0 0 18.5 4a4.7 4.7 0 0 0-.1-3.5S17 0 14.5 1.4a13 13 0 0 0-7 0C5 0 3.5.5 3.5.5A4.7 4.7 0 0 0 3.4 4 5 5 0 0 0 1.6 7.9c0 5 3.2 6.1 6.2 6.4A3 3 0 0 0 6.9 16.5V20"/></svg>`,
      linkedin: `<svg width="16" height="16" ${common}><path d="M4 4h4v16H4zM6 2.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM10 8h4v2.2c.6-1.2 2-2.4 4-2.4 4 0 4 2.6 4 6V20h-4v-5.6c0-1.4 0-3.2-2-3.2s-2 1.5-2 3V20h-4z"/></svg>`,
      twitter:  `<svg width="16" height="16" ${common}><path d="M22 5.8a8 8 0 0 1-2.4.7 4 4 0 0 0 1.8-2.2 8 8 0 0 1-2.6 1A4 4 0 0 0 12 9.1a11 11 0 0 1-8-4 4 4 0 0 0 1.2 5.3 4 4 0 0 1-1.8-.5v.1a4 4 0 0 0 3.2 3.9 4 4 0 0 1-1.8.1 4 4 0 0 0 3.7 2.8A8 8 0 0 1 2 18.6 11 11 0 0 0 8 20c7.2 0 11.1-6 11.1-11.1v-.5A8 8 0 0 0 22 5.8z"/></svg>`,
      wechat:   `<svg width="16" height="16" ${common}><path d="M8.5 4C4.91 4 2 6.46 2 9.5c0 1.7.85 3.23 2.2 4.27L3.5 16l2.4-1.3c.6.2 1.3.3 2 .3.2 0 .4 0 .6-.05-.1-.4-.15-.8-.15-1.2 0-2.7 2.6-4.85 5.8-4.85.2 0 .4 0 .6.02C14.5 6.5 11.8 4 8.5 4zM6 7.5a.75.75 0 1 1 0 1.5.75.75 0 0 1 0-1.5zm5 0a.75.75 0 1 1 0 1.5.75.75 0 0 1 0-1.5zM14 10.2c-2.6 0-4.7 1.85-4.7 4.15 0 1.3.7 2.5 1.8 3.3l-.5 1.6 1.8-1c.5.15 1.05.25 1.6.25 2.6 0 4.7-1.85 4.7-4.15S16.6 10.2 14 10.2zm-1.3 2.5a.6.6 0 1 1 0 1.2.6.6 0 0 1 0-1.2zm2.6 0a.6.6 0 1 1 0 1.2.6.6 0 0 1 0-1.2z"/></svg>`,
      document: `<svg width="16" height="16" ${common}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 13h6M9 17h6"/></svg>`,
      external: `<svg width="16" height="16" ${common}><path d="M7 17L17 7M9 7h8v8"/></svg>`
    };
    return icons[name] || icons.external;
  }
})();
