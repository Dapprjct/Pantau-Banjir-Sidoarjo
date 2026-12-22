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

  function normalizeAdminKey(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/\b(kecamatan|kec\.?|desa|kelurahan|kel\.?|kabupaten|kab\.?|dusun|dsn\.?)\b/gi, ' ')
      .replace(/[^a-z0-9]/g, '')
      .trim();
  }

  function findNearestDistrict(lat, lng) {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    let best = null;
    let bestDistSq = Infinity;
    for (const d of SIDOARJO_DISTRICTS) {
      const dLat = d.lat - lat;
      const dLng = d.lng - lng;
      const distSq = dLat * dLat + dLng * dLng;
      if (distSq < bestDistSq) {
        bestDistSq = distSq;
        best = d;
      }
    }
    return best;
  }

  function matchSidoarjoArea(districtCandidates, villageCandidates) {
    const distList = (districtCandidates || []).filter(Boolean);
    const villList = (villageCandidates || []).filter(Boolean);

    let matchedDistrict = null;
    for (const raw of distList) {
      const key = normalizeAdminKey(raw);
      if (!key) continue;
      const exact = SIDOARJO_DISTRICTS.find((d) => normalizeAdminKey(d.name) === key);
      if (exact) {
        matchedDistrict = exact;
        break;
      }
      const partial = SIDOARJO_DISTRICTS.find((d) => {
        const dk = normalizeAdminKey(d.name);
        return key.includes(dk) || dk.includes(key);
      });
      if (partial) {
        matchedDistrict = partial;
        break;
      }
    }

    let matchedVillage = null;
    let isCustomVillage = false;

    const findVillageInDistrict = (dist, rawCandidates) => {
      for (const raw of rawCandidates) {
        const key = normalizeAdminKey(raw);
        if (!key) continue;
        for (const v of dist.villages) {
          const cleaned = cleanVillageName(v);
          const vk = normalizeAdminKey(cleaned);
          if (vk === key) return cleaned;
        }
        for (const v of dist.villages) {
          const cleaned = cleanVillageName(v);
          const vk = normalizeAdminKey(cleaned);
          if (vk.length >= 4 && (key.includes(vk) || vk.includes(key))) return cleaned;
        }
      }
      return null;
    };

    if (matchedDistrict) {
      matchedVillage = findVillageInDistrict(matchedDistrict, villList);
    }

    // Jika kecamatan belum ketemu, cari berdasarkan nama desa di seluruh Sidoarjo
    if (!matchedDistrict && villList.length > 0) {
      for (const raw of villList) {
        const key = normalizeAdminKey(raw);
        if (!key) continue;
        const found = ALL_VILLAGES_INDEX.find((item) => normalizeAdminKey(item.village) === key);
        if (found) {
          matchedDistrict = findDistrictByName(found.district);
          matchedVillage = found.village;
          break;
        }
      }
    }

    // Jika desa terdeteksi dari geocoder tapi tidak ada persis di daftar dropdown
    if (matchedDistrict && !matchedVillage && villList.length > 0) {
      const cleanedRaw = String(villList[0])
        .replace(/^\s*(desa|kelurahan|kel\.?|dusun)\s+/i, '')
        .trim();
      if (cleanedRaw && normalizeAdminKey(cleanedRaw) !== normalizeAdminKey(matchedDistrict.name)) {
        matchedVillage = cleanedRaw;
        isCustomVillage = true;
      }
    }

    return {
      district: matchedDistrict ? matchedDistrict.name : '',
      village: matchedVillage || '',
      isCustomVillage,
    };
  }

  async function fetchJsonWithTimeout(url, timeoutMs) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? window.setTimeout(() => controller.abort(), timeoutMs || 6000) : null;
    try {
      const res = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: controller ? controller.signal : undefined,
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    } finally {
      if (timer) window.clearTimeout(timer);
    }
  }

  async function reverseGeocodeSidoarjo(lat, lng) {
    const districtCandidates = [];
    const villageCandidates = [];
    let roadHint = '';

    // 1. Primary: OpenStreetMap Nominatim
    const nomUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      lat
    )}&lon=${encodeURIComponent(lng)}&zoom=16&addressdetails=1&accept-language=id`;
    const nom = await fetchJsonWithTimeout(nomUrl, 6000);
    if (nom && nom.address) {
      const a = nom.address;
      [a.village, a.suburb, a.quarter, a.neighbourhood, a.hamlet, a.residential].forEach((v) => {
        if (v) villageCandidates.push(v);
      });
      [a.city_district, a.municipality, a.district, a.suburb, a.town, a.county].forEach((d) => {
        if (d) districtCandidates.push(d);
      });
      roadHint = a.road || a.pedestrian || a.amenity || a.building || '';
    }

    let matched = matchSidoarjoArea(districtCandidates, villageCandidates);

    // 2. Backup: BigDataCloud free client-side reverse geocoder
    if (!matched.district || !matched.village) {
      const bdcUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
        lat
      )}&longitude=${encodeURIComponent(lng)}&localityLanguage=id`;
      const bdc = await fetchJsonWithTimeout(bdcUrl, 6000);
      if (bdc) {
        const admins = Array.isArray(bdc.localityInfo?.administrative)
          ? bdc.localityInfo.administrative
          : [];
        admins.forEach((item) => {
          if (!item || !item.name) return;
          if (item.adminLevel === 7 || item.adminLevel === 8) {
            villageCandidates.push(item.name);
          } else if (item.adminLevel === 6) {
            districtCandidates.push(item.name);
          }
        });
        if (bdc.locality) {
          villageCandidates.push(bdc.locality);
          districtCandidates.push(bdc.locality);
        }
        matched = matchSidoarjoArea(districtCandidates, villageCandidates);
      }
    }

    // 3. Fallback lokal terdekat jika koneksi geocoder gagal
    if (!matched.district) {
      const nearest = findNearestDistrict(lat, lng);
      if (nearest) {
        matched.district = nearest.name;
      }
    }

    return {
      district: matched.district,
      village: matched.village,
      isCustomVillage: matched.isCustomVillage,
      roadHint: String(roadHint || '').trim(),
    };
  }

  PBS.SIDOARJO_DISTRICTS = SIDOARJO_DISTRICTS;
  PBS.cleanVillageName = cleanVillageName;
  PBS.findDistrictByName = findDistrictByName;
  PBS.findNearestDistrict = findNearestDistrict;
  PBS.matchSidoarjoArea = matchSidoarjoArea;
  PBS.reverseGeocodeSidoarjo = reverseGeocodeSidoarjo;
  PBS.ALL_VILLAGES_INDEX = ALL_VILLAGES_INDEX;
})((window.PBS = window.PBS || {}));
