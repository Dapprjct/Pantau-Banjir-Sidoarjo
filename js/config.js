/**
 * Konfigurasi Aplikasi PANTAU BANJIR SIDOARJO
 *
 * Isi SUPABASE_URL dan SUPABASE_ANON_KEY dengan kredensial proyek Supabase Anda
 * (Project Settings > API > Project URL & anon public key).
 *
 * Catatan:
 * - Saat SUPABASE_URL dan SUPABASE_ANON_KEY masih kosong, peta tetap berfungsi
 *   dalam mode lokal dan menampilkan 36 titik info banjir intensitas sedang
 *   yang diberikan oleh pemilik situs (js/initial-reports.js).
 * - JANGAN PERNAH menaruh service_role key di file front-end!
 */
(function (PBS) {
  PBS.APP_CONFIG = {
    APP_NAME: 'PANTAU BANJIR SIDOARJO',

    // Kredensial Supabase (isi dari Dashboard > Project Settings > API)
    SUPABASE_URL: 'https://qjxgnsqaokrmxvhgvjgk.supabase.co',
    SUPABASE_ANON_KEY: 'sb_publishable_QdJY_i0JapTXjTTwoqMtZw_8MYP4xFQ',

    // Nama bucket Supabase Storage untuk foto banjir
    STORAGE_BUCKET: 'flood-photos',

    // Batas maksimum ukuran file foto sebelum diunggah (5 MB)
    MAX_PHOTO_SIZE_BYTES: 5 * 1024 * 1024,

    // Batas waktu (jam) sebelum laporan tanpa pembaruan ditandai "Informasi lama"
    // Laporan lama TIDAK dihapus otomatis dan TIDAK diasumsikan sudah surut.
    STALE_THRESHOLD_HOURS: 6,

    // Kunci localStorage untuk mode lokal sebelum Supabase dihubungkan
    LOCAL_STORAGE_KEYS: {
      REPORTS: 'pbs_local_reports_v1',
      UPDATES: 'pbs_local_updates_v1',
    },

    // Konfigurasi geografis asli Kabupaten Sidoarjo
    MAP: {
      CENTER: [-7.4461, 112.7178],
      DEFAULT_ZOOM: 12,
      MIN_ZOOM: 8,
      MAX_ZOOM: 19,
      SIDOARJO_BOUNDS: [
        [-7.575, 112.445],
        [-7.310, 112.845],
      ],
      MAX_BOUNDS: null,
      REPORT_BOUNDS: {
        minLat: -7.65,
        maxLat: -7.25,
        minLng: 112.35,
        maxLng: 112.95,
      },
      TILE_URL: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      TILE_LOCAL_URL: 'https://tile.openstreetmap.de/{z}/{x}/{y}.png',
      TILE_SUBDOMAINS: [],
      TILE_ATTRIBUTION:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
      BASEMAPS: {
        osm: {
          label: 'OpenStreetMap',
          url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
          localUrl: 'https://tile.openstreetmap.de/{z}/{x}/{y}.png',
          maxNativeZoom: 19,
          localMaxNativeZoom: 18,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
        },
        esriStreet: {
          label: 'Peta Jalan (Esri)',
          url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
          maxNativeZoom: 19,
          attribution:
            'Tiles &copy; <a href="https://www.esri.com/" target="_blank" rel="noopener noreferrer">Esri</a> &mdash; Source: Esri, TomTom, Garmin, FAO, NOAA, USGS',
        },
        esriSatellite: {
          label: 'Satelit (Esri)',
          url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          maxNativeZoom: 18,
          attribution:
            'Tiles &copy; <a href="https://www.esri.com/" target="_blank" rel="noopener noreferrer">Esri</a> &mdash; Source: Esri, Maxar, Earthstar Geographics',
        },
      },
      FALLBACK_TILE_URL: 'https://tile.openstreetmap.de/{z}/{x}/{y}.png',
      FALLBACK_TILE_ATTRIBUTION:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    },

    EMPTY_STATE_MESSAGE: 'Belum ada laporan banjir pada wilayah ini',
  };
})((window.PBS = window.PBS || {}));
