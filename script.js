/* =========================================================
   FERRETERÍA CACIQUE — Interacciones
   - Links de WhatsApp centralizados
   - Menú móvil + scroll spy
   - Carrusel del hero (con bucle infinito)
   - Botón "volver arriba"
   - Animaciones de aparición
   ========================================================= */
(() => {
  'use strict';

  /* ⚠️ CONFIGURACIÓN: reemplazar por el número real de WhatsApp
     de la ferretería (formato internacional, sin "+" ni espacios).
     Ejemplo Argentina: 54 9 223 XXX XXXX → "549223XXXXXXX" */
  const WHATSAPP_NUMBER = '5492230000000';
  const AUTOPLAY_MS = 5500;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));

  document.documentElement.classList.add('js');

  /* ---------------------------------------------------------
     1. Links de WhatsApp (botones, tarjetas, footer, flotante)
     --------------------------------------------------------- */
  function initWhatsAppLinks() {
    $$('[data-wa]').forEach((el) => {
      const message = el.dataset.wa || 'Hola! Quiero hacer una consulta a Ferretería Cacique.';
      el.setAttribute('href', `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`);
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    });
  }

  /* ---------------------------------------------------------
     2. Navbar: menú móvil, sombra y link activo
     --------------------------------------------------------- */
  function initNavbar() {
    const navbar = $('#navbar');
    const toggle = $('#navToggle');
    const menu = $('#navMenu');
    const links = $$('.nav-link');
    const sections = links
      .map((link) => $(link.getAttribute('href')))
      .filter(Boolean);

    const closeMenu = () => {
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menú');
    };

    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
    });

    // Cerrar al elegir una opción
    $$('a', menu).forEach((link) => link.addEventListener('click', closeMenu));

    // Cerrar con Escape o clic fuera
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.classList.contains('is-open')) {
        closeMenu();
        toggle.focus();
      }
    });
    document.addEventListener('click', (event) => {
      if (
        menu.classList.contains('is-open') &&
        !menu.contains(event.target) &&
        !toggle.contains(event.target)
      ) {
        closeMenu();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) closeMenu();
    });

    // Scroll spy
    const setActiveLink = () => {
      const offset = navbar.offsetHeight + 90;
      const scrollY = window.scrollY;
      let currentId = sections[0] ? sections[0].id : 'inicio';

      sections.forEach((section) => {
        if (section.offsetTop - offset <= scrollY) currentId = section.id;
      });

      // Si llegamos al final de la página, marcar la última sección
      if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 4) {
        const last = sections[sections.length - 1];
        if (last) currentId = last.id;
      }

      links.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('href') === `#${currentId}`);
      });
    };

    return { setActiveLink, navbar };
  }

  /* ---------------------------------------------------------
     3. Carrusel del hero (bucle infinito)
     Se clonan la primera y la última diapositiva: al pasar de
     la última se desliza hasta el clon de la primera y, sin
     animación visible, se salta a la primera real. Igual al revés.
     --------------------------------------------------------- */
  function initCarousel() {
    const hero = $('.hero');
    const track = $('#heroTrack');
    const realSlides = $$('.hero__slide', track);
    const dotsWrap = $('#heroDots');
    const prevBtn = $('#heroPrev');
    const nextBtn = $('#heroNext');
    if (!hero || !track || realSlides.length === 0) return;

    const count = realSlides.length;
    const FALLBACK_MS = 1000; // margen por si no llega "transitionend"
    let pos = 1;              // 0 = clon final · 1..count = reales · count+1 = clon inicial
    let timer = null;
    let fallbackTimer = null;
    let isPaused = false;
    let isAnimating = false;

    // Crear clones para el efecto bucle
    const lastClone = realSlides[count - 1].cloneNode(true);
    const firstClone = realSlides[0].cloneNode(true);

    [lastClone, firstClone].forEach((clone) => {
      const slide = clone; // alias para claridad
      slide.classList.add('hero__slide--clone');
      slide.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
      slide.setAttribute('aria-hidden', 'true');
      slide.removeAttribute('aria-label');
      // El clon no debe duplicar el h1 de la página
      slide.querySelectorAll('h1').forEach((h1) => {
        const p = document.createElement('p');
        p.className = h1.className;
        p.innerHTML = h1.innerHTML;
        h1.replaceWith(p);
      });
      if ('inert' in slide) slide.inert = true;
    });

    // Orden final: [clon última] [real 1] ... [real n] [clon primera]
    track.insertBefore(lastClone, realSlides[0]);
    track.appendChild(firstClone);

    // Indicadores (solo para las diapositivas reales)
    const dots = realSlides.map((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'hero__dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Ir a la diapositiva ${i + 1} de ${count}`);
      dot.addEventListener('click', () => {
        goToReal(i);
        restartAutoplay();
      });
      dotsWrap.appendChild(dot);
      return dot;
    });

    const realIndex = (p) => ((p - 1) % count + count) % count;

    function updateUI() {
      const current = realIndex(pos);

      realSlides.forEach((slide, i) => {
        const active = i === current;
        slide.setAttribute('aria-hidden', String(!active));
        if ('inert' in slide) slide.inert = !active;
      });

      dots.forEach((dot, i) => {
        const active = i === current;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', String(active));
      });
    }

    function applyPosition(animate) {
      if (!animate) {
        track.style.transition = 'none';
        track.style.transform = `translateX(-${pos * 100}%)`;
        void track.offsetWidth; // forzar reflow para que el salto sea inmediato
        track.style.transition = '';
      } else {
        track.style.transition = '';
        track.style.transform = `translateX(-${pos * 100}%)`;
      }
    }

    function finishMove() {
      if (!isAnimating) return;
      isAnimating = false;
      window.clearTimeout(fallbackTimer);

      // Si estamos sobre un clon, saltar sin animación a la diapositiva real
      if (pos === count + 1) {
        pos = 1;
        applyPosition(false);
      } else if (pos === 0) {
        pos = count;
        applyPosition(false);
      }
      updateUI();
    }

    function moveTo(nextPos) {
      if (isAnimating) return;
      isAnimating = true;
      pos = nextPos;
      applyPosition(true);
      updateUI();
      window.clearTimeout(fallbackTimer);
      fallbackTimer = window.setTimeout(finishMove, FALLBACK_MS);
    }

    function next() {
      if (isAnimating) return;
      moveTo(pos + 1);
    }

    function prev() {
      if (isAnimating) return;
      moveTo(pos - 1);
    }

    function goToReal(i) {
      if (isAnimating) return;
      const target = i + 1;
      if (target === pos) return;
      moveTo(target);
    }

    track.addEventListener('transitionend', (event) => {
      if (event.target === track && event.propertyName === 'transform') finishMove();
    });

    function startAutoplay() {
      if (prefersReducedMotion || timer !== null) return;
      timer = window.setInterval(() => {
        if (!isPaused && !document.hidden && !isAnimating) next();
      }, AUTOPLAY_MS);
    }

    function stopAutoplay() {
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    function restartAutoplay() {
      stopAutoplay();
      startAutoplay();
    }

    prevBtn.addEventListener('click', () => {
      prev();
      restartAutoplay();
    });
    nextBtn.addEventListener('click', () => {
      next();
      restartAutoplay();
    });

    // Pausa al pasar el mouse o al enfocar un elemento del carrusel
    hero.addEventListener('mouseenter', () => { isPaused = true; });
    hero.addEventListener('mouseleave', () => { isPaused = false; });
    hero.addEventListener('focusin', () => { isPaused = true; });
    hero.addEventListener('focusout', (event) => {
      if (!hero.contains(event.relatedTarget)) isPaused = false;
    });

    // Teclado
    hero.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        prev();
        restartAutoplay();
      } else if (event.key === 'ArrowRight') {
        next();
        restartAutoplay();
      }
    });

    // Gestos táctiles (swipe)
    let touchStartX = 0;
    let touchStartY = 0;
    let isTouching = false;

    hero.addEventListener('touchstart', (event) => {
      if (event.target.closest('a, button')) return;
      const touch = event.changedTouches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
      isTouching = true;
      isPaused = true;
    }, { passive: true });

    hero.addEventListener('touchend', (event) => {
      if (!isTouching) return;
      isTouching = false;
      isPaused = false;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) next();
        else prev();
        restartAutoplay();
      }
    }, { passive: true });

    // Posición inicial: primera diapositiva real (pos = 1)
    applyPosition(false);
    updateUI();
    startAutoplay();
  }

  /* ---------------------------------------------------------
     4. Botón "volver arriba"
     --------------------------------------------------------- */
  function initBackToTop() {
    const button = $('#backToTop');
    if (!button) return;

    let visible = false;

    const update = () => {
      // Mostrar solo cuando falta menos de media pantalla para llegar al fondo
      const remaining = document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
      const shouldShow = window.scrollY > 0 && remaining <= window.innerHeight * 0.5;
      if (shouldShow === visible) return;
      visible = shouldShow;
      button.classList.toggle('is-visible', visible);
      button.tabIndex = visible ? 0 : -1;
      button.setAttribute('aria-hidden', String(!visible));
    };

    button.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });

    return update;
  }

  /* ---------------------------------------------------------
     5. Animaciones de aparición al hacer scroll
     --------------------------------------------------------- */
  function initReveal() {
    const items = $$('.reveal');
    if (items.length === 0) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    items.forEach((item, i) => {
      // Pequeño escalonado dentro de grillas
      item.style.setProperty('--reveal-delay', `${(i % 3) * 70}ms`);
      observer.observe(item);
    });
  }

  /* ---------------------------------------------------------
     6. Año dinámico en el footer
     --------------------------------------------------------- */
  function initYear() {
    const year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  /* ---------------------------------------------------------
     Inicialización
     --------------------------------------------------------- */
  function init() {
    initWhatsAppLinks();
    const { setActiveLink, navbar } = initNavbar();
    initCarousel();
    const updateBackToTop = initBackToTop();
    initReveal();
    initYear();

    const onScroll = () => {
      navbar.classList.toggle('is-scrolled', window.scrollY > 10);
      setActiveLink();
      if (updateBackToTop) updateBackToTop();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
