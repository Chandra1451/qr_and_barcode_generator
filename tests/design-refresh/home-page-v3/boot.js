(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector("[data-theme-toggle]");
  const payload = document.querySelector("#payload");
  const inputStatus = document.querySelector("#input-status");
  const stage = document.querySelector(".preview-stage");
  const previewState = document.querySelector("[data-preview-state]");
  const exportButtons = [...document.querySelectorAll("[data-export]")];
  const exportNote = document.querySelector(".export-note");
  const capabilities = document.querySelector(".capabilities-disclosure");

  const states = {
    empty: { icon: "+", label: "Waiting", title: "Website address required", detail: "Enter a complete URL to create the preview.", className: "empty", invalid: false, disabled: true },
    invalid: { icon: "!", label: "Needs attention", title: "URL is incomplete", detail: "Include https:// and a valid website address.", className: "invalid", invalid: true, disabled: true },
    ready: { icon: "OK", label: "Ready", title: "Valid URL", detail: "The preview is ready to scan and export.", className: "ready", invalid: false, disabled: false },
  };

  function getState(value) {
    if (!value.trim()) return "empty";
    try {
      const url = new URL(value.trim());
      return url.protocol === "https:" && url.hostname.includes(".") ? "ready" : "invalid";
    } catch {
      return "invalid";
    }
  }

  function render(name) {
    const state = states[name];
    payload.setAttribute("aria-invalid", String(state.invalid));
    inputStatus.className = "input-status " + state.className;
    inputStatus.innerHTML = "<span aria-hidden='true'>" + state.icon + "</span><strong>" + state.title + "</strong><em>" + state.detail + "</em>";
    stage.dataset.stage = name;
    previewState.className = "state " + state.className;
    previewState.innerHTML = "<span aria-hidden='true'>" + state.icon + "</span> " + state.label;
    exportButtons.forEach((button) => { button.disabled = state.disabled; });
    exportNote.hidden = !state.disabled;
  }

  document.querySelectorAll(".choice-group button").forEach((button) => {
    button.addEventListener("click", () => {
      button.parentElement.querySelectorAll("button").forEach((item) => {
        item.classList.remove("selected");
        item.setAttribute("aria-pressed", "false");
      });
      button.classList.add("selected");
      button.setAttribute("aria-pressed", "true");
    });
  });

  payload.addEventListener("input", () => render(getState(payload.value)));
  themeButton.addEventListener("click", () => {
    const dark = root.dataset.theme !== "dark";
    root.dataset.theme = dark ? "dark" : "light";
    themeButton.setAttribute("aria-pressed", String(dark));
    themeButton.setAttribute("aria-label", dark ? "Switch to light appearance" : "Switch to dark appearance");
  });

  exportButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const original = button.innerHTML;
      button.textContent = "Preparing file...";
      button.disabled = true;
      window.setTimeout(() => {
        button.innerHTML = original;
        button.disabled = false;
      }, 700);
    });
  });

  if (window.matchMedia("(max-width: 600px)").matches) capabilities.open = false;
  render(getState(payload.value));
})();
