# PANTAU BANJIR SIDOARJO

Website peta interaktif berbasis titik lokasi (**point-based mapping**) untuk memantau kejadian banjir dan laporan warga di Kabupaten Sidoarjo, menggunakan **Leaflet.js**, **OpenStreetMap**, dan **Supabase**.

## Fitur Utama

1. **Peta Interaktif Berbasis Titik Lokasi (Point-Based Mapping)**
   - Peta geografis asli Kabupaten Sidoarjo (Leaflet.js + OpenStreetMap), tanpa polygon pewarnaan wilayah atau ilustrasi statis.
   - Zoom, geser peta, marker clustering otomatis, dan pencarian kecamatan (18), desa/kelurahan (348), maupun nama lokasi laporan.
2. **Sistem Warna Marker**
   - **Merah** (`#DC2626`): Banjir tinggi
   - **Oranye** (`#EA580C`): Banjir sedang
   - **Kuning** (`#EAB308`): Genangan ringan
   - **Hijau** (`#16A34A`): Banjir sudah surut
   - **Abu-abu** (`#64748B`): Informasi belum terverifikasi
   - Titik tanpa pembaruan melebihi batas waktu (default `6 jam`) diberi penanda **Informasi lama**, tidak dihapus otomatis, dan tidak diasumsikan surut.
3. **Panel Detail & Bottom Sheet Responsif**
   - Desktop: panel informasi muncul di sisi kanan saat marker diklik.
   - Mobile: bottom sheet yang dapat diperluas atau digeser untuk menutup.
   - Menampilkan foto (dengan lightbox), ketinggian air, kondisi banjir, akses jalan, waktu laporan, status verifikasi, koordinat GPS, serta riwayat pembaruan lengkap.
4. **Formulir Laporan Banjir (`+ LAPORKAN BANJIR`)**
   - Pilih lokasi langsung melalui peta (pin dapat digeser) atau gunakan GPS perangkat dengan izin pengguna.
   - Pilihan 18 kecamatan & desa/kelurahan Kabupaten Sidoarjo, ketinggian air, kondisi banjir, kondisi akses jalan, deskripsi situasi, nama pelapor (opsional), dan unggah foto dengan kompresi otomatis di browser.
5. **Pembaruan Kondisi & Riwayat (`PERBARUI KONDISI BANJIR`)**
   - 6 pilihan pembaruan: Air semakin tinggi, Air mulai surut, Kondisi masih sama, Banjir sudah surut, Jalan mulai bisa dilalui, dan Jalan tidak bisa dilalui.
   - Disimpan ke tabel `report_updates`; trigger PostgreSQL memperbarui status terbaru dan waktu `updated_at` pada tabel `reports` secara aman tanpa memberi izin `UPDATE` langsung ke pengguna anonim.
   - Terhubung ke **Supabase Realtime** sehingga marker dan panel berubah otomatis tanpa memuat ulang halaman.
6. **Halaman Admin Tersembunyi (`admin.html` / `/admin`)**
   - Tidak ditampilkan di navigasi publik.
   - Dilindungi **Supabase Auth** dan tabel whitelist `public.admin_users`.
   - Mendukung verifikasi laporan, penolakan laporan palsu/tidak valid, edit detail, penghapusan laporan & foto, serta pemeriksaan riwayat pembaruan.

> Tidak ada data banjir fiktif yang dimasukkan. Saat belum ada laporan masyarakat, peta menampilkan pesan **"Belum ada laporan banjir pada wilayah ini"**.

---

## Struktur Proyek

```text
pantau-banjir-sidoarjo/
├── index.html                  # Halaman peta publik
├── admin.html                  # Halaman admin tersembunyi (noindex)
├── css/
│   ├── styles.css              # Design system & gaya peta publik
│   └── admin.css               # Gaya panel admin
├── js/
│   ├── config.js               # Kredensial Supabase & batas waktu informasi lama
│   ├── constants.js            # Status banjir, warna marker, formatter & sanitasi
│   ├── sidoarjo-data.js        # 18 kecamatan + daftar desa/kelurahan Kabupaten Sidoarjo
│   ├── supabase-client.js      # Inisialisasi client Supabase
│   ├── services/
│   │   ├── reports-service.js  # Query, insert, kompresi/upload foto, realtime publik
│   │   └── admin-service.js    # Auth, whitelist admin, kelola laporan & riwayat
│   ├── ui/
│   │   ├── map-controller.js   # Leaflet, OSM, clustering, pick mode, GPS
│   │   ├── detail-panel.js     # Side panel desktop / bottom sheet mobile
│   │   ├── report-modal.js     # Modal "+ LAPORKAN BANJIR"
│   │   ├── update-modal.js     # Modal "PERBARUI KONDISI BANJIR"
│   │   └── toast.js            # Notifikasi toast
│   ├── app.js                  # Orkestrator halaman publik
│   └── admin.js                # Orkestrator halaman admin
├── supabase/
│   └── schema.sql              # Skema tabel, trigger, Storage bucket, Realtime & RLS
├── package.json                # Skrip opsional menjalankan server statis lokal
└── vercel.json                 # Rewrite /admin -> /admin.html & header keamanan
```

