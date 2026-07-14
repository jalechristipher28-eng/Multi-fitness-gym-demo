/* ============================================================
   ATTILI GYM – script.js
   All interactive behaviour: navbar, menu, progress bar,
   back-to-top, counters, testimonial slider, scroll reveal.
   No frameworks – plain ES6 JavaScript.
   ============================================================ */

/* ============================================================
   1. UTILITY – run after DOM is ready
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {

  /* ----------------------------------------------------------
     2. SCROLL PROGRESS BAR
     Shows how far down the page the user has scrolled.
  ---------------------------------------------------------- */
  const progressBar = document.getElementById('scroll-progress-bar');

  function updateProgressBar() {
    const scrollTop    = window.scrollY;
    const docHeight    = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled     = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = scrolled + '%';
  }

  /* ----------------------------------------------------------
     3. STICKY / GLASS NAVBAR
     Adds .scrolled class when page is scrolled past 60px.
  ---------------------------------------------------------- */
  const navbar = document.getElementById('navbar');

  function updateNavbar() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  /* ----------------------------------------------------------
     4. BACK-TO-TOP BUTTON
     Appears after scrolling 400px; smooth-scrolls to top.
  ---------------------------------------------------------- */
  const backToTopBtn = document.getElementById('back-to-top');

  function updateBackToTop() {
    if (window.scrollY > 400) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }
  }

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ----------------------------------------------------------
     5. HAMBURGER / MOBILE MENU
     Toggles the slide-down drawer on small screens.
  ---------------------------------------------------------- */
  const hamburger   = document.getElementById('hamburger');
  const mobileMenu  = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  function closeMenu() {
    hamburger.classList.remove('active');
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    // Prevent body scroll while menu is open
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close menu when any mobile link is clicked
  mobileLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close menu when clicking outside
  document.addEventListener('click', e => {
    if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) {
      closeMenu();
    }
  });

  /* ----------------------------------------------------------
     6. SCROLL REVEAL ANIMATIONS
     Uses IntersectionObserver to add .visible to elements
     when they enter the viewport.
  ---------------------------------------------------------- */
  const revealSelectors = '.reveal-up, .reveal-left, .reveal-right, .reveal-zoom';
  const revealElements  = document.querySelectorAll(revealSelectors);

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Once visible, no need to observe further
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,  // trigger when 12% of element is visible
      rootMargin: '0px 0px -40px 0px'
    }
  );

  revealElements.forEach(el => revealObserver.observe(el));

  /* ----------------------------------------------------------
     7. STATS COUNTER ANIMATION
     Counts up from 0 to data-target value when the stats
     section enters the viewport.
  ---------------------------------------------------------- */
  const statNums   = document.querySelectorAll('.stat-num');
  let   countersStarted = false;

  function animateCounters() {
    statNums.forEach(numEl => {
      const target   = parseInt(numEl.getAttribute('data-target'), 10);
      const duration = 1800; // ms
      const step     = Math.ceil(target / (duration / 16)); // ~60fps
      let   current  = 0;

      const timer = setInterval(() => {
        current += step;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        numEl.textContent = current.toLocaleString('en-IN');
      }, 16);
    });
  }

  const statsSection  = document.getElementById('stats');
  const statsObserver = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && !countersStarted) {
        countersStarted = true;
        animateCounters();
        statsObserver.disconnect();
      }
    },
    { threshold: 0.4 }
  );

  if (statsSection) statsObserver.observe(statsSection);

  /* ----------------------------------------------------------
     8. TESTIMONIAL SLIDER
     Auto-advances every 5 seconds; also supports prev/next
     buttons and dot navigation.
  ---------------------------------------------------------- */
  const slides   = document.querySelectorAll('.testimonial-slide');
  const dots     = document.querySelectorAll('.dot');
  const prevBtn  = document.getElementById('prev-btn');
  const nextBtn  = document.getElementById('next-btn');
  let   current  = 0;
  let   autoPlay = null;

  /**
   * Show slide at index `index`.
   * @param {number} index
   */
  function showSlide(index) {
    // Wrap around
    const total = slides.length;
    index = ((index % total) + total) % total;

    // Remove active from current
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');

    // Set new current
    current = index;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  function startAutoPlay() {
    clearInterval(autoPlay);
    autoPlay = setInterval(() => showSlide(current + 1), 5000);
  }

  // Previous button
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      showSlide(current - 1);
      startAutoPlay(); // reset timer
    });
  }

  // Next button
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      showSlide(current + 1);
      startAutoPlay();
    });
  }

  // Dot navigation
  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      showSlide(parseInt(dot.getAttribute('data-index'), 10));
      startAutoPlay();
    });
  });

  // Touch / swipe support for slider
  const sliderWrapper = document.getElementById('testimonial-slider');
  if (sliderWrapper) {
    let touchStartX = 0;
    let touchEndX   = 0;

    sliderWrapper.addEventListener('touchstart', e => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    sliderWrapper.addEventListener('touchend', e => {
      touchEndX = e.changedTouches[0].clientX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 40) {
        showSlide(diff > 0 ? current + 1 : current - 1);
        startAutoPlay();
      }
    }, { passive: true });
  }

  // Pause auto-play on hover/focus
  const testimonialSection = document.getElementById('testimonials');
  if (testimonialSection) {
    testimonialSection.addEventListener('mouseenter', () => clearInterval(autoPlay));
    testimonialSection.addEventListener('mouseleave', startAutoPlay);
    testimonialSection.addEventListener('focusin',    () => clearInterval(autoPlay));
    testimonialSection.addEventListener('focusout',   startAutoPlay);
  }

  // Start auto-play
  startAutoPlay();

  /* ----------------------------------------------------------
     9. CONTACT FORM – CLIENT-SIDE HANDLING
     Shows success message on submit (no backend needed).
  ---------------------------------------------------------- */
  const contactForm   = document.getElementById('contact-form');
  const formSuccess   = document.getElementById('form-success');

  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();

      // Basic validation
      const name  = contactForm.querySelector('#name').value.trim();
      const email = contactForm.querySelector('#email').value.trim();

      if (!name || !email) {
        // Highlight empty required fields
        [contactForm.querySelector('#name'), contactForm.querySelector('#email')].forEach(field => {
          if (!field.value.trim()) {
            field.style.borderColor = '#e31b1b';
            field.addEventListener('input', () => {
              field.style.borderColor = '';
            }, { once: true });
          }
        });
        return;
      }

      // Simulate form submission (replace with real endpoint if needed)
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      submitBtn.textContent = 'Sending…';
      submitBtn.disabled = true;

      setTimeout(() => {
        formSuccess.style.display = 'block';
        contactForm.reset();
        submitBtn.textContent = 'Send Message';
        submitBtn.disabled = false;

        // Hide success message after 6 seconds
        setTimeout(() => {
          formSuccess.style.display = 'none';
        }, 6000);
      }, 1200);
    });
  }

  /* ----------------------------------------------------------
     10. SMOOTH SCROLL for anchor links
     Adds extra offset to account for fixed navbar height.
     (CSS scroll-padding-top handles most cases, but this
      ensures consistency across browsers.)
  ---------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();

      const navHeight = navbar.offsetHeight;
      const targetTop = targetEl.getBoundingClientRect().top + window.scrollY - navHeight;

      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    });
  });

  /* ----------------------------------------------------------
     11. FOOTER YEAR – auto-update copyright year
  ---------------------------------------------------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ----------------------------------------------------------
     12. ACTIVE NAV LINK HIGHLIGHT
     Highlights the nav link whose section is currently
     in view using IntersectionObserver.
  ---------------------------------------------------------- */
  const sections  = document.querySelectorAll('section[id], footer[id]');
  const navAnchors = document.querySelectorAll('.nav-links a');

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navAnchors.forEach(a => {
            a.style.color = '';
            if (a.getAttribute('href') === `#${id}`) {
              a.style.color = 'var(--red)';
            }
          });
        }
      });
    },
    {
      threshold: 0.35,
      rootMargin: `-${navbar.offsetHeight}px 0px 0px 0px`
    }
  );

  sections.forEach(section => sectionObserver.observe(section));

  /* ----------------------------------------------------------
     13. GALLERY LIGHTBOX (simple keyboard-accessible overlay)
  ---------------------------------------------------------- */
  const galleryItems = document.querySelectorAll('.gallery-item');

  // Create lightbox elements
  const lightbox       = document.createElement('div');
  lightbox.id          = 'lightbox';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', 'Image lightbox');
  lightbox.style.cssText = `
    display:none; position:fixed; inset:0; z-index:99999;
    background:rgba(0,0,0,0.93); align-items:center; justify-content:center;
    cursor:zoom-out; animation: fadeInLb 0.25s ease;
  `;

  const lightboxImg = document.createElement('img');
  lightboxImg.style.cssText = `
    max-width:90vw; max-height:88vh; border-radius:8px;
    box-shadow:0 8px 40px rgba(0,0,0,0.8); object-fit:contain;
    cursor:default; animation: scaleInLb 0.25s ease;
  `;

  const closeLbBtn = document.createElement('button');
  closeLbBtn.innerHTML = '&times;';
  closeLbBtn.setAttribute('aria-label', 'Close image');
  closeLbBtn.style.cssText = `
    position:absolute; top:20px; right:28px; background:none; border:none;
    color:#fff; font-size:2.8rem; cursor:pointer; line-height:1; opacity:0.7;
  `;
  closeLbBtn.addEventListener('mouseenter', () => closeLbBtn.style.opacity = '1');
  closeLbBtn.addEventListener('mouseleave', () => closeLbBtn.style.opacity = '0.7');

  lightbox.appendChild(lightboxImg);
  lightbox.appendChild(closeLbBtn);
  document.body.appendChild(lightbox);

  // Inject keyframe animations
  const lbStyles = document.createElement('style');
  lbStyles.textContent = `
    @keyframes fadeInLb  { from { opacity:0; } to { opacity:1; } }
    @keyframes scaleInLb { from { transform:scale(0.9); } to { transform:scale(1); } }
  `;
  document.head.appendChild(lbStyles);

  function openLightbox(src, alt) {
    lightboxImg.src = src.replace(/w=\d+/, 'w=1600');
    lightboxImg.alt = alt;
    lightbox.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    closeLbBtn.focus();
  }

  function closeLightbox() {
    lightbox.style.display = 'none';
    document.body.style.overflow = '';
  }

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      if (img) openLightbox(img.src, img.alt);
    });
  });

  // Close on overlay click
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) closeLightbox();
  });

  // Close button
  closeLbBtn.addEventListener('click', closeLightbox);

  // Close on Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && lightbox.style.display === 'flex') {
      closeLightbox();
    }
  });

  /* ----------------------------------------------------------
     14. SCROLL EVENT DISPATCHER
     All scroll-dependent updates are batched here using
     requestAnimationFrame to avoid jank.
  ---------------------------------------------------------- */
  let ticking = false;

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(() => {
        updateProgressBar();
        updateNavbar();
        updateBackToTop();
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  // Initial call to set correct state on page load
  updateProgressBar();
  updateNavbar();
  updateBackToTop();

}); // end DOMContentLoaded
