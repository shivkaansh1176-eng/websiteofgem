/**
 * Ujjwal Jewels — interaction layer
 * - Mobile navigation + scroll state + scroll spy
 * - Collection category filters
 * - Gemstone showcase tabs (mouse + keyboard)
 * - Enquiry drawer: add/remove pieces, persists in localStorage, builds WhatsApp message
 * - Contact form + newsletter validation
 * - Scroll reveal, toast, back-to-top
 */
(function () {
  'use strict';

  var WHATSAPP_NUMBER = '916306660497';
  var STORAGE_KEY = 'ujjwal-enquiry-v2';

  // Mark JS as available (enables scroll-reveal initial state)
  document.documentElement.classList.add('js');

  // Footer year
  var yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------
     Header scroll state
     ------------------------------------------------------------ */
  var header = document.getElementById('site-header');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 10);
    var backTop = document.getElementById('back-to-top');
    if (backTop) {
      var nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
      backTop.classList.toggle('is-visible', window.scrollY > 700 && !nearBottom);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ------------------------------------------------------------
     Mobile navigation
     ------------------------------------------------------------ */
  var toggle = document.getElementById('nav-toggle');
  var menu = document.getElementById('nav-menu');

  function openNav() {
    if (!toggle || !menu) return;
    toggle.classList.add('open');
    menu.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('nav-open');
  }
  function closeNav() {
    if (!toggle || !menu) return;
    toggle.classList.remove('open');
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('nav-open');
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      if (toggle.classList.contains('open')) closeNav(); else openNav();
    });
    menu.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', closeNav);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.classList.contains('open')) {
        closeNav();
        toggle.focus();
      }
    });
    var resizeTimer;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        if (window.innerWidth > 900) closeNav();
      }, 100);
    });
  }

  /* ------------------------------------------------------------
     Toast
     ------------------------------------------------------------ */
  var toast = document.getElementById('toast');
  var toastTimer;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2600);
  }

  /* ------------------------------------------------------------
     Scroll spy for nav links
     ------------------------------------------------------------ */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
  if ('IntersectionObserver' in window && navLinks.length) {
    var linkFor = {};
    navLinks.forEach(function (link) {
      var id = (link.getAttribute('href') || '').replace('#', '');
      if (id) linkFor[id] = link;
    });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (l) { l.classList.remove('is-current'); });
        var active = linkFor[entry.target.id];
        if (active) active.classList.add('is-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    Object.keys(linkFor).forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) spy.observe(sec);
    });
  }

  /* ------------------------------------------------------------
     Scroll reveal
     ------------------------------------------------------------ */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window && revealEls.length) {
    // Stagger cards inside grids for a soft cascade
    ['#collection-grid', '.crystal-grid'].forEach(function (sel) {
      var grid = document.querySelector(sel);
      if (!grid) return;
      grid.querySelectorAll('[data-reveal]').forEach(function (el, i) {
        if (!el.style.getPropertyValue('--reveal-delay')) {
          el.style.setProperty('--reveal-delay', (i % 4) * 70 + 'ms');
        }
      });
    });
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-revealed'); });
  }

  /* ------------------------------------------------------------
     Collection category filters
     ------------------------------------------------------------ */
  var filterTabs = Array.prototype.slice.call(document.querySelectorAll('.filter-tab'));
  var productCards = Array.prototype.slice.call(document.querySelectorAll('#collection-grid .product-card'));

  filterTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var filter = tab.getAttribute('data-filter');
      filterTabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      productCards.forEach(function (card) {
        var match = filter === 'all' || card.getAttribute('data-category') === filter;
        card.classList.remove('card-enter');
        if (match) {
          card.hidden = false;
          // restart enter animation
          void card.offsetWidth;
          card.classList.add('card-enter');
          card.classList.add('is-revealed');
        } else {
          card.hidden = true;
        }
      });
    });
  });

  /* ------------------------------------------------------------
     Gemstone showcase tabs
     ------------------------------------------------------------ */
  var GEMS = {
    sapphire: {
      epithet: 'The stone of wisdom',
      title: 'Sapphire',
      text: 'A stone of wisdom and calm, loved for its deep, velvety blue and enduring strength. Our sapphires are chosen for tone, clarity and life \u2014 each one quietly extraordinary.',
      hardness: '9 Mohs',
      birthstone: 'September',
      character: 'Velvety blue',
      badge: '9',
      msg: 'Hello, I am interested in your sapphire collection.'
    },
    emerald: {
      epithet: 'The stone of rebirth',
      title: 'Emerald',
      text: 'The verdant stone of renewal and insight. Prized since antiquity for its saturated green, each emerald carries a garden of inclusions entirely its own.',
      hardness: '7.5 Mohs',
      birthstone: 'May',
      character: 'Deep verdant green',
      badge: '7.5',
      msg: 'Hello, I am interested in your emerald collection.'
    },
    ruby: {
      epithet: 'The stone of passion',
      title: 'Ruby',
      text: 'A flame held within the earth. The ruby\u2019s crimson glow has long been a symbol of vitality, devotion and quiet courage.',
      hardness: '9 Mohs',
      birthstone: 'July',
      character: 'Crimson glow',
      badge: '9',
      msg: 'Hello, I am interested in your ruby collection.'
    },
    diamond: {
      epithet: 'The stone of light',
      title: 'Diamond',
      text: 'Carbon, transformed over ages into pure light. The hardest natural gem, celebrated for its brilliance, fire and enduring promise.',
      hardness: '10 Mohs',
      birthstone: 'April',
      character: 'Brilliant fire',
      badge: '10',
      msg: 'Hello, I am interested in your diamond collection.'
    }
  };

  var gemTabs = Array.prototype.slice.call(document.querySelectorAll('.pill-tab'));
  var gemPanel = document.getElementById('gem-panel');
  var gemContent = document.querySelector('.gem-content');
  var gemStageImgs = Array.prototype.slice.call(document.querySelectorAll('.gem-stage-img'));
  var gemSwitchTimer;

  function selectGem(name, focusTab) {
    var gem = GEMS[name];
    if (!gem) return;

    gemTabs.forEach(function (tab) {
      var active = tab.getAttribute('data-gem') === name;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.setAttribute('tabindex', active ? '0' : '-1');
      if (active && gemPanel) gemPanel.setAttribute('aria-labelledby', tab.id);
      if (active && focusTab) tab.focus();
    });

    gemStageImgs.forEach(function (img) {
      img.classList.toggle('is-active', img.getAttribute('data-gem') === name);
    });

    if (!gemContent) return;
    var apply = function () {
      var set = function (id, val) { var el = document.getElementById(id); if (el) el.textContent = val; };
      set('gem-epithet', gem.epithet);
      set('gem-title', gem.title);
      set('gem-text', gem.text);
      set('gem-hardness', gem.hardness);
      set('gem-birthstone', gem.birthstone);
      set('gem-character', gem.character);
      set('gem-badge-value', gem.badge);
      var enquire = document.getElementById('gem-enquire');
      if (enquire) enquire.href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(gem.msg);
      gemContent.classList.remove('is-switching');
    };

    window.clearTimeout(gemSwitchTimer);
    gemContent.classList.add('is-switching');
    gemSwitchTimer = window.setTimeout(apply, 220);
  }

  gemTabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      selectGem(tab.getAttribute('data-gem'), false);
    });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (index + 1) % gemTabs.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (index - 1 + gemTabs.length) % gemTabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = gemTabs.length - 1;
      if (next === null) return;
      e.preventDefault();
      selectGem(gemTabs[next].getAttribute('data-gem'), true);
    });
  });

  /* ------------------------------------------------------------
     Enquiry drawer
     ------------------------------------------------------------ */
  var drawer = document.getElementById('enquiry-drawer');
  var overlay = document.getElementById('drawer-overlay');
  var drawerItemsEl = document.getElementById('drawer-items');
  var drawerEmpty = document.getElementById('drawer-empty');
  var drawerFoot = document.getElementById('drawer-foot');
  var drawerCountEl = document.getElementById('drawer-count');
  var drawerSend = document.getElementById('drawer-send');
  var navCount = document.getElementById('nav-count');
  var openBtn = document.getElementById('open-enquiry');
  var closeBtn = document.getElementById('drawer-close');
  var clearBtn = document.getElementById('drawer-clear');
  var exploreBtn = document.getElementById('drawer-explore');
  var lastFocused = null;
  var selection = [];

  function loadSelection() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        selection = parsed.filter(function (it) {
          return it && typeof it.id === 'string' && typeof it.name === 'string';
        });
      }
    } catch (err) {
      selection = [];
    }
  }
  function saveSelection() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(selection));
    } catch (err) { /* storage unavailable — selection stays in memory */ }
  }
  function findItem(id) {
    for (var i = 0; i < selection.length; i++) {
      if (selection[i].id === id) return i;
    }
    return -1;
  }

  function buildMessage() {
    var lines = ['Hello Ujjwal Jewels, I would like to enquire about the following pieces:', ''];
    selection.forEach(function (item, i) {
      lines.push((i + 1) + '. ' + item.name + (item.meta ? ' \u2014 ' + item.meta : ''));
    });
    lines.push('', 'Could you please share availability and pricing?');
    return lines.join('\n');
  }

  function renderDrawer() {
    if (!drawer) return;
    var count = selection.length;

    if (drawerCountEl) drawerCountEl.textContent = String(count);
    if (navCount) {
      navCount.textContent = String(count);
      navCount.hidden = count === 0;
    }
    if (openBtn) openBtn.setAttribute('aria-label', count ? 'Open enquiry, ' + count + ' piece' + (count > 1 ? 's' : '') + ' selected' : 'Open enquiry');

    if (drawerItemsEl) {
      drawerItemsEl.innerHTML = '';
      selection.forEach(function (item) {
        var li = document.createElement('li');
        li.className = 'drawer-item';

        var thumb = document.createElement('div');
        thumb.className = 'drawer-item-thumb';
        if (item.img) {
          var img = document.createElement('img');
          img.src = item.img;
          img.alt = '';
          img.width = 60;
          img.height = 60;
          thumb.appendChild(img);
        }

        var body = document.createElement('div');
        var name = document.createElement('p');
        name.className = 'drawer-item-name';
        name.textContent = item.name;
        var meta = document.createElement('p');
        meta.className = 'drawer-item-meta';
        meta.textContent = item.meta || '';
        body.appendChild(name);
        body.appendChild(meta);

        var remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'drawer-item-remove';
        remove.setAttribute('data-remove-id', item.id);
        remove.setAttribute('aria-label', 'Remove ' + item.name + ' from enquiry');
        remove.innerHTML = '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg>';
        remove.addEventListener('click', function () {
          removeItem(item.id);
        });

        li.appendChild(thumb);
        li.appendChild(body);
        li.appendChild(remove);
        drawerItemsEl.appendChild(li);
      });
    }

    if (drawerEmpty) drawerEmpty.hidden = count > 0;
    if (drawerFoot) drawerFoot.hidden = count === 0;
    if (drawerSend) {
      drawerSend.href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(buildMessage());
    }
  }

  function addItem(data) {
    if (!data || !data.id) return;
    var idx = findItem(data.id);
    if (idx !== -1) {
      showToast('Already in your enquiry: ' + data.name);
      return;
    }
    selection.push({ id: data.id, name: data.name, meta: data.meta || '', img: data.img || '' });
    saveSelection();
    renderDrawer();
    showToast('Added to enquiry: ' + data.name);
  }
  function removeItem(id) {
    var idx = findItem(id);
    if (idx === -1) return;
    var removed = selection.splice(idx, 1)[0];
    saveSelection();
    renderDrawer();
    showToast('Removed: ' + removed.name);
  }

  function openDrawer() {
    if (!drawer) return;
    lastFocused = document.activeElement;
    drawer.classList.add('is-open');
    if (overlay) overlay.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
    window.setTimeout(function () {
      if (closeBtn) closeBtn.focus();
    }, 60);
  }
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    if (overlay) overlay.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('drawer-open');
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  function readProductData(el) {
    return {
      id: el.getAttribute('data-id'),
      name: el.getAttribute('data-name'),
      meta: el.getAttribute('data-meta') || '',
      img: el.getAttribute('data-img') || ''
    };
  }

  document.querySelectorAll('.product-add').forEach(function (btn) {
    btn.addEventListener('click', function () {
      addItem(readProductData(btn));
      btn.classList.remove('is-added');
      void btn.offsetWidth;
      btn.classList.add('is-added');
    });
  });

  // Text-link "Enquire" buttons on products and crystals
  document.querySelectorAll('button.text-link[data-id]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      addItem(readProductData(btn));
      openDrawer();
    });
  });

  if (openBtn) openBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (overlay) overlay.addEventListener('click', closeDrawer);
  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      if (!selection.length) return;
      selection = [];
      saveSelection();
      renderDrawer();
      showToast('Enquiry cleared');
    });
  }
  if (exploreBtn) {
    exploreBtn.addEventListener('click', function () {
      closeDrawer();
      var target = document.getElementById('collections');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  document.addEventListener('keydown', function (e) {
    if (!drawer || !drawer.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      closeDrawer();
      return;
    }
    if (e.key === 'Tab') {
      var focusable = Array.prototype.slice.call(drawer.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'))
        .filter(function (el) { return el.offsetParent !== null; });
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  loadSelection();
  renderDrawer();

  /* ------------------------------------------------------------
     Contact form → WhatsApp
     ------------------------------------------------------------ */
  var form = document.getElementById('enquiry-form');
  var note = document.getElementById('form-note');

  function showNote(message, type) {
    if (!note) return;
    note.textContent = message;
    note.className = 'form-note ' + (type === 'error' ? 'is-error' : 'is-success');
  }
  function clearNote() {
    if (!note) return;
    note.textContent = '';
    note.className = 'form-note';
  }

  if (form) {
    var nameInput = form.querySelector('input[name="name"]');
    var phoneInput = form.querySelector('input[name="phone"]');

    form.querySelectorAll('.field-input').forEach(function (input) {
      input.addEventListener('input', function () {
        input.classList.remove('has-error');
        clearNote();
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearNote();

      var nameVal = nameInput ? nameInput.value.trim() : '';
      var phoneVal = phoneInput ? phoneInput.value.trim() : '';
      var interest = (form.querySelector('[name="interest"]') || {}).value || 'General enquiry';
      var message = ((form.querySelector('[name="message"]') || {}).value || '').trim();

      if (nameInput) nameInput.classList.remove('has-error');

      if (!nameVal) {
        if (nameInput) {
          nameInput.classList.add('has-error');
          nameInput.focus();
        }
        showNote('Please enter your name so we know how to address you.', 'error');
        return;
      }

      var text = 'Hello, I would like to enquire.\n\n'
        + 'Name: ' + nameVal + '\n'
        + 'Phone: ' + (phoneVal || 'Not provided') + '\n'
        + 'Interested in: ' + interest + '\n'
        + 'Message: ' + (message || '(No message provided)');

      if (selection.length) {
        text += '\n\nSelected pieces:';
        selection.forEach(function (item, i) {
          text += '\n' + (i + 1) + '. ' + item.name + (item.meta ? ' (' + item.meta + ')' : '');
        });
      }

      var waUrl = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);

      showNote('Thank you, ' + nameVal.split(/\s+/)[0] + '. WhatsApp will open so you can send your enquiry to us.', 'success');

      window.setTimeout(function () {
        window.open(waUrl, '_blank', 'noopener');
      }, 400);

      form.reset();
    });
  }

  /* ------------------------------------------------------------
     Newsletter
     ------------------------------------------------------------ */
  var newsForm = document.getElementById('newsletter-form');
  var newsNote = document.getElementById('newsletter-note');
  var newsInput = document.getElementById('newsletter-email');

  if (newsForm && newsInput) {
    newsInput.addEventListener('input', function () {
      newsInput.classList.remove('has-error');
      if (newsNote) {
        newsNote.textContent = '';
        newsNote.className = 'newsletter-note';
      }
    });

    newsForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = newsInput.value.trim();
      var valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

      if (!valid) {
        newsInput.classList.add('has-error');
        newsInput.focus();
        if (newsNote) {
          newsNote.textContent = 'Please enter a valid email address.';
          newsNote.className = 'newsletter-note is-error';
        }
        return;
      }

      try {
        window.localStorage.setItem('ujjwal-newsletter', email);
      } catch (err) { /* ignore */ }

      if (newsNote) {
        newsNote.textContent = 'Thank you \u2014 you\u2019re on the list. Look out for our next quiet note.';
        newsNote.className = 'newsletter-note';
      }
      newsForm.reset();
    });
  }

  /* ------------------------------------------------------------
     Back to top (created dynamically)
     ------------------------------------------------------------ */
  if (!document.getElementById('back-to-top')) {
    var backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.id = 'back-to-top';
    backBtn.className = 'back-to-top';
    backBtn.setAttribute('aria-label', 'Back to top');
    backBtn.innerHTML = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 16V4M5 9l5-5 5 5"/></svg>';
    backBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    document.body.appendChild(backBtn);
  }

  onScroll();
})();
