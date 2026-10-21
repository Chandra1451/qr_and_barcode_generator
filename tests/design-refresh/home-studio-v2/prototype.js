(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector("[data-theme-toggle]");
  const payload = document.querySelector("#payload");
  const validation = document.querySelector("#validation-message");
  const preview = document.querySelector(".preview-stage");
  const previewStatus = document.querySelector("[data-preview-status]");
  const exportButtons = [...document.querySelectorAll("[data-export]")];
  const disabledNote = document.querySelector("[data-disabled-note]");

  const states = {
    empty: {
      validationClass: "validation-message is-empty",
      icon: "＋",
      title: "Website address required",
      detail: "Enter a complete URL to create the preview.",
      previewClass: "preview-status is-waiting",
      previewText: "Waiting",
      invalid: false,
      disabled: true
    },
    invalid: {
      validationClass: "validation-message is-error",
      icon: "!",
      title: "URL is incomplete",
      detail: "Include https:// and a valid website address.",
      previewClass: "preview-status is-invalid",
      previewText: "Needs attention",
      invalid: true,
      disabled: true
    },
    ready: {
      validationClass: "validation-message is-valid",
      icon: "✓",
      title: "Valid URL",
      detail: "The preview is ready to scan and export.",
      previewClass: "preview-status is-ready",
      previewText: "Ready",
      invalid: false,
      disabled: false
    }
  };

  function inputState(value) {
    const trimmed = value.trim();
    if (!trimmed) return "empty";
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === "https:" && parsed.hostname.includes(".") ? "ready" : "invalid";
    } catch {
      return "invalid";
    }
  }

  function renderState(name) {
    const state = states[name];
    validation.className = state.validationClass;
    validation.innerHTML = `<span class="state-icon" aria-hidden="true">${state.icon}</span><span><strong>${state.title}</strong><small>${state.detail}</small></span>`;
    payload.setAttribute("aria-invalid", String(state.invalid));
    preview.dataset.previewState = name;
    previewStatus.className = state.previewClass;
    previewStatus.innerHTML = `<span aria-hidden="true">${state.icon}</span> ${state.previewText}`;
    exportButtons.forEach((button) => { button.disabled = state.disabled; });
    disabledNote.hidden = !state.disabled;
  }

  payload.addEventListener("input", () => renderState(inputState(payload.value)));

  document.querySelectorAll(".choice-group button").forEach((button) => {
    button.addEventListener("click", () => {
      button.parentElement.querySelectorAll("button").forEach((item) => {
        item.classList.remove("is-selected");
        item.setAttribute("aria-pressed", "false");
      });
      button.classList.add("is-selected");
      button.setAttribute("aria-pressed", "true");
    });
  });

  themeButton.addEventListener("click", () => {
    const dark = root.dataset.theme !== "dark";
    root.dataset.theme = dark ? "dark" : "light";
    themeButton.setAttribute("aria-pressed", String(dark));
    themeButton.setAttribute("aria-label", dark ? "Switch to light appearance" : "Switch to dark appearance");
  });

  exportButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const original = button.innerHTML;
      button.classList.add("is-loading");
      button.textContent = "Preparing file…";
      window.setTimeout(() => {
        button.classList.remove("is-loading");
        button.innerHTML = original;
      }, 800);
    });
  });

  renderState(inputState(payload.value));
})();
