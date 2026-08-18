/* =========================================================
   Portfolio scrollytelling — script.js
   Vanilla JS: IntersectionObserver + scroll con rAF throttle
   ========================================================= */

(() => {
  'use strict';

  // -------------------------------------------------------
  // Datos de proyectos — edita este array para añadir/quitar
  // proyectos. Ver README.md para instrucciones.
  // -------------------------------------------------------
  const projects = [
    {
      title: 'Panel de analítica en tiempo real',
      year: '2025',
      desc: 'Dashboard con gráficos en vivo, filtros dinámicos y exportación de reportes. Enfocado en rendimiento con datasets grandes.',
      tags: ['JavaScript', 'Canvas API', 'WebSockets'],
    },
    {
      title: 'E-commerce headless',
      year: '2024',
      desc: 'Tienda online desacoplada de su backend, con carrito persistente, checkout optimizado y animaciones de transición entre vistas.',
      tags: ['HTML/CSS', 'REST API', 'Accesibilidad'],
    },
    {
      title: 'Landing scroll-driven',
      year: '2024',
      desc: 'Landing page narrativa con animaciones atadas al scroll, similar en espíritu a este propio portafolio.',
      tags: ['CSS Animations', 'IntersectionObserver'],
    },
    {
      title: 'Sistema de diseño interno',
      year: '2023',
      desc: 'Librería de componentes reutilizables con documentación viva y theming claro/oscuro.',
      tags: ['Design System', 'CSS Variables'],
    },
  ];

  // -------------------------------------------------------
  // Referencias DOM
  // -------------------------------------------------------
  const progressBar = document.getElementById('progressBar');
  const sectionNumberEl = document.getElementById('sectionNumber');
  const projectsList = document.getElementById('projectsList');
  const navLinks = document.querySelectorAll('[data-nav-link]');
  const sections = document.querySelectorAll('[data-section]');
  const revealEls = document.querySelectorAll('[data-reveal]');
  const revealTextEl = document.querySelector('[data-reveal-text]');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.matchMedia('(max-width: 767px)').matches;

  const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

  // -------------------------------------------------------
  // Render dinámico de proyectos desde el array `projects`
  // -------------------------------------------------------
  function renderProjects() {
    projectsList.innerHTML = projects
      .map(
        (p, i) => `
      <article class="project-card">
        <div class="project-card__top">
          <span class="project-card__index">${String(i + 1).padStart(2, '0')}</span>
          <span class="project-card__index">${p.year || ''}</span>
        </div>
        <h3 class="project-card__title">${p.title}</h3>
        <p class="project-card__desc">${p.desc}</p>
        <div class="project-card__tags">
          ${p.tags.map((t) => `<span>${t}</span>`).join('')}
        </div>
      </article>`
      )
      .join('');
  }

  // -------------------------------------------------------
  // Envuelve cada palabra del texto "About" en un <span>
  // para poder revelarlas progresivamente según el scroll.
  // -------------------------------------------------------
  function wrapWords(el) {
    const text = el.textContent.trim();
    el.innerHTML = text
      .split(/\s+/)
      .map((w) => `<span class="word">${w}</span>`)
      .join(' ');
  }

  // -------------------------------------------------------
  // IntersectionObserver: entra/sale del viewport -> toggle
  // de clases (no depende del scroll continuo, es más barato
  // para elementos que solo necesitan aparecer una vez o
  // reaccionar a entrada/salida binaria).
  // -------------------------------------------------------
  function setupRevealObserver() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('is-visible', entry.isIntersecting);
        });
      },
      { threshold: 0.2 }
    );
    revealEls.forEach((el) => observer.observe(el));
  }

  // Los project-cards aparecen "uno a uno" con un pequeño
  // retraso escalonado en vez de todos a la vez.
  function setupProjectCardsObserver() {
    const cards = document.querySelectorAll('.project-card');
    cards.forEach((card, i) => {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setTimeout(() => entry.target.classList.add('is-visible'), i * 130);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15 }
      );
      observer.observe(card);
    });
  }

  // Sección activa: decide qué número mostrar y qué link de
  // nav resaltar. Usamos varios thresholds para detectar
  // cuándo una sección ocupa una porción relevante del viewport.
  function setupSectionObserver() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.4) {
            updateSectionNumber(entry.target.dataset.index);
            updateActiveNavLink(entry.target.id);
          }
        });
      },
      { threshold: [0.4, 0.5, 0.6, 0.75] }
    );
    sections.forEach((s) => observer.observe(s));
  }

  let currentSectionIdx = null;
  function updateSectionNumber(idx) {
    if (idx === currentSectionIdx) return;
    currentSectionIdx = idx;
    const num = String(Number(idx) + 1).padStart(2, '0');
    // pequeño fade + desplazamiento al cambiar de sección
    sectionNumberEl.style.opacity = '0.15';
    sectionNumberEl.style.transform = 'translateY(16px)';
    setTimeout(() => {
      sectionNumberEl.textContent = num;
      sectionNumberEl.style.opacity = '0.5';
      sectionNumberEl.style.transform = 'translateY(0)';
    }, 180);
  }

  function updateActiveNavLink(sectionId) {
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${sectionId}`);
    });
  }

  // -------------------------------------------------------
  // Scroll suave para los links de navegación, respetando
  // la preferencia de reduced-motion del usuario.
  // -------------------------------------------------------
  function setupSmoothScroll() {
    navLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (!href || !href.startsWith('#')) return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      });
    });
  }

  // =========================================================
  // CÁLCULO DE PROGRESO DE SCROLL
  // -----------------------------------------------------------
  // En vez de recalcular en cada evento "scroll" (que puede
  // dispararse decenas de veces por segundo y bloquear el hilo
  // principal), guardamos solo la última posición conocida y
  // programamos el trabajo pesado dentro de un
  // requestAnimationFrame. Si ya hay un frame pendiente
  // ("ticking"), no encolamos otro: así el trabajo real queda
  // limitado a ~60fps sin importar cuántos eventos de scroll
  // lleguen entre frames.
  // =========================================================
  let lastScrollY = window.scrollY;
  let ticking = false;

  function onScroll() {
    lastScrollY = window.scrollY;
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }

  function update() {
    updateProgressBar();
    updateRevealTextProgress();
    if (!isMobile() && !prefersReducedMotion) {
      updateParallax();
    }
    ticking = false; // libera el flag para el próximo frame
  }

  // Barra fija arriba: % de scroll total del documento.
  function updateProgressBar() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (lastScrollY / docHeight) * 100 : 0;
    progressBar.style.width = `${progress}%`;
  }

  // Revela las palabras del bloque "About" de forma progresiva
  // a medida que el bloque atraviesa el viewport (no es un
  // simple on/off: el número de palabras visibles depende del
  // % de scroll recorrido dentro de esa franja).
  function updateRevealTextProgress() {
    if (!revealTextEl) return;
    const words = revealTextEl.__words || (revealTextEl.__words = revealTextEl.querySelectorAll('.word'));
    const rect = revealTextEl.getBoundingClientRect();
    const vh = window.innerHeight;
    // progreso 0 -> 1 mientras el bloque entra y recorre el viewport
    const progress = clamp((vh - rect.top) / (vh + rect.height), 0, 1);
    const activeCount = Math.floor(progress * words.length);
    words.forEach((w, i) => {
      if (i < activeCount) {
        if (!w.classList.contains('is-visible')) w.classList.add('is-visible');
      } else if (w.classList.contains('is-visible')) {
        w.classList.remove('is-visible');
      }
    });
  }

  // Parallax: mueve capas decorativas y textos del hero en
  // proporción a su posición respecto al centro del viewport.
  // `data-speed` (0-1) controla qué tanto se desplaza cada
  // elemento respecto al scroll real -> sensación de profundidad.
  function updateParallax() {
    const parallaxEls = document.querySelectorAll('[data-speed]');
    parallaxEls.forEach((el) => {
      const speed = parseFloat(el.dataset.speed) || 0.2;
      const rect = el.getBoundingClientRect();
      const distanceFromCenter = rect.top + rect.height / 2 - window.innerHeight / 2;
      const offset = distanceFromCenter * speed * -0.3;
      el.style.transform = `translateY(${offset}px)`;
    });
  }

  // -------------------------------------------------------
  // Init
  // -------------------------------------------------------
  function init() {
    renderProjects();
    if (revealTextEl) wrapWords(revealTextEl);

    setupRevealObserver();
    setupProjectCardsObserver();
    setupSectionObserver();
    setupSmoothScroll();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    update(); // estado inicial correcto sin esperar el primer scroll
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
