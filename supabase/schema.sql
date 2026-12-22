-- =============================================================================
-- PANTAU BANJIR SIDOARJO — Supabase Database Schema, Trigger, Storage & RLS
-- =============================================================================
-- Jalankan seluruh skrip ini di Supabase Dashboard > SQL Editor > New Query.
-- Skrip bersifat idempoten sebisa mungkin untuk setup awal.
-- PENTING: Jangan memasukkan data banjir fiktif. Biarkan tabel reports kosong
-- hingga masyarakat benar-benar mengirim laporan.
-- =============================================================================

-- 1. Ekstensi yang diperlukan
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. Tabel Daftar Admin (memastikan hanya user terdaftar yang dapat mengelola)
CREATE TABLE IF NOT EXISTS public.admin_users (
    user_id    UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email      TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Admin hanya boleh melihat baris miliknya sendiri (untuk verifikasi sesi di client)
DROP POLICY IF EXISTS "admin_users_read_own" ON public.admin_users;
CREATE POLICY "admin_users_read_own"
    ON public.admin_users
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

-- Tidak ada policy INSERT/UPDATE/DELETE dari client untuk admin_users;
-- penambahan admin hanya dilakukan lewat SQL Editor oleh pemilik proyek.

-- 3. Fungsi Helper: Cek apakah user saat ini adalah admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.admin_users au
        WHERE au.user_id = auth.uid()
    );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- 4. Tabel Utama: reports
CREATE TABLE IF NOT EXISTS public.reports (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_name        TEXT CHECK (reporter_name IS NULL OR char_length(reporter_name) <= 100),
    latitude             DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -7.65 AND -7.25),
    longitude            DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN 112.35 AND 112.95),
    district             TEXT NOT NULL CHECK (char_length(trim(district)) BETWEEN 2 AND 80),
    village              TEXT NOT NULL CHECK (char_length(trim(village)) BETWEEN 2 AND 100),
    location_description TEXT NOT NULL CHECK (char_length(trim(location_description)) BETWEEN 3 AND 300),
    water_level          TEXT NOT NULL CHECK (char_length(trim(water_level)) BETWEEN 1 AND 60),
    flood_status         TEXT NOT NULL CHECK (flood_status IN (
                             'banjir_tinggi',
                             'banjir_sedang',
                             'genangan_ringan',
                             'surut'
                         )),
    road_condition       TEXT NOT NULL CHECK (road_condition IN (
                             'tidak_bisa_dilalui',
                             'hanya_kendaraan_tinggi',
                             'hanya_motor_hati_hati',
                             'sebagian_bisa_dilalui',
                             'bisa_dilalui'
                         )),
    description          TEXT NOT NULL CHECK (char_length(trim(description)) BETWEEN 5 AND 2000),
    photo_url            TEXT CHECK (
                             photo_url IS NULL
                             OR (char_length(photo_url) <= 1000 AND photo_url ~* '^https?://')
                         ),
    verification_status  TEXT NOT NULL DEFAULT 'belum_diverifikasi' CHECK (verification_status IN (
                             'belum_diverifikasi',
                             'terverifikasi',
                             'ditolak'
                         )),
    created_at           TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Indeks untuk pencarian, filter, dan pengurutan cepat
