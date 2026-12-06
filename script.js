const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");
const navLinks = [...document.querySelectorAll(".primary-nav a")];
const contactForm = document.querySelector("#contact-form");
const lightbox = document.querySelector(".lightbox");
const lightboxImage = lightbox?.querySelector("img");
const lightboxCaption = lightbox?.querySelector(".lightbox-caption");
const siteHeader = document.querySelector(".site-header");

const pageLoader = document.querySelector("#page-loader");
if (pageLoader) {
  const progressBar = pageLoader.querySelector(".page-loader-track");
  const progressFill = pageLoader.querySelector(".page-loader-fill");
  const progressLabel = pageLoader.querySelector(".page-loader-value");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const startedAt = performance.now();
  const animationDuration = prefersReducedMotion ? 180 : 1400;
  const minimumDuration = prefersReducedMotion ? 250 : 1400;
  let animationFrame;
  let completed = false;

  const setProgress = (value) => {
    progressBar.setAttribute("aria-valuenow", String(value));
    progressFill.style.width = `${value}%`;
    progressLabel.textContent = `${value}%`;
  };

  const animateProgress = (timestamp) => {
    const progress = Math.min(90, Math.floor(((timestamp - startedAt) / animationDuration) * 18) * 5);
    setProgress(progress);
    if (progress < 90) animationFrame = requestAnimationFrame(animateProgress);
  };

  const finishLoading = () => {
    if (completed) return;
    completed = true;
    const remainingMinimumTime = Math.max(0, minimumDuration - (performance.now() - startedAt));

    window.setTimeout(() => {
      cancelAnimationFrame(animationFrame);
      setProgress(100);
      window.setTimeout(() => {
        pageLoader.classList.add("is-leaving");
        window.setTimeout(() => {
          document.documentElement.classList.remove("home-loading");
          pageLoader.remove();
        }, prefersReducedMotion ? 1 : 300);
      }, prefersReducedMotion ? 0 : 150);
    }, remainingMinimumTime);
  };

  animationFrame = requestAnimationFrame(animateProgress);
  if (document.readyState === "complete") finishLoading();
  else window.addEventListener("load", finishLoading, { once: true });
}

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

  if (!contactEmail.getAttribute("href")?.startsWith("mailto:")) {
    throw new Error("The contact email link must use a mailto URL.");
  }

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;

    const data = new FormData(contactForm);
    const formStatus = document.querySelector("#form-status");
    const submitButton = contactForm.querySelector('button[type="submit"]');
    const config = window.SUPABASE_CONFIG;

    if (!config?.url || !config.anonKey ||
        config.url.includes("YOUR_PROJECT_ID") ||
        config.anonKey.includes("YOUR_SUPABASE_PUBLIC_ANON_KEY")) {
      const currentContactEmail = contactEmail.getAttribute("href");
      if (!currentContactEmail?.startsWith("mailto:")) {
        console.error("Could not open the contact email app: the contact email link is invalid.");
        formStatus.textContent = "The contact email link is not configured correctly. Please contact Victoria Ko’re Music another way.";
        return;
      }
      const subject = `Victoria Ko’re enquiry from ${data.get("name")}`;
      const body = `Name: ${data.get("name")}\nEmail: ${data.get("email")}\nPhone: ${data.get("phone")}\n\n${data.get("message")}`;
      formStatus.textContent = "The online form is not connected yet. Opening your email app instead…";
      window.location.href = `${currentContactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      return;
    }

    submitButton.disabled = true;
    formStatus.textContent = "Saving your enquiry…";

    try {
      const response = await fetch(
        `${config.url.replace(/\/+$/, "")}/rest/v1/contact_inquiries`,
        {
          method: "POST",
          headers: {
            apikey: config.anonKey,
            Authorization: `Bearer ${config.anonKey}`,
            "Content-Type": "application/json",
            Prefer: "return=minimal",
          },
          body: JSON.stringify({
            name: data.get("name"),
            email: data.get("email"),
            phone: data.get("phone"),
            message: data.get("message"),
          }),
        },
      );

      if (!response.ok) {
        const details = await response.text();
        throw new Error(`Supabase returned ${response.status}: ${details}`);
      }

      formStatus.textContent = "Thanks — your enquiry has been saved. Victoria Ko’re Music will follow up soon.";
      contactForm.reset();
    } catch (error) {
      console.error("Could not save the contact enquiry.", error);
      formStatus.textContent = "We couldn’t save your enquiry. Please try again or email Victoria Ko’re Music directly.";
    } finally {
      submitButton.disabled = false;
    }
  });
}
