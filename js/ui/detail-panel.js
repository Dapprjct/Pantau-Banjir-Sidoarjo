/**
 * Panel detail titik banjir (sisi kanan di desktop, bottom sheet di mobile).
 */
(function (PBS) {
  class DetailPanel {
    constructor(options) {
      const opts = options || {};
      this.panelEl = document.getElementById('detail-panel');
      this.bodyEl = document.getElementById('detail-panel-body');
      this.backdropEl = document.getElementById('detail-sheet-backdrop');
      this.closeBtn = document.getElementById('detail-close-btn');
      this.handleEl = document.getElementById('detail-sheet-handle');

      this.onClose = opts.onClose || (() => {});
      this.onRequestUpdate = opts.onRequestUpdate || (() => {});
      this.onOpenLightbox = opts.onOpenLightbox || (() => {});

      this.currentReport = null;
      this.isExpanded = false;
      this.touchStartY = 0;

      this.bindEvents();
    }

    bindEvents() {
      this.closeBtn?.addEventListener('click', () => this.close());
      this.backdropEl?.addEventListener('click', () => this.close());

      this.handleEl?.addEventListener('click', () => {
        this.isExpanded = !this.isExpanded;
        this.panelEl?.classList.toggle('is-expanded', this.isExpanded);
      });

      this.handleEl?.addEventListener(
        'touchstart',
        (e) => {
          this.touchStartY = e.touches[0]?.clientY || 0;
        },
        { passive: true }
      );

      this.handleEl?.addEventListener(
        'touchend',
        (e) => {
          const endY = e.changedTouches[0]?.clientY || 0;
          const delta = endY - this.touchStartY;
          if (delta > 70) {
            if (this.isExpanded) {
              this.isExpanded = false;
              this.panelEl?.classList.remove('is-expanded');
            } else {
              this.close();
            }
          } else if (delta < -50) {
            this.isExpanded = true;
            this.panelEl?.classList.add('is-expanded');
          }
        },
        { passive: true }
      );
    }

    isOpen() {
      return this.panelEl?.classList.contains('is-open') || false;
    }

    open(report, updates, isLoadingUpdates) {
      if (!this.panelEl || !this.bodyEl || !report) return;
      const isSameReport = this.currentReport?.id === report.id;
      this.currentReport = report;
      this.render(report, updates || [], Boolean(isLoadingUpdates), {
        preserveScroll: isSameReport,
      });
      this.panelEl.classList.add('is-open');
      this.panelEl.setAttribute('aria-hidden', 'false');
      this.backdropEl?.classList.add('is-open');
      this.panelEl.closest('.map-workspace')?.classList.add('has-detail-open');
    }

    renderUpdatesOnly(updates, isLoading, errorMsg) {
      const timelineEl = this.bodyEl?.querySelector('#detail-updates-container');
      if (!timelineEl) return;
      timelineEl.innerHTML = this.buildTimelineHtml(updates || [], Boolean(isLoading), errorMsg || '');
      this.bindLightboxImages(timelineEl);
    }

    close() {
      if (!this.panelEl) return;
      this.currentReport = null;
      this.isExpanded = false;
      this.panelEl.classList.remove('is-open', 'is-expanded');
      this.panelEl.setAttribute('aria-hidden', 'true');
      this.backdropEl?.classList.remove('is-open');
      this.panelEl.closest('.map-workspace')?.classList.remove('has-detail-open');
      this.onClose();
    }

    render(report, updates, isLoadingUpdates, opts) {
      const preserveScroll = opts && typeof opts.preserveScroll === 'boolean' ? opts.preserveScroll : true;
      const prevScrollTop = preserveScroll && this.bodyEl ? this.bodyEl.scrollTop : 0;

      const visual = PBS.getMarkerVisual(report);
      const floodInfo = PBS.FLOOD_STATUS[report.flood_status] || PBS.FLOOD_STATUS.genangan_ringan;
      const verInfo =
        PBS.VERIFICATION_STATUS[report.verification_status] ||
        PBS.VERIFICATION_STATUS.belum_diverifikasi;
      const roadInfo = PBS.ROAD_CONDITIONS[report.road_condition];
      const stale = PBS.isReportStale(report, PBS.APP_CONFIG.STALE_THRESHOLD_HOURS);

      const safePhoto = PBS.sanitizeUrl(report.photo_url);
      const createdText = PBS.formatDateTimeID(report.created_at);
      const createdRel = PBS.formatRelativeTimeID(report.created_at);
      const hasLaterUpdate =
        report.updated_at &&
        report.created_at &&
        new Date(report.updated_at).getTime() - new Date(report.created_at).getTime() > 15000;
      const updatedText = hasLaterUpdate ? PBS.formatDateTimeID(report.updated_at) : null;
      const updatedRel = hasLaterUpdate ? PBS.formatRelativeTimeID(report.updated_at) : null;

      const coordsText = `${Number(report.latitude).toFixed(5)}, ${Number(report.longitude).toFixed(5)}`;
      const ttlHours = typeof PBS.getReportTtlHours === 'function' ? PBS.getReportTtlHours() : 24;
      const remainingText =
        typeof PBS.formatRemainingValidityID === 'function'
          ? PBS.formatRemainingValidityID(report, ttlHours)
          : '';

      const staleNotice = stale
        ? `
          <div class="stale-banner" role="status">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
            <div>
              <strong>Informasi lama</strong>
              <span>Belum ada pembaruan lebih dari ${PBS.APP_CONFIG.STALE_THRESHOLD_HOURS} jam. Kondisi di lapangan mungkin sudah berubah dan tidak diasumsikan surut otomatis.</span>
            </div>
          </div>
        `
        : '';

      const photoSection = safePhoto
        ? `
          <button type="button" class="detail-photo-btn" data-lightbox-src="${PBS.escapeHtml(safePhoto)}" data-lightbox-caption="${PBS.escapeHtml(report.location_description)}">
            <img src="${PBS.escapeHtml(safePhoto)}" alt="Foto kondisi banjir di ${PBS.escapeHtml(report.location_description)}" loading="lazy" />
            <span class="detail-photo-zoom">Lihat foto penuh</span>
          </button>
        `
        : '';

      const verificationClass =
        report.verification_status === 'terverifikasi' ? 'badge-verified' : 'badge-unverified';

      const floodPillStyle = `background:${floodInfo.bgSoft};color:${floodInfo.textColor};border-color:${floodInfo.borderColor}`;
      const roadClass = roadInfo ? `road-tone-${roadInfo.tone}` : 'road-tone-caution';

      this.bodyEl.innerHTML = `
        <div class="detail-header-badges">
          <span class="status-pill" style="${floodPillStyle}">
            <span class="status-dot" style="background:${floodInfo.color}"></span>
            ${PBS.escapeHtml(visual.isUnverified ? `Dilaporkan: ${floodInfo.label}` : floodInfo.label)}
          </span>
          <span class="status-pill ${verificationClass}">
            ${PBS.escapeHtml(verInfo.label)}
          </span>
        </div>

        <h2 class="detail-title">${PBS.escapeHtml(report.location_description)}</h2>
        <p class="detail-subtitle">
          ${PBS.escapeHtml(report.village)}, Kecamatan ${PBS.escapeHtml(report.district)}, Kabupaten Sidoarjo
        </p>

        ${staleNotice}
        ${photoSection}

        <div class="detail-primary-action">
          <button type="button" class="btn btn-primary btn-block" id="detail-update-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/>
            </svg>
            PERBARUI KONDISI BANJIR
          </button>
          <a
            href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
              `${Number(report.latitude).toFixed(6)},${Number(report.longitude).toFixed(6)}`
            )}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-gmaps-dir btn-block"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M21.71 11.29l-9-9a1 1 0 0 0-1.42 0l-9 9a1 1 0 0 0 0 1.42l9 9a1 1 0 0 0 1.42 0l9-9a1 1 0 0 0 0-1.42zM14 14.5V12h-4v3H8v-4a1 1 0 0 1 1-1h5V7.5l3.5 3.5-3.5 3.5z"/>
            </svg>
            BUKA RUTE DI GOOGLE MAPS
          </a>
        </div>

        <div class="detail-metrics-grid">
          <div class="metric-box">
            <span class="metric-label">Ketinggian air</span>
            <strong class="metric-value">${PBS.escapeHtml(report.water_level)}</strong>
          </div>
          <div class="metric-box">
            <span class="metric-label">Akses jalan</span>
            <strong class="metric-value ${roadClass}">${PBS.escapeHtml(roadInfo?.label || report.road_condition)}</strong>
          </div>
        </div>

        <section class="detail-section">
          <h3 class="detail-section-title">Informasi Lokasi &amp; Laporan</h3>
          <dl class="detail-list">
            <div class="detail-row">
              <dt>Kecamatan</dt>
              <dd>${PBS.escapeHtml(report.district)}</dd>
            </div>
            <div class="detail-row">
              <dt>Desa / Kelurahan</dt>
              <dd>${PBS.escapeHtml(report.village)}</dd>
            </div>
            <div class="detail-row">
              <dt>Patokan lokasi</dt>
              <dd>${PBS.escapeHtml(report.location_description)}</dd>
            </div>
            <div class="detail-row">
              <dt>Kondisi banjir</dt>
              <dd>${PBS.escapeHtml(floodInfo.label)}</dd>
            </div>
            <div class="detail-row">
              <dt>Status verifikasi</dt>
              <dd>${PBS.escapeHtml(verInfo.label)}</dd>
            </div>
            <div class="detail-row">
              <dt>Nama pelapor</dt>
              <dd>${PBS.escapeHtml(report.reporter_name || 'Warga (anonim)')}</dd>
            </div>
            <div class="detail-row">
              <dt>Waktu laporan</dt>
              <dd>
                ${PBS.escapeHtml(createdText)}
                ${createdRel ? `<span class="meta-rel">(${PBS.escapeHtml(createdRel)})</span>` : ''}
              </dd>
            </div>
            ${
              updatedText
                ? `
              <div class="detail-row">
                <dt>Pembaruan terakhir</dt>
                <dd>
                  ${PBS.escapeHtml(updatedText)}
                  ${updatedRel ? `<span class="meta-rel">(${PBS.escapeHtml(updatedRel)})</span>` : ''}
                </dd>
              </div>`
                : ''
            }
            ${
              remainingText
                ? `
              <div class="detail-row">
                <dt>Masa berlaku (${ttlHours} jam)</dt>
                <dd>
                  <strong>${PBS.escapeHtml(remainingText)}</strong>
                  <span class="meta-rel">(diperpanjang otomatis saat diperbarui)</span>
                </dd>
              </div>`
                : ''
            }
            <div class="detail-row">
              <dt>Koordinat GPS</dt>
              <dd class="coord-dd">
                <code>${PBS.escapeHtml(coordsText)}</code>
                <button type="button" class="btn-icon-inline" id="detail-copy-coord" title="Salin koordinat" aria-label="Salin koordinat GPS">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                  </svg>
                </button>
              </dd>
            </div>
          </dl>
        </section>

        <section class="detail-section">
          <h3 class="detail-section-title">Deskripsi Situasi</h3>
          <p class="detail-description">${PBS.escapeHtml(report.description)}</p>
        </section>

        <section class="detail-section">
          <h3 class="detail-section-title">
            Riwayat Pembaruan
            <span class="section-count" id="detail-updates-count">${isLoadingUpdates ? '' : (updates || []).length}</span>
          </h3>
          <div id="detail-updates-container">
            ${this.buildTimelineHtml(updates || [], isLoadingUpdates)}
          </div>
        </section>
      `;

      this.bodyEl.querySelector('#detail-update-btn')?.addEventListener('click', () => {
        if (this.currentReport) this.onRequestUpdate(this.currentReport);
      });

      this.bodyEl.querySelector('#detail-copy-coord')?.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(coordsText);
          PBS.showToast('Koordinat GPS disalin.', 'success', 2400);
        } catch {
          PBS.showToast(`Koordinat: ${coordsText}`, 'info', 3500);
        }
      });

      this.bindLightboxImages(this.bodyEl);
      this.bodyEl.scrollTop = preserveScroll && prevScrollTop > 0 ? prevScrollTop : 0;
    }

    buildTimelineHtml(updates, isLoading, errorMsg) {
      const countEl = this.bodyEl?.querySelector('#detail-updates-count');
      if (countEl && !isLoading) {
        countEl.textContent = String((updates || []).length);
      }

      if (isLoading) return '<div class="timeline-loading">Memuat riwayat pembaruan...</div>';
      if (errorMsg) return `<div class="timeline-empty">${PBS.escapeHtml(errorMsg)}</div>`;
      if (!updates || updates.length === 0) {
        return '<div class="timeline-empty">Belum ada pembaruan kondisi dari warga untuk titik ini.</div>';
      }

      return `
        <ol class="update-timeline">
          ${updates
            .map((item) => {
              const meta = PBS.UPDATE_STATUS_MAP[item.update_status] || {
                label: item.update_status,
                accent: '#64748B',
              };
              const road = item.road_condition
                ? PBS.ROAD_CONDITIONS[item.road_condition]?.label || item.road_condition
                : '';
              const safePhoto = PBS.sanitizeUrl(item.photo_url);
              return `
                <li class="timeline-item">
                  <span class="timeline-dot" style="background:${meta.accent}" aria-hidden="true"></span>
                  <div class="timeline-content">
                    <div class="timeline-head">
                      <strong>${PBS.escapeHtml(meta.label)}</strong>
                      <time datetime="${PBS.escapeHtml(item.created_at)}">
                        ${PBS.escapeHtml(PBS.formatDateTimeID(item.created_at))}
                      </time>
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
                    ${
                      safePhoto
                        ? `<button type="button" class="timeline-photo-btn" data-lightbox-src="${PBS.escapeHtml(safePhoto)}" data-lightbox-caption="${PBS.escapeHtml(meta.label)} — ${PBS.escapeHtml(PBS.formatDateTimeID(item.created_at))}">
                            <img src="${PBS.escapeHtml(safePhoto)}" alt="Foto pembaruan: ${PBS.escapeHtml(meta.label)}" loading="lazy" />
                          </button>`
                        : ''
                    }
                  </div>
                </li>
              `;
            })
            .join('')}
        </ol>
      `;
    }

    bindLightboxImages(rootEl) {
      rootEl.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const src = btn.getAttribute('data-lightbox-src');
          const caption = btn.getAttribute('data-lightbox-caption') || '';
          if (src) this.onOpenLightbox(src, caption);
        });
      });
    }
  }

  PBS.DetailPanel = DetailPanel;
})((window.PBS = window.PBS || {}));
