(function () {
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Mobile Navigation Drawer
  var menuToggle = document.getElementById('mobile-menu-toggle');
  var mobileDrawer = document.getElementById('mobile-nav-drawer');
  function closeDrawer() {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    mobileDrawer.setAttribute('hidden', '');
  }
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', function () {
      var isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      if (isOpen) mobileDrawer.setAttribute('hidden', '');
      else mobileDrawer.removeAttribute('hidden');
    });
    mobileDrawer.querySelectorAll('a, button').forEach(function (el) {
      el.addEventListener('click', closeDrawer);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        closeDrawer();
        menuToggle.focus();
      }
    });
  }

  // 2. Event Category Filter Tabs
  var filterTabs = Array.prototype.slice.call(document.querySelectorAll('.event-filter-tab'));
  var eventCards = Array.prototype.slice.call(document.querySelectorAll('.event-card'));

  function applyFilter(tab) {
    var filter = tab.getAttribute('data-filter');
    filterTabs.forEach(function (t) {
      var selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.setAttribute('tabindex', selected ? '0' : '-1');
      if (selected) {
        t.classList.remove('bg-butter-tint', 'text-espresso-deep');
        t.classList.add('bg-primary', 'text-on-primary');
      } else {
        t.classList.add('bg-butter-tint', 'text-espresso-deep');
        t.classList.remove('bg-primary', 'text-on-primary');
      }
    });

    eventCards.forEach(function (card) {
      var matches = filter === 'all' || card.getAttribute('data-category') === filter;
      if (matches) {
        card.removeAttribute('hidden');
        if (!prefersReduced) {
          card.classList.remove('is-entering');
          void card.offsetWidth;
          card.classList.add('is-entering');
        }
      } else {
        card.setAttribute('hidden', '');
        card.classList.remove('is-entering');
      }
    });
  }

  filterTabs.forEach(function (tab, idx) {
    tab.addEventListener('click', function () { applyFilter(tab); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = filterTabs[(idx + 1) % filterTabs.length];
      else if (e.key === 'ArrowLeft') next = filterTabs[(idx - 1 + filterTabs.length) % filterTabs.length];
      else if (e.key === 'Home') next = filterTabs[0];
      else if (e.key === 'End') next = filterTabs[filterTabs.length - 1];
      if (next) {
        e.preventDefault();
        next.focus();
        applyFilter(next);
      }
    });
  });

  // 3. Event RSVP banner
  var rsvpBanner = document.getElementById('rsvp-banner');
  var rsvpText = document.getElementById('rsvp-banner-text');
  var rsvpDismiss = document.getElementById('rsvp-dismiss');

  document.querySelectorAll('.rsvp-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var evName = btn.getAttribute('data-rsvp-event') || 'Selected Event';
      if (rsvpText && rsvpBanner) {
        rsvpText.textContent = 'Spot saved for "' + evName + '". Bring this name to the counter when you arrive.';
        rsvpBanner.classList.remove('banner-enter');
        void rsvpBanner.offsetWidth;
        rsvpBanner.classList.add('banner-enter');
        rsvpBanner.removeAttribute('hidden');
        rsvpBanner.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'nearest' });
      }
    });
  });

  if (rsvpDismiss && rsvpBanner) {
    rsvpDismiss.addEventListener('click', function () {
      rsvpBanner.setAttribute('hidden', '');
    });
  }
})();
