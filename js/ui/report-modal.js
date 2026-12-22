/**
 * Modal Formulir "+ LAPORKAN BANJIR".
 */
(function (PBS) {
  class ReportModal {
    constructor(options) {
      const opts = options || {};
      this.mapController = opts.mapController;
      this.onSubmitted = opts.onSubmitted || (() => {});

      this.overlayEl = document.getElementById('report-modal-overlay');
      this.formEl = document.getElementById('report-form');
      this.closeBtn = document.getElementById('report-modal-close');
      this.cancelBtn = document.getElementById('report-cancel-btn');
      this.submitBtn = document.getElementById('report-submit-btn');
      this.errorBox = document.getElementById('report-form-error');

      this.pickMapBtn = document.getElementById('btn-pick-on-map');
      this.useGpsBtn = document.getElementById('btn-use-gps');
      this.coordDisplay = document.getElementById('report-coord-display');
      this.gpsHint = document.getElementById('report-gps-hint');
      this.latInput = document.getElementById('report-lat');
      this.lngInput = document.getElementById('report-lng');

      this.pickBar = document.getElementById('map-pick-bar');
      this.pickBarCoord = document.getElementById('map-pick-bar-coord');
      this.pickConfirmBtn = document.getElementById('map-pick-confirm');
      this.pickCancelBtn = document.getElementById('map-pick-cancel');

      this.districtSelect = document.getElementById('report-district');
      this.villageSelect = document.getElementById('report-village');
      this.villageCustomWrap = document.getElementById('report-village-custom-wrap');
      this.villageCustomInput = document.getElementById('report-village-custom');
      this.locationDescInput = document.getElementById('report-location-desc');
      this.areaAutoBadge = document.getElementById('report-area-auto-badge');

      this.waterPresetSelect = document.getElementById('report-water-level-select');
      this.waterCustomWrap = document.getElementById('report-water-level-custom-wrap');
      this.waterCustomInput = document.getElementById('report-water-level-custom');
      this.roadSelect = document.getElementById('report-road-condition');

      this.photoInput = document.getElementById('report-photo');
      this.photoPreviewWrap = document.getElementById('report-photo-preview-wrap');
      this.photoPreviewImg = document.getElementById('report-photo-preview-img');
      this.photoRemoveBtn = document.getElementById('report-photo-remove');
      this.photoDropZone = document.getElementById('report-photo-drop');

      this.selectedPhotoFile = null;
      this.previewObjectUrl = null;
      this.pendingPickLatLng = null;
      this.isSubmitting = false;
      this.isPickingFromModal = false;
      this.geocodeRequestId = 0;
      this.pendingGeocodePromise = null;
      this.activeGpsJob = null;

      this.populateStaticOptions();
      this.bindEvents();
    }

    populateStaticOptions() {
      if (this.districtSelect) {
        this.districtSelect.innerHTML =
          '<option value="">Pilih kecamatan...</option>' +
          PBS.SIDOARJO_DISTRICTS.map((d) => `<option value="${d.name}">${d.name}</option>`).join('');
      }

      if (this.waterPresetSelect) {
        this.waterPresetSelect.innerHTML =
          '<option value="">Pilih perkiraan ketinggian air...</option>' +
          PBS.WATER_LEVEL_PRESETS.map((w) => `<option value="${w}">${w}</option>`).join('') +
          '<option value="__custom__">Tulis ketinggian lainnya (cm)</option>';
      }

      if (this.roadSelect) {
        this.roadSelect.innerHTML =
          '<option value="">Pilih kondisi akses jalan...</option>' +
          Object.values(PBS.ROAD_CONDITIONS)
            .map((r) => `<option value="${r.key}">${r.label}</option>`)
            .join('');
      }

      const statusGrid = document.getElementById('report-flood-status-grid');
      if (statusGrid) {
        statusGrid.innerHTML = Object.values(PBS.FLOOD_STATUS)
          .map(
            (s) => `
            <label class="status-radio-card" style="--accent:${s.color};--accent-bg:${s.bgSoft};--accent-border:${s.borderColor}">
              <input type="radio" name="flood_status" value="${s.key}" required />
              <span class="radio-card-head">
                <span class="radio-dot" style="background:${s.color}"></span>
                <strong>${s.label}</strong>
              </span>
              <small>${s.hint}</small>
            </label>
          `
          )
          .join('');
      }
    }

    bindEvents() {
      this.closeBtn?.addEventListener('click', () => this.close());
      this.cancelBtn?.addEventListener('click', () => this.close());
      this.overlayEl?.addEventListener('click', (e) => {
        if (e.target === this.overlayEl) this.close();
      });

      this.districtSelect?.addEventListener('change', () => {
        this.populateVillages(this.districtSelect.value);
      });

      this.villageSelect?.addEventListener('change', () => {
        const isCustom = this.villageSelect.value === '__custom__';
        this.villageCustomWrap?.classList.toggle('hidden', !isCustom);
        if (this.villageCustomInput) {
          this.villageCustomInput.required = isCustom;
          if (isCustom) this.villageCustomInput.focus();
        }
      });

      this.waterPresetSelect?.addEventListener('change', () => {
        const isCustom = this.waterPresetSelect.value === '__custom__';
        this.waterCustomWrap?.classList.toggle('hidden', !isCustom);
        if (this.waterCustomInput) {
          this.waterCustomInput.required = isCustom;
          if (isCustom) this.waterCustomInput.focus();
        }
      });

      this.pickMapBtn?.addEventListener('click', () => this.startMapPickMode());
      this.pickConfirmBtn?.addEventListener('click', () => this.confirmMapPick());
      this.pickCancelBtn?.addEventListener('click', () => this.cancelMapPick());
      this.useGpsBtn?.addEventListener('click', () => this.requestDeviceGps());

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

    populateVillages(districtName) {
      if (!this.villageSelect) return;
      const dist = PBS.findDistrictByName(districtName);
      this.villageCustomWrap?.classList.add('hidden');
      if (this.villageCustomInput) {
        this.villageCustomInput.required = false;
        this.villageCustomInput.value = '';
      }

      if (!dist) {
        this.villageSelect.innerHTML = '<option value="">Pilih kecamatan terlebih dahulu...</option>';
        this.villageSelect.disabled = true;
        return;
      }

      this.villageSelect.disabled = false;
      this.villageSelect.innerHTML =
        '<option value="">Pilih desa/kelurahan...</option>' +
        dist.villages
          .map((v) => `<option value="${PBS.cleanVillageName(v)}">${v}</option>`)
          .join('') +
        '<option value="__custom__">Lainnya (tulis manual)</option>';
    }

    open() {
      if (!this.overlayEl) return;
      this.hideError();
      this.overlayEl.classList.add('is-open');
      this.overlayEl.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
    }

    close(opts) {
      const keepDraft = Boolean(opts && opts.keepDraft);
      if (!this.overlayEl) return;
      if (this.isPickingFromModal && !keepDraft) {
        this.mapController?.exitPickMode();
        this.pickBar?.classList.remove('is-open');
        this.isPickingFromModal = false;
      }
      if (!keepDraft && this.activeGpsJob) {
        this.activeGpsJob.cancel();
        this.activeGpsJob = null;
        if (this.useGpsBtn) {
          this.useGpsBtn.disabled = false;
          this.useGpsBtn.classList.remove('is-loading');
        }
      }
      this.overlayEl.classList.remove('is-open');
      this.overlayEl.setAttribute('aria-hidden', 'true');
      if (!this.isPickingFromModal) document.body.classList.remove('modal-open');
      if (!keepDraft) this.hideError();
    }

    isOpen() {
      return this.overlayEl?.classList.contains('is-open') || false;
    }

    startMapPickMode() {
      if (!this.mapController) return;
      this.isPickingFromModal = true;
      this.close({ keepDraft: true });
      this.pickBar?.classList.add('is-open');

      const existingLat = parseFloat(this.latInput?.value || '');
      const existingLng = parseFloat(this.lngInput?.value || '');
      const dist = PBS.findDistrictByName(this.districtSelect?.value || '');

      const hasExisting = Number.isFinite(existingLat) && Number.isFinite(existingLng);
      const initLat = hasExisting ? existingLat : dist ? dist.lat : null;
      const initLng = hasExisting ? existingLng : dist ? dist.lng : null;

      this.mapController.enterPickMode(initLat, initLng, hasExisting ? 17 : 15);
    }

    handlePickUpdate(lat, lng) {
      this.pendingPickLatLng = { lat, lng };
      if (this.pickBarCoord) {
        const inside = PBS.reportsService.isWithinReportBounds(lat, lng);
        this.pickBarCoord.textContent = `${lat.toFixed(5)}, ${lng.toFixed(5)}${inside ? '' : ' (di luar batas Sidoarjo)'}`;
        this.pickBarCoord.classList.toggle('is-out', !inside);
      }
    }

    confirmMapPick() {
      if (this.pendingPickLatLng) {
        const { lat, lng } = this.pendingPickLatLng;
        if (!PBS.reportsService.isWithinReportBounds(lat, lng)) {
          PBS.showToast(
            'Titik berada di luar wilayah Kabupaten Sidoarjo. Geser pin ke dalam wilayah Sidoarjo.',
            'warning'
          );
          return;
        }
        this.setCoordinates(lat, lng, 'Dipilih melalui peta — mendeteksi kecamatan & desa...');
        this.autoFillAdministrativeArea(lat, lng, 'Dipilih melalui peta');
      }
      this.mapController?.exitPickMode();
      this.pickBar?.classList.remove('is-open');
      this.isPickingFromModal = false;
      this.open();
    }

    cancelMapPick() {
      this.mapController?.exitPickMode();
      this.pickBar?.classList.remove('is-open');
      this.isPickingFromModal = false;
      this.open();
    }

    requestDeviceGps() {
      if (!navigator.geolocation) {
        this.setGpsHint('Perangkat/browser Anda tidak mendukung fitur GPS.', 'error');
        return;
      }

      if (this.activeGpsJob) {
        this.activeGpsJob.cancel();
        this.activeGpsJob = null;
      }

      if (this.useGpsBtn) {
        this.useGpsBtn.disabled = true;
        this.useGpsBtn.classList.add('is-loading');
      }
      this.setGpsHint(
        'Mengunci sinyal GPS presisi tinggi (tunggu beberapa detik agar tidak meleset)...',
        'info'
      );

      const job = PBS.acquireHighAccuracyGps({
        targetAccuracy: 15,
        maxWaitMs: 6500,
        hardTimeoutMs: 15000,
        onProgress: (coords) => {
          const acc = Math.round(coords.accuracy || 0);
          this.setGpsHint(
            `Menyempurnakan titik GPS... akurasi terbaik saat ini ±${acc} m`,
            acc <= 25 ? 'success' : 'info'
          );
          if (PBS.reportsService.isWithinReportBounds(coords.latitude, coords.longitude)) {
            this.mapController?.showUserLocation(coords.latitude, coords.longitude, coords.accuracy);
          }
        },
      });
      this.activeGpsJob = job;

      job.promise
        .then((coords) => {
          if (this.activeGpsJob === job) this.activeGpsJob = null;
          if (this.useGpsBtn) {
            this.useGpsBtn.disabled = false;
            this.useGpsBtn.classList.remove('is-loading');
          }

          const { latitude, longitude, accuracy } = coords;
          const accMeters = Math.round(accuracy || 0);

          if (!PBS.reportsService.isWithinReportBounds(latitude, longitude)) {
            this.setGpsHint(
              `Lokasi GPS terdeteksi (${latitude.toFixed(4)}, ${longitude.toFixed(4)}, ±${accMeters} m) di luar wilayah pantau Kabupaten Sidoarjo. Gunakan "Pilih di Peta" untuk menentukan lokasi banjir.`,
              'warning'
            );
            return;
          }

          const isLowAccuracy = accMeters > 80;
          const qualityLabel =
            accMeters <= 25
              ? `GPS sangat akurat (±${accMeters} m)`
              : accMeters <= 80
                ? `GPS cukup akurat (±${accMeters} m)`
                : `Akurasi GPS masih lebar (±${accMeters} m — disarankan klik "Sesuaikan di Peta" agar pin tepat di lokasi)`;

          this.setCoordinates(
            latitude,
            longitude,
            `${qualityLabel} — mendeteksi kecamatan & desa otomatis...`,
            isLowAccuracy ? 'warning' : 'success'
          );
          this.mapController?.showUserLocation(latitude, longitude, accuracy);
          this.mapController?.flyToLocation(latitude, longitude, 17);
          this.autoFillAdministrativeArea(latitude, longitude, qualityLabel, isLowAccuracy);
        })
        .catch((err) => {
          if (this.activeGpsJob === job) this.activeGpsJob = null;
          if (this.useGpsBtn) {
            this.useGpsBtn.disabled = false;
            this.useGpsBtn.classList.remove('is-loading');
          }
          if (err && err.message === 'GPS_CANCELLED') return;

          let msg = 'Gagal mengambil lokasi GPS.';
          if (err && err.code === 1) {
            msg = 'Izin lokasi ditolak. Aktifkan izin lokasi atau gunakan tombol "Pilih di Peta".';
          } else if (err && err.code === 2) {
            msg = 'Sinyal GPS tidak tersedia. Silakan pilih titik langsung di peta.';
          } else if (err && err.code === 3) {
            msg = 'Permintaan GPS habis waktu. Coba di area terbuka atau pilih titik di peta.';
          }
          this.setGpsHint(msg, 'error');
        });
    }

    setCoordinates(lat, lng, sourceText, tone) {
      if (this.latInput) this.latInput.value = Number(lat).toFixed(6);
      if (this.lngInput) this.lngInput.value = Number(lng).toFixed(6);
      if (this.coordDisplay) {
        this.coordDisplay.innerHTML = `<strong>${Number(lat).toFixed(5)}, ${Number(lng).toFixed(5)}</strong>`;
        this.coordDisplay.classList.add('has-coord');
      }
      if (this.pickMapBtn) {
        this.pickMapBtn.innerHTML = `
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
          </svg>
          Sesuaikan di Peta
        `;
      }
      this.setGpsHint(sourceText || '', tone || 'success');
      this.hideError();
    }

    setGpsHint(text, tone) {
      if (!this.gpsHint) return;
      if (!text) {
        this.gpsHint.textContent = '';
        this.gpsHint.className = 'field-hint';
        return;
      }
      this.gpsHint.textContent = text;
      this.gpsHint.className = `field-hint hint-${tone || 'info'}`;
    }

    autoFillAdministrativeArea(lat, lng, sourceText, isLowAccuracy) {
      if (typeof PBS.reverseGeocodeSidoarjo !== 'function') return null;

      const reqId = ++this.geocodeRequestId;
      const promise = PBS.reverseGeocodeSidoarjo(lat, lng)
        .then((result) => {
          if (reqId !== this.geocodeRequestId || !result) return;

          let filledDistrict = '';
          let filledVillage = '';

          if (result.district && this.districtSelect) {
            this.districtSelect.value = result.district;
            if (this.districtSelect.value === result.district) {
              filledDistrict = result.district;
              this.populateVillages(result.district);
              this.flashAutofilled(this.districtSelect);
            }
          }

          if (filledDistrict && result.village && this.villageSelect) {
            if (result.isCustomVillage) {
              this.villageSelect.value = '__custom__';
              this.villageCustomWrap?.classList.remove('hidden');
              if (this.villageCustomInput) {
                this.villageCustomInput.required = true;
                this.villageCustomInput.value = result.village;
                this.flashAutofilled(this.villageCustomInput);
              }
              filledVillage = result.village;
            } else {
              this.villageSelect.value = result.village;
              if (this.villageSelect.value === result.village) {
                filledVillage = result.village;
                this.flashAutofilled(this.villageSelect);
              } else {
                this.villageSelect.value = '__custom__';
                this.villageCustomWrap?.classList.remove('hidden');
                if (this.villageCustomInput) {
                  this.villageCustomInput.required = true;
                  this.villageCustomInput.value = result.village;
                  this.flashAutofilled(this.villageCustomInput);
                }
                filledVillage = result.village;
              }
            }
          }

          if (
            result.roadHint &&
            this.locationDescInput &&
            this.locationDescInput.value.trim().length === 0
          ) {
            this.locationDescInput.value = result.roadHint;
            this.flashAutofilled(this.locationDescInput);
          }

          const hintTone = isLowAccuracy ? 'warning' : 'success';
          if (filledDistrict && filledVillage) {
            this.areaAutoBadge?.classList.remove('hidden');
            this.setGpsHint(
              `${sourceText} • Terisi otomatis: ${filledVillage}, Kec. ${filledDistrict}`,
              hintTone
            );
            PBS.showToast(
              isLowAccuracy
                ? `Wilayah terdeteksi (${filledVillage}, Kec. ${filledDistrict}), tetapi akurasi GPS masih lebar — cek dengan "Sesuaikan di Peta".`
                : `Wilayah terdeteksi otomatis: ${filledVillage}, Kec. ${filledDistrict}`,
              isLowAccuracy ? 'warning' : 'success',
              isLowAccuracy ? 4500 : 3000
            );
          } else if (filledDistrict) {
            this.areaAutoBadge?.classList.remove('hidden');
            this.setGpsHint(
              `${sourceText} • Kec. ${filledDistrict} terisi otomatis. Silakan pilih desa/kelurahan.`,
              isLowAccuracy ? 'warning' : 'info'
            );
          } else {
            this.setGpsHint(sourceText || '', hintTone);
          }
        })
        .catch(() => {
          if (reqId === this.geocodeRequestId) {
            this.setGpsHint(sourceText || '', isLowAccuracy ? 'warning' : 'success');
          }
        })
        .finally(() => {
          if (reqId === this.geocodeRequestId) {
            this.pendingGeocodePromise = null;
          }
        });

      this.pendingGeocodePromise = promise;
      return promise;
    }

    flashAutofilled(el) {
      if (!el) return;
      el.classList.remove('is-autofilled');
      void el.offsetWidth;
      el.classList.add('is-autofilled');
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

    resetForm() {
      this.formEl?.reset();
      if (this.latInput) this.latInput.value = '';
      if (this.lngInput) this.lngInput.value = '';
      if (this.coordDisplay) {
        this.coordDisplay.textContent = 'Belum dipilih — pilih titik di peta atau gunakan GPS';
        this.coordDisplay.classList.remove('has-coord');
      }
      if (this.pickMapBtn) {
        this.pickMapBtn.innerHTML = `
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
          </svg>
          Pilih di Peta
        `;
      }
      this.setGpsHint('');
      this.areaAutoBadge?.classList.add('hidden');
      this.geocodeRequestId += 1;
      this.pendingGeocodePromise = null;
      this.populateVillages('');
      this.waterCustomWrap?.classList.add('hidden');
      if (this.waterCustomInput) this.waterCustomInput.required = false;
      this.clearPhoto();
      this.hideError();
    }

    showError(message) {
      if (!this.errorBox) return;
      this.errorBox.textContent = message;
      this.errorBox.classList.remove('hidden');
      this.errorBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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
          ? '<span class="spinner-inline" aria-hidden="true"></span> Menyimpan laporan...'
          : 'Kirim Laporan Banjir';
      }
    }

    async handleSubmit(event) {
      event.preventDefault();
      if (this.isSubmitting) return;
      this.hideError();

      const lat = parseFloat(this.latInput?.value || '');
      const lng = parseFloat(this.lngInput?.value || '');
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        this.showError('Silakan tentukan titik lokasi banjir melalui peta atau GPS perangkat.');
        return;
      }
      if (!PBS.reportsService.isWithinReportBounds(lat, lng)) {
        this.showError('Koordinat berada di luar wilayah pantau Kabupaten Sidoarjo.');
        return;
      }

      if (this.pendingGeocodePromise) {
        await this.pendingGeocodePromise;
      }

      const district = this.districtSelect?.value?.trim() || '';
      const villageRaw = this.villageSelect?.value || '';
      const village =
        villageRaw === '__custom__'
          ? this.villageCustomInput?.value?.trim() || ''
          : villageRaw.trim();
      if (!district || !village) {
        this.showError('Mohon pilih kecamatan dan desa/kelurahan lokasi banjir.');
        return;
      }

      const waterPreset = this.waterPresetSelect?.value || '';
      const waterLevel =
        waterPreset === '__custom__'
          ? this.waterCustomInput?.value?.trim() || ''
          : waterPreset.trim();
      if (!waterLevel) {
        this.showError('Mohon isi perkiraan ketinggian air.');
        return;
      }

      const formData = new FormData(this.formEl);
      const floodStatus = String(formData.get('flood_status') || '').trim();
      const roadCondition = this.roadSelect?.value?.trim() || '';
      const locationDesc = String(formData.get('location_description') || '').trim();
      const description = String(formData.get('description') || '').trim();
      const reporterName = String(formData.get('reporter_name') || '').trim();

      if (!floodStatus) return this.showError('Mohon pilih kondisi banjir saat ini.');
      if (!roadCondition) return this.showError('Mohon pilih kondisi akses jalan.');
      if (locationDesc.length < 3) return this.showError('Keterangan lokasi/patokan minimal 3 karakter.');
      if (description.length < 5) return this.showError('Deskripsi situasi minimal 5 karakter.');

      this.setSubmitting(true);
      try {
        const saved = await PBS.reportsService.createFloodReport(
          {
            reporter_name: reporterName,
            latitude: lat,
            longitude: lng,
            district,
            village,
            location_description: locationDesc,
            water_level: waterLevel,
            flood_status: floodStatus,
            road_condition: roadCondition,
            description,
          },
          this.selectedPhotoFile
        );

        this.resetForm();
        this.close();
        const isOnline = PBS.isSupabaseConfigured();
        PBS.showToast(
          isOnline
            ? 'Laporan banjir tersimpan! Ditandai abu-abu hingga diverifikasi admin.'
            : 'Laporan tersimpan di browser (mode lokal). Hubungkan Supabase agar tampil ke semua pengguna.',
          'success',
          5000
        );
        this.onSubmitted(saved);
      } catch (error) {
        this.showError(error?.message || 'Terjadi kesalahan saat menyimpan laporan.');
      } finally {
        this.setSubmitting(false);
      }
    }
  }

  PBS.ReportModal = ReportModal;
})((window.PBS = window.PBS || {}));
