"use strict";

const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");

function closeNavigation() {
  if (!menuToggle || !siteNav) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
  siteNav.classList.remove("is-open");
}

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    siteNav.classList.toggle("is-open", isOpen);
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeNavigation();
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".site-header")) closeNavigation();
  });
}

const slides = Array.from(document.querySelectorAll(".hero-slide"));
const slideDots = Array.from(document.querySelectorAll(".slider-dot"));
let currentSlide = 0;
let slideTimer;

function showSlide(index) {
  if (!slides.length) return;
  currentSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, slideIndex) => {
    slide.classList.toggle("is-active", slideIndex === currentSlide);
  });
  slideDots.forEach((dot, dotIndex) => {
    const isActive = dotIndex === currentSlide;
    dot.classList.toggle("is-active", isActive);
    dot.setAttribute("aria-pressed", String(isActive));
  });
}

function startSlideTimer() {
  window.clearInterval(slideTimer);
  if (slides.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    slideTimer = window.setInterval(() => showSlide(currentSlide + 1), 6000);
  }
}

document.querySelectorAll("[data-slide-step]").forEach((button) => {
  button.addEventListener("click", () => {
    showSlide(currentSlide + Number(button.dataset.slideStep));
    startSlideTimer();
  });
});
slideDots.forEach((dot, index) => {
  dot.addEventListener("click", () => {
    showSlide(index);
    startSlideTimer();
  });
});
const hero = document.querySelector(".hero");
if (hero) {
  hero.addEventListener("mouseenter", () => window.clearInterval(slideTimer));
  hero.addEventListener("mouseleave", startSlideTimer);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) window.clearInterval(slideTimer);
    else startSlideTimer();
  });
  startSlideTimer();
}

const filterButtons = Array.from(document.querySelectorAll(".filter-button"));
const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const category = button.dataset.filter;
    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("is-active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });
    galleryItems.forEach((item) => {
      item.hidden = category !== "all" && item.dataset.category !== category;
    });
  });
});

const lightbox = document.querySelector(".lightbox");
const lightboxImage = lightbox?.querySelector("figure img");
const lightboxCaption = lightbox?.querySelector("figcaption");
const lightboxClose = lightbox?.querySelector(".lightbox-close");
let lightboxItems = [];
let lightboxIndex = 0;
let lastFocusedElement = null;

function openLightbox(item) {
  if (!lightbox || !lightboxImage || !lightboxCaption) return;
  lightboxItems = galleryItems.filter((galleryItem) => !galleryItem.hidden);
  lightboxIndex = lightboxItems.indexOf(item);
  if (lightboxIndex < 0) return;
  lastFocusedElement = document.activeElement;
  updateLightboxImage();
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  lightboxClose?.focus();
}

function updateLightboxImage() {
  const item = lightboxItems[lightboxIndex];
  if (!item || !lightboxImage || !lightboxCaption) return;
  const image = item.querySelector("img");
  lightboxImage.src = item.dataset.full || image.src;
  lightboxImage.alt = image.alt;
  lightboxCaption.textContent = item.querySelector("span")?.firstChild?.textContent.trim() || image.alt;
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
  lastFocusedElement?.focus();
}

function moveLightbox(step) {
  if (!lightboxItems.length) return;
  lightboxIndex = (lightboxIndex + step + lightboxItems.length) % lightboxItems.length;
  updateLightboxImage();
}

galleryItems.forEach((item) => item.addEventListener("click", () => openLightbox(item)));
lightboxClose?.addEventListener("click", closeLightbox);
lightbox?.querySelector(".lightbox-prev")?.addEventListener("click", () => moveLightbox(-1));
lightbox?.querySelector(".lightbox-next")?.addEventListener("click", () => moveLightbox(1));
lightbox?.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeLightbox();
    closeNavigation();
  }
  if (lightbox?.classList.contains("is-open")) {
    if (event.key === "ArrowLeft") moveLightbox(-1);
    if (event.key === "ArrowRight") moveLightbox(1);
  }
});

const comparisonRange = document.querySelector(".comparison-range");
const comparisonAfter = document.querySelector(".comparison-after-wrap");
const comparisonHandle = document.querySelector(".comparison-handle");

function updateComparison() {
  if (!comparisonRange || !comparisonAfter || !comparisonHandle) return;
  const value = Number(comparisonRange.value);
  comparisonAfter.style.clipPath = `inset(0 0 0 ${value}%)`;
  comparisonHandle.style.left = `${value}%`;
}

comparisonRange?.addEventListener("input", updateComparison);
updateComparison();

const toastRegion = document.querySelector("#toast-region");

function showToast(message, type = "success") {
  if (!toastRegion) return;
  const toast = document.createElement("div");
  toast.className = `toast${type === "error" ? " is-error" : ""}`;
  toast.textContent = message;
  toastRegion.append(toast);
  window.setTimeout(() => toast.remove(), 5000);
}

function addFormValidation(form, successMessage) {
  form.noValidate = true;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      showToast("Please check the required fields and try again.", "error");
      return;
    }

    showToast(successMessage);
    form.reset();
  });
}

const bookingForm = document.querySelector("#booking-form");
const contactForm = document.querySelector("#contact-form");
if (bookingForm) addFormValidation(bookingForm, "Thanks for your enquiry! This demo form doesn't send data. Email us to confirm your request.");
if (contactForm) addFormValidation(contactForm, "Thanks for your note! This demo form doesn't send data. Please email the studio to get in touch.");

const bookingDate = document.querySelector("#booking-date");
if (bookingDate) {
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  bookingDate.min = localToday;
}

const yearElement = document.querySelector("#current-year");
if (yearElement) yearElement.textContent = String(new Date().getFullYear());

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}
