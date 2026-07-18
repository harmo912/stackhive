document.addEventListener('DOMContentLoaded', () => {
 
  /* ---------- LOADER ---------- */
  const loader = document.getElementById('loader');
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('hide'), 500);
  });
  // fallback in case load already fired
  setTimeout(() => loader && loader.classList.add('hide'), 1800);
 
  /* ---------- HEADER SCROLL STATE ---------- */
  const header = document.getElementById('header');
  const onScroll = () => {
    if (window.scrollY > 40) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll);
  onScroll();
 
  /* ---------- MOBILE MENU ---------- */
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  burgerBtn.addEventListener('click', () => {
    const expanded = burgerBtn.getAttribute('aria-expanded') === 'true';
    burgerBtn.setAttribute('aria-expanded', String(!expanded));
    mobileMenu.classList.toggle('open');
  });
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      burgerBtn.setAttribute('aria-expanded', 'false');
      mobileMenu.classList.remove('open');
    });
  });
 
  /* ---------- HERO SLIDESHOW ---------- */
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-slide-dots .dot');
  let slideIndex = 0;
  if (slides.length > 1) {
    setInterval(() => {
      slides[slideIndex].classList.remove('active');
      dots[slideIndex] && dots[slideIndex].classList.remove('active');
      slideIndex = (slideIndex + 1) % slides.length;
      slides[slideIndex].classList.add('active');
      dots[slideIndex] && dots[slideIndex].classList.add('active');
    }, 6000);
  }
 
  /* ---------- SCROLL REVEAL (staggered) ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  const groups = new Map(); // parent -> counter, for stagger delay
 
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const parent = el.parentElement;
        const key = parent;
        const idx = groups.has(key) ? groups.get(key) : 0;
        groups.set(key, idx + 1);
        el.style.transitionDelay = Math.min(idx * 90, 450) + 'ms';
        el.classList.add('visible');
        revealObserver.unobserve(el);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
 
  revealEls.forEach(el => revealObserver.observe(el));
 
  /* ---------- COUNT-UP STATS ---------- */
  const counters = document.querySelectorAll('.counter');
  const animateCounter = (el) => {
    const target = parseFloat(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const decimals = el.dataset.decimal ? parseInt(el.dataset.decimal, 10) : 0;
    const duration = 1600;
    const start = performance.now();
 
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;
      el.textContent = value.toFixed(decimals) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target.toFixed(decimals) + suffix;
    };
    requestAnimationFrame(tick);
  };
 
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
 
  counters.forEach(c => counterObserver.observe(c));
 
  /* ---------- INFINITE MARQUEE (clone for seamless loop) ---------- */
  const track = document.getElementById('marqueeTrack');
  if (track) {
    const originalCards = Array.from(track.children);
    originalCards.forEach(card => {
      track.appendChild(card.cloneNode(true));
    });
  }
 
  /* ---------- FAQ ACCORDION ---------- */
  document.querySelectorAll('.faq-item').forEach(item => {
    const btn = item.querySelector('.faq-question');
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(other => {
        if (other !== item) {
          other.classList.remove('open');
          other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        }
      });
      item.classList.toggle('open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });
 
  /* ---------- CONTACT FORM (FormSubmit AJAX) ---------- */
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');
 
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalLabel = submitBtn.textContent;
 
      submitBtn.textContent = 'Envoi en cours...';
      submitBtn.disabled = true;
      formFeedback.textContent = '';
      formFeedback.className = 'form-feedback';
 
      const formData = new FormData(contactForm);
      const email = contactForm.action.split('/').pop();
 
      try {
        const response = await fetch(`https://formsubmit.co/ajax/${email}`, {
          method: 'POST',
          headers: { 'Accept': 'application/json' },
          body: formData
        });
 
        if (!response.ok) throw new Error('Request failed');
 
        formFeedback.textContent = 'Merci ! Votre message a bien été envoyé, nous revenons vers vous sous 24h.';
        formFeedback.classList.add('success');
        contactForm.reset();
      } catch (err) {
        formFeedback.textContent = "Une erreur est survenue lors de l'envoi. Merci de réessayer ou de nous contacter directement par téléphone.";
        formFeedback.classList.add('error');
      } finally {
        submitBtn.textContent = originalLabel;
        submitBtn.disabled = false;
      }
    });
  }
 
});