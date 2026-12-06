(() => {
  const config = window.SUPABASE_CONFIG;
  const pageSlug = document.body.dataset.cmsPage;
  const keys = ["global", pageSlug].filter(Boolean).join(",");

  function isSafeUrl(value) {
    if (typeof value !== "string" || !value.trim()) return false;
    const url = value.trim();
    if (/[\u0000-\u001f\u007f]/.test(url) || url.startsWith("//")) return false;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(url)) return true;
    return /^(https?:|mailto:|tel:)/i.test(url);
  }

  function applyContent(content) {
    document.querySelectorAll("[data-cms-text]").forEach((element) => {
      const key = element.dataset.cmsText;
      if (typeof content[key] === "string") element.textContent = content[key];
    });

    document.querySelectorAll("[data-cms-link]").forEach((element) => {
      const value = content[element.dataset.cmsLink];
      if (typeof value === "string" && isSafeUrl(value)) element.href = value;
    });

    document.querySelectorAll("[data-cms-alt]").forEach((element) => {
      const value = content[element.dataset.cmsAlt];
      if (typeof value === "string") {
        element.alt = value;
        const galleryItem = element.closest(".gallery-item");
        if (galleryItem) galleryItem.dataset.alt = value;
      }
    });

    document.querySelectorAll("[data-cms-image]").forEach((element) => {
      const value = content[element.dataset.cmsImage];
      if (typeof value !== "string" || !isSafeUrl(value)) return;

      if (element instanceof HTMLImageElement) {
        element.src = value;
        const galleryItem = element.closest(".gallery-item");
        if (galleryItem) galleryItem.dataset.image = value;
      } else if (element instanceof HTMLButtonElement) {
        const image = element.querySelector("img");
        if (image) image.src = value;
        element.dataset.image = value;
      } else {
        element.style.backgroundImage = `url(${JSON.stringify(value)})`;
      }
    });
  }

  window.siteCmsReady = (async () => {
    if (!config?.url || !config.anonKey || !pageSlug) {
      console.error("Site content could not load: Supabase configuration or page slug is missing.");
      return;
    }

    try {
      const response = await fetch(
        `${config.url.replace(/\/+$/, "")}/rest/v1/site_content?select=page_slug,content&page_slug=in.(${keys})`,
        {
          headers: {
            apikey: config.anonKey,
            Authorization: `Bearer ${config.anonKey}`,
          },
        },
      );
      if (!response.ok) {
        throw new Error(`Supabase returned ${response.status}: ${await response.text()}`);
      }

      const pages = await response.json();
      pages
        .filter(({ page_slug: slug }) => slug === "global")
        .forEach(({ content }) => applyContent(content));
      pages
        .filter(({ page_slug: slug }) => slug === pageSlug)
        .forEach(({ content }) => applyContent(content));
    } catch (error) {
      console.error("Could not load editable site content; showing the built-in page content.", error);
    }
  })();
})();
