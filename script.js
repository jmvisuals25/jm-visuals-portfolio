(() => {
  const nav = document.querySelector('#site-nav');
  const navToggle = document.querySelector('#nav-toggle');
  const navLinks = document.querySelectorAll('#site-nav a');
  function closeMobileNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.textContent = 'Menu ☰';
  }
  if (navToggle && nav) navToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.textContent = open ? 'Close ×' : 'Menu ☰';
  });
  navLinks.forEach(link => link.addEventListener('click', () => {
    document.querySelector(link.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth' });
    closeMobileNav();
  }));

  const gallery = document.querySelector('#portfolio-gallery');
  const filterBar = document.querySelector('.portfolio-filters');
  let portfolioRows = [];
  let currentFilter = 'all';

  function renderFilters() {
    if (!filterBar) return;
    filterBar.querySelectorAll('[data-dynamic-filter]').forEach(node => node.remove());
    const categories = [...new Set(portfolioRows.map(item => item.category).filter(Boolean))].sort();
    categories.forEach(category => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'filter-btn';
      button.dataset.filter = 'category:' + category;
      button.dataset.dynamicFilter = 'true';
      button.textContent = category;
      filterBar.append(button);
    });
    filterBar.querySelectorAll('.filter-btn').forEach(button => {
      button.classList.toggle('active', button.dataset.filter === currentFilter);
    });
  }

  function renderPortfolio(filter = currentFilter) {
    if (!gallery || !portfolioRows.length) return;
    currentFilter = filter;
    let rows = portfolioRows;
    if (filter === 'featured') rows = portfolioRows.filter(item => item.featured);
    else if (filter.startsWith('category:')) {
      const category = filter.slice('category:'.length);
      rows = portfolioRows.filter(item => item.category === category);
    }
    gallery.replaceChildren();
    rows.forEach(item => {
      const card = document.createElement('figure');
      card.className = 'portfolio-card';
      const image = document.createElement('img');
      image.src = item.image_url;
      image.alt = item.title || 'JM VISUALS portfolio project';
      image.loading = 'lazy';
      const caption = document.createElement('figcaption');
      caption.textContent = item.title || 'Selected Work';
      card.append(image, caption);
      gallery.append(card);
      addReveal(card);
    });
    if (window.JM_REVEAL_OBSERVER) {
      gallery.querySelectorAll('.reveal-on-scroll').forEach(node => window.JM_REVEAL_OBSERVER.observe(node));
    }
    if (filterBar) filterBar.querySelectorAll('.filter-btn').forEach(button => {
      button.classList.toggle('active', button.dataset.filter === currentFilter);
    });
  }

  if (filterBar) filterBar.addEventListener('click', event => {
    const button = event.target.closest('.filter-btn');
    if (!button) return;
    renderPortfolio(button.dataset.filter || 'all');
  });

  document.addEventListener('click', event => {
    const image = event.target.closest('.gallery img');
    if (!image) return;
    const overlay = document.createElement('div');
    overlay.className = 'lightbox-overlay';
    const big = document.createElement('img');
    big.src = image.src;
    big.alt = image.alt;
    overlay.append(big);
    overlay.addEventListener('click', () => overlay.remove());
    document.body.append(overlay);
  });

  function addReveal(node) {
    if (!node || !document.documentElement.classList.contains('motion-enabled')) return;
    node.classList.add('reveal-on-scroll');
    if (window.JM_REVEAL_OBSERVER) window.JM_REVEAL_OBSERVER.observe(node);
  }

  function enableMotion(enabled) {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.classList.toggle('motion-enabled', Boolean(enabled && !reduced));
    document.body.classList.toggle('motion-off', !enabled || reduced);
    if (!enabled || reduced || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    window.JM_REVEAL_OBSERVER = observer;
    document.querySelectorAll('main section, .section-heading, .panel, .cards article, .contact-panel').forEach(addReveal);
  }

  function initMotionAccents(enabled) {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let progress = document.querySelector('#jm-scroll-progress');
    if (!progress && !reduced) {
      progress = document.createElement('div');
      progress.id = 'jm-scroll-progress';
      progress.setAttribute('aria-hidden', 'true');
      document.body.append(progress);
    }
    if (progress) progress.hidden = !enabled || reduced;
    if (!enabled || reduced) {
      document.body.classList.remove('jm-custom-cursor');
      document.querySelectorAll('.jm-cursor-ring,.jm-cursor-dot').forEach(node => node.remove());
      return;
    }
    if (!window.matchMedia || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    let ring = document.querySelector('.jm-cursor-ring');
    let dot = document.querySelector('.jm-cursor-dot');
    if (!ring) {
      ring = document.createElement('span');
      ring.className = 'jm-cursor-ring';
      ring.setAttribute('aria-hidden', 'true');
      document.body.append(ring);
    }
    if (!dot) {
      dot = document.createElement('span');
      dot.className = 'jm-cursor-dot';
      dot.setAttribute('aria-hidden', 'true');
      document.body.append(dot);
    }
    document.body.classList.add('jm-custom-cursor');
    if (!document.body.dataset.jmCursorBound) {
      document.body.dataset.jmCursorBound = 'true';
      document.addEventListener('pointermove', event => {
        const r = document.querySelector('.jm-cursor-ring');
        const d = document.querySelector('.jm-cursor-dot');
        if (!r || !d) return;
        r.style.transform = 'translate3d(' + event.clientX + 'px,' + event.clientY + 'px,0)';
        d.style.transform = 'translate3d(' + event.clientX + 'px,' + event.clientY + 'px,0)';
      }, {passive:true});
      document.addEventListener('pointerover', event => {
        const r = document.querySelector('.jm-cursor-ring');
        if (r) r.classList.toggle('is-active', Boolean(event.target.closest('a,button,[role="button"],.portfolio-card')));
      });
      document.addEventListener('pointerdown', () => document.querySelector('.jm-cursor-ring')?.classList.add('is-down'));
      document.addEventListener('pointerup', () => document.querySelector('.jm-cursor-ring')?.classList.remove('is-down'));
      document.addEventListener('pointerleave', () => {
        document.querySelectorAll('.jm-cursor-ring,.jm-cursor-dot').forEach(node => node.style.opacity = '0');
      });
      document.addEventListener('pointerenter', () => {
        document.querySelectorAll('.jm-cursor-ring,.jm-cursor-dot').forEach(node => node.style.opacity = '');
      });
      let ticking = false;
      const updateProgress = () => {
        const bar = document.querySelector('#jm-scroll-progress');
        if (bar) {
          const max = document.documentElement.scrollHeight - window.innerHeight;
          bar.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
        }
        ticking = false;
      };
      window.addEventListener('scroll', () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateProgress);
        }
      }, {passive:true});
      window.addEventListener('resize', updateProgress, {passive:true});
      updateProgress();
    }
  }

  function applyTheme(settings) {
    const root = document.documentElement;
    const accent = /^#[0-9a-fA-F]{6}$/.test(settings?.accentColor || '') ? settings.accentColor : '#C8F635';
    const background = /^#[0-9a-fA-F]{6}$/.test(settings?.backgroundColor || '') ? settings.backgroundColor : '#080B13';
    root.style.setProperty('--lime', accent);
    root.style.setProperty('--page-bg', background);
    root.style.setProperty('--theme-glow', 'color-mix(in srgb,' + accent + ' 16%,transparent)');
    enableMotion(settings?.animations !== false);
    initMotionAccents(settings?.animations !== false);
  }

  async function loadPortfolioFromSupabase() {
    if (!window.supabase || !window.JM_SUPABASE_CONFIG) {
      enableMotion(true);
      initMotionAccents(true);
      return;
    }
    const client = window.supabase.createClient(
      window.JM_SUPABASE_CONFIG.url,
      window.JM_SUPABASE_CONFIG.publishableKey
    );
    try {
      const { data: settings, error: settingsError } = await client
        .from('site_settings').select('value').eq('key', 'public_theme').maybeSingle();
      if (!settingsError && settings?.value) applyTheme(settings.value);
      else { enableMotion(true); initMotionAccents(true); }
    } catch (error) {
      enableMotion(true);
      initMotionAccents(true);
      console.warn('JM VISUALS theme settings could not be loaded.', error.message);
    }
    try {
      const { data, error } = await client
        .from('portfolio_projects')
        .select('id,title,image_url,category,description,featured,display_order')
        .order('featured', { ascending: false })
        .order('display_order', { ascending: true });
      if (error) throw error;
      if (Array.isArray(data)) {
        portfolioRows = data;
        renderFilters();
        if (data.length) {
          renderPortfolio('all');
        } else if (gallery) {
          gallery.replaceChildren();
          const empty = document.createElement('p');
          empty.className = 'portfolio-empty';
          empty.textContent = 'New work is coming soon.';
          gallery.append(empty);
        }
      }
    } catch (error) {
      console.warn('JM VISUALS portfolio is using its local fallback gallery.', error.message);
      enableMotion(true);
      initMotionAccents(true);
    }
  }

  loadPortfolioFromSupabase();
})();