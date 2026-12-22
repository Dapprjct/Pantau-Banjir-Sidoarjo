/**
 * Modal "PERBARUI KONDISI BANJIR" untuk satu titik laporan yang dipilih.
 */
(function (PBS) {
  class UpdateModal {
    constructor(options) {
      const opts = options || {};
      this.onSubmitted = opts.onSubmitted || (() => {});

      this.overlayEl = document.getElementById('update-modal-overlay');
      this.formEl = document.getElementById('update-form');
      this.targetSummaryEl = document.getElementById('update-target-summary');
      this.closeBtn = document.getElementById('update-modal-close');
      this.cancelBtn = document.getElementById('update-cancel-btn');
      this.submitBtn = document.getElementById('update-submit-btn');
      this.errorBox = document.getElementById('update-form-error');

      this.waterSelect = document.getElementById('update-water-level-select');
      this.waterCustomWrap = document.getElementById('update-water-level-custom-wrap');
      this.waterCustomInput = document.getElementById('update-water-level-custom');
      this.roadSelect = document.getElementById('update-road-condition');

      this.photoInput = document.getElementById('update-photo');
      this.photoDropZone = document.getElementById('update-photo-drop');
      this.photoPreviewWrap = document.getElementById('update-photo-preview-wrap');
      this.photoPreviewImg = document.getElementById('update-photo-preview-img');
      this.photoRemoveBtn = document.getElementById('update-photo-remove');

      this.currentReport = null;
      this.selectedPhotoFile = null;
      this.previewObjectUrl = null;
      this.isSubmitting = false;

      this.populateOptions();
      this.bindEvents();
    }

    populateOptions() {
      const grid = document.getElementById('update-status-grid');
      if (grid) {
        grid.innerHTML = PBS.UPDATE_STATUS_OPTIONS.map(
          (opt) => `
            <label class="update-radio-card" style="--accent:${opt.accent}">
              <input type="radio" name="update_status" value="${opt.key}" required />
              <span class="update-radio-dot" style="background:${opt.accent}"></span>
              <span class="update-radio-text">
                <strong>${PBS.escapeHtml(opt.label)}</strong>
                <small>${PBS.escapeHtml(opt.description)}</small>
              </span>
            </label>
          `
        ).join('');
      }

      if (this.waterSelect) {
        this.waterSelect.innerHTML =
          '<option value="">Tidak berubah / biarkan kosong</option>' +
          PBS.WATER_LEVEL_PRESETS.map((w) => `<option value="${w}">${w}</option>`).join('') +
          '<option value="__custom__">Tulis ketinggian lainnya (cm)</option>';
      }

      if (this.roadSelect) {
        this.roadSelect.innerHTML =
          '<option value="">Tidak berubah / biarkan kosong</option>' +
          Object.values(PBS.ROAD_CONDITIONS)
            .map((r) => `<option value="${r.key}">${r.label}</option>`)
            .join('');
      }
    }

    bindEvents() {
      this.closeBtn?.addEventListener('click', () => this.close());
      this.cancelBtn?.addEventListener('click', () => this.close());
      this.overlayEl?.addEventListener('click', (e) => {
        if (e.target === this.overlayEl) this.close();
      });

      this.waterSelect?.addEventListener('change', () => {
        const isCustom = this.waterSelect.value === '__custom__';
        this.waterCustomWrap?.classList.toggle('hidden', !isCustom);
        if (this.waterCustomInput) {
          this.waterCustomInput.required = isCustom;
          if (isCustom) this.waterCustomInput.focus();
        }
      });

      this.photoInput?.addEventListener('change', () => {
        this.handleSelectedPhoto(this.photoInput.files?.[0] || null);
      });
      this.photoRemoveBtn?.addEventListener('click', () => this.clearPhoto());

      this.photoDropZone?.addEventListener('dragover', (e) => {
        e.preventDefault();
        this.photoDropZone.classList.add('is-dragover');
      });
      this.photoDropZone?.addEventListener('dragleave', () => {
        this.photoDropZone.classList.remove('is-dragover');
      });
      this.photoDropZone?.addEventListener('drop', (e) => {
        e.preventDefault();
        this.photoDropZone.classList.remove('is-dragover');
        this.handleSelectedPhoto(e.dataTransfer?.files?.[0] || null);
      });

      this.formEl?.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    open(report) {
      if (!this.overlayEl || !report) return;
      this.currentReport = report;
      this.formEl?.reset();
      this.waterCustomWrap?.classList.add('hidden');
      if (this.waterCustomInput) this.waterCustomInput.required = false;
      this.clearPhoto();
      this.hideError();

      if (this.targetSummaryEl) {
        this.targetSummaryEl.innerHTML = `
          <strong>${PBS.escapeHtml(report.location_description)}</strong>
          <span>${PBS.escapeHtml(report.village)}, Kec. ${PBS.escapeHtml(report.district)}</span>
        `;
      }

      this.overlayEl.classList.add('is-open');
      this.overlayEl.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
    }

    close() {
      if (!this.overlayEl) return;
      this.currentReport = null;
      this.overlayEl.classList.remove('is-open');
      this.overlayEl.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      this.hideError();
    }

    isOpen() {
      return this.overlayEl?.classList.contains('is-open') || false;
    }

    handleSelectedPhoto(file) {
      if (!file) return;
      const check = PBS.reportsService.validatePhotoFile(file);
      if (!check.valid) {
        this.showError(check.message);
        if (this.photoInput) this.photoInput.value = '';
        return;
      }
      this.clearPhoto();
      this.selectedPhotoFile = file;
      this.previewObjectUrl = URL.createObjectURL(file);
      if (this.photoPreviewImg) this.photoPreviewImg.src = this.previewObjectUrl;
      this.photoPreviewWrap?.classList.remove('hidden');
      this.photoDropZone?.classList.add('hidden');
      this.hideError();
    }

    clearPhoto() {
      this.selectedPhotoFile = null;
      if (this.previewObjectUrl) {
        URL.revokeObjectURL(this.previewObjectUrl);
        this.previewObjectUrl = null;
      }
      if (this.photoPreviewImg) this.photoPreviewImg.src = '';
      if (this.photoInput) this.photoInput.value = '';
      this.photoPreviewWrap?.classList.add('hidden');
      this.photoDropZone?.classList.remove('hidden');
    }

    showError(msg) {
      if (!this.errorBox) return;
      this.errorBox.textContent = msg;
      this.errorBox.classList.remove('hidden');
    }

    hideError() {
      if (!this.errorBox) return;
      this.errorBox.textContent = '';
      this.errorBox.classList.add('hidden');
    }

    setSubmitting(busy) {
      this.isSubmitting = busy;
      if (this.submitBtn) {
        this.submitBtn.disabled = busy;
        this.submitBtn.innerHTML = busy
          ? '<span class="spinner-inline" aria-hidden="true"></span> Menyimpan pembaruan...'
          : 'Kirim Pembaruan Kondisi';
      }
    }

    async handleSubmit(event) {
      event.preventDefault();
      if (this.isSubmitting || !this.currentReport) return;
      this.hideError();

      const formData = new FormData(this.formEl);
      const updateStatus = String(formData.get('update_status') || '').trim();
      if (!updateStatus) {
        this.showError('Pilih salah satu pembaruan kondisi terlebih dahulu.');
        return;
      }

      const waterSel = this.waterSelect?.value || '';
      const waterLevel =
        waterSel === '__custom__'
          ? this.waterCustomInput?.value?.trim() || ''
          : waterSel.trim();
      const roadCondition = this.roadSelect?.value?.trim() || '';
      const description = String(formData.get('description') || '').trim();

      this.setSubmitting(true);
      const targetId = this.currentReport.id;
      try {
        const result = await PBS.reportsService.createReportUpdate(
          targetId,
          {
            update_status: updateStatus,
            water_level: waterLevel || null,
            road_condition: roadCondition || null,
            description: description || null,
          },
          this.selectedPhotoFile
        );

        this.close();
        PBS.showToast('Pembaruan kondisi berhasil disimpan.', 'success', 3800);
        this.onSubmitted(result);
      } catch (error) {
        this.showError(error?.message || 'Gagal menyimpan pembaruan kondisi.');
      } finally {
        this.setSubmitting(false);
      }
    }
  }

  PBS.UpdateModal = UpdateModal;
})((window.PBS = window.PBS || {}));
