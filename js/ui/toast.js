/**
 * Notifikasi toast ringan dan aksesibel.
 */
(function (PBS) {
  let containerEl = null;

  function ensureContainer() {
    if (containerEl && document.body.contains(containerEl)) return containerEl;
    containerEl = document.getElementById('toast-container');
    if (!containerEl) {
      containerEl = document.createElement('div');
      containerEl.id = 'toast-container';
      containerEl.className = 'toast-container';
      containerEl.setAttribute('aria-live', 'polite');
      containerEl.setAttribute('aria-atomic', 'false');
      document.body.appendChild(containerEl);
    }
    return containerEl;
  }

  const ICONS = {
    success:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    error:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>',
    warning:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
    info:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
  };

  function showToast(message, type, duration) {
    const container = ensureContainer();
    const safeType = ICONS[type] ? type : 'info';
    const ms = typeof duration === 'number' ? duration : 4200;

    const toast = document.createElement('div');
    toast.className = `toast toast-${safeType}`;
    toast.setAttribute('role', safeType === 'error' ? 'alert' : 'status');
    toast.innerHTML = `
      <span class="toast-icon" aria-hidden="true">${ICONS[safeType]}</span>
      <span class="toast-message">${PBS.escapeHtml(message)}</span>
      <button type="button" class="toast-close" aria-label="Tutup notifikasi">&times;</button>
    `;

    const closeToast = () => {
      if (!toast.isConnected) return;
      toast.classList.add('toast-leaving');
      window.setTimeout(() => toast.remove(), 220);
    };

    toast.querySelector('.toast-close').addEventListener('click', closeToast);
    container.appendChild(toast);

    window.requestAnimationFrame(() => toast.classList.add('toast-visible'));

    if (ms > 0) {
      window.setTimeout(closeToast, ms);
    }
  }

  PBS.showToast = showToast;
})((window.PBS = window.PBS || {}));
