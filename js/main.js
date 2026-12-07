(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#site-nav');

  if (toggle && nav) {
    const closeMenu = () => {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menú');
      nav.classList.remove('is-open');
    };

    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Abrir menú' : 'Cerrar menú');
      nav.classList.toggle('is-open', !isOpen);
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        toggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (toggle.getAttribute('aria-expanded') === 'true' && !nav.contains(event.target) && !toggle.contains(event.target)) {
        closeMenu();
      }
    });
  }

  const logoDialog = document.querySelector('#logo-dialog');
  if (logoDialog && typeof logoDialog.showModal === 'function') {
    const previewImage = logoDialog.querySelector('.logo-dialog-image');
    const previewTitle = logoDialog.querySelector('#logo-dialog-title');
    document.querySelectorAll('.company-preview').forEach((link) => {
      link.addEventListener('click', (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const name = link.querySelector('.company-name').textContent;
        previewImage.src = link.href;
        previewImage.alt = `Logotipo de ${name}`;
        previewTitle.textContent = name;
        logoDialog.showModal();
      });
    });
    logoDialog.querySelector('.logo-dialog-close').addEventListener('click', () => logoDialog.close());
    logoDialog.addEventListener('click', (event) => {
      const bounds = logoDialog.getBoundingClientRect();
      if (event.target === logoDialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) logoDialog.close();
    });
  }

  // El contenido sigue visible sin JavaScript o si se prefiere reducir movimiento.
  const revealMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if ('IntersectionObserver' in window && !revealMotion.matches) {
    const concepts = [...document.querySelectorAll('#nosotros .about-intro, #nosotros .purpose-card, #nosotros .about-values > h3, #nosotros .values-grid li')];
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });
    concepts.forEach((concept) => {
      concept.classList.add('scroll-concept');
      revealObserver.observe(concept);
    });
    revealMotion.addEventListener('change', (event) => {
      if (event.matches) {
        revealObserver.disconnect();
        concepts.forEach((concept) => concept.classList.add('is-revealed'));
      }
    });
  }

  const year = document.querySelector('#current-year');
  if (year) year.textContent = new Date().getFullYear();

  const brandsCarousel = document.querySelector('.brands-carousel');
  if (brandsCarousel) {
    const brandsTrack = brandsCarousel.querySelector('.brands-track');
    const rotationToggle = document.querySelector('.carousel-toggle');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let manuallyPaused = reducedMotion.matches;
    reducedMotion.addEventListener('change', (event) => {
      if (event.matches) {
        manuallyPaused = true;
        rotationToggle?.setAttribute('aria-pressed', 'true');
        rotationToggle?.setAttribute('aria-label', 'Reanudar rotación automática');
        if (rotationToggle) rotationToggle.textContent = '▶';
      }
    });
    let pointerInside = false;
    let focusInside = false;
    // No desplazar un contenedor con scroll-snap fuera de la pantalla.
    // Algunos navegadores móviles llevan la página hasta él al animarlo.
    const isCarouselVisible = () => {
      const bounds = brandsCarousel.getBoundingClientRect();
      return bounds.top < window.innerHeight && bounds.bottom > 0;
    };

    if (rotationToggle && manuallyPaused) {
      rotationToggle.setAttribute('aria-pressed', 'true');
      rotationToggle.setAttribute('aria-label', 'Reanudar rotación automática');
      rotationToggle.textContent = '▶';
    }

    const advanceBrand = () => {
      if (manuallyPaused || pointerInside || focusInside || document.hidden || !isCarouselVisible()) return;
      const firstCard = brandsTrack?.firstElementChild;
      if (!firstCard) return;

      const gap = Number.parseFloat(getComputedStyle(brandsTrack).columnGap) || 0;
      const step = firstCard.getBoundingClientRect().width + gap;
      const end = brandsCarousel.scrollWidth - brandsCarousel.clientWidth;
      const nextPosition = brandsCarousel.scrollLeft + step;
      brandsCarousel.scrollTo({
        left: brandsCarousel.scrollLeft >= end - 2 ? 0 : Math.min(nextPosition, end),
        behavior: reducedMotion.matches ? 'instant' : 'smooth',
      });
    };

    document.querySelectorAll('[data-carousel-direction]').forEach((button) => {
      button.addEventListener('click', () => {
        const direction = button.dataset.carouselDirection === 'next' ? 1 : -1;
        brandsCarousel.scrollBy({
          left: direction * brandsCarousel.clientWidth * 0.85,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        });
      });
    });

    if (rotationToggle) {
      rotationToggle.addEventListener('click', () => {
        manuallyPaused = !manuallyPaused;
        rotationToggle.setAttribute('aria-pressed', String(manuallyPaused));
        rotationToggle.setAttribute('aria-label', manuallyPaused ? 'Reanudar rotación automática' : 'Pausar rotación automática');
        rotationToggle.textContent = manuallyPaused ? '▶' : 'Ⅱ';
      });
    }

    brandsCarousel.addEventListener('pointerenter', () => { pointerInside = true; });
    brandsCarousel.addEventListener('pointerleave', () => { pointerInside = false; });
    brandsCarousel.addEventListener('focusin', () => { focusInside = true; });
    brandsCarousel.addEventListener('focusout', (event) => {
      if (!brandsCarousel.contains(event.relatedTarget)) focusInside = false;
    });
    document.addEventListener('visibilitychange', advanceBrand);
    window.setInterval(advanceBrand, 3200);

    brandsCarousel.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        brandsCarousel.scrollBy({
          left: event.key === 'ArrowRight' ? brandsCarousel.clientWidth * 0.85 : -brandsCarousel.clientWidth * 0.85,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        });
      }
    });
  }

  const schedule = [...document.querySelectorAll('.hours-list [data-days]')];
  const timeToMinutes = (value) => {
    const [hour, minute] = value.split(':').map(Number);
    return hour * 60 + minute;
  };
  const hoursFor = (day) => schedule.find((row) => row.dataset.days.split(' ').includes(day));
  const status = document.querySelector('#business-status');
  if (status) {
    const statusCopy = status.querySelector('.status-copy');
    const statusDetail = status.querySelector('.status-detail');
    const formatTime = (minutes) => {
      const hour = Math.floor(minutes / 60);
      const minute = String(minutes % 60).padStart(2, '0');
      const hour12 = hour % 12 || 12;
      const period = hour < 12 ? 'a. m.' : 'p. m.';
      return `${hour12}:${minute} ${period}`;
    };

    const updateBusinessStatus = () => {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Monterrey',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }).formatToParts(new Date());
      const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
      const minutes = Number(values.hour) * 60 + Number(values.minute);
      const today = hoursFor(values.weekday);
      const opens = today ? timeToMinutes(today.dataset.opens) : 0;
      const closes = today ? timeToMinutes(today.dataset.closes) : 0;
      const isOpenDay = Boolean(today);
      const isOpen = isOpenDay && minutes >= opens && minutes < closes;

      status.classList.toggle('is-open', isOpen);
      status.classList.toggle('is-closed', !isOpen);
      statusCopy.textContent = isOpen ? 'Taller abierto' : 'Taller cerrado';

      if (statusDetail) {
        if (isOpen) {
          statusDetail.textContent = `Cierra a las ${formatTime(closes)} · Móvil 24 h`;
        } else if (minutes < opens) {
          statusDetail.textContent = `Abre hoy a las ${formatTime(opens)} · Móvil 24 h`;
        } else {
          const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
          const nextWeekday = days[(days.indexOf(values.weekday) + 1) % 7];
          const nextOpening = timeToMinutes(hoursFor(nextWeekday).dataset.opens);
          statusDetail.textContent = `Abre mañana a las ${formatTime(nextOpening)} · Móvil 24 h`;
        }
      }
    };

    updateBusinessStatus();
    window.setInterval(updateBusinessStatus, 60_000);
  }
})();
