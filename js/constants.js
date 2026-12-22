/**
 * Konstanta status banjir, warna marker, kondisi jalan, dan helper pemetaan.
 */
(function (PBS) {
  const FLOOD_STATUS = {
    banjir_tinggi: {
      key: 'banjir_tinggi',
      label: 'Banjir tinggi',
      shortLabel: 'Tinggi',
      color: '#DC2626',
      bgSoft: '#FEE2E2',
      textColor: '#991B1B',
      borderColor: '#FCA5A5',
      severity: 4,
      hint: 'Genangan > 60 cm, berbahaya & mengganggu aktivitas/rumah warga',
    },
    banjir_sedang: {
      key: 'banjir_sedang',
      label: 'Banjir sedang',
      shortLabel: 'Sedang',
      color: '#EA580C',
      bgSoft: '#FFEDD5',
      textColor: '#9A3412',
      borderColor: '#FDBA74',
      severity: 3,
      hint: 'Genangan sekitar 30 – 60 cm, mengganggu kendaraan rendah',
    },
    genangan_ringan: {
      key: 'genangan_ringan',
      label: 'Genangan ringan',
      shortLabel: 'Ringan',
      color: '#EAB308',
      bgSoft: '#FEF9C3',
      textColor: '#854D0E',
      borderColor: '#FDE047',
      severity: 2,
      hint: 'Genangan < 30 cm, umumnya masih dapat dilalui dengan hati-hati',
    },
    surut: {
      key: 'surut',
      label: 'Banjir sudah surut',
      shortLabel: 'Surut',
      color: '#16A34A',
      bgSoft: '#DCFCE7',
      textColor: '#166534',
      borderColor: '#86EFAC',
      severity: 1,
      hint: 'Air sudah surut dan kondisi lokasi kembali normal',
    },
  };

  const UNVERIFIED_COLOR = {
    color: '#64748B',
    bgSoft: '#F1F5F9',
    textColor: '#334155',
    borderColor: '#CBD5E1',
  };

  const VERIFICATION_STATUS = {
    terverifikasi: {
      key: 'terverifikasi',
      label: 'Terverifikasi',
      description: 'Laporan sudah diperiksa oleh admin.',
      color: '#15803D',
      bgSoft: '#DCFCE7',
      textColor: '#166534',
      borderColor: '#86EFAC',
    },
    belum_diverifikasi: {
      key: 'belum_diverifikasi',
      label: 'Belum diverifikasi',
      description: 'Laporan masyarakat yang baru masuk dan menunggu verifikasi.',
      color: '#475569',
      bgSoft: '#F1F5F9',
      textColor: '#334155',
      borderColor: '#CBD5E1',
    },
    ditolak: {
      key: 'ditolak',
      label: 'Ditolak',
      description: 'Laporan tidak valid atau palsu.',
      color: '#B91C1C',
      bgSoft: '#FEE2E2',
      textColor: '#991B1B',
      borderColor: '#FCA5A5',
    },
  };

  const ROAD_CONDITIONS = {
    tidak_bisa_dilalui: {
      key: 'tidak_bisa_dilalui',
      label: 'Tidak bisa dilalui',
      tone: 'danger',
    },
    hanya_kendaraan_tinggi: {
      key: 'hanya_kendaraan_tinggi',
      label: 'Hanya kendaraan tinggi / truk',
      tone: 'warning',
    },
    hanya_motor_hati_hati: {
      key: 'hanya_motor_hati_hati',
      label: 'Hanya motor / sepeda (hati-hati)',
      tone: 'caution',
    },
    sebagian_bisa_dilalui: {
      key: 'sebagian_bisa_dilalui',
      label: 'Sebagian bisa dilalui',
      tone: 'caution',
    },
    bisa_dilalui: {
      key: 'bisa_dilalui',
      label: 'Bisa dilalui normal',
      tone: 'safe',
    },
  };

  const WATER_LEVEL_PRESETS = [
    '< 10 cm (mata kaki)',
    '10 – 20 cm',
    '20 – 40 cm (betis)',
    '40 – 60 cm (lutut)',
    '60 – 100 cm (paha/pinggang)',
    '> 100 cm (lebih dari pinggang)',
    'Kering / Surut (0 cm)',
  ];

  const UPDATE_STATUS_OPTIONS = [
    {
      key: 'air_semakin_tinggi',
      label: 'Air semakin tinggi',
      description: 'Ketinggian air bertambah dibanding laporan sebelumnya',
      accent: '#DC2626',
    },
    {
      key: 'air_mulai_surut',
      label: 'Air mulai surut',
      description: 'Air mulai turun namun belum sepenuhnya kering',
      accent: '#EA580C',
    },
    {
      key: 'kondisi_masih_sama',
      label: 'Kondisi masih sama',
      description: 'Situasi banjir belum berubah signifikan',
      accent: '#0284C7',
    },
    {
      key: 'banjir_sudah_surut',
      label: 'Banjir sudah surut',
      description: 'Air sudah surut sepenuhnya di lokasi ini',
      accent: '#16A34A',
    },
    {
      key: 'jalan_mulai_bisa_dilalui',
      label: 'Jalan mulai bisa dilalui',
      description: 'Akses jalan mulai dapat dilewati kendaraan',
      accent: '#0D9488',
    },
    {
      key: 'jalan_tidak_bisa_dilalui',
      label: 'Jalan tidak bisa dilalui',
      description: 'Akses jalan terputus atau tidak aman dilewati',
      accent: '#B91C1C',
    },
  ];

  const UPDATE_STATUS_MAP = {};
  UPDATE_STATUS_OPTIONS.forEach((item) => {
    UPDATE_STATUS_MAP[item.key] = item;
  });

  const FILTER_OPTIONS = [
    { key: 'semua', label: 'Semua laporan', dotColor: '#0F3057' },
    { key: 'banjir_tinggi', label: 'Banjir tinggi', dotColor: '#DC2626' },
    { key: 'banjir_sedang', label: 'Banjir sedang', dotColor: '#EA580C' },
    { key: 'genangan_ringan', label: 'Genangan ringan', dotColor: '#EAB308' },
    { key: 'surut', label: 'Sudah surut', dotColor: '#16A34A' },
    { key: 'belum_diverifikasi', label: 'Belum diverifikasi', dotColor: '#64748B' },
  ];

  function getMarkerVisual(report) {
    if (!report || report.verification_status === 'belum_diverifikasi') {
      return {
        color: UNVERIFIED_COLOR.color,
        bgSoft: UNVERIFIED_COLOR.bgSoft,
        textColor: UNVERIFIED_COLOR.textColor,
        borderColor: UNVERIFIED_COLOR.borderColor,
        label: 'Belum diverifikasi',
        reportedLabel: FLOOD_STATUS[report && report.flood_status]?.label || 'Tidak diketahui',
        severity: 0,
        isUnverified: true,
      };
    }

    const st = FLOOD_STATUS[report.flood_status] || FLOOD_STATUS.genangan_ringan;
    return {
      color: st.color,
      bgSoft: st.bgSoft,
      textColor: st.textColor,
      borderColor: st.borderColor,
      label: st.label,
      reportedLabel: st.label,
      severity: st.severity,
      isUnverified: false,
    };
  }

  function isReportStale(report, thresholdHours) {
    const hours = typeof thresholdHours === 'number' ? thresholdHours : 6;
    if (!report) return false;
    const refTime = report.updated_at || report.created_at;
    if (!refTime) return false;
    const ageMs = Date.now() - new Date(refTime).getTime();
    return ageMs > hours * 60 * 60 * 1000;
  }

  function getReportTtlHours() {
    const cfgVal = PBS.APP_CONFIG?.REPORT_TTL_HOURS;
    return typeof cfgVal === 'number' && cfgVal > 0 ? cfgVal : 24;
  }

  function isReportExpired(report, ttlHours) {
    const hours = typeof ttlHours === 'number' && ttlHours > 0 ? ttlHours : getReportTtlHours();
    if (!report) return false;
    const refTime = report.updated_at || report.created_at;
    if (!refTime) return false;
    const ts = new Date(refTime).getTime();
    if (Number.isNaN(ts)) return false;
    return Date.now() - ts >= hours * 60 * 60 * 1000;
  }

  function formatRemainingValidityID(report, ttlHours) {
    const hours = typeof ttlHours === 'number' && ttlHours > 0 ? ttlHours : getReportTtlHours();
    if (!report) return '';
    const refTime = report.updated_at || report.created_at;
    if (!refTime) return '';
    const ts = new Date(refTime).getTime();
    if (Number.isNaN(ts)) return '';
    const remainingMs = ts + hours * 60 * 60 * 1000 - Date.now();
    if (remainingMs <= 0) return 'Masa berlaku habis';
    const totalMin = Math.max(1, Math.ceil(remainingMs / (60 * 1000)));
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    if (h === 0) return `Sisa ${m} menit`;
    if (m === 0) return `Sisa ${h} jam`;
    return `Sisa ${h} jam ${m} menit`;
  }

  function formatDateTimeID(isoString) {
    if (!isoString) return '-';
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '-';
    try {
      return (
        new Intl.DateTimeFormat('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'Asia/Jakarta',
        }).format(date) + ' WIB'
      );
    } catch {
      return date.toLocaleString('id-ID');
    }
  }

  function formatRelativeTimeID(isoString) {
    if (!isoString) return '';
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '';
    const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
    if (diffSec < 0) return 'Baru saja';
    if (diffSec < 60) return 'Baru saja';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin} menit lalu`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour} jam lalu`;
    const diffDay = Math.floor(diffHour / 24);
    if (diffDay < 30) return `${diffDay} hari lalu`;
    const diffMonth = Math.floor(diffDay / 30);
    return `${diffMonth} bulan lalu`;
  }

  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeUrl(url) {
    if (!url) return '';
    const raw = String(url).trim();
    if (raw.startsWith('data:image/jpeg;base64,') || raw.startsWith('data:image/png;base64,') || raw.startsWith('data:image/webp;base64,')) {
      return raw;
    }
    try {
      const parsed = new URL(raw, window.location.href);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.href;
      }
      return '';
    } catch {
      return '';
    }
  }

  PBS.FLOOD_STATUS = FLOOD_STATUS;
  PBS.UNVERIFIED_COLOR = UNVERIFIED_COLOR;
  PBS.VERIFICATION_STATUS = VERIFICATION_STATUS;
  PBS.ROAD_CONDITIONS = ROAD_CONDITIONS;
  PBS.WATER_LEVEL_PRESETS = WATER_LEVEL_PRESETS;
  PBS.UPDATE_STATUS_OPTIONS = UPDATE_STATUS_OPTIONS;
  PBS.UPDATE_STATUS_MAP = UPDATE_STATUS_MAP;
  PBS.FILTER_OPTIONS = FILTER_OPTIONS;
  PBS.getMarkerVisual = getMarkerVisual;
  PBS.isReportStale = isReportStale;
  PBS.getReportTtlHours = getReportTtlHours;
  PBS.isReportExpired = isReportExpired;
  PBS.formatRemainingValidityID = formatRemainingValidityID;
  PBS.formatDateTimeID = formatDateTimeID;
  PBS.formatRelativeTimeID = formatRelativeTimeID;
  PBS.escapeHtml = escapeHtml;
  PBS.sanitizeUrl = sanitizeUrl;
})((window.PBS = window.PBS || {}));
