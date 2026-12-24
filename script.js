document.addEventListener("DOMContentLoaded", () => {
  // =========================================================
  // BIMO PORTFOLIO — ANIMATION SCRIPT V3 (LENGKAP)
  // =========================================================

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;

  // 0. PRELOADER
  const preloader = document.querySelector(".preloader");
  window.addEventListener("load", () => {
    if (!preloader) return;
    setTimeout(() => {
      preloader.classList.add("is-hidden");
      setTimeout(() => preloader.remove(), 900);
    }, prefersReducedMotion ? 0 : 650);
  });
  // Jaring pengaman: kalau event "load" tidak terpicu, tetap sembunyikan preloader
  setTimeout(() => {
    if (preloader && !preloader.classList.contains("is-hidden")) {
      preloader.classList.add("is-hidden");
      setTimeout(() => preloader.remove(), 900);
    }
  }, 3500);

  // 1. SPLIT TEXT HERO PER HURUF (mempertahankan <em>)
  function splitTextToChars(selector) {
    document.querySelectorAll(selector).forEach((element) => {
      if (element.dataset.splitted === "true") return;
      const nodes = [...element.childNodes];
      element.textContent = "";
      element.dataset.splitted = "true";
      let index = 0;

      const appendChar = (char, target) => {
        const span = document.createElement("span");
        span.className = "char";
        span.style.setProperty("--char-index", index++);
        span.textContent = char === " " ? "\u00A0" : char;
        target.appendChild(span);
      };

      nodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          [...node.textContent].forEach((c) => appendChar(c, element));
        } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName.toLowerCase() === "em") {
          const em = document.createElement("em");
          [...node.textContent].forEach((c) => appendChar(c, em));
          element.appendChild(em);
        } else {
          [...(node.textContent || "")].forEach((c) => appendChar(c, element));
        }
      });
    });
  }
  splitTextToChars(".hero-title .line");

  // 2. FLOATING PARTICLES
  const particleContainer = document.querySelector(".floating-particles");
  if (particleContainer && !prefersReducedMotion && window.innerWidth > 760) {
    for (let i = 0; i < 36; i++) {
      const particle = document.createElement("span");
      particle.className = "particle";
      particle.style.setProperty("--size", `${Math.random() * 9 + 4}px`);
      particle.style.setProperty("--left", `${Math.random() * 100}%`);
      particle.style.setProperty("--duration", `${Math.random() * 12 + 12}s`);
      particle.style.setProperty("--delay", `${Math.random() * -18}s`);
      particle.style.setProperty("--drift", `${(Math.random() - 0.5) * 180}px`);
      particle.style.setProperty("--opacity", `${Math.random() * 0.45 + 0.18}`);
      particleContainer.appendChild(particle);
    }
  }

  // 3. MOBILE NAVIGATION
  const menuToggle = document.querySelector(".menu-toggle");
  const navMenu = document.querySelector(".nav-menu");
  const navLinks = document.querySelectorAll(".nav-menu a");

  function closeMenu() {
    if (!menuToggle || !navMenu) return;
    menuToggle.classList.remove("active");
    navMenu.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("no-scroll");
  }

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("active");
      menuToggle.classList.toggle("active", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      document.body.classList.toggle("no-scroll", isOpen);
    });
    navLinks.forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  // 4. HEADER + SCROLL PROGRESS
  const header = document.querySelector(".site-header");
  const progressBar = document.querySelector(".scroll-progress span");
  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (header) header.classList.toggle("scrolled", scrollTop > 24);
    if (progressBar) progressBar.style.width = `${progress}%`;
  }
  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  // 5. SCROLL REVEAL + STAGGER
  const revealElements = document.querySelectorAll(".reveal-up, .reveal-scale, .section-heading");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -68px 0px" });

    revealElements.forEach((el, index) => {
      el.style.transitionDelay = `${Math.min(index % 5, 4) * 45}ms`;
      observer.observe(el);
    });
  }

  // 6. ACTIVE NAV LINK
  const sections = document.querySelectorAll("section[id], footer[id]");
  function setActiveLink() {
    let currentId = "hero";
    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 170;
      const sectionBottom = sectionTop + section.offsetHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionBottom) {
        currentId = section.getAttribute("id") || currentId;
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
    });
  }
  window.addEventListener("scroll", setActiveLink, { passive: true });
  setActiveLink();

  // 7. SMOOTH SCROLL OFFSET
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const target = document.querySelector(targetId);
      if (!target) return;
      event.preventDefault();
      const offset = targetId === "#hero" ? 0 : 96;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  });

  // 8. SLIDER SERTIFIKAT: native touch, scrollbar, keyboard and navigation.
  // Never swallow click or wheel events from certificate links.
  const certTrack = document.querySelector(".cert-track");
  const certPrev = document.querySelector(".cert-prev");
  const certNext = document.querySelector(".cert-next");
  const certLayoutToggle = document.querySelector(".cert-layout-toggle");
  const certSlider = document.querySelector(".cert-slider");

  if (certTrack) {
    const behavior = prefersReducedMotion ? "auto" : "smooth";
    const scrollAmount = () => {
      const card = certTrack.querySelector(".project-card");
      if (!card) return certTrack.clientWidth;
      return card.getBoundingClientRect().width + (parseFloat(getComputedStyle(certTrack).columnGap) || 0);
    };
    const sync = () => {
      if (certPrev) certPrev.disabled = certTrack.scrollLeft <= 2;
      if (certNext) certNext.disabled = certTrack.scrollLeft + certTrack.clientWidth >= certTrack.scrollWidth - 2;
    };
    if (certPrev) certPrev.addEventListener("click", () => certTrack.scrollBy({ left: -scrollAmount(), behavior }));
    if (certNext) certNext.addEventListener("click", () => certTrack.scrollBy({ left: scrollAmount(), behavior }));
    certTrack.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync, { passive: true });
    if (certLayoutToggle && certSlider) {
      certLayoutToggle.addEventListener("click", () => {
        const expanded = certSlider.classList.toggle("is-grid");
        certTrack.classList.toggle("is-grid", expanded);
        certLayoutToggle.setAttribute("aria-expanded", String(expanded));
        certLayoutToggle.textContent = expanded ? "Tampilkan slider" : "Lihat semua";
        if (!expanded) certTrack.scrollLeft = 0;
        sync();
      });
    }
    sync();
  }

  // 9. CARD TILT 3D
  const cards = document.querySelectorAll(".feature-card, .project-card, .stat-card");
  cards.forEach((card) => {
    if (card.querySelector("[data-certificate-view]")) return;
    card.addEventListener("mousemove", (event) => {
      if (prefersReducedMotion || isTouchDevice || window.innerWidth <= 760) return;
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const rotateX = ((y / rect.height) - 0.5) * -6;
      const rotateY = ((x / rect.width) - 0.5) * 6;
      card.style.transform = `translateY(-12px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  // 10. MAGNETIC BUTTON + LINK
  const magneticItems = document.querySelectorAll(".btn, .text-link, .nav-menu a");
  magneticItems.forEach((item) => {
    if (item.hasAttribute("data-certificate-view") || item.closest(".cert-track")) return;
    item.addEventListener("mousemove", (event) => {
      if (prefersReducedMotion || isTouchDevice || window.innerWidth <= 760) return;
      const rect = item.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      item.style.transform = `translate(${x * 0.16}px, ${y * 0.22}px)`;
    });
    item.addEventListener("mouseleave", () => {
      item.style.transform = "";
    });
  });

  // 11. RIPPLE CLICK BUTTON
  document.querySelectorAll(".btn").forEach((button) => {
    button.addEventListener("click", (event) => {
      const rect = button.getBoundingClientRect();
      const ripple = document.createElement("span");
      ripple.className = "ripple";
      const size = Math.max(rect.width, rect.height);
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - rect.left}px`;
      ripple.style.top = `${event.clientY - rect.top}px`;
      button.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
    });
  });

  // 12. CUSTOM CURSOR
  const cursorGlow = document.querySelector(".cursor-glow");
  const cursorDot = document.querySelector(".cursor-dot");
  if (!prefersReducedMotion && !isTouchDevice) {
    let mouseX = 0, mouseY = 0, glowX = 0, glowY = 0;
    document.addEventListener("mousemove", (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (cursorDot) {
        cursorDot.style.left = `${mouseX}px`;
        cursorDot.style.top = `${mouseY}px`;
        cursorDot.style.opacity = "1";
      }
      if (cursorGlow) cursorGlow.style.opacity = "1";
    });
    function animateCursorGlow() {
      glowX += (mouseX - glowX) * 0.12;
      glowY += (mouseY - glowY) * 0.12;
      if (cursorGlow) {
        cursorGlow.style.left = `${glowX}px`;
        cursorGlow.style.top = `${glowY}px`;
      }
      requestAnimationFrame(animateCursorGlow);
    }
    animateCursorGlow();
    document.addEventListener("mouseleave", () => {
      if (cursorDot) cursorDot.style.opacity = "0";
      if (cursorGlow) cursorGlow.style.opacity = "0";
    });
    document.querySelectorAll("a, button, .project-card, .feature-card").forEach((el) => {
      el.addEventListener("mouseenter", () => cursorDot && cursorDot.classList.add("is-hovering"));
      el.addEventListener("mouseleave", () => cursorDot && cursorDot.classList.remove("is-hovering"));
    });
  }

  // 13. HERO PARALLAX
  const orbOne = document.querySelector(".hero-orb-1");
  const orbTwo = document.querySelector(".hero-orb-2");
  const illustration = document.querySelector(".hero-illustration");
  const heroTitle = document.querySelector(".hero-title");
  const miniCards = document.querySelectorAll(".mini-card");
  function updateParallax() {
    if (prefersReducedMotion || window.innerWidth <= 760) return;
    const limited = Math.min(window.scrollY, window.innerHeight);
    if (orbOne) orbOne.style.translate = `${limited * 0.035}px ${limited * -0.02}px`;
    if (orbTwo) orbTwo.style.translate = `${limited * -0.045}px ${limited * 0.018}px`;
    if (illustration) illustration.style.marginBottom = `${limited * -0.05}px`;
    if (heroTitle) heroTitle.style.transform = `translateY(${limited * -0.035}px)`;
    miniCards.forEach((card, index) => {
      const dir = index % 2 === 0 ? 1 : -1;
      card.style.marginTop = `${limited * 0.025 * dir}px`;
      card.style.marginLeft = `${limited * 0.018 * -dir}px`;
    });
  }
  window.addEventListener("scroll", updateParallax, { passive: true });
  updateParallax();

  // 14. BACK TO TOP
  const backToTop = document.querySelector(".back-to-top");
  function updateBackToTop() {
    if (!backToTop) return;
    backToTop.classList.toggle("show", window.scrollY > 560);
  }
  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }
  window.addEventListener("scroll", updateBackToTop, { passive: true });
  updateBackToTop();

  // 15. IMAGE FALLBACK
  document.querySelectorAll(".project-media img, .brand-mark img").forEach((image) => {
    image.addEventListener("error", () => {
      const parent = image.parentElement;
      if (!parent) return;
      parent.classList.add("image-missing");
      image.style.display = "none";
    });
  });
});

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".achievement-gallery").forEach((gallery) => {
    const track = gallery.querySelector(".achievement-track");
    const buttons = Array.from(gallery.querySelectorAll(".achievement-slide"));
    if (!track || !buttons.length) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sync = () => {
      const current = Math.max(0, Math.min(buttons.length - 1, Math.round(track.scrollLeft / (track.clientWidth || 1))));
      buttons.forEach((button, i) => {
        button.classList.toggle("is-active", i === current);
        button.setAttribute("aria-pressed", String(i === current));
      });
    };
    buttons.forEach((button, index) => button.addEventListener("click", () => {
      track.scrollTo({ left: index * track.clientWidth, behavior: reducedMotion ? "instant" : "smooth" });
    }));
    track.addEventListener("scroll", sync, { passive: true });
    sync();
  });
});