---

## Panduan Setup Supabase (Wajib)

### 1. Buat Proyek Supabase
Buat proyek baru di [supabase.com](https://supabase.com/).

### 2. Jalankan SQL Schema & RLS
1. Buka **SQL Editor** di Dashboard Supabase.
2. Buat query baru, salin seluruh isi file [`supabase/schema.sql`](supabase/schema.sql), lalu klik **Run**.
3. Skrip ini otomatis membuat:
   - Tabel `public.admin_users`, `public.reports`, dan `public.report_updates`
   - Constraint validasi koordinat Sidoarjo, enum status, serta indeks pencarian
   - Trigger `trg_apply_report_update` agar setiap pembaruan warga langsung memperbarui status terbaru di `reports` secara aman
   - Kebijakan **Row Level Security (RLS)** ketat
   - Bucket Storage publik **`flood-photos`** (maks. 5 MB, JPG/PNG/WebP) dengan pembatasan upload & delete
   - Aktivasi **Supabase Realtime** untuk tabel `reports` dan `report_updates`

### 3. Buat Akun Admin
1. Buka **Authentication → Users → Add user → Create new user**.
2. Masukkan email dan kata sandi kuat untuk admin.
3. Salin **User UID** yang baru dibuat, lalu jalankan query berikut di SQL Editor:

```sql
INSERT INTO public.admin_users (user_id, email)
VALUES ('PASTE-USER-UID-DI-SINI', 'email-admin@domain-anda.id');
```

> Disarankan menonaktifkan *Confirm email* hanya jika perlu atau langsung centang *Auto Confirm User* saat membuat admin. Anda juga dapat mematikan *Allow new users to sign up* di **Authentication → Providers → Email** agar tidak ada registrasi publik yang tidak diinginkan.

### 4. Isi Kredensial pada `js/config.js`
1. Buka **Project Settings → API** di Dashboard Supabase.
2. Salin **Project URL** dan **anon public key** (jangan gunakan `service_role` key!).
3. Isi ke file [`js/config.js`](js/config.js):

```js
SUPABASE_URL: 'https://xxxxxxxxxxxx.supabase.co',
SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
```

Opsional: Anda dapat menyesuaikan `STALE_THRESHOLD_HOURS` (default `6` jam) pada file yang sama.

---

## Menjalankan Secara Lokal

Proyek ini **tidak memerlukan proses build maupun server wajib**:
- **Cara tercepat:** klik dua kali file `index.html` langsung dari Windows File Explorer (skrip telah menggunakan script klasik tanpa CORS `type="module"` sehingga peta Leaflet & OpenStreetMap langsung tampil).
- **Lewat server lokal (opsional, disarankan saat uji GPS):**
  - `npm run dev` (atau `npx serve -l 5173 .`)
  - `python -m http.server 5173`
  - VS Code: klik kanan `index.html` → *Open with Live Server*

Kemudian buka:
- Peta publik: `http://localhost:5173/` (atau langsung `index.html`)
- Halaman admin (tersembunyi dari navigasi publik): `http://localhost:5173/admin.html` (atau `/admin` di Vercel/host yang mendukung `vercel.json`)

### Memasukkan Daftar Info Banjir ke Supabase

Setelah menjalankan `supabase/schema.sql`, jalankan juga [`supabase/seed-info-banjir.sql`](supabase/seed-info-banjir.sql) di SQL Editor Supabase agar 36 titik info banjir intensitas sedang yang telah diberikan ikut tersimpan di database online.

## Catatan Keamanan

- Pengguna anonim **tidak dapat** mengubah (`UPDATE`) atau menghapus (`DELETE`) baris laporan orang lain secara langsung di tabel `reports` maupun `report_updates`.
- Laporan baru dari masyarakat selalu dipaksa berstatus `belum_diverifikasi` oleh RLS (`WITH CHECK`).
- Perubahan status marker akibat pembaruan warga dilakukan melalui trigger PostgreSQL `SECURITY DEFINER` yang tervalidasi.
- Seluruh output teks pengguna di-escape (`escapeHtml`) dan URL foto diverifikasi protokolnya (`http:`/`https:`).
- Untuk deployment produksi, selalu gunakan **HTTPS** agar fitur GPS (`navigator.geolocation`) berjalan di semua browser mobile.
