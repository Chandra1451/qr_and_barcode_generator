(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector('[data-theme-toggle]');
  const preview = document.querySelector('.preview-stage');
  const stageMessage = document.querySelector('[data-stage-message]');
  const payload = document.querySelector('#payload');
  const payloadStatus = document.querySelector('#payload-status');
  const specifications = document.querySelector('.spec-disclosure');

  specifications.open = window.matchMedia('(min-width: 541px)').matches;

  themeButton.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    themeButton.setAttribute('aria-pressed', String(dark));
    themeButton.setAttribute('aria-label', dark ? 'Switch to light appearance' : 'Switch to dark appearance');
  });

  document.querySelectorAll('.segmented button, .payload-types button').forEach((button) => {
    button.addEventListener('click', () => {
      const group = button.parentElement;
      group.querySelectorAll('button').forEach((item) => {
        item.classList.remove('is-selected');
        item.setAttribute('aria-pressed', 'false');
      });
      button.classList.add('is-selected');
      button.setAttribute('aria-pressed', 'true');
    });
  });

  payload.addEventListener('input', () => {
    const valid = payload.value.trim().startsWith('http');
    payloadStatus.className = `input-status ${valid ? 'valid' : ''}`;
    payloadStatus.innerHTML = valid
      ? '<span aria-hidden="true">✓</span> Valid URL — ready to encode'
      : '<span aria-hidden="true">!</span> Add a complete URL beginning with https://';
  });

  document.querySelector('[data-loading-action]').addEventListener('click', (event) => {
    const button = event.currentTarget;
    button.classList.add('is-loading');
    button.textContent = 'Preparing vector…';
    preview.dataset.previewState = 'loading';
    stageMessage.textContent = 'Preparing export';
    window.setTimeout(() => {
      button.classList.remove('is-loading');
      button.innerHTML = 'Download Vector SVG <small>Lossless</small>';
      preview.dataset.previewState = 'valid';
      stageMessage.textContent = 'Ready for export';
    }, 850);
  });

  document.querySelector('[data-error-action]').addEventListener('click', () => {
    preview.dataset.previewState = 'error';
    stageMessage.textContent = 'Payload needs attention';
  });
  document.querySelector('[data-reset-action]').addEventListener('click', () => {
    preview.dataset.previewState = 'valid';
    stageMessage.textContent = 'Ready for export';
  });
})();
