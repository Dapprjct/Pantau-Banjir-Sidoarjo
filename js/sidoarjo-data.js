/**
 * Data administratif Kabupaten Sidoarjo (18 kecamatan beserta koordinat pusat
 * kecamatan dan daftar desa/kelurahan).
 */
(function (PBS) {
  const SIDOARJO_DISTRICTS = [
    {
      name: 'Balongbendo',
      lat: -7.4294,
      lng: 112.5281,
      villages: [
        'Bakalan Wringinpitu', 'Bakung Pringgodani', 'Bakung Temenggungan', 'Balongbendo',
        'Bogem Pinggir', 'Gagang Kepuhsari', 'Jabaran', 'Jeruk Legi', 'Kedung Sukodani',
        'Kemangsen', 'Penambangan', 'Seduri', 'Seketi', 'Singkalan', 'Sumokembangsri',
        'Suwaluh', 'Waruberon', 'Watesari', 'Wonokarang', 'Wonokupang',
      ],
    },
    {
      name: 'Buduran',
      lat: -7.4192,
      lng: 112.7294,
      villages: [
        'Banjarkemantren', 'Banjarsari', 'Buduran', 'Damarsi', 'Dukuhtengah', 'Entalsewu',
        'Pagerwojo', 'Prasung', 'Sawohan', 'Sidokepung', 'Sidokerto', 'Sidomulyo',
        'Siwalanpanji', 'Sukorejo', 'Wadungasih',
      ],
    },
    {
      name: 'Candi',
      lat: -7.4722,
      lng: 112.7169,
      villages: [
        'Balongdowo', 'Balonggabus', 'Bligo', 'Candi', 'Durungbanjar', 'Durungbedug',
        'Gelam', 'Jambangan', 'Kalipecabean', 'Karangtanjung', 'Kebunsari', 'Kedung Peluk',
        'Kedungkendo', 'Kendalpecabean', 'Klurak', 'Larangan', 'Ngampelsari', 'Sepande',
        'Sidodadi', 'Sugih Waras', 'Sumokali', 'Sumorame', 'Tenggulunan', 'Wedoro Klurak',
      ],
    },
    {
      name: 'Gedangan',
      lat: -7.3753,
      lng: 112.7381,
      villages: [
        'Bangah', 'Ganting', 'Gedangan', 'Gemurung', 'Karangbong', 'Keboananom',
        'Keboansikep', 'Ketajen', 'Kragan', 'Punggul', 'Sawotratap', 'Semambung',
        'Sruni', 'Tebel', 'Wedi',
      ],
    },
    {
      name: 'Jabon',
      lat: -7.5381,
      lng: 112.7719,
      villages: [
        'Balongtani', 'Besuki', 'Dukuhsari', 'Jemirahan', 'Keboguyang', 'Kedungcangkring',
        'Kedungpandan', 'Kedungrejo', 'Kupang', 'Panggreh', 'Pejarakan', 'Permisan',
        'Semambung', 'Tambak Kalisogo', 'Trompoasri',
      ],
    },
    {
      name: 'Krembung',
      lat: -7.5181,
      lng: 112.6219,
      villages: [
        'Balonggarut', 'Cangkring', 'Gading', 'Jenggot', 'Kandangan', 'Kedungrawan',
        'Kedungsumur', 'Keper', 'Keret', 'Krembung', 'Lemujut', 'Mojoruntut', 'Ploso',
        'Rejeni', 'Tambakrejo', 'Tanjekwagir', 'Wangkal', 'Waung', 'Wonomlati',
      ],
    },
    {
      name: 'Krian',
      lat: -7.4042,
      lng: 112.5833,
      villages: [
        'Barengkrajan', 'Gamping', 'Jatikalang', 'Jerukgamping', 'Junwangi', 'Katerungan',
        'Keboharan', 'Kemasan (Kel.)', 'Kraton', 'Krian (Kel.)', 'Ponokawan', 'Sedenganmijen',
        'Sidomojo', 'Sidomulyo', 'Sidorejo', 'Tambak Kemerakan (Kel.)', 'Tempel', 'Terik',
        'Terungkulon', 'Terungwetan', 'Tropodo', 'Watugolong',
      ],
    },
    {
      name: 'Porong',
      lat: -7.5186,
      lng: 112.7053,
      villages: [
        'Candipari', 'Gedang (Kel.)', 'Glagaharum', 'Juwetkenongo (Kel.)', 'Kebakalan',
        'Kebonagung', 'Kedungboto', 'Kedungsolo', 'Kesambi', 'Lajuk', 'Pamotan',
        'Pesawahan', 'Plumbon', 'Porong (Kel.)', 'Wunut',
      ],
    },
    {
      name: 'Prambon',
      lat: -7.4831,
      lng: 112.5642,
      villages: [
        'Bendotretek', 'Bulang', 'Cangkringturi', 'Gampang', 'Gedangrowo', 'Jatialunalun',
        'Jatikalang', 'Jedongcangkring', 'Kajartengguli', 'Kedungkembar', 'Kedungsugo',
        'Kedungwonokerto', 'Pejangkungan', 'Prambon', 'Simogirang', 'Simpang', 'Temu',
        'Watutulis', 'Wirobiting', 'Wonoplintahan',
      ],
    },
    {
      name: 'Sedati',
      lat: -7.3875,
      lng: 112.7781,
      villages: [
        'Banjarkemuning', 'Betro', 'Buncitan', 'Cemandi', 'Gisikcemandi', 'Kalanganyar',
        'Kwangsan', 'Pabean', 'Pepe', 'Pranti', 'Pulungan', 'Sedatiagung', 'Sedatigede',
        'Segorotambak', 'Semampir', 'Tambakcemandi',
      ],
    },
    {
      name: 'Sidoarjo',
      lat: -7.4461,
      lng: 112.7178,
      villages: [
        'Banjarbendo', 'Bluru Kidul', 'Bulusidokare (Kel.)', 'Celep (Kel.)',
        'Cemengbakalan', 'Cemengkalang (Kel.)', 'Gebang (Kel.)', 'Jati', 'Kemiri', 'Lebo',
        'Lemahputro (Kel.)', 'Magersari (Kel.)', 'Pekauman (Kel.)', 'Pucang (Kel.)',
        'Pucanganom (Kel.)', 'Rangkah Kidul', 'Sarirogo', 'Sekardangan (Kel.)',
        'Sidokare (Kel.)', 'Sidoklumpuk (Kel.)', 'Sidokumpul (Kel.)', 'Suko', 'Sumput',
        'Urangagung (Kel.)',
      ],
    },
    {
      name: 'Sukodono',
      lat: -7.3969,
      lng: 112.6775,
      villages: [
        'Anggaswangi', 'Bangsri', 'Cangkringsari', 'Jogosatru', 'Jumputrejo', 'Kebonagung',
        'Keloposepuluh', 'Masangankulon', 'Masanganwetan', 'Ngaresrejo', 'Pademonegoro',
        'Panjunan', 'Pekarungan', 'Plumbungan', 'Sambungrejo', 'Suko', 'Sukodono', 'Suruh',
        'Wilayut',
      ],
    },
    {
      name: 'Taman',
      lat: -7.3486,
      lng: 112.6961,
      villages: [
        'Bebekan (Kel.)', 'Bohar', 'Bringinbendo', 'Geluran (Kel.)', 'Gilang', 'Jemundo',
        'Kalijaten (Kel.)', 'Kedungturi', 'Ketegan (Kel.)', 'Kletek', 'Kramatjegu',
        'Krembangan', 'Ngelom (Kel.)', 'Pertapan Maduretno', 'Sadang', 'Sambibulu',
        'Sepanjang (Kel.)', 'Sidodadi', 'Taman (Kel.)', 'Tanjungsari', 'Tawangsari',
        'Trosobo', 'Wage', 'Wonocolo (Kel.)',
      ],
    },
    {
      name: 'Tanggulangin',
      lat: -7.5019,
      lng: 112.7194,
      villages: [
        'Banjarasri', 'Banjarpanji', 'Boro', 'Ganggang Panjang', 'Gempolsari', 'Kalidawir',
        'Kalisampurno', 'Kalitengah', 'Kedensari', 'Kedungbanteng', 'Ketapang', 'Ketegan',
        'Kludan', 'Ngaban', 'Penatarsewu', 'Putat', 'Randegan', 'Sentul',
      ],
    },
    {
      name: 'Tarik',
      lat: -7.4331,
      lng: 112.4761,
      villages: [
        'Balongmacekan', 'Banjarwungu', 'Gampingrowo', 'Gempolklutuk', 'Janti', 'Kalimati',
        'Kedinding', 'Kedungbocok', 'Kemuning', 'Kendalsewu', 'Klantingsari',
        'Kramattemenggung', 'Mergobener', 'Mergosari', 'Mindugading', 'Mliriprowo', 'Sebani',
        'Segodobancang', 'Singogalih', 'Tarik',
      ],
    },
    {
      name: 'Tulangan',
      lat: -7.4831,
      lng: 112.6653,
      villages: [
        'Gelang', 'Grabangan', 'Grinting', 'Grogol', 'Janti', 'Jiken', 'Kajeksan',
        'Kebaran', 'Kedondong', 'Kemantren', 'Kenongo', 'Kepadangan', 'Kepatihan',
        'Kepuhkemiri', 'Kepunten', 'Medalem', 'Modong', 'Pangkemiri', 'Singopadu',
        'Sudimoro', 'Tlasih', 'Tulangan',
      ],
    },
    {
      name: 'Waru',
      lat: -7.3325,
      lng: 112.7297,
      villages: [
        'Berbek', 'Bungurasih', 'Janti', 'Kedungrejo', 'Kepuhkiriman', 'Kureksari',
        'Medaeng', 'Ngingas', 'Pepelegi', 'Tambakoso', 'Tambakrejo', 'Tambaksawah',
        'Tambaksumur', 'Tropodo', 'Wadungasri', 'Waru', 'Wedoro',
      ],
    },
    {
      name: 'Wonoayu',
      lat: -7.4303,
      lng: 112.6203,
      villages: [
        'Becirongengor', 'Candinegoro', 'Jimbarankulon', 'Jimbaranwetan', 'Karangpuri',
        'Ketimang', 'Lambangan', 'Mojorangagung', 'Mulyodadi', 'Pagerngumbuk', 'Pilang',
        'Plaosan', 'Ploso', 'Popoh', 'Sawocangkring', 'Semambung', 'Simoanginangin',
        'Simoketawang', 'Sumberejo', 'Tanggul', 'Wonoayu', 'Wonokalang', 'Wonokasihan',
      ],
    },
  ];

  function cleanVillageName(name) {
    return String(name || '').replace(/\s*\(Kel\.\)\s*$/i, '').trim();
  }

  function findDistrictByName(name) {
    const needle = String(name || '').trim().toLowerCase();
    return SIDOARJO_DISTRICTS.find((d) => d.name.toLowerCase() === needle) || null;
  }

  const ALL_VILLAGES_INDEX = [];
  SIDOARJO_DISTRICTS.forEach((d) => {
    d.villages.forEach((v) => {
      ALL_VILLAGES_INDEX.push({
        village: cleanVillageName(v),
        displayVillage: v,
        district: d.name,
        lat: d.lat,
        lng: d.lng,
      });
    });
  });

  PBS.SIDOARJO_DISTRICTS = SIDOARJO_DISTRICTS;
  PBS.cleanVillageName = cleanVillageName;
  PBS.findDistrictByName = findDistrictByName;
  PBS.ALL_VILLAGES_INDEX = ALL_VILLAGES_INDEX;
})((window.PBS = window.PBS || {}));
