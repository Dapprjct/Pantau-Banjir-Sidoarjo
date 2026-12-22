/**
 * Service Admin: autentikasi Supabase, verifikasi membership admin_users,
 * pengelolaan laporan, serta riwayat pembaruan.
 */
(function (PBS) {
  function checkAdminConfig() {
    return PBS.isSupabaseConfigured();
  }

  async function verifyAdminMembership(userId) {
    const client = PBS.getSupabaseClient();
    if (!client || !userId) return false;

    const { data, error } = await client
      .from('admin_users')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle();

    if (error || !data) return false;
    return true;
  }

  async function getCurrentAdminSession() {
    const client = PBS.getSupabaseClient();
    if (!client) return { session: null, isAdmin: false, configured: false };

    const { data, error } = await client.auth.getSession();
    if (error || !data?.session) {
      return { session: null, isAdmin: false, configured: true };
    }

    const isAdmin = await verifyAdminMembership(data.session.user.id);
    return { session: data.session, isAdmin, configured: true };
  }

  async function signInAdmin(email, password) {
    const client = PBS.getSupabaseClient();
    if (!client) {
      throw new Error('Database Supabase belum dikonfigurasi pada js/config.js.');
    }

    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      throw new Error(
        error.message === 'Invalid login credentials'
          ? 'Email atau kata sandi salah.'
          : error.message
      );
    }

    const isAdmin = await verifyAdminMembership(data.user?.id);
    if (!isAdmin) {
      await client.auth.signOut();
      throw new Error(
        'Akun ini belum terdaftar sebagai admin di tabel public.admin_users. Hubungi pemilik proyek.'
      );
    }

    return data.session;
  }

  async function signOutAdmin() {
    const client = PBS.getSupabaseClient();
    if (!client) return;
    await client.auth.signOut();
  }

  async function fetchAllReportsForAdmin() {
    const client = PBS.getSupabaseClient();
    if (!client) throw new Error('Supabase belum dikonfigurasi.');

    const { data, error } = await client
      .from('reports')
      .select(
        'id, reporter_name, latitude, longitude, district, village, location_description, water_level, flood_status, road_condition, description, photo_url, verification_status, created_at, updated_at, report_updates(count)'
      )
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Gagal memuat data laporan: ${error.message}`);

    return (data || []).map((row) => ({
      ...row,
      update_count: Array.isArray(row.report_updates)
        ? (row.report_updates[0]?.count ?? 0)
        : 0,
    }));
  }

  async function fetchAllUpdatesForAdmin(limit) {
    const client = PBS.getSupabaseClient();
    if (!client) throw new Error('Supabase belum dikonfigurasi.');

    const { data, error } = await client
      .from('report_updates')
      .select(
        'id, report_id, update_status, water_level, road_condition, description, photo_url, created_at, reports(id, district, village, location_description, verification_status, flood_status)'
      )
      .order('created_at', { ascending: false })
      .limit(limit || 100);

    if (error) throw new Error(`Gagal memuat riwayat pembaruan: ${error.message}`);
    return data || [];
  }

  async function fetchUpdatesByReportAdmin(reportId) {
    const client = PBS.getSupabaseClient();
    if (!client) throw new Error('Supabase belum dikonfigurasi.');

    const { data, error } = await client
      .from('report_updates')
      .select('id, report_id, update_status, water_level, road_condition, description, photo_url, created_at')
      .eq('report_id', reportId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Gagal memuat riwayat pembaruan: ${error.message}`);
    return data || [];
  }

  async function setReportVerification(reportId, status) {
    const client = PBS.getSupabaseClient();
    if (!client) throw new Error('Supabase belum dikonfigurasi.');

    const { data, error } = await client
      .from('reports')
      .update({ verification_status: status })
      .eq('id', reportId)
      .select(
        'id, reporter_name, latitude, longitude, district, village, location_description, water_level, flood_status, road_condition, description, photo_url, verification_status, created_at, updated_at'
      )
      .single();

    if (error) throw new Error(`Gagal memperbarui status verifikasi: ${error.message}`);
    return data;
  }

  async function updateReportByAdmin(reportId, changes) {
    const client = PBS.getSupabaseClient();
    if (!client) throw new Error('Supabase belum dikonfigurasi.');

    const allowed = {
      location_description: changes.location_description?.trim(),
      district: changes.district?.trim(),
      village: changes.village?.trim(),
      water_level: changes.water_level?.trim(),
      flood_status: changes.flood_status,
      road_condition: changes.road_condition,
      description: changes.description?.trim(),
      verification_status: changes.verification_status,
      updated_at: new Date().toISOString(),
    };

    Object.keys(allowed).forEach((key) => {
      if (allowed[key] === undefined || allowed[key] === '') delete allowed[key];
    });

    const { data, error } = await client
      .from('reports')
      .update(allowed)
      .eq('id', reportId)
      .select(
        'id, reporter_name, latitude, longitude, district, village, location_description, water_level, flood_status, road_condition, description, photo_url, verification_status, created_at, updated_at'
      )
      .single();

    if (error) throw new Error(`Gagal menyimpan perubahan laporan: ${error.message}`);
    return data;
  }

  async function deleteReportByAdmin(report) {
    const client = PBS.getSupabaseClient();
    if (!client) throw new Error('Supabase belum dikonfigurasi.');

    const storagePaths = [];
    const reportPhotoPath = PBS.extractStoragePathFromUrl(report.photo_url);
    if (reportPhotoPath) storagePaths.push(reportPhotoPath);

    const { data: updates } = await client
      .from('report_updates')
      .select('photo_url')
      .eq('report_id', report.id);

    (updates || []).forEach((u) => {
      const p = PBS.extractStoragePathFromUrl(u.photo_url);
      if (p) storagePaths.push(p);
    });

    const { error } = await client.from('reports').delete().eq('id', report.id);
    if (error) throw new Error(`Gagal menghapus laporan: ${error.message}`);

    if (storagePaths.length > 0) {
      await client.storage.from(PBS.APP_CONFIG.STORAGE_BUCKET).remove(storagePaths);
    }
  }

  async function deleteUpdateByAdmin(updateRow) {
    const client = PBS.getSupabaseClient();
    if (!client) throw new Error('Supabase belum dikonfigurasi.');

    const photoPath = PBS.extractStoragePathFromUrl(updateRow.photo_url);

    const { error } = await client.from('report_updates').delete().eq('id', updateRow.id);
    if (error) throw new Error(`Gagal menghapus pembaruan: ${error.message}`);

    if (photoPath) {
      await client.storage.from(PBS.APP_CONFIG.STORAGE_BUCKET).remove([photoPath]);
    }
  }

  function subscribeAdminChanges(onChange) {
    const client = PBS.getSupabaseClient();
    if (!client) return () => {};

    const channel = client
      .channel('pantau-banjir-sidoarjo-admin')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'report_updates' }, onChange)
      .subscribe();

    return () => {
      try {
        client.removeChannel(channel);
      } catch {
        // Abaikan
      }
    };
  }

  PBS.adminService = {
    checkAdminConfig,
    getCurrentAdminSession,
    verifyAdminMembership,
    signInAdmin,
    signOutAdmin,
    fetchAllReportsForAdmin,
    fetchAllUpdatesForAdmin,
    fetchUpdatesByReportAdmin,
    setReportVerification,
    updateReportByAdmin,
    deleteReportByAdmin,
    deleteUpdateByAdmin,
    subscribeAdminChanges,
  };
})((window.PBS = window.PBS || {}));
