/**
 * Logika Halaman Admin PANTAU BANJIR SIDOARJO (tersembunyi dari navigasi publik).
 */
(function (PBS) {
  const adminState = {
    session: null,
    reports: [],
    updates: [],
    activeTab: 'belum_diverifikasi',
    searchQuery: '',
    districtFilter: '',
    editingReportId: null,
    unsubscribe: null,
  };

  let authGateEl, appShellEl, loginFormEl, loginErrorEl, loginSubmitBtn, configWarnEl;
  let userEmailEl, logoutBtn, refreshBtn, tabsEl, searchInputEl, districtFilterEl;
  let toolbarEl, contentEl, editOverlayEl, editFormEl, editCloseBtn, editCancelBtn;
  let editSaveBtn, editErrorEl, historyOverlayEl, historyTitleEl, historyBodyEl, historyCloseBtn;

  function cacheElements() {
    authGateEl = document.getElementById('admin-auth-gate');
    appShellEl = document.getElementById('admin-app-shell');
    loginFormEl = document.getElementById('admin-login-form');
    loginErrorEl = document.getElementById('admin-login-error');
    loginSubmitBtn = document.getElementById('admin-login-submit');
    configWarnEl = document.getElementById('admin-config-warning');
    userEmailEl = document.getElementById('admin-user-email');
    logoutBtn = document.getElementById('admin-logout-btn');
    refreshBtn = document.getElementById('admin-refresh-btn');
    tabsEl = document.getElementById('admin-tabs');
    searchInputEl = document.getElementById('admin-search-input');
    districtFilterEl = document.getElementById('admin-district-filter');
    toolbarEl = document.getElementById('admin-toolbar');
    contentEl = document.getElementById('admin-content');
    editOverlayEl = document.getElementById('admin-edit-overlay');
    editFormEl = document.getElementById('admin-edit-form');
    editCloseBtn = document.getElementById('admin-edit-close');
    editCancelBtn = document.getElementById('admin-edit-cancel');
    editSaveBtn = document.getElementById('admin-edit-save');
    editErrorEl = document.getElementById('admin-edit-error');
    historyOverlayEl = document.getElementById('admin-history-overlay');
    historyTitleEl = document.getElementById('admin-history-title');
    historyBodyEl = document.getElementById('admin-history-body');
    historyCloseBtn = document.getElementById('admin-history-close');
  }

  async function initAdmin() {
    cacheElements();
    populateDistrictFilter();
    populateEditOptions();
    bindEvents();

    if (!PBS.adminService.checkAdminConfig()) {
      configWarnEl?.classList.remove('hidden');
      if (loginSubmitBtn) loginSubmitBtn.disabled = true;
      showAuthGate();
      return;
    }

    const res = await PBS.adminService.getCurrentAdminSession();
    if (res.session && res.isAdmin) enterDashboard(res.session);
    else showAuthGate();
  }

  function populateDistrictFilter() {
    if (!districtFilterEl) return;
    districtFilterEl.innerHTML =
      '<option value="">Semua kecamatan</option>' +
      PBS.SIDOARJO_DISTRICTS.map((d) => `<option value="${d.name}">${d.name}</option>`).join('');
  }

  function populateEditOptions() {
    const statusSelect = document.getElementById('edit-flood-status');
    const roadSelect = document.getElementById('edit-road-condition');
    const verSelect = document.getElementById('edit-verification-status');

    if (statusSelect) {
      statusSelect.innerHTML = Object.values(PBS.FLOOD_STATUS)
        .map((s) => `<option value="${s.key}">${s.label}</option>`)
        .join('');
    }
    if (roadSelect) {
      roadSelect.innerHTML = Object.values(PBS.ROAD_CONDITIONS)
        .map((r) => `<option value="${r.key}">${r.label}</option>`)
        .join('');
    }
    if (verSelect) {
      verSelect.innerHTML = Object.values(PBS.VERIFICATION_STATUS)
        .map((v) => `<option value="${v.key}">${v.label}</option>`)
        .join('');
    }
  }

  function bindEvents() {
    loginFormEl?.addEventListener('submit', handleLoginSubmit);
    logoutBtn?.addEventListener('click', handleLogout);
    refreshBtn?.addEventListener('click', () => loadAdminData({ showToastOnDone: true }));

    searchInputEl?.addEventListener('input', () => {
      adminState.searchQuery = searchInputEl.value.trim().toLowerCase();
      renderActiveView();
    });

    districtFilterEl?.addEventListener('change', () => {
      adminState.districtFilter = districtFilterEl.value;
      renderActiveView();
    });

    editCloseBtn?.addEventListener('click', closeEditModal);
    editCancelBtn?.addEventListener('click', closeEditModal);
    editOverlayEl?.addEventListener('click', (e) => {
      if (e.target === editOverlayEl) closeEditModal();
    });
    editFormEl?.addEventListener('submit', handleSaveEdit);

    historyCloseBtn?.addEventListener('click', closeHistoryModal);
    historyOverlayEl?.addEventListener('click', (e) => {
      if (e.target === historyOverlayEl) closeHistoryModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (editOverlayEl?.classList.contains('is-open')) closeEditModal();
      if (historyOverlayEl?.classList.contains('is-open')) closeHistoryModal();
    });
  }

  function showAuthGate() {
    authGateEl?.classList.remove('hidden');
    appShellEl?.classList.add('hidden');
  }

  function enterDashboard(session) {
    adminState.session = session;
    if (userEmailEl) userEmailEl.textContent = session?.user?.email || 'Admin';
    authGateEl?.classList.add('hidden');
    appShellEl?.classList.remove('hidden');

    loadAdminData();
    if (!adminState.unsubscribe) {
      adminState.unsubscribe = PBS.adminService.subscribeAdminChanges(() => loadAdminData());
    }
  }

  async function handleLoginSubmit(event) {
    event.preventDefault();
    loginErrorEl?.classList.add('hidden');

    const email = String(document.getElementById('admin-email')?.value || '').trim();
    const password = String(document.getElementById('admin-password')?.value || '');
    if (!email || !password) return;

    if (loginSubmitBtn) {
      loginSubmitBtn.disabled = true;
      loginSubmitBtn.textContent = 'Memeriksa kredensial...';
    }

    try {
      const session = await PBS.adminService.signInAdmin(email, password);
      loginFormEl?.reset();
      PBS.showToast('Berhasil masuk sebagai admin.', 'success', 2600);
      enterDashboard(session);
    } catch (err) {
      if (loginErrorEl) {
        loginErrorEl.textContent = err?.message || 'Gagal masuk.';
        loginErrorEl.classList.remove('hidden');
      }
    } finally {
      if (loginSubmitBtn) {
        loginSubmitBtn.disabled = false;
        loginSubmitBtn.textContent = 'Masuk ke Panel Admin';
      }
    }
  }

  async function handleLogout() {
    if (adminState.unsubscribe) {
      adminState.unsubscribe();
      adminState.unsubscribe = null;
    }
    await PBS.adminService.signOutAdmin();
    adminState.session = null;
    adminState.reports = [];
    adminState.updates = [];
    showAuthGate();
    PBS.showToast('Anda telah keluar.', 'info', 2500);
  }

  async function loadAdminData(opts) {
    const showToastOnDone = Boolean(opts && opts.showToastOnDone);
    refreshBtn?.classList.add('is-spinning');
    try {
      const [reports, updates] = await Promise.all([
        PBS.adminService.fetchAllReportsForAdmin(),
        PBS.adminService.fetchAllUpdatesForAdmin(150),
      ]);
      adminState.reports = reports;
      adminState.updates = updates;
      renderTabs();
      renderActiveView();
      if (showToastOnDone) PBS.showToast('Data admin disegarkan.', 'success', 2200);
    } catch (err) {
      if (contentEl) {
        contentEl.innerHTML = `<div class="admin-empty">${PBS.escapeHtml(err?.message || 'Gagal memuat data.')}</div>`;
      }
    } finally {
      refreshBtn?.classList.remove('is-spinning');
    }
  }

  function renderTabs() {
    if (!tabsEl) return;
    const counts = {
      belum_diverifikasi: adminState.reports.filter((r) => r.verification_status === 'belum_diverifikasi').length,
      terverifikasi: adminState.reports.filter((r) => r.verification_status === 'terverifikasi').length,
      ditolak: adminState.reports.filter((r) => r.verification_status === 'ditolak').length,
      semua: adminState.reports.length,
      riwayat: adminState.updates.length,
    };

    const tabDefs = [
      { key: 'belum_diverifikasi', label: 'Laporan Baru', accent: 'gray' },
      { key: 'terverifikasi', label: 'Terverifikasi', accent: 'green' },
      { key: 'ditolak', label: 'Ditolak', accent: 'red' },
      { key: 'semua', label: 'Semua Laporan', accent: 'navy' },
      { key: 'riwayat', label: 'Riwayat Pembaruan', accent: 'sky' },
    ];

    tabsEl.innerHTML = tabDefs
      .map(
        (t) => `
        <button type="button"
                class="admin-tab${adminState.activeTab === t.key ? ' is-active' : ''}"
                data-tab="${t.key}">
          <span>${t.label}</span>
          <span class="tab-count tab-count-${t.accent}">${counts[t.key]}</span>
        </button>
      `
      )
      .join('');

    tabsEl.querySelectorAll('.admin-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        adminState.activeTab = btn.getAttribute('data-tab') || 'belum_diverifikasi';
        renderTabs();
        renderActiveView();
      });
    });
  }

  function renderActiveView() {
    if (!contentEl) return;
    if (adminState.activeTab === 'riwayat') {
      toolbarEl?.classList.add('hidden');
      renderAllUpdatesView();
      return;
    }

    toolbarEl?.classList.remove('hidden');
    const q = adminState.searchQuery;
    const dist = adminState.districtFilter;

    const filtered = adminState.reports.filter((r) => {
      if (adminState.activeTab !== 'semua' && r.verification_status !== adminState.activeTab) return false;
      if (dist && r.district !== dist) return false;
      if (q) {
        const hay = `${r.location_description || ''} ${r.village || ''} ${r.district || ''} ${r.reporter_name || ''} ${r.description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      contentEl.innerHTML = '<div class="admin-empty">Belum ada laporan pada kategori ini.</div>';
      return;
    }

    contentEl.innerHTML = `<div class="admin-report-list">${filtered.map(renderReportCard).join('')}</div>`;
    bindReportCardActions();
  }

  function renderReportCard(r) {
    const flood = PBS.FLOOD_STATUS[r.flood_status] || PBS.FLOOD_STATUS.genangan_ringan;
    const ver = PBS.VERIFICATION_STATUS[r.verification_status] || PBS.VERIFICATION_STATUS.belum_diverifikasi;
    const road = PBS.ROAD_CONDITIONS[r.road_condition]?.label || r.road_condition;
    const visual = PBS.getMarkerVisual(r);
    const stale = PBS.isReportStale(r, PBS.APP_CONFIG.STALE_THRESHOLD_HOURS);
    const safePhoto = PBS.sanitizeUrl(r.photo_url);

    const photoHtml = safePhoto
      ? `<a href="${PBS.escapeHtml(safePhoto)}" target="_blank" rel="noopener noreferrer" class="admin-thumb" title="Buka foto penuh">
          <img src="${PBS.escapeHtml(safePhoto)}" alt="Foto laporan" loading="lazy" />
        </a>`
      : '<div class="admin-thumb admin-thumb-empty">Tanpa foto</div>';

    return `
      <article class="admin-card" data-report-id="${PBS.escapeHtml(r.id)}">
        ${photoHtml}
        <div class="admin-card-main">
          <div class="admin-card-badges">
            <span class="status-pill" style="background:${flood.bgSoft};color:${flood.textColor};border-color:${flood.borderColor}">
              <span class="status-dot" style="background:${flood.color}"></span>
              ${PBS.escapeHtml(flood.label)}
            </span>
            <span class="status-pill" style="background:${ver.bgSoft};color:${ver.textColor};border-color:${ver.borderColor}">
              <span class="status-dot" style="background:${visual.isUnverified ? '#64748B' : ver.color}"></span>
              ${PBS.escapeHtml(ver.label)}
            </span>
            ${stale && r.verification_status !== 'ditolak' ? '<span class="status-pill badge-stale">Informasi lama</span>' : ''}
          </div>

          <h3 class="admin-card-title">${PBS.escapeHtml(r.location_description)}</h3>
          <p class="admin-card-loc">
            ${PBS.escapeHtml(r.village)}, Kec. ${PBS.escapeHtml(r.district)}
            &bull; <code>${Number(r.latitude).toFixed(5)}, ${Number(r.longitude).toFixed(5)}</code>
          </p>

          <div class="admin-card-meta">
            <span><strong>Air:</strong> ${PBS.escapeHtml(r.water_level)}</span>
            <span><strong>Jalan:</strong> ${PBS.escapeHtml(road)}</span>
            <span><strong>Pelapor:</strong> ${PBS.escapeHtml(r.reporter_name || 'Anonim')}</span>
            <span><strong>Dilaporkan:</strong> ${PBS.escapeHtml(PBS.formatDateTimeID(r.created_at))} (${PBS.escapeHtml(PBS.formatRelativeTimeID(r.created_at))})</span>
          </div>

          <p class="admin-card-desc">${PBS.escapeHtml(r.description)}</p>

          <div class="admin-card-actions">
            ${r.verification_status !== 'terverifikasi' ? `<button type="button" class="btn btn-sm btn-success" data-action="verify" data-id="${PBS.escapeHtml(r.id)}">Verifikasi</button>` : ''}
            ${
              r.verification_status !== 'ditolak'
                ? `<button type="button" class="btn btn-sm btn-danger-outline" data-action="reject" data-id="${PBS.escapeHtml(r.id)}">Tolak</button>`
                : `<button type="button" class="btn btn-sm btn-outline" data-action="unverify" data-id="${PBS.escapeHtml(r.id)}">Kembalikan</button>`
            }
            <button type="button" class="btn btn-sm btn-outline" data-action="edit" data-id="${PBS.escapeHtml(r.id)}">Edit</button>
            <button type="button" class="btn btn-sm btn-outline" data-action="history" data-id="${PBS.escapeHtml(r.id)}">Riwayat (${r.update_count || 0})</button>
            ${r.verification_status !== 'ditolak' ? `<a href="index.html?report=${encodeURIComponent(r.id)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-ghost">Lihat di Peta</a>` : ''}
            <button type="button" class="btn btn-sm btn-danger-text" data-action="delete" data-id="${PBS.escapeHtml(r.id)}">Hapus</button>
          </div>
        </div>
      </article>
    `;
  }

  function bindReportCardActions() {
    contentEl?.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const action = btn.getAttribute('data-action');
        const id = btn.getAttribute('data-id');
        const report = adminState.reports.find((r) => r.id === id);
        if (!report) return;

        if (action === 'verify') {
          await changeVerification(report, 'terverifikasi', 'Laporan diverifikasi & tampil sesuai warna status.');
        } else if (action === 'reject') {
          if (!window.confirm(`Tolak laporan "${report.location_description}"?\nLaporan yang ditolak akan disembunyikan dari peta publik.`)) return;
          await changeVerification(report, 'ditolak', 'Laporan ditolak dan disembunyikan dari peta.');
        } else if (action === 'unverify') {
          await changeVerification(report, 'belum_diverifikasi', 'Laporan dikembalikan ke status belum diverifikasi.');
        } else if (action === 'edit') {
          openEditModal(report);
        } else if (action === 'history') {
          openHistoryModal(report);
        } else if (action === 'delete') {
          if (!window.confirm(`Hapus permanen laporan "${report.location_description}" beserta seluruh riwayat pembaruan dan fotonya?\nTindakan ini tidak dapat dibatalkan.`)) return;
          try {
            await PBS.adminService.deleteReportByAdmin(report);
            PBS.showToast('Laporan berhasil dihapus.', 'success');
            loadAdminData();
          } catch (err) {
            PBS.showToast(err?.message || 'Gagal menghapus laporan.', 'error');
          }
        }
      });
    });
  }

  async function changeVerification(report, status, successMsg) {
    try {
      await PBS.adminService.setReportVerification(report.id, status);
      PBS.showToast(successMsg, 'success');
      loadAdminData();
    } catch (err) {
      PBS.showToast(err?.message || 'Gagal memperbarui status.', 'error');
    }
  }

  function renderAllUpdatesView() {
    if (!contentEl) return;
    if (adminState.updates.length === 0) {
      contentEl.innerHTML = '<div class="admin-empty">Belum ada riwayat pembaruan dari masyarakat.</div>';
      return;
    }

    contentEl.innerHTML = `
      <div class="admin-updates-list">
        ${adminState.updates
          .map((u) => {
            const meta = PBS.UPDATE_STATUS_MAP[u.update_status] || { label: u.update_status, accent: '#64748B' };
            const parent = u.reports;
            const road = u.road_condition ? PBS.ROAD_CONDITIONS[u.road_condition]?.label || u.road_condition : '';
            const safePhoto = PBS.sanitizeUrl(u.photo_url);

            return `
              <article class="admin-update-row">
                <span class="timeline-dot" style="background:${meta.accent}" aria-hidden="true"></span>
                <div class="admin-update-body">
                  <div class="admin-update-head">
                    <div>
                      <strong>${PBS.escapeHtml(meta.label)}</strong>
                      ${parent ? `<span class="admin-update-parent">pada <em>${PBS.escapeHtml(parent.location_description)}</em> (${PBS.escapeHtml(parent.village)}, Kec. ${PBS.escapeHtml(parent.district)})</span>` : ''}
                    </div>
                    <time datetime="${PBS.escapeHtml(u.created_at)}">${PBS.escapeHtml(PBS.formatDateTimeID(u.created_at))}</time>
                  </div>
                  <div class="timeline-chips">
                    ${u.water_level ? `<span class="mini-chip">Air: ${PBS.escapeHtml(u.water_level)}</span>` : ''}
                    ${road ? `<span class="mini-chip">Jalan: ${PBS.escapeHtml(road)}</span>` : ''}
                  </div>
                  ${u.description ? `<p class="admin-card-desc">${PBS.escapeHtml(u.description)}</p>` : ''}
                  ${safePhoto ? `<a href="${PBS.escapeHtml(safePhoto)}" target="_blank" rel="noopener noreferrer" class="admin-update-photo-link">Lihat foto pembaruan</a>` : ''}
                </div>
                <button type="button" class="btn btn-sm btn-danger-text" data-del-update="${PBS.escapeHtml(u.id)}">Hapus</button>
              </article>
            `;
          })
          .join('')}
      </div>
    `;

    contentEl.querySelectorAll('[data-del-update]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-del-update');
        const row = adminState.updates.find((u) => u.id === id);
        if (!row) return;
        if (!window.confirm('Hapus riwayat pembaruan ini?')) return;
        try {
          await PBS.adminService.deleteUpdateByAdmin(row);
          PBS.showToast('Riwayat pembaruan dihapus.', 'success');
          loadAdminData();
        } catch (err) {
          PBS.showToast(err?.message || 'Gagal menghapus pembaruan.', 'error');
        }
      });
    });
  }

  function openEditModal(report) {
    adminState.editingReportId = report.id;
    editErrorEl?.classList.add('hidden');

    document.getElementById('edit-location-description').value = report.location_description || '';
    document.getElementById('edit-water-level').value = report.water_level || '';
    document.getElementById('edit-flood-status').value = report.flood_status || 'genangan_ringan';
    document.getElementById('edit-road-condition').value = report.road_condition || 'sebagian_bisa_dilalui';
    document.getElementById('edit-verification-status').value = report.verification_status || 'belum_diverifikasi';
    document.getElementById('edit-description').value = report.description || '';

    editOverlayEl?.classList.add('is-open');
    editOverlayEl?.setAttribute('aria-hidden', 'false');
  }

  function closeEditModal() {
    adminState.editingReportId = null;
    editOverlayEl?.classList.remove('is-open');
    editOverlayEl?.setAttribute('aria-hidden', 'true');
  }

  async function handleSaveEdit(event) {
    event.preventDefault();
    if (!adminState.editingReportId) return;
    editErrorEl?.classList.add('hidden');

    if (editSaveBtn) {
      editSaveBtn.disabled = true;
      editSaveBtn.textContent = 'Menyimpan...';
    }

    try {
      await PBS.adminService.updateReportByAdmin(adminState.editingReportId, {
        location_description: document.getElementById('edit-location-description').value,
        water_level: document.getElementById('edit-water-level').value,
        flood_status: document.getElementById('edit-flood-status').value,
        road_condition: document.getElementById('edit-road-condition').value,
        verification_status: document.getElementById('edit-verification-status').value,
        description: document.getElementById('edit-description').value,
      });
      closeEditModal();
      PBS.showToast('Perubahan laporan disimpan.', 'success');
      loadAdminData();
    } catch (err) {
      if (editErrorEl) {
        editErrorEl.textContent = err?.message || 'Gagal menyimpan perubahan.';
        editErrorEl.classList.remove('hidden');
      }
    } finally {
      if (editSaveBtn) {
        editSaveBtn.disabled = false;
        editSaveBtn.textContent = 'Simpan Perubahan';
      }
    }
  }

  async function openHistoryModal(report) {
    if (!historyOverlayEl || !historyBodyEl) return;
    if (historyTitleEl) historyTitleEl.textContent = `Riwayat: ${report.location_description}`;
    historyBodyEl.innerHTML = '<div class="timeline-loading">Memuat riwayat pembaruan...</div>';
    historyOverlayEl.classList.add('is-open');
    historyOverlayEl.setAttribute('aria-hidden', 'false');

    try {
      const items = await PBS.adminService.fetchUpdatesByReportAdmin(report.id);
      if (items.length === 0) {
        historyBodyEl.innerHTML = '<div class="timeline-empty">Belum ada pembaruan kondisi untuk laporan ini.</div>';
        return;
      }

      historyBodyEl.innerHTML = `
        <ol class="update-timeline">
          ${items
            .map((item) => {
              const meta = PBS.UPDATE_STATUS_MAP[item.update_status] || { label: item.update_status, accent: '#64748B' };
              const road = item.road_condition ? PBS.ROAD_CONDITIONS[item.road_condition]?.label || item.road_condition : '';
              const safePhoto = PBS.sanitizeUrl(item.photo_url);
              return `
                <li class="timeline-item">
                  <span class="timeline-dot" style="background:${meta.accent}" aria-hidden="true"></span>
                  <div class="timeline-content">
                    <div class="timeline-head">
                      <strong>${PBS.escapeHtml(meta.label)}</strong>
                      <time datetime="${PBS.escapeHtml(item.created_at)}">${PBS.escapeHtml(PBS.formatDateTimeID(item.created_at))}</time>
                    </div>
                    ${
                      item.water_level || road
                        ? `<div class="timeline-chips">
                            ${item.water_level ? `<span class="mini-chip">Air: ${PBS.escapeHtml(item.water_level)}</span>` : ''}
                            ${road ? `<span class="mini-chip">Jalan: ${PBS.escapeHtml(road)}</span>` : ''}
                          </div>`
                        : ''
                    }
                    ${item.description ? `<p class="timeline-desc">${PBS.escapeHtml(item.description)}</p>` : ''}
                    ${safePhoto ? `<a href="${PBS.escapeHtml(safePhoto)}" target="_blank" rel="noopener noreferrer" class="admin-update-photo-link">Lihat foto</a>` : ''}
                  </div>
                </li>
              `;
            })
            .join('')}
        </ol>
      `;
    } catch (err) {
      historyBodyEl.innerHTML = `<div class="timeline-empty">${PBS.escapeHtml(err?.message || 'Gagal memuat riwayat.')}</div>`;
    }
  }

  function closeHistoryModal() {
    historyOverlayEl?.classList.remove('is-open');
    historyOverlayEl?.setAttribute('aria-hidden', 'true');
  }

  document.addEventListener('DOMContentLoaded', initAdmin);
})((window.PBS = window.PBS || {}));
