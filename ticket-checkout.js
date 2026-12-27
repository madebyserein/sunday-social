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

  // 2. Live Ticket Checkout State & 3D Stub Sync
  var qty = 2;
  var qtyDisplay = document.getElementById('qty-display');
  var qtyMinus = document.getElementById('qty-minus');
  var qtyPlus = document.getElementById('qty-plus');
  var eventRadios = Array.prototype.slice.call(document.querySelectorAll('input[name="selected-event"]'));
  var addonBoxes = Array.prototype.slice.call(document.querySelectorAll('.addon-checkbox'));

  var stubQtyBadge = document.getElementById('stub-qty-badge');
  var stubTitle = document.getElementById('stub-event-title');
  var stubDate = document.getElementById('stub-event-date');
  var stubVenue = document.getElementById('stub-event-venue');
  var stubSeatsLine = document.getElementById('stub-seats-line');
  var stubSeatsTotal = document.getElementById('stub-seats-total');
  var stubAddonsList = document.getElementById('stub-addons-list');
  var stubGrandTotal = document.getElementById('stub-grand-total');

  function pulse(el, className) {
    if (prefersReduced || !el) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
  }

  function updateSummary(animate) {
    var selected = eventRadios.find(function (r) { return r.checked; }) || eventRadios[0];
    var title = selected.getAttribute('data-title');
    var date = selected.getAttribute('data-date');
    var venue = selected.getAttribute('data-venue');
    var unitPrice = parseInt(selected.getAttribute('data-price') || '0', 10);

    eventRadios.forEach(function (r) {
      var card = r.closest('.event-option');
      if (!card) return;
      if (r.checked) {
        card.classList.remove('bg-warm-cream');
        card.classList.add('bg-butter-yellow');
      } else {
        card.classList.add('bg-warm-cream');
        card.classList.remove('bg-butter-yellow');
      }
    });

    var seatsSubtotal = unitPrice * qty;
    var addonsTotal = 0;

    if (stubAddonsList) stubAddonsList.innerHTML = '';
    addonBoxes.forEach(function (box) {
      if (box.checked) {
        var price = parseInt(box.getAttribute('data-price') || '0', 10);
        var name = box.getAttribute('data-name') || 'Add-On';
        addonsTotal += price;
        if (stubAddonsList) {
          var row = document.createElement('div');
          row.className = 'flex items-center justify-between gap-2 font-body text-body-md';
          row.innerHTML = '<span class="text-espresso-deep">+ ' + name + '</span><span class="font-bold text-espresso-deep tabular-nums">$' + price + '</span>';
          stubAddonsList.appendChild(row);
        }
      }
    });

    var grandTotal = seatsSubtotal + addonsTotal;

    if (qtyDisplay) qtyDisplay.textContent = String(qty);
    if (stubQtyBadge) stubQtyBadge.textContent = String(qty);
    if (stubTitle) stubTitle.textContent = title;
    if (stubDate) stubDate.textContent = date;
    if (stubVenue) stubVenue.textContent = venue;
    if (stubSeatsLine) {
      stubSeatsLine.textContent = qty + ' × ' + (unitPrice === 0 ? 'Free RSVP Seats' : 'Event Seats ($' + unitPrice + ')');
    }
    if (stubSeatsTotal) stubSeatsTotal.textContent = unitPrice === 0 ? 'Free' : '$' + seatsSubtotal;
    if (stubGrandTotal) stubGrandTotal.textContent = grandTotal === 0 ? 'Free' : '$' + grandTotal;

    if (animate) {
      pulse(qtyDisplay, 'qty-pop');
      pulse(stubGrandTotal, 'stub-refresh');
    }
  }

  if (qtyMinus) {
    qtyMinus.addEventListener('click', function () {
      if (qty > 1) { qty -= 1; updateSummary(true); }
    });
  }
  if (qtyPlus) {
    qtyPlus.addEventListener('click', function () {
      if (qty < 6) { qty += 1; updateSummary(true); }
    });
  }
  eventRadios.forEach(function (r) { r.addEventListener('change', function () { updateSummary(true); }); });
  addonBoxes.forEach(function (b) { b.addEventListener('change', function () { updateSummary(true); }); });

  updateSummary(false);

  // 3. Form Submit Confirmation
  var form = document.getElementById('ticket-checkout-form');
  var confirmBanner = document.getElementById('checkout-confirm-banner');
  var confirmText = document.getElementById('checkout-confirm-text');
  if (form && confirmBanner && confirmText) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var guestName = (document.getElementById('guest-name') || {}).value || 'Guest';
      var evTitle = stubTitle ? stubTitle.textContent : 'Event';
      var totalTxt = stubGrandTotal ? stubGrandTotal.textContent : '';
      confirmText.textContent = 'Seats reserved for ' + guestName + ' — ' + qty + ' × ' + evTitle + ' (' + totalTxt + '). We\u2019ll see you there.';
      confirmBanner.classList.remove('banner-enter');
      void confirmBanner.offsetWidth;
      confirmBanner.classList.add('banner-enter');
      confirmBanner.removeAttribute('hidden');
      confirmBanner.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'nearest' });
    });
  }
})();
