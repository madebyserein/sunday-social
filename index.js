(function () {
      var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // 1. Mobile Navigation Drawer
      var menuToggle = document.getElementById('mobile-menu-toggle');
      var mobileDrawer = document.getElementById('mobile-nav-drawer');
      if (menuToggle && mobileDrawer) {
        menuToggle.addEventListener('click', function () {
          var isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
          menuToggle.setAttribute('aria-expanded', String(!isOpen));
          if (isOpen) {
            mobileDrawer.setAttribute('hidden', '');
          } else {
            mobileDrawer.removeAttribute('hidden');
          }
        });
        mobileDrawer.querySelectorAll('a, button').forEach(function (el) {
          el.addEventListener('click', function () {
            menuToggle.setAttribute('aria-expanded', 'false');
            mobileDrawer.setAttribute('hidden', '');
          });
        });
        document.addEventListener('keydown', function (e) {
          if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
            menuToggle.setAttribute('aria-expanded', 'false');
            mobileDrawer.setAttribute('hidden', '');
            menuToggle.focus();
          }
        });
      }

      // 2. Menu Category Tabs (with ArrowLeft / ArrowRight keyboard support)
      // 2. Menu tabs + centre-spine book page-flip
      var tabs = Array.prototype.slice.call(document.querySelectorAll('.menu-tab'));
      var panels = Array.prototype.slice.call(document.querySelectorAll('.menu-panel'));
      var menuBook = document.getElementById('menu-book');
      var isMenuAnimating = false;
      var animatingPair = null;

      var flipLeaf = document.createElement('div');
      flipLeaf.className = 'flip-leaf';
      flipLeaf.setAttribute('aria-hidden', 'true');
      flipLeaf.innerHTML =
        '<div class="flip-face flip-front"><div class="flip-sheen"></div></div>' +
        '<div class="flip-face flip-back"><div class="flip-sheen"></div></div>';
      if (menuBook) menuBook.appendChild(flipLeaf);
      var flipFront = flipLeaf.querySelector('.flip-front');
      var flipBack = flipLeaf.querySelector('.flip-back');

      function setTabState(tab) {
        tabs.forEach(function (tbtn) {
          var selected = tbtn === tab;
          tbtn.setAttribute('aria-selected', String(selected));
          tbtn.setAttribute('tabindex', selected ? '0' : '-1');
          if (selected) {
            tbtn.classList.remove('bg-warm-cream', 'text-espresso-deep');
            tbtn.classList.add('bg-primary', 'text-on-primary');
          } else {
            tbtn.classList.add('bg-warm-cream', 'text-espresso-deep');
            tbtn.classList.remove('bg-primary', 'text-on-primary');
          }
        });
      }
      function getActivePanel() { return panels.find(function (p) { return !p.hasAttribute('hidden'); }) || panels[0]; }
      function cleanupFlip(currentPanel, nextPanel) {
        currentPanel.removeAttribute('data-layer');
        nextPanel.removeAttribute('data-layer');
        currentPanel.setAttribute('hidden', '');
        currentPanel.classList.remove('is-turning-out-forward', 'is-turning-out-back');
        nextPanel.classList.remove('is-turning-in-forward', 'is-turning-in-back');
        if (menuBook) {
          menuBook.classList.remove('is-flipping', 'is-flipping-back');
          menuBook.style.height = '';
        }
        flipLeaf.classList.remove('is-active', 'is-back', 'is-turning-forward', 'is-turning-back');
        flipFront.innerHTML = '<div class="flip-sheen"></div>';
        flipBack.innerHTML = '<div class="flip-sheen"></div>';
        animatingPair = null;
        isMenuAnimating = false;
      }
      function startLeafFlip(currentPanel, nextPanel, direction) {
        var forward = direction === 'forward';
        var currentPage = currentPanel.querySelector(forward ? '.newspaper-page-right' : '.newspaper-page-left');
        var nextPage = nextPanel.querySelector(forward ? '.newspaper-page-left' : '.newspaper-page-right');
        if (!currentPage || !nextPage) { cleanupFlip(currentPanel, nextPanel); return; }

        currentPanel.setAttribute('data-layer', 'current');
        nextPanel.setAttribute('data-layer', 'next');
        if (menuBook) {
          menuBook.style.height = Math.max(currentPanel.offsetHeight, nextPanel.offsetHeight) + 'px';
          menuBook.classList.add('is-flipping');
          if (!forward) menuBook.classList.add('is-flipping-back');
        }
        flipFront.insertBefore(currentPage.cloneNode(true), flipFront.firstChild);
        flipBack.insertBefore(nextPage.cloneNode(true), flipBack.firstChild);
        flipLeaf.classList.toggle('is-back', !forward);
        flipLeaf.classList.remove('is-turning-forward', 'is-turning-back');
        flipLeaf.classList.add('is-active');
        // Force layout so the animation starts from the resting state each time
        void flipLeaf.offsetWidth;
        flipLeaf.classList.add(forward ? 'is-turning-forward' : 'is-turning-back');
        setTimeout(function () { cleanupFlip(currentPanel, nextPanel); }, 900);
      }
      function startStackFlip(currentPanel, nextPanel, direction) {
        isMenuAnimating = true;
        if (menuBook) {
          menuBook.classList.add('is-flipping');
          menuBook.style.height = Math.max(currentPanel.offsetHeight, nextPanel.offsetHeight) + 'px';
        }
        currentPanel.classList.add(direction === 'forward' ? 'is-turning-out-forward' : 'is-turning-out-back');
        nextPanel.removeAttribute('hidden');
        nextPanel.classList.add(direction === 'forward' ? 'is-turning-in-forward' : 'is-turning-in-back');
        var finished = 0;
        function done() { if (++finished < 2) return; cleanupFlip(currentPanel, nextPanel); }
        function onOutEnd(e) { if (e.target !== currentPanel) return; currentPanel.removeEventListener('animationend', onOutEnd); done(); }
        function onInEnd(e) { if (e.target !== nextPanel) return; nextPanel.removeEventListener('animationend', onInEnd); done(); }
        currentPanel.addEventListener('animationend', onOutEnd);
        nextPanel.addEventListener('animationend', onInEnd);
        setTimeout(function () {
          if (!isMenuAnimating) return;
          currentPanel.removeEventListener('animationend', onOutEnd);
          nextPanel.removeEventListener('animationend', onInEnd);
          cleanupFlip(currentPanel, nextPanel);
        }, 620);
      }
      function activateTab(tab) {
        if (!tab || isMenuAnimating) return;
        var targetId = tab.getAttribute('aria-controls');
        var nextPanel = document.getElementById(targetId);
        var currentPanel = getActivePanel();
        if (!nextPanel || nextPanel === currentPanel) { setTabState(tab); return; }
        var direction = panels.indexOf(nextPanel) > panels.indexOf(currentPanel) ? 'forward' : 'back';
        setTabState(tab);
        if (prefersReduced || !menuBook) {
          panels.forEach(function (p) { if (p === nextPanel) p.removeAttribute('hidden'); else p.setAttribute('hidden', ''); });
          return;
        }
        isMenuAnimating = true;
        animatingPair = { current: currentPanel, next: nextPanel };
        nextPanel.removeAttribute('hidden');
        if (window.innerWidth >= 768) {
          startLeafFlip(currentPanel, nextPanel, direction);
        } else {
          startStackFlip(currentPanel, nextPanel, direction);
        }
      }
      tabs.forEach(function (tab, idx) {
        tab.addEventListener('click', function () { activateTab(tab); });
        tab.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowRight') { e.preventDefault(); var next = tabs[(idx + 1) % tabs.length]; next.focus(); activateTab(next); }
          else if (e.key === 'ArrowLeft') { e.preventDefault(); var prev = tabs[(idx - 1 + tabs.length) % tabs.length]; prev.focus(); activateTab(prev); }
          else if (e.key === 'Home') { e.preventDefault(); tabs[0].focus(); activateTab(tabs[0]); }
          else if (e.key === 'End') { e.preventDefault(); var last = tabs[tabs.length - 1]; last.focus(); activateTab(last); }
        });
      });
      var lastDesktop = window.innerWidth >= 768;
      window.addEventListener('resize', function () {
        var isDesktop = window.innerWidth >= 768;
        if ((isDesktop !== lastDesktop) && animatingPair) {
          cleanupFlip(animatingPair.current, animatingPair.next);
        }
        lastDesktop = isDesktop;
      }, { passive: true });

      // 3. Book a Table smooth scroll +  Reservation Form
      document.querySelectorAll('[data-open-reserve]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var visitSection = document.getElementById('visit');
          var nameInput = document.getElementById('guest-name');
          if (visitSection) {
            visitSection.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
            setTimeout(function () {
              if (nameInput) nameInput.focus();
            }, prefersReduced ? 0 : 450);
          }
        });
      });

      var form = document.getElementById('reservation-form');
      var confirmation = document.getElementById('reservation-confirmation');
      var confirmationText = document.getElementById('reservation-confirmation-text');
      var resetBtn = document.getElementById('reservation-reset-btn');

      if (form && confirmation && confirmationText) {
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var nameVal = document.getElementById('guest-name').value.trim() || 'Guest';
          var partyVal = document.getElementById('party-size').value;
          var dayVal = document.getElementById('brunch-day').value;
          confirmationText.textContent = 'Thanks, ' + nameVal + '. We’ve got your request for ' + partyVal + ' guests on ' + dayVal + '. We’ll confirm by email shortly.';
          form.setAttribute('hidden', '');
          confirmation.classList.remove('banner-enter');
          void confirmation.offsetWidth;
          confirmation.classList.add('banner-enter');
          confirmation.removeAttribute('hidden');
        });
      }

      if (resetBtn && form && confirmation) {
        resetBtn.addEventListener('click', function () {
          confirmation.setAttribute('hidden', '');
          form.removeAttribute('hidden');
        });
      }

      // 4. Scroll Photo Reveals & Subtle Desktop Pointer Float
      if (!prefersReduced) {
        var photos = document.querySelectorAll('.reveal-photo');
        if ('IntersectionObserver' in window) {
          var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                entry.target.classList.remove('is-pending');
                io.unobserve(entry.target);
              }
            });
          }, { threshold: 0.12 });

          photos.forEach(function (img) {
            var rect = img.getBoundingClientRect();
            if (rect.top > window.innerHeight) {
              img.classList.add('is-pending');
              io.observe(img);
            }
          });
        }

        // Subtle pointer interaction on desktop for floating sticker, 3D plate & 3D newspaper
        var floaters = document.querySelectorAll('[data-pointer-float]');
        var plates = document.querySelectorAll('[data-pointer-plate]');
        var newspapers = document.querySelectorAll('[data-pointer-newspaper]');
        if ((floaters.length || plates.length || newspapers.length) && window.matchMedia('(pointer: fine)').matches) {
          var pointerFrame = 0;
          var px = 0, py = 0;
          window.addEventListener('mousemove', function (e) {
            px = e.clientX;
            py = e.clientY;
            if (pointerFrame) return;
            pointerFrame = window.requestAnimationFrame(function () {
              pointerFrame = 0;
              var nx = (px / window.innerWidth - 0.5) * 2;
              var ny = (py / window.innerHeight - 0.5) * 2;
              floaters.forEach(function (el) {
                var strength = parseFloat(el.getAttribute('data-pointer-float')) || 10;
                el.style.transform = 'translate3d(' + (nx * strength).toFixed(1) + 'px, ' + (ny * strength).toFixed(1) + 'px, 0) rotate(6deg)';
              });
              plates.forEach(function (plate) {
                var tiltY = (nx * 7).toFixed(2);
                var tiltX = (-ny * 7).toFixed(2);
                plate.style.transform = 'perspective(1000px) rotateX(' + tiltX + 'deg) rotateY(' + tiltY + 'deg)';
              });
              newspapers.forEach(function (paper) {
                var tiltY = (-1.8 + nx * 1.4).toFixed(2);
                var tiltX = (3.5 - ny * 1.4).toFixed(2);
                paper.style.transform = 'rotateX(' + tiltX + 'deg) rotateY(' + tiltY + 'deg) rotateZ(-0.4deg)';
              });
            });
          }, { passive: true });
        }
      }
    })();
