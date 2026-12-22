/**
 * Controller Peta Leaflet + OpenStreetMap + MarkerCluster.
 * Fokus penuh pada point-based mapping (tanpa polygon pewarnaan wilayah).
 */
(function (PBS) {
  class FloodMapController {
    constructor(containerId, options) {
      const opts = options || {};
      this.containerId = containerId;
      this.onMarkerSelect = opts.onMarkerSelect || (() => {});
      this.onPickLocationChange = opts.onPickLocationChange || (() => {});

      this.map = null;
      this.clusterGroup = null;
      this.markersById = new Map();
      this.reportsById = new Map();
      this.selectedReportId = null;
      this.baseLayersMap = {};
      this.basemapOrder = [];
      this.activeBasemapKey = 'osm';

      this.isPickMode = false;
      this.pickMarker = null;
      this.pickClickHandler = null;
      this.userLocationLayer = null;
    }

    init() {
      if (!window.L) {
        throw new Error('Leaflet.js gagal dimuat. Pastikan perangkat terhubung ke internet.');
      }

      const MAP = PBS.APP_CONFIG.MAP;

      const mapOpts = {
        center: MAP.CENTER,
        zoom: MAP.DEFAULT_ZOOM,
        minZoom: MAP.MIN_ZOOM,
        maxZoom: MAP.MAX_ZOOM,
        dragging: true,
        inertia: true,
        inertiaDeceleration: 2400,
        scrollWheelZoom: true,
        touchZoom: true,
        doubleClickZoom: true,
        keyboard: true,
        zoomControl: false,
        preferCanvas: false,
      };
      if (MAP.MAX_BOUNDS) {
        mapOpts.maxBounds = MAP.MAX_BOUNDS;
        mapOpts.maxBoundsViscosity = 0.2;
      }

      this.map = window.L.map(this.containerId, mapOpts);

      const isFileProtocol = window.location.protocol === 'file:';
      const basemapsCfg = MAP.BASEMAPS || {};
      const osmCfg = basemapsCfg.osm || {
        label: 'OpenStreetMap',
        url: MAP.TILE_URL,
        localUrl: MAP.TILE_LOCAL_URL || MAP.FALLBACK_TILE_URL,
        maxNativeZoom: 19,
        localMaxNativeZoom: 18,
        attribution: MAP.TILE_ATTRIBUTION,
      };

      const osmInitialUrl = isFileProtocol && osmCfg.localUrl ? osmCfg.localUrl : osmCfg.url;
      const osmMaxNative =
        isFileProtocol && osmCfg.localMaxNativeZoom
          ? osmCfg.localMaxNativeZoom
          : osmCfg.maxNativeZoom || 19;

      const osmLayer = window.L.tileLayer(osmInitialUrl, {
        attribution: osmCfg.attribution || MAP.TILE_ATTRIBUTION,
        maxNativeZoom: osmMaxNative,
        maxZoom: MAP.MAX_ZOOM,
        referrerPolicy: 'strict-origin-when-cross-origin',
      }).addTo(this.map);

      if (!isFileProtocol && osmCfg.localUrl && osmCfg.localUrl !== osmCfg.url) {
        let tileErrorCount = 0;
        let switchedToFallback = false;
        osmLayer.on('tileerror', () => {
          tileErrorCount += 1;
          if (!switchedToFallback && tileErrorCount >= 4) {
            switchedToFallback = true;
            osmLayer.options.maxNativeZoom = osmCfg.localMaxNativeZoom || 18;
            osmLayer.setUrl(osmCfg.localUrl);
          }
        });
      }

      this.baseLayersMap = {
        osm: {
          key: 'osm',
          label: osmCfg.label || 'OpenStreetMap',
          layer: osmLayer,
        },
      };
      this.basemapOrder = ['osm'];
      this.activeBasemapKey = 'osm';

      if (basemapsCfg.esriStreet) {
        this.baseLayersMap.esriStreet = {
          key: 'esriStreet',
          label: basemapsCfg.esriStreet.label || 'Peta Jalan (Esri)',
          layer: window.L.tileLayer(basemapsCfg.esriStreet.url, {
            attribution: basemapsCfg.esriStreet.attribution,
            maxNativeZoom: basemapsCfg.esriStreet.maxNativeZoom || 19,
            maxZoom: MAP.MAX_ZOOM,
          }),
        };
        this.basemapOrder.push('esriStreet');
      }

      if (basemapsCfg.esriSatellite) {
        this.baseLayersMap.esriSatellite = {
          key: 'esriSatellite',
          label: basemapsCfg.esriSatellite.label || 'Satelit (Esri)',
          layer: window.L.tileLayer(basemapsCfg.esriSatellite.url, {
            attribution: basemapsCfg.esriSatellite.attribution,
            maxNativeZoom: basemapsCfg.esriSatellite.maxNativeZoom || 18,
            maxZoom: MAP.MAX_ZOOM,
          }),
        };
        this.basemapOrder.push('esriSatellite');
      }

      window.L.control.zoom({ position: 'bottomleft' }).addTo(this.map);

      this.map.fitBounds(MAP.SIDOARJO_BOUNDS, { padding: [28, 28] });

      if (typeof window.L.markerClusterGroup === 'function') {
        this.clusterGroup = window.L.markerClusterGroup({
          showCoverageOnHover: false,
          spiderfyOnMaxZoom: true,
          zoomToBoundsOnClick: true,
          maxClusterRadius: 44,
          disableClusteringAtZoom: 16,
          iconCreateFunction: (cluster) => this.createClusterIcon(cluster),
        });
      } else {
        this.clusterGroup = window.L.layerGroup();
      }

      this.map.addLayer(this.clusterGroup);
      return this.map;
    }

    createClusterIcon(cluster) {
      const markers = cluster.getAllChildMarkers();
      const count = markers.length;

      let highestSeverity = 0;
      let ringColor = '#64748B';
      let hasUnverified = false;

      for (const marker of markers) {
        const report = marker._floodReport;
        if (!report) continue;
        const visual = PBS.getMarkerVisual(report);
        if (visual.isUnverified) {
          hasUnverified = true;
        } else if (visual.severity > highestSeverity) {
          highestSeverity = visual.severity;
          ringColor = visual.color;
        }
      }

      if (highestSeverity === 0 && hasUnverified) {
        ringColor = '#64748B';
      }

      const size = count >= 50 ? 48 : count >= 10 ? 44 : 38;
      const html = `
        <div class="cluster-badge" style="width:${size}px;height:${size}px;--cluster-ring:${ringColor}">
          <span class="cluster-count">${count}</span>
        </div>
      `;

      return window.L.divIcon({
        html,
        className: 'flood-cluster-icon',
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });
    }

    createMarkerIcon(report, isSelected) {
      const selected = Boolean(isSelected);
      const visual = PBS.getMarkerVisual(report);
      const stale = PBS.isReportStale(report, PBS.APP_CONFIG.STALE_THRESHOLD_HOURS);
      const pinSize = selected ? 40 : 32;
      const pinHeight = selected ? 50 : 41;

      const classes = ['flood-pin'];
      if (selected) classes.push('flood-pin-selected');
      if (stale) classes.push('flood-pin-stale');
      if (visual.isUnverified) classes.push('flood-pin-unverified');

      const staleDot = stale
        ? '<span class="flood-pin-stale-dot" title="Informasi lama"></span>'
        : '';

      const html = `
        <div class="${classes.join(' ')}" style="--pin-color:${visual.color}">
          ${selected ? '<span class="flood-pin-pulse" aria-hidden="true"></span>' : ''}
          <svg viewBox="0 0 32 42" width="${pinSize}" height="${pinHeight}" aria-hidden="true">
            <path d="M16 1C7.72 1 1 7.72 1 16c0 10.67 13.09 23.62 13.65 24.17a1.9 1.9 0 0 0 2.7 0C17.91 39.62 31 26.67 31 16 31 7.72 24.28 1 16 1z"
                  fill="${visual.color}" stroke="#FFFFFF" stroke-width="2.4"/>
            <circle cx="16" cy="15.5" r="5.6" fill="#FFFFFF" fill-opacity="0.95"/>
            <circle cx="16" cy="15.5" r="2.7" fill="${visual.color}"/>
          </svg>
          ${staleDot}
        </div>
      `;

      return window.L.divIcon({
        html,
        className: 'flood-pin-wrapper',
        iconSize: [pinSize, pinHeight],
        iconAnchor: [pinSize / 2, pinHeight - 1],
        tooltipAnchor: [0, -pinHeight + 6],
      });
    }

    buildTooltipContent(report) {
      const visual = PBS.getMarkerVisual(report);
      const stale = PBS.isReportStale(report, PBS.APP_CONFIG.STALE_THRESHOLD_HOURS);
      const timeText = PBS.formatRelativeTimeID(report.updated_at || report.created_at);
      const title = report.location_description || `${report.village}, ${report.district}`;

      return `
        <div class="pin-tooltip-body">
          <div class="pin-tooltip-title">${PBS.escapeHtml(title)}</div>
          <div class="pin-tooltip-meta">
            <span class="pin-tooltip-dot" style="background:${visual.color}"></span>
            <span>${PBS.escapeHtml(visual.label)}</span>
            <span class="pin-tooltip-sep">&bull;</span>
            <span>${PBS.escapeHtml(report.water_level)}</span>
          </div>
          <div class="pin-tooltip-sub">
            ${PBS.escapeHtml(report.village)}, Kec. ${PBS.escapeHtml(report.district)}
            ${timeText ? ` &bull; ${PBS.escapeHtml(timeText)}` : ''}
            ${stale ? ' <span class="pin-tooltip-stale">(Informasi lama)</span>' : ''}
          </div>
        </div>
      `;
    }

    renderReports(reports) {
      if (!this.clusterGroup) return;

      this.clusterGroup.clearLayers();
      this.markersById.clear();
      this.reportsById.clear();

      const list = Array.isArray(reports) ? reports : [];
      const newMarkers = [];

      for (const report of list) {
        const lat = Number(report.latitude);
        const lng = Number(report.longitude);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

        this.reportsById.set(report.id, report);

        const isSelected = report.id === this.selectedReportId;
        const marker = window.L.marker([lat, lng], {
          icon: this.createMarkerIcon(report, isSelected),
          zIndexOffset: isSelected ? 900 : PBS.getMarkerVisual(report).severity * 40,
          keyboard: true,
          title: `${report.location_description} (${report.village}, Kec. ${report.district})`,
        });

        marker._floodReport = report;

        marker.bindTooltip(this.buildTooltipContent(report), {
          direction: 'top',
          offset: [0, -4],
          opacity: 0.98,
          className: 'flood-leaflet-tooltip',
        });

        marker.on('click', () => {
          if (this.isPickMode) {
            this.setPickMarker(lat, lng);
            this.onPickLocationChange(lat, lng);
            return;
          }
          this.onMarkerSelect(report);
        });

        this.markersById.set(report.id, marker);
        newMarkers.push(marker);
      }

      if (typeof this.clusterGroup.addLayers === 'function') {
        this.clusterGroup.addLayers(newMarkers);
      } else {
        newMarkers.forEach((m) => this.clusterGroup.addLayer(m));
      }
    }

    setSelectedReport(reportId) {
      const prevId = this.selectedReportId;
      this.selectedReportId = reportId || null;

      if (prevId && this.markersById.has(prevId)) {
        const prevMarker = this.markersById.get(prevId);
        const prevReport = this.reportsById.get(prevId);
        if (prevReport) {
          prevMarker.setIcon(this.createMarkerIcon(prevReport, false));
          prevMarker.setZIndexOffset(PBS.getMarkerVisual(prevReport).severity * 40);
        }
      }

      if (reportId && this.markersById.has(reportId)) {
        const curMarker = this.markersById.get(reportId);
        const curReport = this.reportsById.get(reportId);
        if (curReport) {
          curMarker.setIcon(this.createMarkerIcon(curReport, true));
          curMarker.setZIndexOffset(900);
        }
      }
    }

    focusReport(report, zoom) {
      if (!this.map || !report) return;
      const targetZoomBase = typeof zoom === 'number' ? zoom : 15;
      const marker = this.markersById.get(report.id);
      const lat = Number(report.latitude);
      const lng = Number(report.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

      if (marker && typeof this.clusterGroup?.zoomToShowLayer === 'function') {
        this.clusterGroup.zoomToShowLayer(marker, () => {
          const targetZoom = Math.max(this.map.getZoom(), targetZoomBase);
          this.map.flyTo([lat, lng], targetZoom, { duration: 0.45 });
          this.setSelectedReport(report.id);
        });
      } else {
        this.map.flyTo([lat, lng], targetZoomBase, { duration: 0.45 });
        this.setSelectedReport(report.id);
      }
    }

    flyToLocation(lat, lng, zoom) {
      if (!this.map || !Number.isFinite(lat) || !Number.isFinite(lng)) return;
      this.map.flyTo([lat, lng], zoom || 14, { duration: 0.5 });
    }

    fitToReports(reports) {
      if (!this.map || !Array.isArray(reports) || reports.length === 0) return;
      const coords = reports
        .map((r) => [Number(r.latitude), Number(r.longitude)])
        .filter((pair) => Number.isFinite(pair[0]) && Number.isFinite(pair[1]));
      if (coords.length === 0) return;
      if (coords.length === 1) {
        this.map.flyTo(coords[0], 16, { duration: 0.55 });
        return;
      }
      const bounds = window.L.latLngBounds(coords);
      const isMobile = window.innerWidth < 900;
      this.map.flyToBounds(bounds, {
        paddingTopLeft: [isMobile ? 36 : 56, isMobile ? 168 : 190],
        paddingBottomRight: [isMobile ? 56 : 76, isMobile ? 132 : 148],
        maxZoom: 16,
        duration: 0.55,
      });
    }

    resetView() {
      if (!this.map) return;
      this.map.flyToBounds(PBS.APP_CONFIG.MAP.SIDOARJO_BOUNDS, {
        padding: [28, 28],
        duration: 0.45,
      });
    }

    getViewCenter() {
      if (!this.map) {
        const c = PBS.APP_CONFIG.MAP.CENTER;
        return { lat: c[0], lng: c[1], zoom: PBS.APP_CONFIG.MAP.DEFAULT_ZOOM };
      }
      const center = this.map.getCenter();
      return {
        lat: center.lat,
        lng: center.lng,
        zoom: this.map.getZoom(),
      };
    }

    getBasemapOptions() {
      return this.basemapOrder.map((key) => ({
        key,
        label: this.baseLayersMap[key].label,
        active: key === this.activeBasemapKey,
      }));
    }

    setBasemap(key) {
      if (!this.map || !this.baseLayersMap[key] || key === this.activeBasemapKey) return;
      const prev = this.baseLayersMap[this.activeBasemapKey];
      const next = this.baseLayersMap[key];
      if (prev && prev.layer && this.map.hasLayer(prev.layer)) {
        this.map.removeLayer(prev.layer);
      }
      if (next && next.layer) {
        next.layer.addTo(this.map);
        this.activeBasemapKey = key;
      }
    }

    showUserLocation(lat, lng, accuracyMeters) {
      if (!this.map) return;
      const acc = accuracyMeters || 0;
      if (this.userLocationLayer) {
        this.map.removeLayer(this.userLocationLayer);
        this.userLocationLayer = null;
      }

      const group = window.L.layerGroup();
      if (acc > 0 && acc < 5000) {
        window.L.circle([lat, lng], {
          radius: acc,
          color: '#0EA5E9',
          weight: 1.5,
          fillColor: '#0EA5E9',
          fillOpacity: 0.12,
        }).addTo(group);
      }

      const dot = window.L.divIcon({
        className: 'user-gps-marker',
        html: '<div class="user-gps-pulse"></div><div class="user-gps-dot"></div>',
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });
      window.L.marker([lat, lng], { icon: dot, interactive: false }).addTo(group);

      this.userLocationLayer = group.addTo(this.map);
    }

    enterPickMode(initialLat, initialLng, targetZoom) {
      if (!this.map) return;
      this.isPickMode = true;
      this.map.getContainer().classList.add('map-pick-mode');

      const center = this.map.getCenter();
      const hasInitial = Number.isFinite(initialLat) && Number.isFinite(initialLng);
      const startLat = hasInitial ? initialLat : center.lat;
      const startLng = hasInitial ? initialLng : center.lng;

      this.setPickMarker(startLat, startLng);
      const desiredZoom =
        typeof targetZoom === 'number'
          ? targetZoom
          : hasInitial
            ? Math.max(this.map.getZoom(), 17)
            : Math.max(this.map.getZoom(), 15);
      this.map.setView([startLat, startLng], desiredZoom, { animate: true });
      this.onPickLocationChange(startLat, startLng);

      this.pickClickHandler = (event) => {
        const lat = event.latlng.lat;
        const lng = event.latlng.lng;
        this.setPickMarker(lat, lng);
        this.onPickLocationChange(lat, lng);
      };
      this.map.on('click', this.pickClickHandler);
    }

    setPickMarker(lat, lng) {
      if (!this.map) return;
      if (!this.pickMarker) {
        const icon = window.L.divIcon({
          className: 'pick-pin-wrapper',
          html: `
            <div class="pick-pin">
              <svg viewBox="0 0 36 46" width="38" height="48" aria-hidden="true">
                <path d="M18 1C8.6 1 1 8.6 1 18c0 12.1 14.8 25.8 15.4 26.4a2.2 2.2 0 0 0 3.2 0C20.2 43.8 35 30.1 35 18 35 8.6 27.4 1 18 1z"
                      fill="#0B2545" stroke="#FFFFFF" stroke-width="2.6"/>
                <circle cx="18" cy="17.5" r="7" fill="#38BDF8" stroke="#FFFFFF" stroke-width="2"/>
              </svg>
            </div>
          `,
          iconSize: [38, 48],
          iconAnchor: [19, 46],
        });

        this.pickMarker = window.L.marker([lat, lng], {
          icon,
          draggable: true,
          zIndexOffset: 1500,
        }).addTo(this.map);

        this.pickMarker.on('dragend', () => {
          const pos = this.pickMarker.getLatLng();
          this.onPickLocationChange(pos.lat, pos.lng);
        });
      } else {
        this.pickMarker.setLatLng([lat, lng]);
      }
    }

    exitPickMode() {
      this.isPickMode = false;
      if (this.map) {
        this.map.getContainer().classList.remove('map-pick-mode');
        if (this.pickClickHandler) {
          this.map.off('click', this.pickClickHandler);
          this.pickClickHandler = null;
        }
      }
      if (this.pickMarker && this.map) {
        this.map.removeLayer(this.pickMarker);
        this.pickMarker = null;
      }
    }

    invalidateSize() {
      if (this.map) {
        window.setTimeout(() => this.map.invalidateSize(), 120);
      }
    }
  }

  /**
   * Pengambilan GPS presisi tinggi menggunakan watchPosition multi-sampel.
   * Memilih koordinat dengan akurasi (meter) paling kecil agar tidak meleset
   * akibat fix awal berbasis menara seluler / Wi-Fi.
   */
  function acquireHighAccuracyGps(options) {
    const opts = options || {};
    const targetAccuracy = typeof opts.targetAccuracy === 'number' ? opts.targetAccuracy : 15;
    const maxWaitMs = typeof opts.maxWaitMs === 'number' ? opts.maxWaitMs : 6500;
    const hardTimeoutMs = typeof opts.hardTimeoutMs === 'number' ? opts.hardTimeoutMs : 15000;
    const onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : null;

    let watchId = null;
    let refineTimer = null;
    let hardTimer = null;
    let settled = false;
    let bestCoords = null;
    let sampleCount = 0;

    const cleanup = () => {
      if (watchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
      }
      if (refineTimer) {
        window.clearTimeout(refineTimer);
        refineTimer = null;
      }
      if (hardTimer) {
        window.clearTimeout(hardTimer);
        hardTimer = null;
      }
    };

    let cancelFn = () => {
      settled = true;
      cleanup();
    };

    const promise = new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('GEOLOCATION_UNSUPPORTED'));
        return;
      }

      const finishSuccess = () => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(bestCoords);
      };

      const finishError = (err) => {
        if (settled) return;
        if (bestCoords) {
          finishSuccess();
          return;
        }
        settled = true;
        cleanup();
        reject(err);
      };

      cancelFn = () => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error('GPS_CANCELLED'));
      };

      hardTimer = window.setTimeout(() => {
        if (bestCoords) {
          finishSuccess();
        } else {
          finishError({ code: 3, message: 'Timeout' });
        }
      }, hardTimeoutMs);

      watchId = navigator.geolocation.watchPosition(
        (position) => {
          if (settled || !position || !position.coords) return;
          const c = position.coords;
          const acc = Number.isFinite(c.accuracy) ? c.accuracy : 9999;
          sampleCount += 1;

          // Mulai jendela penyempurnaan setelah sampel pertama masuk (izin sudah diberikan)
          if (!refineTimer) {
            refineTimer = window.setTimeout(finishSuccess, maxWaitMs);
          }

          if (!bestCoords || acc < bestCoords.accuracy || (acc <= bestCoords.accuracy + 2 && sampleCount <= 4)) {
            bestCoords = {
              latitude: c.latitude,
              longitude: c.longitude,
              accuracy: acc,
            };
          }

          if (onProgress && bestCoords) {
            onProgress(bestCoords, sampleCount);
          }

          // Langsung kunci jika sudah dapat sinyal satelit sangat presisi
          if (bestCoords && bestCoords.accuracy <= targetAccuracy) {
            finishSuccess();
          }
        },
        (err) => {
          if (err && err.code === 1) {
            // Izin ditolak — hentikan segera
            settled = true;
            cleanup();
            reject(err);
            return;
          }
          finishError(err);
        },
        {
          enableHighAccuracy: true,
          timeout: hardTimeoutMs,
          maximumAge: 0,
        }
      );
    });

    return {
      promise,
      cancel: () => cancelFn(),
    };
  }

  PBS.FloodMapController = FloodMapController;
  PBS.acquireHighAccuracyGps = acquireHighAccuracyGps;
})((window.PBS = window.PBS || {}));
