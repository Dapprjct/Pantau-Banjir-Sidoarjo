/**
 * Orkestrator Utama Website PANTAU BANJIR SIDOARJO (Halaman Peta Publik).
 * Berjalan baik langsung melalui file:// maupun server HTTP / hosting statis.
 */
(function (PBS) {
  const state = {
    allReports: [],
    filteredReports: [],
    activeFilter: 'semua',
    searchQuery: '',
    areaScope: null,
    selectedReportId: null,
    selectedUpdates: [],
    isConfigured: false,
    isLoading: true,
    loadError: null,
    unsubscribeRealtime: null,
    userLocation: null,
  };

  let mapController = null;
  let detailPanel = null;
  let reportModal = null;
  let updateModal = null;

  let filterBarEl = null;
  let searchInputEl = null;
  let searchClearBtn = null;
  let searchDropdownEl = null;
  let scopeBannerEl = null;
  let emptyStateEl = null;
  let emptyTextEl = null;
  let emptySubEl = null;
  let emptyRetryBtn = null;
  let configNoticeEl = null;
  let configNoticeTextEl = null;
  let fabReportBtn = null;
  let gmapLocateBtn = null;
  let gmapDirectionsBtn = null;
  let layersToggleBtn = null;
  let layersPopoverEl = null;
  let layersOptionsEl = null;
  let resetViewBtn = null;
  let refreshBtn = null;
  let legendToggleBtn = null;
  let legendPanelEl = null;
  let ttlBadgeBtn = null;
  let loadingBarEl = null;
  let lightboxEl = null;
  let lightboxImgEl = null;
  let lightboxCaptionEl = null;
  let lightboxCloseBtn = null;

  function cacheElements() {
    filterBarEl = document.getElementById('filter-chips');
    searchInputEl = document.getElementById('map-search-input');
    searchClearBtn = document.getElementById('map-search-clear');
    searchDropdownEl = document.getElementById('map-search-dropdown');
    scopeBannerEl = document.getElementById('active-scope-pill');
    emptyStateEl = document.getElementById('map-empty-state');
    emptyTextEl = document.getElementById('map-empty-text');
    emptySubEl = document.getElementById('map-empty-sub');
    emptyRetryBtn = document.getElementById('map-empty-retry');
    configNoticeEl = document.getElementById('config-notice-bar');
    configNoticeTextEl = document.getElementById('config-notice-text');
    fabReportBtn = document.getElementById('fab-report-btn');
    gmapLocateBtn = document.getElementById('btn-gmap-locate');
    gmapDirectionsBtn = document.getElementById('btn-gmap-directions');
    layersToggleBtn = document.getElementById('btn-layers-toggle');
    layersPopoverEl = document.getElementById('layers-popover');
    layersOptionsEl = document.getElementById('layers-popover-options');
    resetViewBtn = document.getElementById('btn-reset-view');
    refreshBtn = document.getElementById('btn-refresh-data');
    legendToggleBtn = document.getElementById('legend-toggle-btn');
    legendPanelEl = document.getElementById('legend-panel');
    ttlBadgeBtn = document.getElementById('btn-ttl-badge');
    loadingBarEl = document.getElementById('map-loading-pill');
    lightboxEl = document.getElementById('photo-lightbox');
    lightboxImgEl = document.getElementById('lightbox-image');
    lightboxCaptionEl = document.getElementById('lightbox-caption');
    lightboxCloseBtn = document.getElementById('lightbox-close');
  }

  function init() {
    cacheElements();

    mapController = new PBS.FloodMapController('flood-map', {
      onMarkerSelect: (report) => selectReport(report, { shouldFocus: true }),
      onPickLocationChange: (lat, lng) => reportModal?.handlePickUpdate(lat, lng),
    });

    try {
      mapController.init();
    } catch (err) {
      showEmptyState(
        'Peta gagal dimuat',
        err?.message || 'Periksa koneksi internet Anda lalu muat ulang halaman.',
        true
      );
      return;
    }

    detailPanel = new PBS.DetailPanel({
      onClose: () => {
        state.selectedReportId = null;
        state.selectedUpdates = [];
        mapController.setSelectedReport(null);
        updateUrlReportParam(null);
      },
      onRequestUpdate: (report) => updateModal.open(report),
      onOpenLightbox: (src, caption) => openLightbox(src, caption),
    });

    reportModal = new PBS.ReportModal({
      mapController,
      onSubmitted: (newReport) => handleReportCreated(newReport),
    });

    updateModal = new PBS.UpdateModal({
      onSubmitted: (result) =>
        handleUpdateCreated(result.update, result.updatedReport),
    });

    renderFilterChips();
    renderBasemapMenu();
    bindControls();
    loadReports({ checkDeepLink: true });

    window.setInterval(() => {
      if (state.allReports.length === 0) return;
      const beforeLen = state.allReports.length;
      if (typeof PBS.isReportExpired === 'function') {
        state.allReports = state.allReports.filter((r) => !PBS.isReportExpired(r));
      }
      if (state.allReports.length !== beforeLen) {
        if (state.selectedReportId && !state.allReports.some((r) => r.id === state.selectedReportId)) {
          detailPanel.close();
          PBS.showToast('Masa berlaku 24 jam laporan ini telah berakhir dan otomatis dihapus.', 'info', 3600);
        }
        renderFilterChips();
        applyFiltersAndRender();
      } else {
        mapController.renderReports(state.filteredReports);
      }
      if (state.selectedReportId) {
        const current = state.allReports.find((r) => r.id === state.selectedReportId);
        if (current && detailPanel.isOpen()) {
          detailPanel.render(current, state.selectedUpdates, false, { preserveScroll: true });
        }
      }
    }, 60 * 1000);
  }

  function bindControls() {
    fabReportBtn?.addEventListener('click', () => {
      reportModal.open();
    });

    gmapLocateBtn?.addEventListener('click', () => {
      locateUserOnMap();
    });

    gmapDirectionsBtn?.addEventListener('click', () => {
      closeLayersPopover();
      openGoogleMapsDirections();
    });

    layersToggleBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !layersPopoverEl?.classList.contains('is-open');
      layersPopoverEl?.classList.toggle('is-open', willOpen);
      layersToggleBtn.setAttribute('aria-expanded', String(willOpen));
    });

    resetViewBtn?.addEventListener('click', () => {
      state.areaScope = null;
      state.searchQuery = '';
      if (searchInputEl) searchInputEl.value = '';
      searchClearBtn?.classList.add('hidden');
      renderScopeBanner();
      applyFiltersAndRender();
      mapController.resetView();
    });

    refreshBtn?.addEventListener('click', () => {
      loadReports({ showSuccessToast: true });
    });

    emptyRetryBtn?.addEventListener('click', () => {
      loadReports({ showSuccessToast: false });
    });

    legendToggleBtn?.addEventListener('click', () => {
      const willOpen = !legendPanelEl?.classList.contains('is-open');
      legendPanelEl?.classList.toggle('is-open', willOpen);
      legendToggleBtn.setAttribute('aria-expanded', String(willOpen));
    });

    ttlBadgeBtn?.addEventListener('click', () => {
      const ttl = typeof PBS.getReportTtlHours === 'function' ? PBS.getReportTtlHours() : 24;
      PBS.showToast(
        `Laporan berlaku ${ttl} jam dan terhapus otomatis jika tidak diperbarui. Gunakan "Perbarui Kondisi Banjir" pada detail titik untuk memperpanjang ${ttl} jam.`,
        'info',
        5200
      );
    });

    searchInputEl?.addEventListener('input', () => {
      const q = searchInputEl.value.trim();
      state.searchQuery = q;
      searchClearBtn?.classList.toggle('hidden', q.length === 0);

      if (q.length === 0 && state.areaScope) {
        state.areaScope = null;
        renderScopeBanner();
      }

      renderSearchDropdown(q);
      applyFiltersAndRender();
    });

    searchInputEl?.addEventListener('focus', () => {
      if (searchInputEl.value.trim().length > 0) {
        renderSearchDropdown(searchInputEl.value.trim());
      }
    });

    searchInputEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        hideSearchDropdown();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        hideSearchDropdown();
        if (state.filteredReports.length > 0) {
          mapController.fitToReports(state.filteredReports);
        } else {
          const dist = PBS.findDistrictByName(state.searchQuery);
          if (dist) mapController.flyToLocation(dist.lat, dist.lng, 13);
        }
      }
    });

    searchClearBtn?.addEventListener('click', () => {
      if (searchInputEl) searchInputEl.value = '';
      state.searchQuery = '';
      state.areaScope = null;
      searchClearBtn.classList.add('hidden');
      hideSearchDropdown();
      renderScopeBanner();
      applyFiltersAndRender();
    });

    document.addEventListener('click', (e) => {
      const wrap = document.getElementById('map-search-wrap');
      if (wrap && !wrap.contains(e.target)) hideSearchDropdown();
      const layersWrap = document.getElementById('layers-fab-wrap');
      if (layersWrap && !layersWrap.contains(e.target)) closeLayersPopover();
    });

    lightboxCloseBtn?.addEventListener('click', closeLightbox);
    lightboxEl?.addEventListener('click', (e) => {
      if (e.target === lightboxEl) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (lightboxEl?.classList.contains('is-open')) {
        closeLightbox();
      } else if (reportModal?.isPickingFromModal) {
        reportModal.cancelMapPick();
      } else if (updateModal?.isOpen()) {
        updateModal.close();
      } else if (reportModal?.isOpen()) {
        reportModal.close();
      } else if (detailPanel?.isOpen()) {
        detailPanel.close();
      }
    });

    window.addEventListener('resize', () => {
      mapController?.invalidateSize();
    });
  }

  function closeLayersPopover() {
    layersPopoverEl?.classList.remove('is-open');
    layersToggleBtn?.setAttribute('aria-expanded', 'false');
  }

  function renderBasemapMenu() {
    if (!layersOptionsEl || !mapController) return;
    const options = mapController.getBasemapOptions();
    layersOptionsEl.innerHTML = options
      .map(
        (opt) => `
        <button type="button" class="layers-option-btn${opt.active ? ' is-active' : ''}" data-basemap-key="${PBS.escapeHtml(opt.key)}" role="menuitemradio" aria-checked="${opt.active}">
          <span class="layers-radio-dot" aria-hidden="true"></span>
          <span>${PBS.escapeHtml(opt.label)}</span>
        </button>
      `
      )
      .join('');

    layersOptionsEl.querySelectorAll('.layers-option-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-basemap-key');
        if (key) {
          mapController.setBasemap(key);
          renderBasemapMenu();
          closeLayersPopover();
        }
      });
    });
  }

  function renderFilterChips() {
    if (!filterBarEl) return;
    filterBarEl.innerHTML = PBS.FILTER_OPTIONS.map((opt) => {
      const count = countReportsForFilter(opt.key);
      const active = state.activeFilter === opt.key;
      const countBadge =
        state.allReports.length > 0 && count >= 0
          ? `<span class="chip-count">${count}</span>`
          : '';
      const leadingIcon =
        opt.key === 'semua'
          ? `<span class="chip-all-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L2.5 8.2L12 13.4L21.5 8.2L12 3Z"/><path d="M2.5 12.6L12 17.8L21.5 12.6L19.6 11.5L12 15.7L4.4 11.5L2.5 12.6Z" opacity="0.88"/><path d="M2.5 16.5L12 21.7L21.5 16.5L19.6 15.4L12 19.6L4.4 15.4L2.5 16.5Z" opacity="0.72"/></svg></span>`
          : `<span class="chip-dot" style="background:${opt.dotColor}"></span>`;
      return `
        <button type="button"
                class="filter-chip${active ? ' is-active' : ''}"
                data-filter-key="${opt.key}"
                aria-pressed="${active}">
          ${leadingIcon}
          <span>${PBS.escapeHtml(opt.label)}</span>
          ${countBadge}
        </button>
      `;
    }).join('');

    filterBarEl.querySelectorAll('.filter-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeFilter = btn.getAttribute('data-filter-key') || 'semua';
        renderFilterChips();
        applyFiltersAndRender();
        if (state.filteredReports.length > 0) {
          mapController.fitToReports(state.filteredReports);
        }
      });
    });
  }

  function countReportsForFilter(filterKey) {
    const list = state.allReports;
    if (filterKey === 'semua') return list.length;
    if (filterKey === 'belum_diverifikasi') {
      return list.filter((r) => r.verification_status === 'belum_diverifikasi').length;
    }
    return list.filter((r) => r.flood_status === filterKey).length;
  }

  function renderScopeBanner() {
    if (!scopeBannerEl) return;
    if (!state.areaScope) {
      scopeBannerEl.classList.add('hidden');
      scopeBannerEl.innerHTML = '';
      return;
    }
    const label =
      state.areaScope.type === 'village'
        ? `Wilayah: ${state.areaScope.name}, Kec. ${state.areaScope.district}`
        : `Kecamatan ${state.areaScope.name}`;
    scopeBannerEl.classList.remove('hidden');
    scopeBannerEl.innerHTML = `
      <span>${PBS.escapeHtml(label)}</span>
      <button type="button" id="clear-scope-btn" aria-label="Hapus filter wilayah">&times;</button>
    `;
    scopeBannerEl.querySelector('#clear-scope-btn')?.addEventListener('click', () => {
      state.areaScope = null;
      state.searchQuery = '';
      if (searchInputEl) searchInputEl.value = '';
      searchClearBtn?.classList.add('hidden');
      renderScopeBanner();
      applyFiltersAndRender();
      mapController.resetView();
    });
  }

  function renderSearchDropdown(query) {
    if (!searchDropdownEl) return;
    const q = query.trim().toLowerCase();
    if (q.length === 0) {
      hideSearchDropdown();
      return;
    }

    const reportMatches = state.allReports
      .filter(
        (r) =>
          (r.location_description || '').toLowerCase().includes(q) ||
          (r.village || '').toLowerCase().includes(q) ||
          (r.district || '').toLowerCase().includes(q)
      )
      .slice(0, 6);

    const districtMatches = PBS.SIDOARJO_DISTRICTS.filter((d) =>
      d.name.toLowerCase().includes(q)
    ).slice(0, 5);

    const villageMatches = PBS.ALL_VILLAGES_INDEX.filter(
      (v) =>
        v.village.toLowerCase().includes(q) ||
        v.displayVillage.toLowerCase().includes(q)
    ).slice(0, 6);

    if (
      reportMatches.length === 0 &&
      districtMatches.length === 0 &&
      villageMatches.length === 0
    ) {
      searchDropdownEl.innerHTML =
        '<div class="search-empty">Lokasi tidak ditemukan di Kabupaten Sidoarjo.</div>';
      searchDropdownEl.classList.add('is-open');
      return;
    }

    const parts = [];

    if (reportMatches.length > 0) {
      parts.push('<div class="search-group-label">Titik Laporan</div>');
      reportMatches.forEach((r) => {
        const visual = PBS.getMarkerVisual(r);
        parts.push(`
          <button type="button" class="search-option" data-type="report" data-id="${PBS.escapeHtml(r.id)}">
            <span class="search-opt-dot" style="background:${visual.color}"></span>
            <span class="search-opt-text">
              <strong>${PBS.escapeHtml(r.location_description)}</strong>
              <small>${PBS.escapeHtml(r.village)}, Kec. ${PBS.escapeHtml(r.district)} &bull; ${PBS.escapeHtml(visual.label)}</small>
            </span>
          </button>
        `);
      });
    }

    if (districtMatches.length > 0) {
      parts.push('<div class="search-group-label">Kecamatan</div>');
      districtMatches.forEach((d) => {
        parts.push(`
          <button type="button" class="search-option" data-type="district" data-name="${PBS.escapeHtml(d.name)}" data-lat="${d.lat}" data-lng="${d.lng}">
            <span class="search-opt-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            </span>
            <span class="search-opt-text">
              <strong>Kec. ${PBS.escapeHtml(d.name)}</strong>
              <small>${d.villages.length} desa/kelurahan</small>
            </span>
          </button>
        `);
      });
    }

    if (villageMatches.length > 0) {
      parts.push('<div class="search-group-label">Desa / Kelurahan</div>');
      villageMatches.forEach((v) => {
        parts.push(`
          <button type="button" class="search-option" data-type="village" data-village="${PBS.escapeHtml(v.village)}" data-district="${PBS.escapeHtml(v.district)}" data-lat="${v.lat}" data-lng="${v.lng}">
            <span class="search-opt-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/></svg>
            </span>
            <span class="search-opt-text">
              <strong>${PBS.escapeHtml(v.displayVillage)}</strong>
              <small>Kec. ${PBS.escapeHtml(v.district)}</small>
            </span>
          </button>
        `);
      });
    }

    searchDropdownEl.innerHTML = parts.join('');
    searchDropdownEl.classList.add('is-open');

    searchDropdownEl.querySelectorAll('.search-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.getAttribute('data-type');
        hideSearchDropdown();

        if (type === 'report') {
          const id = btn.getAttribute('data-id');
          const report = state.allReports.find((r) => r.id === id);
          if (report) {
            state.areaScope = null;
            state.searchQuery = '';
            if (searchInputEl) searchInputEl.value = report.location_description;
            searchClearBtn?.classList.remove('hidden');
            renderScopeBanner();
            if (
              state.activeFilter !== 'semua' &&
              !matchesFilter(report, state.activeFilter)
            ) {
              state.activeFilter = 'semua';
              renderFilterChips();
            }
            applyFiltersAndRender();
            selectReport(report, { shouldFocus: true });
          }
        } else if (type === 'district') {
          const name = btn.getAttribute('data-name') || '';
          const lat = parseFloat(btn.getAttribute('data-lat') || '');
          const lng = parseFloat(btn.getAttribute('data-lng') || '');
          state.areaScope = { type: 'district', name, district: name };
          state.searchQuery = '';
          if (searchInputEl) searchInputEl.value = `Kec. ${name}`;
          searchClearBtn?.classList.remove('hidden');
          renderScopeBanner();
          applyFiltersAndRender();
          if (state.filteredReports.length > 0) {
            mapController.fitToReports(state.filteredReports);
          } else {
            mapController.flyToLocation(lat, lng, 13);
          }
        } else if (type === 'village') {
          const village = btn.getAttribute('data-village') || '';
          const district = btn.getAttribute('data-district') || '';
          const lat = parseFloat(btn.getAttribute('data-lat') || '');
          const lng = parseFloat(btn.getAttribute('data-lng') || '');
          state.areaScope = { type: 'village', name: village, district };
          state.searchQuery = '';
          if (searchInputEl) searchInputEl.value = `${village}, Kec. ${district}`;
          searchClearBtn?.classList.remove('hidden');
          renderScopeBanner();
          applyFiltersAndRender();
          if (state.filteredReports.length > 0) {
            mapController.fitToReports(state.filteredReports);
          } else {
            mapController.flyToLocation(lat, lng, 13);
          }
        }
      });
    });
  }

  function hideSearchDropdown() {
    searchDropdownEl?.classList.remove('is-open');
  }

  function matchesFilter(report, filterKey) {
    if (filterKey === 'semua') return true;
    if (filterKey === 'belum_diverifikasi') {
      return report.verification_status === 'belum_diverifikasi';
    }
    return report.flood_status === filterKey;
  }

  function applyFiltersAndRender() {
    const q = state.searchQuery.trim().toLowerCase();

    state.filteredReports = state.allReports.filter((r) => {
      if (!matchesFilter(r, state.activeFilter)) return false;

      if (state.areaScope) {
        if (state.areaScope.type === 'district') {
          if ((r.district || '').toLowerCase() !== state.areaScope.name.toLowerCase()) {
            return false;
          }
        } else if (state.areaScope.type === 'village') {
          const distMatch =
            (r.district || '').toLowerCase() === state.areaScope.district.toLowerCase();
          const villMatch = (r.village || '')
            .toLowerCase()
            .includes(state.areaScope.name.toLowerCase());
          if (!distMatch || !villMatch) return false;
        }
        return true;
      }

      if (q) {
        const hay = `${r.location_description || ''} ${r.village || ''} ${r.district || ''}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });

    mapController.renderReports(state.filteredReports);

    if (state.loadError) return;

    if (state.filteredReports.length === 0 && !state.isLoading) {
      let sub = '';
      if (state.allReports.length > 0) {
        sub = 'Tidak ada laporan yang cocok dengan filter atau pencarian saat ini.';
      } else {
        sub = 'Klik tombol "+ LAPORKAN BANJIR" bila Anda menemukan genangan atau banjir.';
      }
      showEmptyState(PBS.APP_CONFIG.EMPTY_STATE_MESSAGE, sub, false);
    } else {
      hideEmptyState();
    }
  }

  function showEmptyState(title, subText, showRetry) {
    if (!emptyStateEl) return;
    if (emptyTextEl) emptyTextEl.textContent = title;
    if (emptySubEl) {
      emptySubEl.textContent = subText || '';
      emptySubEl.classList.toggle('hidden', !subText);
    }
    emptyRetryBtn?.classList.toggle('hidden', !showRetry);
    emptyStateEl.classList.remove('hidden');
  }

  function hideEmptyState() {
    emptyStateEl?.classList.add('hidden');
  }

  async function loadReports(opts) {
    const checkDeepLink = Boolean(opts && opts.checkDeepLink);
    const showSuccessToast = Boolean(opts && opts.showSuccessToast);

    state.isLoading = true;
    state.loadError = null;
    loadingBarEl?.classList.remove('hidden');
    refreshBtn?.classList.add('is-spinning');

    const result = await PBS.reportsService.fetchPublicReports();
    const reports = result.reports;
    const configured = result.configured;
    const error = result.error;

    state.isLoading = false;
    state.isConfigured = configured;
    loadingBarEl?.classList.add('hidden');
    refreshBtn?.classList.remove('is-spinning');

    if (configNoticeEl) {
      configNoticeEl.classList.toggle('hidden', configured);
      if (!configured && configNoticeTextEl) {
        configNoticeTextEl.innerHTML =
          `Mode lokal: menampilkan <strong>${reports.length} titik info banjir</strong>. Isi kredensial Supabase di <code>js/config.js</code> untuk sinkronisasi online.`;
      }
    }

    if (error) {
      state.loadError = error;
      state.allReports = [];
      renderFilterChips();
      mapController.renderReports([]);
      showEmptyState(
        'Gagal memuat data laporan',
        error.message || 'Periksa konfigurasi Supabase atau koneksi internet Anda.',
        true
      );
      return;
    }

    state.allReports = reports;
    renderFilterChips();
    applyFiltersAndRender();

    if (showSuccessToast) {
      PBS.showToast('Data peta berhasil disegarkan.', 'success', 2400);
    }

    if (configured && !state.unsubscribeRealtime) {
      state.unsubscribeRealtime = PBS.reportsService.subscribeToFloodChanges({
        onReportChange: (payload) => handleRealtimeReportEvent(payload),
        onUpdateInserted: (payload) => handleRealtimeUpdateEvent(payload),
      });
    }

    if (checkDeepLink && reports.length > 0) {
      try {
        const params = new URLSearchParams(window.location.search);
        const targetId = params.get('report');
        if (targetId) {
          const target = reports.find((r) => r.id === targetId);
          if (target) selectReport(target, { shouldFocus: true });
        }
      } catch {
        // Abaikan
      }
    }
  }

  async function selectReport(report, opts) {
    if (!report) return;
    const shouldFocus = Boolean(opts && opts.shouldFocus);
    state.selectedReportId = report.id;
    state.selectedUpdates = [];
    updateUrlReportParam(report.id);

    if (shouldFocus) {
      mapController.focusReport(report);
    } else {
      mapController.setSelectedReport(report.id);
    }

    detailPanel.open(report, [], true);

    try {
      const updates = await PBS.reportsService.fetchReportUpdates(report.id);
      if (state.selectedReportId !== report.id) return;
      state.selectedUpdates = updates;
      detailPanel.renderUpdatesOnly(updates, false);
    } catch (err) {
      if (state.selectedReportId !== report.id) return;
      detailPanel.renderUpdatesOnly([], false, err?.message || 'Gagal memuat riwayat.');
    }
  }

  function handleReportCreated(newReport) {
    if (!newReport) return;
    const exists = state.allReports.some((r) => r.id === newReport.id);
    if (!exists) state.allReports.unshift(newReport);

    if (state.activeFilter !== 'semua' && !matchesFilter(newReport, state.activeFilter)) {
      state.activeFilter = 'semua';
    }
    state.areaScope = null;
    state.searchQuery = '';
    if (searchInputEl) searchInputEl.value = '';
    searchClearBtn?.classList.add('hidden');
    renderScopeBanner();

    if (!state.isConfigured && configNoticeTextEl) {
      configNoticeTextEl.innerHTML =
        `Mode lokal: menampilkan <strong>${state.allReports.length} titik laporan</strong>. Isi kredensial Supabase di <code>js/config.js</code> untuk sinkronisasi online.`;
    }

    renderFilterChips();
    applyFiltersAndRender();
    selectReport(newReport, { shouldFocus: true });
  }

  async function handleUpdateCreated(newUpdate, updatedReport) {
    if (updatedReport) upsertLocalReport(updatedReport);

    if (newUpdate && newUpdate.report_id === state.selectedReportId) {
      const exists = state.selectedUpdates.some((u) => u.id === newUpdate.id);
      if (!exists) state.selectedUpdates.unshift(newUpdate);
      const latestReport =
        updatedReport || state.allReports.find((r) => r.id === state.selectedReportId);
      if (latestReport) {
        detailPanel.render(latestReport, state.selectedUpdates, false, { preserveScroll: true });
      }
    } else if (state.selectedReportId) {
      const refreshed = await PBS.reportsService.fetchReportById(state.selectedReportId);
      if (refreshed) upsertLocalReport(refreshed);
    }

    renderFilterChips();
    applyFiltersAndRender();
  }

  function upsertLocalReport(report) {
    if (!report) return;
    const idx = state.allReports.findIndex((r) => r.id === report.id);
    if (idx === -1) state.allReports.unshift(report);
    else state.allReports[idx] = report;
  }

  function handleRealtimeReportEvent(payload) {
    const eventType = payload?.eventType;
    const newRow = payload?.new;
    const oldRow = payload?.old;

    if (eventType === 'DELETE') {
      const id = oldRow?.id;
      if (!id) return;
      state.allReports = state.allReports.filter((r) => r.id !== id);
      if (state.selectedReportId === id) {
        detailPanel.close();
        PBS.showToast('Laporan ini telah dihapus oleh admin.', 'info', 3500);
      }
    } else if (eventType === 'INSERT' || eventType === 'UPDATE') {
      if (!newRow) return;
      if (newRow.verification_status === 'ditolak') {
        state.allReports = state.allReports.filter((r) => r.id !== newRow.id);
        if (state.selectedReportId === newRow.id) {
          detailPanel.close();
          PBS.showToast('Laporan ini ditolak oleh admin karena tidak valid.', 'info', 3500);
        }
      } else {
        upsertLocalReport(newRow);
        if (state.selectedReportId === newRow.id && detailPanel.isOpen()) {
          detailPanel.render(newRow, state.selectedUpdates, false, { preserveScroll: true });
        }
      }
    }

    renderFilterChips();
    applyFiltersAndRender();
  }

  function handleRealtimeUpdateEvent(payload) {
    const newUpdate = payload?.new;
    if (!newUpdate) return;
    if (newUpdate.report_id === state.selectedReportId && detailPanel.isOpen()) {
      const exists = state.selectedUpdates.some((u) => u.id === newUpdate.id);
      if (!exists) {
        state.selectedUpdates.unshift(newUpdate);
        detailPanel.renderUpdatesOnly(state.selectedUpdates, false);
      }
    }
  }

  function updateUrlReportParam(reportId) {
    try {
      const url = new URL(window.location.href);
      if (reportId) url.searchParams.set('report', reportId);
      else url.searchParams.delete('report');
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Abaikan pada file://
    }
  }

  function openLightbox(src, caption) {
    const safe = PBS.sanitizeUrl(src);
    if (!safe || !lightboxEl || !lightboxImgEl) return;
    lightboxImgEl.src = safe;
    lightboxImgEl.alt = caption || 'Foto lokasi banjir';
    if (lightboxCaptionEl) lightboxCaptionEl.textContent = caption || '';
    lightboxEl.classList.add('is-open');
    lightboxEl.setAttribute('aria-hidden', 'false');
  }

  function closeLightbox() {
    if (!lightboxEl || !lightboxImgEl) return;
    lightboxEl.classList.remove('is-open');
    lightboxEl.setAttribute('aria-hidden', 'true');
    lightboxImgEl.src = '';
  }

  function locateUserOnMap() {
    if (!navigator.geolocation) {
      PBS.showToast('Perangkat/browser Anda tidak mendukung fitur GPS.', 'warning', 3200);
      return;
    }

    if (gmapLocateBtn) {
      gmapLocateBtn.disabled = true;
      gmapLocateBtn.classList.add('is-locating');
    }

    const job = PBS.acquireHighAccuracyGps({
      targetAccuracy: 15,
      maxWaitMs: 6000,
      hardTimeoutMs: 14000,
      onProgress: (coords, count) => {
        state.userLocation = {
          lat: coords.latitude,
          lng: coords.longitude,
          accuracy: coords.accuracy || 0,
        };
        mapController?.showUserLocation(coords.latitude, coords.longitude, coords.accuracy);
        if (count === 1) {
          mapController?.flyToLocation(coords.latitude, coords.longitude, 16);
        }
      },
    });

    job.promise
      .then((coords) => {
        if (gmapLocateBtn) {
          gmapLocateBtn.disabled = false;
          gmapLocateBtn.classList.remove('is-locating');
          gmapLocateBtn.classList.add('is-active');
        }
        const { latitude, longitude, accuracy } = coords;
        const accMeters = Math.round(accuracy || 0);
        state.userLocation = { lat: latitude, lng: longitude, accuracy: accuracy || 0 };
        mapController?.showUserLocation(latitude, longitude, accuracy);
        mapController?.flyToLocation(latitude, longitude, accMeters <= 30 ? 17 : 16);
        PBS.showToast(
          accMeters > 80
            ? `Lokasi ditemukan (akurasi ±${accMeters} m — sinyal dalam ruangan/Wi-Fi).`
            : `Lokasi Anda terkunci akurat (±${accMeters} m).`,
          accMeters > 80 ? 'info' : 'success',
          3000
        );
      })
      .catch((err) => {
        if (gmapLocateBtn) {
          gmapLocateBtn.disabled = false;
          gmapLocateBtn.classList.remove('is-locating');
        }
        let msg = 'Gagal mendeteksi lokasi GPS Anda.';
        if (err && err.code === 1) {
          msg = 'Izin lokasi ditolak. Aktifkan izin lokasi di browser agar fitur ini berfungsi.';
        } else if (err && err.code === 2) {
          msg = 'Sinyal GPS sedang tidak tersedia.';
        } else if (err && err.code === 3) {
          msg = 'Permintaan lokasi GPS habis waktu. Silakan coba lagi.';
        }
        PBS.showToast(msg, 'warning', 3600);
      });
  }

  function openGoogleMapsDirections() {
    let targetLat = null;
    let targetLng = null;
    let targetLabel = '';

    if (state.selectedReportId) {
      const selected = state.allReports.find((r) => r.id === state.selectedReportId);
      if (selected && Number.isFinite(Number(selected.latitude)) && Number.isFinite(Number(selected.longitude))) {
        targetLat = Number(selected.latitude);
        targetLng = Number(selected.longitude);
        targetLabel = selected.location_description || `${selected.village}, ${selected.district}`;
      }
    }

    if (targetLat === null || targetLng === null) {
      const center = mapController?.getViewCenter();
      if (center) {
        targetLat = center.lat;
        targetLng = center.lng;
      } else {
        targetLat = PBS.APP_CONFIG.MAP.CENTER[0];
        targetLng = PBS.APP_CONFIG.MAP.CENTER[1];
      }
    }

    const params = new URLSearchParams({
      api: '1',
      destination: `${targetLat.toFixed(6)},${targetLng.toFixed(6)}`,
    });
    if (state.userLocation) {
      params.set(
        'origin',
        `${state.userLocation.lat.toFixed(6)},${state.userLocation.lng.toFixed(6)}`
      );
    }

    const url = `https://www.google.com/maps/dir/?${params.toString()}`;
    window.open(url, '_blank', 'noopener,noreferrer');

    if (targetLabel) {
      PBS.showToast(`Membuka rute Google Maps ke ${targetLabel}.`, 'info', 2600);
    } else {
      PBS.showToast('Membuka rute Google Maps dari area peta saat ini.', 'info', 2600);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})((window.PBS = window.PBS || {}));
