-- =============================================================================
-- SEED: DAFTAR INFO BANJIR SIDOARJO (INTENSITAS SEDANG)
-- Sumber: Daftar lokasi banjir yang diberikan oleh pemilik/admin pada 22 Des 2026
-- =============================================================================
-- Jalankan skrip ini SETELAH menjalankan supabase/schema.sql.
-- Seluruh titik di bawah berstatus 'banjir_sedang' (marker oranye) dan
-- menggunakan koordinat perkiraan pusat desa/kawasan. Sesuaikan titik jalan
-- atau ketinggian air spesifik langsung melalui Panel Admin bila tersedia.
--
-- Catatan:
-- - "Desa Bringin" (Kec. Taman) dipetakan ke Desa Bringinbendo.
-- - "Dusun Panjunan" (Kec. Waru) merupakan dusun di Desa Kepuhkiriman.
-- - "Desa Sepande" tercantum pada Sidoarjo Kota dan Candi; secara administratif
--   berada di Kecamatan Candi sehingga dicatat 1 kali agar tidak duplikat.
-- =============================================================================

INSERT INTO public.reports (
    id,
    reporter_name,
    latitude,
    longitude,
    district,
    village,
    location_description,
    water_level,
    flood_status,
    road_condition,
    description,
    photo_url,
    verification_status,
    created_at,
    updated_at
) VALUES
    -- Tulangan (9 lokasi)
    ('a1000000-0000-4000-8000-000000000001', 'Info Banjir Sidoarjo (Admin)', -7.469100, 112.623700, 'Tulangan', 'Grabagan', 'Desa Grabagan (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Grabagan, Kec. Tulangan. Titik koordinat mengacu pada perkiraan pusat desa — perbarui bila ada patokan jalan lebih spesifik.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000002', 'Info Banjir Sidoarjo (Admin)', -7.461400, 112.625000, 'Tulangan', 'Grogol', 'Desa Grogol (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Grogol, Kec. Tulangan. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000003', 'Info Banjir Sidoarjo (Admin)', -7.472200, 112.622200, 'Tulangan', 'Tlasih', 'Desa Tlasih (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Tlasih, Kec. Tulangan. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000004', 'Info Banjir Sidoarjo (Admin)', -7.465300, 112.651400, 'Tulangan', 'Kemantren', 'Desa Kemantren (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Kemantren, Kec. Tulangan. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000005', 'Info Banjir Sidoarjo (Admin)', -7.457800, 112.619400, 'Tulangan', 'Kepunten', 'Desa Kepunten (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Kepunten, Kec. Tulangan. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000006', 'Info Banjir Sidoarjo (Admin)', -7.473300, 112.640900, 'Tulangan', 'Singopadu', 'Desa Singopadu (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Singopadu, Kec. Tulangan. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000007', 'Info Banjir Sidoarjo (Admin)', -7.469700, 112.631100, 'Tulangan', 'Kajeksan', 'Desa Kajeksan (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Kajeksan, Kec. Tulangan. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000008', 'Info Banjir Sidoarjo (Admin)', -7.480800, 112.643200, 'Tulangan', 'Kepadangan', 'Desa Kepadangan (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Kepadangan, Kec. Tulangan. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000009', 'Info Banjir Sidoarjo (Admin)', -7.454200, 112.636100, 'Tulangan', 'Kepuhkemiri', 'Desa Kepuhkemiri (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Kepuhkemiri, Kec. Tulangan. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),

    -- Krembung (1 lokasi)
    ('a1000000-0000-4000-8000-000000000010', 'Info Banjir Sidoarjo (Admin)', -7.509400, 112.636700, 'Krembung', 'Rejeni', 'Desa Rejeni (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Rejeni, Kec. Krembung. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),

    -- Prambon (3 lokasi)
    ('a1000000-0000-4000-8000-000000000011', 'Info Banjir Sidoarjo (Admin)', -7.467800, 112.612500, 'Prambon', 'Jatialunalun', 'Desa Jati Alun-Alun (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Jati Alun-Alun (Jatialunalun), Kec. Prambon. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000012', 'Info Banjir Sidoarjo (Admin)', -7.446400, 112.573100, 'Prambon', 'Temu', 'Desa Temu (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Temu, Kec. Prambon. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000013', 'Info Banjir Sidoarjo (Admin)', -7.443100, 112.561900, 'Prambon', 'Bendotretek', 'Desa Bendotretek (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Bendotretek, Kec. Prambon. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),

    -- Tanggulangin (2 lokasi)
    ('a1000000-0000-4000-8000-000000000014', 'Info Banjir Sidoarjo (Admin)', -7.510800, 112.723900, 'Tanggulangin', 'Kalisampurno', 'Desa Kalisampurno (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Kalisampurno, Kec. Tanggulangin. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000015', 'Info Banjir Sidoarjo (Admin)', -7.508100, 112.707800, 'Tanggulangin', 'Kalitengah', 'Desa Kalitengah (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Kalitengah, Kec. Tanggulangin. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),

    -- Wonoayu (2 lokasi)
    ('a1000000-0000-4000-8000-000000000016', 'Info Banjir Sidoarjo (Admin)', -7.440300, 112.639700, 'Wonoayu', 'Sumberejo', 'Desa Sumberejo (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Sumberejo, Kec. Wonoayu. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000017', 'Info Banjir Sidoarjo (Admin)', -7.430600, 112.628900, 'Wonoayu', 'Wonokasihan', 'Desa Wonokasihan / Wonokasian (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Wonokasihan (Wonokasian), Kec. Wonoayu. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),

    -- Taman (3 lokasi)
    ('a1000000-0000-4000-8000-000000000018', 'Info Banjir Sidoarjo (Admin)', -7.374600, 112.651200, 'Taman', 'Bringinbendo', 'Desa Bringinbendo (Bringin)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Bringinbendo (dilaporkan sebagai Desa Bringin), Kec. Taman. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000019', 'Info Banjir Sidoarjo (Admin)', -7.383100, 112.635300, 'Taman', 'Kramatjegu', 'Desa Kramat Jegu (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Kramatjegu, Kec. Taman. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000020', 'Info Banjir Sidoarjo (Admin)', -7.375000, 112.636900, 'Taman', 'Trosobo', 'Desa Trosobo (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Trosobo, Kec. Taman. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),

    -- Waru (6 lokasi)
    ('a1000000-0000-4000-8000-000000000021', 'Info Banjir Sidoarjo (Admin)', -7.351100, 112.768900, 'Waru', 'Kepuhkiriman', 'Dusun Panjunan, Desa Kepuhkiriman', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di Dusun Panjunan (Desa Kepuhkiriman), Kec. Waru. Titik koordinat mengacu pada perkiraan area Dusun Panjunan.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000022', 'Info Banjir Sidoarjo (Admin)', -7.355800, 112.758800, 'Waru', 'Tropodo', 'Wisma Tropodo, Desa Tropodo', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di kawasan Perumahan Wisma Tropodo, Desa Tropodo, Kec. Waru.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000023', 'Info Banjir Sidoarjo (Admin)', -7.363300, 112.780000, 'Waru', 'Tambaksawah', 'Desa Tambaksawah (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Tambaksawah, Kec. Waru. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000024', 'Info Banjir Sidoarjo (Admin)', -7.353000, 112.766000, 'Waru', 'Kepuhkiriman', 'Desa Kepuhkiriman (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Kepuhkiriman, Kec. Waru. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000025', 'Info Banjir Sidoarjo (Admin)', -7.346400, 112.774500, 'Waru', 'Tambaksumur', 'Desa Tambaksumur (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Tambaksumur, Kec. Waru. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000026', 'Info Banjir Sidoarjo (Admin)', -7.351400, 112.734700, 'Waru', 'Kedungrejo', 'Desa Kedungrejo (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Kedungrejo, Kec. Waru. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),

    -- Sidoarjo Kota (1 lokasi unik; Sepande dicatat di Kec. Candi)
    ('a1000000-0000-4000-8000-000000000027', 'Info Banjir Sidoarjo (Admin)', -7.460300, 112.724200, 'Sidoarjo', 'Bulusidokare', 'Kelurahan Bulusidokare (pusat kelurahan)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Kelurahan Bulusidokare, Kec. Sidoarjo. Titik koordinat mengacu pada perkiraan pusat kelurahan.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),

    -- Krian (1 lokasi)
    ('a1000000-0000-4000-8000-000000000028', 'Info Banjir Sidoarjo (Admin)', -7.378300, 112.576100, 'Krian', 'Sidorejo', 'Desa Sidorejo (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Sidorejo, Kec. Krian. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),

    -- Porong (2 lokasi)
    ('a1000000-0000-4000-8000-000000000029', 'Info Banjir Sidoarjo (Admin)', -7.519500, 112.679900, 'Porong', 'Candipari', 'Desa Candipari (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Candipari, Kec. Porong. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000030', 'Info Banjir Sidoarjo (Admin)', -7.507500, 112.693400, 'Porong', 'Pesawahan', 'Desa Pesawahan (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Pesawahan, Kec. Porong. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),

    -- Candi (4 lokasi)
    ('a1000000-0000-4000-8000-000000000031', 'Info Banjir Sidoarjo (Admin)', -7.468600, 112.696700, 'Candi', 'Sumokali', 'Desa Sumokali (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Sumokali, Kec. Candi. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000032', 'Info Banjir Sidoarjo (Admin)', -7.474200, 112.684700, 'Candi', 'Durungbanjar', 'Desa Durungbanjar (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Durungbanjar, Kec. Candi. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000033', 'Info Banjir Sidoarjo (Admin)', -7.458200, 112.709100, 'Candi', 'Jambangan', 'Desa Jambangan (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Jambangan, Kec. Candi. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),
    ('a1000000-0000-4000-8000-000000000034', 'Info Banjir Sidoarjo (Admin)', -7.461400, 112.697200, 'Candi', 'Sepande', 'Desa Sepande (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Sepande, Kec. Candi (juga disebut berbatasan dengan Sidoarjo Kota). Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),

    -- Buduran (1 lokasi)
    ('a1000000-0000-4000-8000-000000000035', 'Info Banjir Sidoarjo (Admin)', -7.426100, 112.732800, 'Buduran', 'Sidomulyo', 'Desa Sidomulyo (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Sidomulyo, Kec. Buduran. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00'),

    -- Balongbendo (1 lokasi)
    ('a1000000-0000-4000-8000-000000000036', 'Info Banjir Sidoarjo (Admin)', -7.428600, 112.564400, 'Balongbendo', 'Seketi', 'Desa Seketi (pusat desa)', '30 – 60 cm (estimasi sedang)', 'banjir_sedang', 'hanya_motor_hati_hati', 'Laporan banjir intensitas sedang di wilayah Desa Seketi, Kec. Balongbendo. Titik koordinat mengacu pada perkiraan pusat desa.', NULL, 'terverifikasi', '2026-12-22T06:07:00+07:00', '2026-12-22T06:07:00+07:00')
ON CONFLICT (id) DO NOTHING;
