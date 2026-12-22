/**
 * Inisialisasi Supabase client secara aman.
 */
(function (PBS) {
  let cachedClient = null;

  function isSupabaseConfigured() {
    const cfg = PBS.APP_CONFIG || {};
    const url = (cfg.SUPABASE_URL || '').trim();
    const key = (cfg.SUPABASE_ANON_KEY || '').trim();
    if (!url || !key) return false;
    if (url.includes('YOUR_PROJECT') || key.includes('YOUR_ANON_KEY')) return false;
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }

  function getSupabaseClient() {
    if (cachedClient) return cachedClient;
    if (!isSupabaseConfigured()) return null;

    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      console.error('Library @supabase/supabase-js belum dimuat.');
      return null;
    }

    const cfg = PBS.APP_CONFIG;
    cachedClient = window.supabase.createClient(
      cfg.SUPABASE_URL.trim(),
      cfg.SUPABASE_ANON_KEY.trim(),
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        },
        realtime: {
          params: { eventsPerSecond: 5 },
        },
      }
    );

    return cachedClient;
  }

  function extractStoragePathFromUrl(photoUrl) {
    const bucket = PBS.APP_CONFIG?.STORAGE_BUCKET;
    if (!photoUrl || !bucket) return null;
    const marker = `/storage/v1/object/public/${bucket}/`;
    const idx = photoUrl.indexOf(marker);
    if (idx === -1) return null;
    return decodeURIComponent(photoUrl.slice(idx + marker.length).split('?')[0]);
  }

  PBS.isSupabaseConfigured = isSupabaseConfigured;
  PBS.getSupabaseClient = getSupabaseClient;
  PBS.extractStoragePathFromUrl = extractStoragePathFromUrl;
})((window.PBS = window.PBS || {}));
