/**
 * Daftar Info Banjir Sidoarjo (intensitas sedang) yang diberikan langsung oleh pengguna.
 *
 * Catatan penting:
 * - Tidak ada data fiktif; ke-36 titik di bawah berasal dari daftar pengguna
 *   pada 22 Desember 2026 (Sepande tercatat 1 kali di wilayah administratifnya, Kec. Candi).
 * - Koordinat mengacu pada perkiraan pusat desa/kawasan masing-masing.
 * - Digunakan sebagai tampilan lokal saat Supabase belum dihubungkan.
 *   Untuk sinkronisasi database online, jalankan supabase/seed-info-banjir.sql.
 */
(function (PBS) {
  const REPORTED_AT = '2026-12-22T06:07:00+07:00';
  const REPORTER = 'Info Banjir Sidoarjo (Admin)';
  const WATER_EST = '30 – 60 cm (estimasi sedang)';

  const rawList = [
    // Tulangan (9)
    { id: 'a1000000-0000-4000-8000-000000000001', district: 'Tulangan', village: 'Grabagan', location_description: 'Desa Grabagan (pusat desa)', latitude: -7.4691, longitude: 112.6237 },
    { id: 'a1000000-0000-4000-8000-000000000002', district: 'Tulangan', village: 'Grogol', location_description: 'Desa Grogol (pusat desa)', latitude: -7.4614, longitude: 112.6250 },
    { id: 'a1000000-0000-4000-8000-000000000003', district: 'Tulangan', village: 'Tlasih', location_description: 'Desa Tlasih (pusat desa)', latitude: -7.4722, longitude: 112.6222 },
    { id: 'a1000000-0000-4000-8000-000000000004', district: 'Tulangan', village: 'Kemantren', location_description: 'Desa Kemantren (pusat desa)', latitude: -7.4653, longitude: 112.6514 },
    { id: 'a1000000-0000-4000-8000-000000000005', district: 'Tulangan', village: 'Kepunten', location_description: 'Desa Kepunten (pusat desa)', latitude: -7.4578, longitude: 112.6194 },
    { id: 'a1000000-0000-4000-8000-000000000006', district: 'Tulangan', village: 'Singopadu', location_description: 'Desa Singopadu (pusat desa)', latitude: -7.4733, longitude: 112.6409 },
    { id: 'a1000000-0000-4000-8000-000000000007', district: 'Tulangan', village: 'Kajeksan', location_description: 'Desa Kajeksan (pusat desa)', latitude: -7.4697, longitude: 112.6311 },
    { id: 'a1000000-0000-4000-8000-000000000008', district: 'Tulangan', village: 'Kepadangan', location_description: 'Desa Kepadangan (pusat desa)', latitude: -7.4808, longitude: 112.6432 },
    { id: 'a1000000-0000-4000-8000-000000000009', district: 'Tulangan', village: 'Kepuhkemiri', location_description: 'Desa Kepuhkemiri (pusat desa)', latitude: -7.4542, longitude: 112.6361 },

    // Krembung (1)
    { id: 'a1000000-0000-4000-8000-000000000010', district: 'Krembung', village: 'Rejeni', location_description: 'Desa Rejeni (pusat desa)', latitude: -7.5094, longitude: 112.6367 },

    // Prambon (3)
    { id: 'a1000000-0000-4000-8000-000000000011', district: 'Prambon', village: 'Jatialunalun', location_description: 'Desa Jati Alun-Alun (pusat desa)', latitude: -7.4678, longitude: 112.6125 },
    { id: 'a1000000-0000-4000-8000-000000000012', district: 'Prambon', village: 'Temu', location_description: 'Desa Temu (pusat desa)', latitude: -7.4464, longitude: 112.5731 },
    { id: 'a1000000-0000-4000-8000-000000000013', district: 'Prambon', village: 'Bendotretek', location_description: 'Desa Bendotretek (pusat desa)', latitude: -7.4431, longitude: 112.5619 },

    // Tanggulangin (2)
    { id: 'a1000000-0000-4000-8000-000000000014', district: 'Tanggulangin', village: 'Kalisampurno', location_description: 'Desa Kalisampurno (pusat desa)', latitude: -7.5108, longitude: 112.7239 },
    { id: 'a1000000-0000-4000-8000-000000000015', district: 'Tanggulangin', village: 'Kalitengah', location_description: 'Desa Kalitengah (pusat desa)', latitude: -7.5081, longitude: 112.7078 },

    // Wonoayu (2)
    { id: 'a1000000-0000-4000-8000-000000000016', district: 'Wonoayu', village: 'Sumberejo', location_description: 'Desa Sumberejo (pusat desa)', latitude: -7.4403, longitude: 112.6397 },
    { id: 'a1000000-0000-4000-8000-000000000017', district: 'Wonoayu', village: 'Wonokasihan', location_description: 'Desa Wonokasihan / Wonokasian (pusat desa)', latitude: -7.4306, longitude: 112.6289 },

    // Taman (3)
    { id: 'a1000000-0000-4000-8000-000000000018', district: 'Taman', village: 'Bringinbendo', location_description: 'Desa Bringinbendo (Bringin)', latitude: -7.3746, longitude: 112.6512, note: 'Dilaporkan sebagai Desa Bringin, Kec. Taman (Bringinbendo).' },
    { id: 'a1000000-0000-4000-8000-000000000019', district: 'Taman', village: 'Kramatjegu', location_description: 'Desa Kramat Jegu (pusat desa)', latitude: -7.3831, longitude: 112.6353 },
    { id: 'a1000000-0000-4000-8000-000000000020', district: 'Taman', village: 'Trosobo', location_description: 'Desa Trosobo (pusat desa)', latitude: -7.3750, longitude: 112.6369 },

    // Waru (6)
    { id: 'a1000000-0000-4000-8000-000000000021', district: 'Waru', village: 'Kepuhkiriman', location_description: 'Dusun Panjunan, Desa Kepuhkiriman', latitude: -7.3511, longitude: 112.7689, note: 'Dusun Panjunan berada di wilayah administratif Desa Kepuhkiriman, Kec. Waru.' },
    { id: 'a1000000-0000-4000-8000-000000000022', district: 'Waru', village: 'Tropodo', location_description: 'Wisma Tropodo, Desa Tropodo', latitude: -7.3558, longitude: 112.7588, note: 'Kawasan Perumahan Wisma Tropodo di Desa Tropodo, Kec. Waru.' },
    { id: 'a1000000-0000-4000-8000-000000000023', district: 'Waru', village: 'Tambaksawah', location_description: 'Desa Tambaksawah (pusat desa)', latitude: -7.3633, longitude: 112.7800 },
    { id: 'a1000000-0000-4000-8000-000000000024', district: 'Waru', village: 'Kepuhkiriman', location_description: 'Desa Kepuhkiriman (pusat desa)', latitude: -7.3530, longitude: 112.7660 },
    { id: 'a1000000-0000-4000-8000-000000000025', district: 'Waru', village: 'Tambaksumur', location_description: 'Desa Tambaksumur (pusat desa)', latitude: -7.3464, longitude: 112.7745 },
    { id: 'a1000000-0000-4000-8000-000000000026', district: 'Waru', village: 'Kedungrejo', location_description: 'Desa Kedungrejo (pusat desa)', latitude: -7.3514, longitude: 112.7347 },

    // Sidoarjo (1 unik — Sepande digabung ke Candi)
    { id: 'a1000000-0000-4000-8000-000000000027', district: 'Sidoarjo', village: 'Bulusidokare', location_description: 'Kelurahan Bulusidokare (pusat kelurahan)', latitude: -7.4603, longitude: 112.7242 },

    // Krian (1)
    { id: 'a1000000-0000-4000-8000-000000000028', district: 'Krian', village: 'Sidorejo', location_description: 'Desa Sidorejo (pusat desa)', latitude: -7.3783, longitude: 112.5761 },

    // Porong (2)
    { id: 'a1000000-0000-4000-8000-000000000029', district: 'Porong', village: 'Candipari', location_description: 'Desa Candipari (pusat desa)', latitude: -7.5195, longitude: 112.6799 },
    { id: 'a1000000-0000-4000-8000-000000000030', district: 'Porong', village: 'Pesawahan', location_description: 'Desa Pesawahan (pusat desa)', latitude: -7.5075, longitude: 112.6934 },

    // Candi (4)
    { id: 'a1000000-0000-4000-8000-000000000031', district: 'Candi', village: 'Sumokali', location_description: 'Desa Sumokali (pusat desa)', latitude: -7.4686, longitude: 112.6967 },
    { id: 'a1000000-0000-4000-8000-000000000032', district: 'Candi', village: 'Durungbanjar', location_description: 'Desa Durungbanjar (pusat desa)', latitude: -7.4742, longitude: 112.6847 },
    { id: 'a1000000-0000-4000-8000-000000000033', district: 'Candi', village: 'Jambangan', location_description: 'Desa Jambangan (pusat desa)', latitude: -7.4582, longitude: 112.7091 },
    { id: 'a1000000-0000-4000-8000-000000000034', district: 'Candi', village: 'Sepande', location_description: 'Desa Sepande (pusat desa)', latitude: -7.4614, longitude: 112.6972, note: 'Secara administratif Desa Sepande berada di Kec. Candi (berbatasan dengan Kec. Sidoarjo Kota).' },

    // Buduran (1)
    { id: 'a1000000-0000-4000-8000-000000000035', district: 'Buduran', village: 'Sidomulyo', location_description: 'Desa Sidomulyo (pusat desa)', latitude: -7.4261, longitude: 112.7328 },

    // Balongbendo (1)
    { id: 'a1000000-0000-4000-8000-000000000036', district: 'Balongbendo', village: 'Seketi', location_description: 'Desa Seketi (pusat desa)', latitude: -7.4286, longitude: 112.5644 },
  ];

  PBS.INITIAL_FLOOD_REPORTS = rawList.map((item) => ({
    id: item.id,
    reporter_name: REPORTER,
    latitude: item.latitude,
    longitude: item.longitude,
    district: item.district,
    village: item.village,
    location_description: item.location_description,
    water_level: WATER_EST,
    flood_status: 'banjir_sedang',
    road_condition: 'hanya_motor_hati_hati',
    description:
      item.note
        ? `Laporan banjir intensitas sedang di ${item.location_description}, Kec. ${item.district}. ${item.note} Titik koordinat mengacu pada perkiraan pusat desa/kawasan.`
        : `Laporan banjir intensitas sedang di wilayah ${item.village}, Kec. ${item.district}. Titik koordinat mengacu pada perkiraan pusat desa — gunakan tombol "PERBARUI KONDISI BANJIR" untuk pembaruan lapangan.`,
    photo_url: null,
    verification_status: 'terverifikasi',
    created_at: REPORTED_AT,
    updated_at: REPORTED_AT,
  }));
})((window.PBS = window.PBS || {}));
