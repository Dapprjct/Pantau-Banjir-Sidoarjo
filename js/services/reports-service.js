/**
 * Service laporan banjir: mendukung mode Supabase online (realtime + Storage)
 * serta mode lokal otomatis menggunakan 36 titik info banjir dari pemilik situs
 * apabila kredensial Supabase belum diisi.
 */
(function (PBS) {
  const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

  function getLocalReports() {
    const key = PBS.APP_CONFIG.LOCAL_STORAGE_KEYS.REPORTS;
    const base = Array.isArray(PBS.INITIAL_FLOOD_REPORTS) ? PBS.INITIAL_FLOOD_REPORTS : [];
    const ttlHours = typeof PBS.getReportTtlHours === 'function' ? PBS.getReportTtlHours() : 24;
    const filterActive = (arr) =>
      arr.filter((item) => !(typeof PBS.isReportExpired === 'function' && PBS.isReportExpired(item, ttlHours)));

    try {
      const savedRaw = window.localStorage.getItem(key);
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw);
        if (Array.isArray(parsed)) {
          const active = filterActive(parsed);
          if (active.length !== parsed.length) {
            saveLocalReports(active);
          }
          return active;
        }
      }
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
    return filterActive(base.map((item) => ({ ...item })));
  }

  function saveLocalReports(list) {
    const key = PBS.APP_CONFIG.LOCAL_STORAGE_KEYS.REPORTS;
    try {
      window.localStorage.setItem(key, JSON.stringify(list));
    } catch {
      // Abaikan jika kuota localStorage penuh
    }
  }

  function getLocalUpdatesMap() {
    const key = PBS.APP_CONFIG.LOCAL_STORAGE_KEYS.UPDATES;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // Abaikan
    }
    return {};
  }

  function saveLocalUpdatesMap(mapObj) {
    const key = PBS.APP_CONFIG.LOCAL_STORAGE_KEYS.UPDATES;
    try {
      window.localStorage.setItem(key, JSON.stringify(mapObj));
    } catch {
      // Abaikan jika kuota penuh
    }
  }

  function generateId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `loc-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }

  function validatePhotoFile(file) {
    if (!file) return { valid: true };
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      return { valid: false, message: 'Format foto harus JPG, PNG, atau WebP.' };
    }
    if (file.size > PBS.APP_CONFIG.MAX_PHOTO_SIZE_BYTES) {
      const maxMb = (PBS.APP_CONFIG.MAX_PHOTO_SIZE_BYTES / (1024 * 1024)).toFixed(0);
      return { valid: false, message: `Ukuran foto maksimal ${maxMb} MB.` };
    }
    return { valid: true };
  }

  function loadImageForCanvas(file) {
    if (typeof createImageBitmap === 'function') {
      return createImageBitmap(file);
    }
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Gagal membaca file gambar.'));
      };
      img.src = url;
    });
  }

  async function compressImageFile(file, maxDimension, quality) {
    const maxDim = maxDimension || 1280;
    const q = typeof quality === 'number' ? quality : 0.82;
    const validation = validatePhotoFile(file);
    if (!validation.valid) throw new Error(validation.message);

    if (file.size < 350 * 1024) {
      const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
      return { blob: file, contentType: file.type, ext };
    }

    const imageBitmap = await loadImageForCanvas(file);
    let targetW = imageBitmap.width;
    let targetH = imageBitmap.height;

    if (Math.max(targetW, targetH) > maxDim) {
      if (targetW >= targetH) {
        targetH = Math.round((targetH * maxDim) / targetW);
        targetW = maxDim;
      } else {
        targetW = Math.round((targetW * maxDim) / targetH);
        targetH = maxDim;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
      return { blob: file, contentType: file.type, ext };
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(imageBitmap, 0, 0, targetW, targetH);

    if (typeof imageBitmap.close === 'function') imageBitmap.close();

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', q));
    if (!blob) {
      const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
      return { blob: file, contentType: file.type, ext };
    }
    return { blob, contentType: 'image/jpeg', ext: 'jpg' };
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Gagal memproses foto lokal.'));
      reader.readAsDataURL(blob);
    });
  }

  async function uploadFloodPhoto(file, folder) {
    const client = PBS.getSupabaseClient();
    if (!client) {
      // Mode lokal: kompres lebih ringkas agar aman di browser
      const compressed = await compressImageFile(file, 720, 0.72);
      return await blobToDataUrl(compressed.blob);
    }

    const safeFolder = folder === 'updates' ? 'updates' : 'reports';
    const { blob, contentType, ext } = await compressImageFile(file);
    const path = `${safeFolder}/${Date.now()}-${generateId()}.${ext}`;

    const { error: uploadError } = await client.storage
      .from(PBS.APP_CONFIG.STORAGE_BUCKET)
      .upload(path, blob, { contentType, cacheControl: '3600', upsert: false });

    if (uploadError) throw new Error(`Gagal mengunggah foto: ${uploadError.message}`);

    const { data } = client.storage.from(PBS.APP_CONFIG.STORAGE_BUCKET).getPublicUrl(path);
    if (!data?.publicUrl) throw new Error('Gagal mendapatkan URL publik foto.');
    return data.publicUrl;
  }

  function isWithinReportBounds(lat, lng) {
    const b = PBS.APP_CONFIG.MAP.REPORT_BOUNDS;
    return (
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= b.minLat &&
      lat <= b.maxLat &&
      lng >= b.minLng &&
      lng <= b.maxLng
    );
  }

  function applyUpdateRule(report, updateRow) {
    let nextStatus = report.flood_status;
    let nextRoad = report.road_condition;
    let nextWater = report.water_level;

    switch (updateRow.update_status) {
      case 'banjir_sudah_surut':
        nextStatus = 'surut';
        break;
      case 'air_semakin_tinggi':
        if (nextStatus === 'surut') nextStatus = 'genangan_ringan';
        else if (nextStatus === 'genangan_ringan') nextStatus = 'banjir_sedang';
        else nextStatus = 'banjir_tinggi';
        break;
      case 'air_mulai_surut':
        if (nextStatus === 'banjir_tinggi') nextStatus = 'banjir_sedang';
        else if (nextStatus === 'banjir_sedang') nextStatus = 'genangan_ringan';
        break;
      default:
        break;
    }

    if (updateRow.road_condition) {
      nextRoad = updateRow.road_condition;
    } else if (updateRow.update_status === 'jalan_mulai_bisa_dilalui') {
      nextRoad = 'sebagian_bisa_dilalui';
    } else if (updateRow.update_status === 'jalan_tidak_bisa_dilalui') {
      nextRoad = 'tidak_bisa_dilalui';
    }

    if (updateRow.water_level) {
      nextWater = updateRow.water_level;
    }

    return {
      ...report,
      flood_status: nextStatus,
      road_condition: nextRoad,
      water_level: nextWater,
      updated_at: updateRow.created_at,
    };
  }

  async function fetchPublicReports() {
    if (!PBS.isSupabaseConfigured()) {
      return { reports: getLocalReports(), configured: false, error: null };
    }

    const client = PBS.getSupabaseClient();
    if (!client) {
      return {
        reports: getLocalReports(),
        configured: false,
        error: null,
      };
    }

    const ttlHours = typeof PBS.getReportTtlHours === 'function' ? PBS.getReportTtlHours() : 24;
    const cutoffIso = new Date(Date.now() - ttlHours * 60 * 60 * 1000).toISOString();

    // Bersihkan laporan kedaluwarsa (>24 jam) di database secara otomatis jika RPC tersedia
    try {
      await client.rpc('cleanup_expired_reports');
    } catch {
      // Abaikan bila fungsi RPC belum dipasang di Supabase; filter gte tetap melindungi tampilan
    }

    const { data, error } = await client
      .from('reports')
      .select(
        'id, reporter_name, latitude, longitude, district, village, location_description, water_level, flood_status, road_condition, description, photo_url, verification_status, created_at, updated_at'
      )
      .in('verification_status', ['terverifikasi', 'belum_diverifikasi'])
      .gte('updated_at', cutoffIso)
      .order('updated_at', { ascending: false });

    if (error) return { reports: [], configured: true, error };
    const activeReports = (data || []).filter(
      (r) => !(typeof PBS.isReportExpired === 'function' && PBS.isReportExpired(r, ttlHours))
    );
    return { reports: activeReports, configured: true, error: null };
  }

  async function fetchReportById(reportId) {
    if (!PBS.isSupabaseConfigured()) {
      return getLocalReports().find((r) => r.id === reportId) || null;
    }
    const client = PBS.getSupabaseClient();
    if (!client || !reportId) return null;

    const { data, error } = await client
      .from('reports')
      .select(
        'id, reporter_name, latitude, longitude, district, village, location_description, water_level, flood_status, road_condition, description, photo_url, verification_status, created_at, updated_at'
      )
      .eq('id', reportId)
      .in('verification_status', ['terverifikasi', 'belum_diverifikasi'])
      .maybeSingle();

    if (error) return null;
    return data;
  }

  async function fetchReportUpdates(reportId) {
    if (!PBS.isSupabaseConfigured()) {
      const map = getLocalUpdatesMap();
      return Array.isArray(map[reportId]) ? map[reportId] : [];
    }
    const client = PBS.getSupabaseClient();
    if (!client || !reportId) return [];

    const { data, error } = await client
      .from('report_updates')
      .select('id, report_id, update_status, water_level, road_condition, description, photo_url, created_at')
      .eq('report_id', reportId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Gagal memuat riwayat pembaruan: ${error.message}`);
    return data || [];
  }

  async function createFloodReport(payload, photoFile) {
    const lat = Number(payload.latitude);
    const lng = Number(payload.longitude);
    if (!isWithinReportBounds(lat, lng)) {
      throw new Error('Titik koordinat berada di luar wilayah pantau Kabupaten Sidoarjo.');
    }

    let photoUrl = null;
    if (photoFile) {
      photoUrl = await uploadFloodPhoto(photoFile, 'reports');
    }

    const nowIso = new Date().toISOString();

    if (!PBS.isSupabaseConfigured()) {
      const localRecord = {
        id: generateId(),
        reporter_name: payload.reporter_name ? payload.reporter_name.trim() : null,
        latitude: Number(lat.toFixed(6)),
        longitude: Number(lng.toFixed(6)),
        district: payload.district.trim(),
        village: payload.village.trim(),
        location_description: payload.location_description.trim(),
        water_level: payload.water_level.trim(),
        flood_status: payload.flood_status,
        road_condition: payload.road_condition,
        description: payload.description.trim(),
        photo_url: photoUrl,
        verification_status: 'belum_diverifikasi',
        created_at: nowIso,
        updated_at: nowIso,
      };
      const list = getLocalReports();
      list.unshift(localRecord);
      saveLocalReports(list);
      return localRecord;
    }

    const client = PBS.getSupabaseClient();
    const insertRow = {
      reporter_name: payload.reporter_name ? payload.reporter_name.trim() : null,
      latitude: Number(lat.toFixed(6)),
      longitude: Number(lng.toFixed(6)),
      district: payload.district.trim(),
      village: payload.village.trim(),
      location_description: payload.location_description.trim(),
      water_level: payload.water_level.trim(),
      flood_status: payload.flood_status,
      road_condition: payload.road_condition,
      description: payload.description.trim(),
      photo_url: photoUrl,
      verification_status: 'belum_diverifikasi',
    };

    const { data, error } = await client
      .from('reports')
      .insert([insertRow])
      .select(
        'id, reporter_name, latitude, longitude, district, village, location_description, water_level, flood_status, road_condition, description, photo_url, verification_status, created_at, updated_at'
      )
      .single();

    if (error) throw new Error(`Gagal menyimpan laporan: ${error.message}`);
    return data;
  }

  async function createReportUpdate(reportId, payload, photoFile) {
    let photoUrl = null;
    if (photoFile) {
      photoUrl = await uploadFloodPhoto(photoFile, 'updates');
    }

    if (!PBS.isSupabaseConfigured()) {
      const nowIso = new Date().toISOString();
      const newUpdate = {
        id: generateId(),
        report_id: reportId,
        update_status: payload.update_status,
        water_level: payload.water_level ? payload.water_level.trim() : null,
        road_condition: payload.road_condition || null,
        description: payload.description ? payload.description.trim() : null,
        photo_url: photoUrl,
        created_at: nowIso,
      };

      const map = getLocalUpdatesMap();
      if (!Array.isArray(map[reportId])) map[reportId] = [];
      map[reportId].unshift(newUpdate);
      saveLocalUpdatesMap(map);

      const list = getLocalReports();
      const idx = list.findIndex((r) => r.id === reportId);
      let updatedReport = null;
      if (idx !== -1) {
        updatedReport = applyUpdateRule(list[idx], newUpdate);
        list[idx] = updatedReport;
        saveLocalReports(list);
      }

      return { update: newUpdate, updatedReport };
    }

    const client = PBS.getSupabaseClient();
    const insertRow = {
      report_id: reportId,
      update_status: payload.update_status,
      water_level: payload.water_level ? payload.water_level.trim() : null,
      road_condition: payload.road_condition || null,
      description: payload.description ? payload.description.trim() : null,
      photo_url: photoUrl,
    };

    const { data, error } = await client
      .from('report_updates')
      .insert([insertRow])
      .select('id, report_id, update_status, water_level, road_condition, description, photo_url, created_at')
      .single();

    if (error) throw new Error(`Gagal menyimpan pembaruan: ${error.message}`);

    const updatedReport = await fetchReportById(reportId);
    return { update: data, updatedReport };
  }

  function subscribeToFloodChanges(handlers) {
    const client = PBS.getSupabaseClient();
    if (!client) return () => {};

    const channel = client
      .channel('pantau-banjir-sidoarjo-public')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, (payload) => {
        if (typeof handlers.onReportChange === 'function') handlers.onReportChange(payload);
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'report_updates' }, (payload) => {
        if (typeof handlers.onUpdateInserted === 'function') handlers.onUpdateInserted(payload);
      })
      .subscribe();

    return () => {
      try {
        client.removeChannel(channel);
      } catch {
        // Abaikan
      }
    };
  }

  PBS.reportsService = {
    validatePhotoFile,
    compressImageFile,
    uploadFloodPhoto,
    isWithinReportBounds,
    fetchPublicReports,
    fetchReportById,
    fetchReportUpdates,
    createFloodReport,
    createReportUpdate,
    subscribeToFloodChanges,
  };
})((window.PBS = window.PBS || {}));
