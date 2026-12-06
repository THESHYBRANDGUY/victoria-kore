(() => {
  const config = window.SUPABASE_CONFIG;
  const pages = [
    { slug: "global", label: "Global site settings", file: "index.html" },
    { slug: "home", label: "Home", file: "index.html" },
    { slug: "bio", label: "Bio", file: "bio.html" },
    { slug: "music", label: "Music", file: "music.html" },
    { slug: "watch", label: "Watch", file: "watch.html" },
    { slug: "gallery", label: "Gallery", file: "gallery.html" },
    { slug: "events", label: "Events", file: "events.html" },
    { slug: "contact", label: "Contact", file: "contact.html" },
  ];
  const fieldTypes = [
    ["data-cms-text", "text"],
    ["data-cms-image", "image"],
    ["data-cms-link", "link"],
    ["data-cms-alt", "alt"],
  ];
  const loginPanel = document.querySelector("#login-panel");
  const editorPanel = document.querySelector("#editor-panel");
  const loginForm = document.querySelector("#login-form");
  const pageSelect = document.querySelector("#page-select");
  const fieldList = document.querySelector("#field-list");
  const editorStatus = document.querySelector("#editor-status");
  const adminMessage = document.querySelector("#admin-message");
  const saveButton = document.querySelector("#save-content");
  const storageKey = "victoria-kore-cms-access-token";
  let token = sessionStorage.getItem(storageKey);
  let currentPage;
  let currentContent = {};

  pages.forEach(({ slug, label }) => {
    const option = document.createElement("option");
    option.value = slug;
    option.textContent = label;
    pageSelect.append(option);
  });

  function apiUrl(path) {
    if (!config?.url || !config.anonKey) {
      throw new Error("Supabase URL or public key is missing from supabase-config.js.");
    }
    return `${config.url.replace(/\/+$/, "")}${path}`;
  }

  function setMessage(message, isError = false) {
    adminMessage.textContent = message;
    adminMessage.classList.toggle("is-error", isError);
  }

  function authenticatedHeaders(extra = {}) {
    if (!token) throw new Error("Your session has ended. Please sign in again.");
    return {
      apikey: config.anonKey,
      Authorization: `Bearer ${token}`,
      ...extra,
    };
  }

  function isSafeUrl(value) {
    const url = value.trim();
    if (!url || /[\u0000-\u001f\u007f]/.test(url) || url.startsWith("//")) return false;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(url)) return true;
    return /^(https?:|mailto:|tel:)/i.test(url);
  }

  async function responseError(response) {
    const details = await response.text();
    if (response.status === 401 || response.status === 403) {
      sessionStorage.removeItem(storageKey);
      token = null;
      editorPanel.hidden = true;
      loginPanel.hidden = false;
      throw new Error("Your session expired or this account is not authorized. Sign in with the site admin account.");
    }
    throw new Error(`Supabase returned ${response.status}: ${details}`);
  }

  function getElementValue(element, type) {
    if (type === "text") return element.textContent.trim();
    if (type === "image") {
      if (element instanceof HTMLImageElement) return element.getAttribute("src") || "";
      return element.dataset.cmsDefault || "";
    }
    if (type === "link") return element.getAttribute("href") || "";
    return element.getAttribute("alt") || "";
  }

  async function getPageDefaults(page) {
    const response = await fetch(page.file);
    if (!response.ok) throw new Error(`Could not load ${page.file}: ${response.status}`);
    const html = await response.text();
    const source = new DOMParser().parseFromString(html, "text/html");
    const fields = new Map();

    fieldTypes.forEach(([attribute, type]) => {
      source.querySelectorAll(`[${attribute}]`).forEach((element) => {
        const key = element.getAttribute(attribute);
        if (!key || fields.has(key)) return;
        const isGlobalField = key.startsWith("global.");
        if (isGlobalField !== (page.slug === "global")) return;
        fields.set(key, {
          key,
          type,
          label: element.dataset[`${type}Label`] || element.dataset.cmsLabel || key,
          value: getElementValue(element, type),
          background: type === "image" && element.dataset.cmsImageType === "background",
        });
      });
    });

    return [...fields.values()];
  }

  function makeInput(field) {
    const wrapper = document.createElement("div");
    wrapper.className = "cms-field";
    const label = document.createElement("label");
    label.className = "field-label";
    label.htmlFor = `field-${field.key}`;
    label.textContent = field.label;
    wrapper.append(label);

    if (field.type === "image") {
      const preview = document.createElement(
        field.background ? "div" : "img",
      );
      preview.className = field.background ? "image-background-preview" : "image-preview";
      if (field.background) {
        preview.setAttribute("aria-label", `${field.label} preview`);
      } else {
        preview.alt = `${field.label} preview`;
      }

      const valueInput = document.createElement("input");
      valueInput.type = "text";
      valueInput.id = `field-${field.key}`;
      valueInput.value = field.value;
      valueInput.placeholder = "Paste an image URL or upload an image";
      valueInput.dataset.fieldKey = field.key;
      valueInput.dataset.fieldType = field.type;
      valueInput.maxLength = 2048;
      valueInput.addEventListener("input", () => updatePreview(preview, valueInput.value, field.background));

      const fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.accept = "image/jpeg,image/png,image/webp,image/gif,image/avif";
      fileInput.className = "upload-input";
      fileInput.setAttribute("aria-label", `Upload image for ${field.label}`);
      fileInput.addEventListener("change", () => uploadImage(fileInput, valueInput, preview));

      wrapper.append(preview, valueInput, fileInput);
      updatePreview(preview, field.value, field.background);
    } else {
      const input = field.type === "text"
        ? document.createElement("textarea")
        : document.createElement("input");
      if (input instanceof HTMLInputElement) input.type = "text";
      input.id = `field-${field.key}`;
      input.value = field.value;
      input.dataset.fieldKey = field.key;
      input.dataset.fieldType = field.type;
      if (input instanceof HTMLTextAreaElement) input.maxLength = 5000;
      else input.maxLength = 2048;
      wrapper.append(input);
      if (field.type === "link") {
        const help = document.createElement("p");
        help.className = "field-help";
        help.textContent = "Use an https://, mailto:, tel:, site-relative, or # link.";
        wrapper.append(help);
      }
    }
    return wrapper;
  }

  function updatePreview(preview, value, isBackground) {
    if (isBackground) {
      preview.style.backgroundImage = value ? `url(${JSON.stringify(value)})` : "";
    } else {
      preview.src = value || "";
    }
  }

  async function uploadImage(fileInput, valueInput, preview) {
    const file = fileInput.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"].includes(file.type)) {
      setMessage("Choose a JPEG, PNG, WebP, GIF, or AVIF image.", true);
      fileInput.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setMessage("Images must be 10 MB or smaller.", true);
      fileInput.value = "";
      return;
    }

    const extension = file.type.split("/")[1].replace("jpeg", "jpg");
    const path = `${currentPage.slug}/${crypto.randomUUID()}.${extension}`;
    setMessage(`Uploading ${file.name}…`);
    fileInput.disabled = true;
    try {
      const response = await fetch(
        apiUrl(`/storage/v1/object/site-media/${path.split("/").map(encodeURIComponent).join("/")}`),
        {
          method: "POST",
          headers: authenticatedHeaders({
            "Content-Type": file.type,
            "x-upsert": "false",
          }),
          body: file,
        },
      );
      if (!response.ok) await responseError(response);
      const publicUrl = `${config.url.replace(/\/+$/, "")}/storage/v1/object/public/site-media/${path.split("/").map(encodeURIComponent).join("/")}`;
      valueInput.value = publicUrl;
      valueInput.dispatchEvent(new Event("input"));
      setMessage("Image uploaded. Save the page to publish it.");
    } catch (error) {
      setMessage(error.message, true);
    } finally {
      fileInput.disabled = false;
      fileInput.value = "";
    }
  }

  async function loadPage(slug) {
    currentPage = pages.find((page) => page.slug === slug);
    if (!currentPage) return;
    const page = currentPage;
    editorStatus.textContent = "Loading page fields…";
    fieldList.replaceChildren();
    saveButton.disabled = true;

    try {
      const [fields, response] = await Promise.all([
        getPageDefaults(page),
        fetch(apiUrl(`/rest/v1/site_content?select=content&page_slug=eq.${encodeURIComponent(slug)}`), {
          headers: { apikey: config.anonKey, Authorization: `Bearer ${config.anonKey}` },
        }),
      ]);
      if (currentPage !== page) return;
      if (!response.ok) await responseError(response);
      const rows = await response.json();
      currentContent = rows[0]?.content || {};

      fields.forEach((field) => {
        field.value = typeof currentContent[field.key] === "string"
          ? currentContent[field.key]
          : field.value;
        fieldList.append(makeInput(field));
      });
      if (fields.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "No editable fields are marked on this page yet.";
        fieldList.append(empty);
      }
      editorStatus.textContent = `${fields.length} editable field${fields.length === 1 ? "" : "s"}.`;
      saveButton.disabled = fields.length === 0;
    } catch (error) {
      if (currentPage !== page) return;
      editorStatus.textContent = "";
      setMessage(error.message, true);
    }
  }

  async function savePage() {
    if (!currentPage) return;
    const page = currentPage;
    const content = { ...currentContent };
    const inputs = [...fieldList.querySelectorAll("[data-field-key]")];
    for (const input of inputs) {
      const value = input.value.trim();
      if (["image", "link"].includes(input.dataset.fieldType) && !isSafeUrl(value)) {
        setMessage("Enter a safe image or link URL (https://, mailto:, tel:, #, or a site-relative path).", true);
        input.focus();
        return;
      }
      content[input.dataset.fieldKey] = value;
    }
    saveButton.disabled = true;
    editorStatus.textContent = "Saving changes…";
    setMessage("");
    try {
      const response = await fetch(apiUrl("/rest/v1/site_content?on_conflict=page_slug"), {
        method: "POST",
        headers: authenticatedHeaders({
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates,return=minimal",
        }),
        body: JSON.stringify({ page_slug: page.slug, content }),
      });
      if (!response.ok) await responseError(response);
      if (currentPage === page) {
        currentContent = content;
        editorStatus.textContent = "Saved and published. Refresh the public page to see the updates.";
      }
    } catch (error) {
      editorStatus.textContent = "";
      setMessage(error.message, true);
    } finally {
      saveButton.disabled = false;
    }
  }

  async function signIn(event) {
    event.preventDefault();
    const submit = loginForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    setMessage("Signing in…");
    const formData = new FormData(loginForm);
    try {
      const response = await fetch(apiUrl("/auth/v1/token?grant_type=password"), {
        method: "POST",
        headers: {
          apikey: config.anonKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.get("email"),
          password: formData.get("password"),
        }),
      });
      if (!response.ok) {
        const details = await response.text();
        throw new Error(`Sign-in failed: ${details}`);
      }
      const session = await response.json();
      if (session.user?.app_metadata?.role !== "admin") {
        throw new Error("This account is not authorized as the site admin. Ask your Supabase project owner to grant the admin role.");
      }
      token = session.access_token;
      sessionStorage.setItem(storageKey, token);
      loginPanel.hidden = true;
      editorPanel.hidden = false;
      setMessage("");
      await loadPage(pageSelect.value);
    } catch (error) {
      token = null;
      sessionStorage.removeItem(storageKey);
      setMessage(error.message, true);
    } finally {
      submit.disabled = false;
    }
  }

  async function resumeSession() {
    try {
      const response = await fetch(apiUrl("/auth/v1/user"), {
        headers: authenticatedHeaders(),
      });
      if (!response.ok) await responseError(response);
      const user = await response.json();
      if (user.app_metadata?.role !== "admin") {
        throw new Error("This account is not authorized as the site admin.");
      }
      loginPanel.hidden = true;
      editorPanel.hidden = false;
      await loadPage(pageSelect.value);
    } catch (error) {
      token = null;
      sessionStorage.removeItem(storageKey);
      editorPanel.hidden = true;
      loginPanel.hidden = false;
      setMessage(error.message, true);
    }
  }

  function signOut() {
    sessionStorage.removeItem(storageKey);
    token = null;
    editorPanel.hidden = true;
    loginPanel.hidden = false;
    loginForm.reset();
    fieldList.replaceChildren();
    setMessage("Signed out.");
  }

  loginForm.addEventListener("submit", signIn);
  pageSelect.addEventListener("change", () => loadPage(pageSelect.value));
  saveButton.addEventListener("click", savePage);
  document.querySelector("#sign-out").addEventListener("click", signOut);

  if (token) {
    resumeSession();
  }
})();
