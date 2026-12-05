const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");
const navLinks = [...document.querySelectorAll(".primary-nav a")];
const contactForm = document.querySelector("#contact-form");
const lightbox = document.querySelector(".lightbox");
const lightboxImage = lightbox?.querySelector("img");
const lightboxCaption = lightbox?.querySelector(".lightbox-caption");
const siteHeader = document.querySelector(".site-header");

document.querySelector("#year").textContent = new Date().getFullYear();

function updateHeaderOnScroll() {
  siteHeader.classList.toggle("is-scrolled", window.scrollY > 24);
}

updateHeaderOnScroll();
window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });

function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open menu");
  primaryNav.classList.remove("is-open");
  document.body.classList.remove("menu-open");
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open menu" : "Close menu");
  primaryNav.classList.toggle("is-open", !isOpen);
  document.body.classList.toggle("menu-open", !isOpen);
});

navLinks.forEach((link) => link.addEventListener("click", closeMenu));
window.addEventListener("resize", () => {
  if (window.innerWidth > 800) closeMenu();
});

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
} else {
  document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
}

if (lightbox && lightboxImage && lightboxCaption) {
  document.querySelectorAll(".gallery-item").forEach((item) => {
    item.addEventListener("click", () => {
      lightboxImage.src = item.dataset.image;
      lightboxImage.alt = item.dataset.alt;
      lightboxCaption.textContent = item.dataset.alt;
      lightbox.showModal();
    });
  });
  lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener("close", () => {
    lightboxImage.removeAttribute("src");
  });
}

document.querySelectorAll(".video-card").forEach((card) => {
  const preview = card.querySelector("iframe");
  const startPreview = () => {
    if (card.classList.contains("has-preview")) return;
    const params = new URLSearchParams({
      autoplay: "1",
      mute: "1",
      controls: "0",
      playsinline: "1",
      rel: "0",
      modestbranding: "1",
    });
    preview.src = `https://www.youtube-nocookie.com/embed/${card.dataset.videoId}?${params}`;
    card.classList.add("has-preview");
  };
  const stopPreview = () => {
    card.classList.remove("has-preview");
    preview.removeAttribute("src");
  };

  card.addEventListener("pointerenter", startPreview);
  card.addEventListener("pointerleave", () => {
    if (!card.contains(document.activeElement)) stopPreview();
  });
  card.addEventListener("focusin", startPreview);
  card.addEventListener("focusout", (event) => {
    if (!card.contains(event.relatedTarget) && !card.matches(":hover")) stopPreview();
  });
});

if (contactForm) {
  const contactEmail = document.querySelector(".contact-email");
  if (!contactEmail) throw new Error("The contact form requires a contact email link.");

  const contactEmailAddress = contactEmail.getAttribute("href");
  if (!contactEmailAddress?.startsWith("mailto:")) {
    throw new Error("The contact email link must use a mailto URL.");
  }

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;

    const data = new FormData(contactForm);
    const subject = `Victoria Ko’re enquiry from ${data.get("name")}`;
    const body = `Name: ${data.get("name")}\nEmail: ${data.get("email")}\nPhone: ${data.get("phone")}\n\n${data.get("message")}`;
    document.querySelector("#form-status").textContent = "Opening your email app to send your message to Victoria Ko’re Music…";
    window.location.href = `${contactEmailAddress}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}