/* Accessible in-page certificate viewer with a real file URL fallback. */
document.addEventListener("DOMContentLoaded", () => {
  const viewer = document.getElementById("certificate-viewer");
  if (!viewer || typeof viewer.showModal !== "function") return;
  const title = viewer.querySelector("#certificate-viewer-title");
  const stage = viewer.querySelector(".certificate-viewer-stage");
  const image = viewer.querySelector(".certificate-viewer-image");
  const status = viewer.querySelector(".certificate-viewer-status");
  const zoom = viewer.querySelector(".certificate-viewer-zoom");
  const original = viewer.querySelector(".certificate-viewer-original");
  const download = viewer.querySelector(".certificate-viewer-download");
  const close = viewer.querySelector(".certificate-viewer-close");
  let trigger = null;
  let currentURL = "";
  let generation = 0;
  function resetZoom() {
    stage.classList.remove("is-zoomed");
    image.style.removeProperty("width");
    zoom.textContent = "Perbesar";
    zoom.setAttribute("aria-pressed", "false");
    stage.scrollTop = 0;
    stage.scrollLeft = 0;
  }
  function setLoading() {
    resetZoom();
    status.hidden = false;
    status.textContent = "Memuat sertifikat…";
    image.hidden = true;
    zoom.disabled = true;
  }
  const show = (link) => {
    const url = link.href;
    const card = link.closest(".project-card");
    title.textContent = card?.querySelector("h3")?.textContent.trim() || "Sertifikat";
    trigger = link;
    currentURL = url;
    original.href = url;
    download.href = url;
    setLoading();
    const token = ++generation;
    image.onload = () => {
      if (token !== generation || image.src !== currentURL) return;
      image.hidden = false;
      status.hidden = true;
      zoom.disabled = false;
    };
    image.onerror = () => {
      if (token !== generation || image.src !== currentURL) return;
      image.hidden = true;
      status.hidden = false;
      status.textContent = "Pratinjau tidak dapat dimuat. Gunakan Buka file asli atau Unduh.";
      zoom.disabled = true;
    };
    image.alt = "Sertifikat: " + title.textContent;
    viewer.showModal();
    document.documentElement.classList.add("certificate-viewer-open");
    image.src = url;
    if (image.complete && image.naturalWidth) image.onload();
  };
  document.addEventListener("click", (event) => {
    const link = event.target.closest?.("a[data-certificate-view]");
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    try { show(link); }
    catch (_) { return; } // If the dialog cannot open, the ordinary link still works.
    event.preventDefault();
  });
  zoom.addEventListener("click", () => {
    if (zoom.disabled) return;
    if (stage.classList.contains("is-zoomed")) {
      resetZoom();
      return;
    }
    const width = Math.max(image.naturalWidth, image.getBoundingClientRect().width * 1.75);
    stage.classList.add("is-zoomed");
    image.style.width = Math.ceil(width) + "px";
    zoom.textContent = "Sesuaikan layar";
    zoom.setAttribute("aria-pressed", "true");
  });
  close.addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) {
      const rect = viewer.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
    }
  });
  viewer.addEventListener("close", () => {
    ++generation;
    document.documentElement.classList.remove("certificate-viewer-open");
    image.onload = null;
    image.onerror = null;
    image.removeAttribute("src");
    currentURL = "";
    resetZoom();
    if (trigger?.isConnected) trigger.focus({ preventScroll: true });
  });
});