CREATE INDEX IF NOT EXISTS idx_reports_verification_status ON public.reports (verification_status);
CREATE INDEX IF NOT EXISTS idx_reports_flood_status        ON public.reports (flood_status);
CREATE INDEX IF NOT EXISTS idx_reports_district            ON public.reports (district);
CREATE INDEX IF NOT EXISTS idx_reports_village             ON public.reports (village);
CREATE INDEX IF NOT EXISTS idx_reports_updated_at          ON public.reports (updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_created_at          ON public.reports (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_geo                 ON public.reports (latitude, longitude);

-- 5. Tabel Riwayat Pembaruan: report_updates
CREATE TABLE IF NOT EXISTS public.report_updates (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id      UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
    update_status  TEXT NOT NULL CHECK (update_status IN (
                       'air_semakin_tinggi',
                       'air_mulai_surut',
                       'kondisi_masih_sama',
                       'banjir_sudah_surut',
                       'jalan_mulai_bisa_dilalui',
                       'jalan_tidak_bisa_dilalui'
                   )),
    water_level    TEXT CHECK (water_level IS NULL OR char_length(trim(water_level)) <= 60),
    road_condition TEXT CHECK (
                       road_condition IS NULL
                       OR road_condition IN (
                           'tidak_bisa_dilalui',
                           'hanya_kendaraan_tinggi',
                           'hanya_motor_hati_hati',
                           'sebagian_bisa_dilalui',
                           'bisa_dilalui'
                       )
                   ),
    description    TEXT CHECK (description IS NULL OR char_length(description) <= 2000),
    photo_url      TEXT CHECK (
                       photo_url IS NULL
                       OR (char_length(photo_url) <= 1000 AND photo_url ~* '^https?://')
                   ),
    created_at     TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_report_updates_report_id  ON public.report_updates (report_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_report_updates_created_at ON public.report_updates (created_at DESC);

-- 6. Trigger: Perbarui kondisi terbaru pada tabel reports setiap kali ada
--    baris baru di report_updates (aman walau anon tidak punya izin UPDATE pada reports)
CREATE OR REPLACE FUNCTION public.apply_report_update_to_parent()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_current_status TEXT;
    v_new_status     TEXT;
    v_new_road       TEXT;
    v_new_water      TEXT;
BEGIN
    SELECT flood_status, road_condition, water_level
    INTO v_current_status, v_new_road, v_new_water
    FROM public.reports
    WHERE id = NEW.report_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN NEW;
    END IF;

    v_new_status := v_current_status;

    -- Pemetaan status banjir berdasarkan pembaruan warga
    CASE NEW.update_status
        WHEN 'banjir_sudah_surut' THEN
            v_new_status := 'surut';
        WHEN 'air_semakin_tinggi' THEN
            IF v_current_status = 'surut' THEN
                v_new_status := 'genangan_ringan';
            ELSIF v_current_status = 'genangan_ringan' THEN
                v_new_status := 'banjir_sedang';
            ELSE
                v_new_status := 'banjir_tinggi';
            END IF;
        WHEN 'air_mulai_surut' THEN
            -- Tidak langsung dianggap surut sebelum ada konfirmasi "banjir_sudah_surut"
            IF v_current_status = 'banjir_tinggi' THEN
                v_new_status := 'banjir_sedang';
            ELSIF v_current_status = 'banjir_sedang' THEN
                v_new_status := 'genangan_ringan';
            END IF;
        ELSE
            v_new_status := v_current_status;
    END CASE;

    -- Pemetaan kondisi jalan terbaru
    IF NEW.road_condition IS NOT NULL AND char_length(trim(NEW.road_condition)) > 0 THEN
        v_new_road := NEW.road_condition;
    ELSIF NEW.update_status = 'jalan_mulai_bisa_dilalui' THEN
        v_new_road := 'sebagian_bisa_dilalui';
    ELSIF NEW.update_status = 'jalan_tidak_bisa_dilalui' THEN
        v_new_road := 'tidak_bisa_dilalui';
    END IF;

    -- Ketinggian air terbaru jika diisi
    IF NEW.water_level IS NOT NULL AND char_length(trim(NEW.water_level)) > 0 THEN
        v_new_water := trim(NEW.water_level);
    END IF;

    UPDATE public.reports
    SET
        flood_status   = v_new_status,
        road_condition = v_new_road,
        water_level    = v_new_water,
        updated_at     = GREATEST(updated_at, NEW.created_at)
    WHERE id = NEW.report_id;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_apply_report_update ON public.report_updates;
CREATE TRIGGER trg_apply_report_update
    AFTER INSERT ON public.report_updates
    FOR EACH ROW
    EXECUTE FUNCTION public.apply_report_update_to_parent();

-- 7. Trigger: Perbarui updated_at hanya jika detail kondisi banjir berubah
--    (verifikasi admin saja tidak mengubah usia laporan agar kategori "Informasi lama" tetap jujur)
CREATE OR REPLACE FUNCTION public.touch_report_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF (
        NEW.flood_status IS DISTINCT FROM OLD.flood_status
        OR NEW.water_level IS DISTINCT FROM OLD.water_level
        OR NEW.road_condition IS DISTINCT FROM OLD.road_condition
        OR NEW.description IS DISTINCT FROM OLD.description
        OR NEW.location_description IS DISTINCT FROM OLD.location_description
    ) AND NEW.updated_at IS NOT DISTINCT FROM OLD.updated_at THEN
        NEW.updated_at := timezone('utc', now());
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_touch_report_updated_at ON public.reports;
CREATE TRIGGER trg_touch_report_updated_at
    BEFORE UPDATE ON public.reports
    FOR EACH ROW
    EXECUTE FUNCTION public.touch_report_updated_at();

-- 8. Row Level Security (RLS) pada tabel reports
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Publik (termasuk pengguna tanpa login) hanya dapat membaca laporan yang tidak ditolak
DROP POLICY IF EXISTS "reports_public_read" ON public.reports;
CREATE POLICY "reports_public_read"
    ON public.reports
    FOR SELECT
    TO anon, authenticated
    USING (
        verification_status IN ('terverifikasi', 'belum_diverifikasi')
        OR public.is_admin()
    );

-- Masyarakat dapat mengirim laporan baru, WAJIB berstatus 'belum_diverifikasi'
DROP POLICY IF EXISTS "reports_public_insert" ON public.reports;
CREATE POLICY "reports_public_insert"
    ON public.reports
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        verification_status = 'belum_diverifikasi'
    );

-- Hanya Admin yang boleh mengubah laporan secara langsung
DROP POLICY IF EXISTS "reports_admin_update" ON public.reports;
CREATE POLICY "reports_admin_update"
    ON public.reports
    FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- Hanya Admin yang boleh menghapus laporan
DROP POLICY IF EXISTS "reports_admin_delete" ON public.reports;
CREATE POLICY "reports_admin_delete"
    ON public.reports
    FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- 9. Row Level Security (RLS) pada tabel report_updates
ALTER TABLE public.report_updates ENABLE ROW LEVEL SECURITY;

-- Publik dapat membaca riwayat pembaruan untuk laporan yang terlihat di publik
DROP POLICY IF EXISTS "report_updates_public_read" ON public.report_updates;
CREATE POLICY "report_updates_public_read"
    ON public.report_updates
    FOR SELECT
    TO anon, authenticated
    USING (
        public.is_admin()
        OR EXISTS (
            SELECT 1
            FROM public.reports r
            WHERE r.id = report_updates.report_id
              AND r.verification_status IN ('terverifikasi', 'belum_diverifikasi')
        )
    );

-- Masyarakat dapat menambahkan pembaruan kondisi pada laporan yang aktif (bukan yang ditolak)
DROP POLICY IF EXISTS "report_updates_public_insert" ON public.report_updates;
CREATE POLICY "report_updates_public_insert"
    ON public.report_updates
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1
            FROM public.reports r
            WHERE r.id = report_updates.report_id
              AND r.verification_status IN ('terverifikasi', 'belum_diverifikasi')
        )
    );

-- Hanya Admin yang boleh mengubah atau menghapus riwayat pembaruan
DROP POLICY IF EXISTS "report_updates_admin_update" ON public.report_updates;
CREATE POLICY "report_updates_admin_update"
    ON public.report_updates
    FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "report_updates_admin_delete" ON public.report_updates;
CREATE POLICY "report_updates_admin_delete"
    ON public.report_updates
    FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- 10. Supabase Storage: Bucket flood-photos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'flood-photos',
    'flood-photos',
    TRUE,
    5242880, -- 5 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET
    public             = EXCLUDED.public,
    file_size_limit    = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Policy Storage: Publik boleh melihat foto
DROP POLICY IF EXISTS "flood_photos_public_read" ON storage.objects;
CREATE POLICY "flood_photos_public_read"
    ON storage.objects
    FOR SELECT
    TO anon, authenticated
    USING (bucket_id = 'flood-photos');

-- Policy Storage: Publik boleh mengunggah foto baru ke folder reports/ atau updates/
DROP POLICY IF EXISTS "flood_photos_public_upload" ON storage.objects;
CREATE POLICY "flood_photos_public_upload"
    ON storage.objects
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        bucket_id = 'flood-photos'
        AND (storage.foldername(name))[1] IN ('reports', 'updates')
        AND lower(storage.extension(name)) IN ('jpg', 'jpeg', 'png', 'webp')
    );

-- Policy Storage: Hanya Admin yang boleh menghapus foto
DROP POLICY IF EXISTS "flood_photos_admin_delete" ON storage.objects;
CREATE POLICY "flood_photos_admin_delete"
    ON storage.objects
    FOR DELETE
    TO authenticated
    USING (
        bucket_id = 'flood-photos'
        AND public.is_admin()
    );

-- 11. Aktifkan Supabase Realtime agar peta & admin terupdate otomatis tanpa reload
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename = 'reports'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.reports;
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename = 'report_updates'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.report_updates;
    END IF;
END
$$;

-- =============================================================================
-- LANGKAH SETELAH SKRIP INI SELESAI:
-- 1. Buka Authentication > Users > Add User (buat akun admin dengan email & password).
-- 2. Salin User UID lalu jalankan query berikut di SQL Editor:
--
--    INSERT INTO public.admin_users (user_id, email)
--    VALUES ('PASTE-USER-UID-DI-SINI', 'admin@domain-anda.id');
--
-- 3. Salin Project URL dan anon public key dari Project Settings > API,
--    lalu isi ke file js/config.js.
-- =============================================================================
