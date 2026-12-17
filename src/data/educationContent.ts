export interface PillarTableRow {
  pilar: string;
  prinsipUtama: string;
  komponenDiaCare: string;
  batasan: string;
  targetTab: 'edukasi' | 'pemantauan' | 'luka-ai';
  targetSubTab?: string;
}

export const FIVE_PILLARS_MATRIX: PillarTableRow[] = [
  {
    pilar: 'Edukasi',
    prinsipUtama:
      'Pemahaman penyakit, faktor risiko, gejala, komplikasi, dan pengelolaan mandiri; diberikan berkelanjutan dan terstruktur.',
    komponenDiaCare: 'Edukasi inti, kuis edukasi, skrining risiko',
    batasan: 'Pelengkap edukasi tatap muka oleh perawat',
    targetTab: 'edukasi',
    targetSubTab: 'skrining',
  },
  {
    pilar: 'Terapi nutrisi',
    prinsipUtama: 'Pengaturan jenis, jumlah, dan jadwal makan yang bersifat individual.',
    komponenDiaCare: 'Materi diet (Diet 3J & Panduan Porsi)',
    batasan: 'Tidak menggantikan konsultasi ahli gizi',
    targetTab: 'pemantauan',
    targetSubTab: 'diet',
  },
  {
    pilar: 'Latihan fisik',
    prinsipUtama:
      'Aktivitas teratur (jalan kaki, bersepeda, senam) sesuai usia, kemampuan, dan komplikasi: perhatian pada keamanan kaki.',
    komponenDiaCare: 'Materi aktivitas fisik & Senam Kaki DM (di Edukasi Inti)',
    batasan: 'Intensitas disesuaikan kondisi klinis pasien',
    targetTab: 'edukasi',
    targetSubTab: 'materi:senam-kaki-dm',
  },
  {
    pilar: 'Terapi farmakologi',
    prinsipUtama: 'Kepatuhan jenis, dosis, dan waktu minum obat atau suntik insulin sesuai resep medis.',
    komponenDiaCare: 'Materi aturan obat & pengingat jadwal obat harian',
    batasan: 'Tidak menentukan atau mengubah dosis dokter',
    targetTab: 'pemantauan',
    targetSubTab: 'medication',
  },
  {
    pilar: 'Pemantauan mandiri & perawatan kaki',
    prinsipUtama:
      'Pemantauan gula darah, berat badan (IMT), pemeriksaan kaki harian, serta pengamatan kondisi luka.',
    komponenDiaCare: 'Catatan gula darah, cek IMT, panduan kaki & analisis foto luka AI',
    batasan: 'Bukan pengganti pemeriksaan atau diagnosis dokter',
    targetTab: 'luka-ai',
    targetSubTab: 'ai-analysis',
  },
];

export interface EducationSection {
  heading: string;
  body: string[];
  bullets?: string[];
}

export interface EducationModule {
  id: string;
  code: string;
  pillarLabel: string;
  limitationNote?: string;
  title: string;
  subtitle: string;
  image?: string;
  imageAlt?: string;
  intro: string;
  sections: EducationSection[];
  keyPoints: string[];
  summary: string;
  references: string[];
}

export const EDUCATION_MODULES: EducationModule[] = [
  {
    id: 'mengenal-dm',
    code: 'A',
    pillarLabel: 'Pilar 1 · Edukasi',
    limitationNote: 'Pelengkap edukasi tatap muka oleh perawat.',
    title: 'Mengenal Penyakit Gula (Diabetes Melitus)',
    subtitle: 'Pengertian sederhana, jenis, faktor risiko, gejala, dan cara pemeriksaannya',
    image: '/src/assets/images/hero_diacare_care_1797403814165.jpg',
    imageAlt: 'Tenaga kesehatan mendampingi pasien diabetes memahami panduan pengelolaan mandiri',
    intro:
      'Penyakit gula atau Diabetes Melitus adalah kondisi ketika kadar gula di dalam darah terlalu tinggi secara terus-menerus. Hal ini terjadi karena tubuh kekurangan zat pengatur gula (hormon insulin) atau zat tersebut tidak dapat bekerja dengan baik.',
    sections: [
      {
        heading: 'Jenis-Jenis Diabetes yang Sering Ditemui',
        body: [
          'Memahami jenis diabetes membantu Anda dan keluarga menjalani perawatan yang tepat bersama dokter dan perawat.',
        ],
        bullets: [
          'Diabetes Tipe 1: Tubuh hampir tidak membuat hormon insulin, sehingga penderitanya memerlukan suntikan insulin rutin.',
          'Diabetes Tipe 2: Jenis paling sering pada orang dewasa. Tubuh masih menghasilkan insulin, tetapi sel tubuh kurang peka memakainya.',
          'Diabetes Gestasional (saat Hamil): Kenaikan gula darah yang pertama kali terdeteksi selama masa kehamilan.',
          'Prediabetes: Kadar gula darah sedikit di atas normal, namun masih sangat dapat dicegah agar tidak berlanjut menjadi diabetes.',
        ],
      },
      {
        heading: 'Faktor Risiko dan Gejala yang Perlu Diwaspadai',
        body: [
          'Faktor risiko diabetes meliputi riwayat keluarga dengan diabetes, berat badan berlebih, kurang gerak fisik, usia di atas 45 tahun, dan tekanan darah tinggi.',
        ],
        bullets: [
          'Sering merasa sangat haus dan mulut terasa kering.',
          'Sering buang air kecil, terutama terbangun beberapa kali di malam hari.',
          'Mudah merasa lapar meskipun baru saja makan.',
          'Berat badan turun tanpa alasan jelas, badan terasa lemas, penglihatan agak kabur, atau luka kecil lambat sembuh.',
        ],
      },
    ],
    keyPoints: [
      'Diabetes dapat dikendalikan dengan disiplin 5 pilar: edukasi, terapi nutrisi, latihan fisik, obat teratur, dan pemantauan mandiri.',
      'Lakukan skrining risiko secara berkala dan diskusikan hasilnya saat tatap muka dengan perawat atau dokter.',
    ],
    summary:
      'Diabetes terjadi ketika gula menumpuk di aliran darah. Mengenali gejala, faktor risiko, dan pengelolaan mandiri membantu mencegah komplikasi.',
    references: [
      'PERKENI (2021). Pedoman Pengelolaan dan Pencegahan Diabetes Melitus Tipe 2 Dewasa di Indonesia.',
      'Kementerian Kesehatan RI (2023). Buku Pedoman Pengendalian Diabetes Melitus.',
    ],
  },
  {
    id: 'pemantauan-gula',
    code: 'B',
    pillarLabel: 'Pilar 5 · Pemantauan Mandiri',
    limitationNote: 'Target angka gula darah ditetapkan oleh dokter sesuai kondisi tiap pasien.',
    title: 'Cek Gula Darah & Target Harian',
    subtitle: 'Kapan waktu pengukuran yang tepat dan bagaimana membaca tren harian',
    intro:
      'Memeriksa gula darah mandiri membantu Anda mengetahui pengaruh makanan, aktivitas fisik, dan obat terhadap tubuh setiap hari.',
    sections: [
      {
        heading: 'Waktu Pemeriksaan yang Dianjurkan',
        body: [
          'Catat angka gula darah beserta waktu pengukurannya agar dokter atau perawat mudah mengevaluasi pola harian Anda:',
        ],
        bullets: [
          'Gula Darah Puasa: Diukur setelah tidak makan/minum berkalori selama 8–10 jam (biasanya pagi hari sebelum sarapan).',
          'Gula Darah 2 Jam Setelah Makan: Diukur tepat 2 jam setelah suapan pertama makan utama.',
          'Gula Darah Sewaktu: Diukur kapan saja, terutama saat muncul keluhan seperti lemas, pusing, atau keringat dingin.',
        ],
      },
      {
        heading: 'Acuan Umum Nilai Gula Darah (PERKENI)',
        body: [
          'Secara umum pada orang dewasa dengan diabetes, target pengendalian yang sering digunakan dokter adalah gula darah puasa 80–130 mg/dL dan 2 jam setelah makan < 180 mg/dL. Namun lansia atau pasien dengan kondisi penyerta tertentu bisa memiliki target khusus.',
        ],
      },
    ],
    keyPoints: [
      'Selalu catat tanggal, jam, waktu ukur (puasa/sesudah makan), dan keluhan bila ada.',
      'Jangan mengubah dosis obat sendiri hanya karena satu kali angka pengukuran.',
    ],
    summary:
      'Pemantauan rutin membantu mengenali pola gula darah terlalu tinggi maupun terlalu rendah secara cepat dan aman.',
    references: [
      'PERKENI (2021). Konsensus Pengelolaan dan Pencegahan DM Tipe 2.',
      'American Diabetes Association (ADA) Standards of Care.',
    ],
  },
  {
    id: 'terapi-nutrisi-3j',
    code: 'C',
    pillarLabel: 'Pilar 2 · Terapi Nutrisi',
    limitationNote: 'Materi diet ini tidak menggantikan konsultasi ahli gizi.',
    title: 'Terapi Nutrisi & Aturan Makan 3J',
    subtitle: 'Pengaturan jenis, jumlah, dan jadwal makan yang bersifat individual',
    image: '/src/assets/images/edu_diet_3j_1797403813596.jpg',
    imageAlt: 'Piring makan seimbang 3J untuk pasien diabetes dengan sayuran hijau, ikan, tempe, dan nasi merah secukupnya',
    intro:
      'Terapi nutrisi pada diabetes berfokus pada pengaturan Jenis, Jumlah, dan Jadwal makan (3J) yang disesuaikan secara individual dengan usia, berat badan, aktivitas, dan kondisi kesehatan masing-masing pasien.',
    sections: [
      {
        heading: 'Prinsip Utama Aturan 3J',
        body: ['Terapkan tiga langkah sederhana berikut di meja makan keluarga:'],
        bullets: [
          'Tepat Jumlah (Porsi): Makan secukupnya sesuai kebutuhan kalori individual. Gunakan panduan Isi Piringku: ½ piring sayuran tidak bertepung, ¼ piring lauk berprotein, dan ¼ piring karbohidrat kompleks.',
          'Tepat Jenis (Pilihan Bahan): Utamakan karbohidrat berserat (nasi merah, jagung, oat, ubi rebus secukupnya), protein rendah lemak (ikan kembung, cakalang, tempe, tahu, telur rebus), dan sayuran hijau (daun kelor, kangkung, bayam). Batasi gula pasir, sirup, susu kental manis, dan gorengan.',
          'Tepat Jadwal (Waktu Makan): Makan teratur 3 kali makan utama dan 2–3 kali selingan buah/camilan rendah gula dengan jarak sekitar 3 jam agar gula darah stabil.',
        ],
      },
      {
        heading: 'Contoh Susunan Menu Sehari-hari',
        body: ['Contoh jadwal makan seimbang yang mudah disiapkan di rumah:'],
        bullets: [
          'Sarapan (07.00): 1 centong nasi/nasi merah, telur dadar isi sayuran, tumis kangkung sedikit minyak, air putih atau teh tawar.',
          'Selingan Pagi (10.00): 1 potong pepaya atau apel ukuran sedang.',
          'Makan Siang (12.30): Nasi secukupnya, ikan kembung bakar atau kuah bening asam, sayur daun kelor, dan tempe kukus.',
          'Selingan Sore (16.00): Kacang hijau rebus tanpa santan kental dan tanpa gula berlebih, atau potongan bengkuang.',
          'Makan Malam (19.00): Porsi karbohidrat lebih ringan, pepes ikan atau tahu kukus, serta lalapan/sayur rebus.',
        ],
      },
    ],
    keyPoints: [
      'Kebutuhan kalori dan komposisi diet bersifat individual tergantung kondisi klinis tiap orang.',
      'Materi diet 3J di aplikasi ini adalah panduan praktis harian dan tidak menggantikan konsultasi ahli gizi.',
    ],
    summary:
      'Menjaga Jenis, Jumlah, dan Jadwal makan secara konsisten membantu menstabilkan gula darah tanpa rasa lapar berlebihan.',
    references: [
      'Kementerian Kesehatan RI (2023). Isi Piringku & Pedoman Terapi Gizi Medis DM.',
      'PERKENI (2021). Penatalaksanaan Nutrisi Medis Diabetes Melitus Tipe 2.',
    ],
  },
  {
    id: 'aktivitas-fisik',
    code: 'D',
    pillarLabel: 'Pilar 3 · Latihan Fisik',
    limitationNote: 'Intensitas latihan disesuaikan kondisi klinis pasien.',
    title: 'Latihan Fisik & Olahraga Aman',
    subtitle: 'Aktivitas teratur sesuai usia, kemampuan, komplikasi, dan keamanan kaki',
    image: '/src/assets/images/edu_aktivitas_fisik_1797403814153.jpg',
    imageAlt: 'Dua lansia berjalan santai di taman pagi hari dengan sepatu olahraga tertutup yang nyaman',
    intro:
      'Aktivitas fisik teratur—seperti jalan kaki, bersepeda santai, dan senam—membantu otot menyerap gula darah menjadi energi serta meningkatkan kepekaan hormon insulin.',
    sections: [
      {
        heading: 'Pilihan Aktivitas & Anjuran Durasi',
        body: [
          'Latihan fisik sebaiknya disesuaikan dengan usia, kebugaran, dan ada tidaknya komplikasi jantung, lutut, atau kaki:',
        ],
        bullets: [
          'Jenis aktivitas aerobik ringan–sedang: jalan kaki santai, bersepeda statis/santai, berenang, atau senam kebugaran lansia.',
          'Durasi target umum: 30 menit per hari selama 3–5 hari per minggu (sekitar 150 menit per minggu), dengan jeda antar latihan tidak lebih dari 2 hari berturut-turut.',
          'Penyesuaian klinis: bagi pemula, lansia, atau pasien dengan keluhan nyeri sendi, mulai perlahan 10–15 menit dan tingkatkan bertahap sesuai saran dokter.',
        ],
      },
      {
        heading: 'Perhatian Khusus pada Keamanan Kaki',
        body: [
          'Pada penderita diabetes, perlindungan kaki saat berolahraga sangat penting untuk mencegah lecet yang bisa berkembang menjadi luka:',
        ],
        bullets: [
          'Selalu gunakan sepatu olahraga tertutup yang empuk, ujungnya lebar, dan kaus kaki katun bersih yang menyerap keringat.',
          'Raba bagian dalam sepatu sebelum dipakai untuk memastikan tidak ada kerikil atau jahitan kasar.',
          'Periksa kondisi telapak kaki dan sela jari sebelum dan sesudah latihan.',
          'Hentikan olahraga jika merasa pusing, keringat dingin, nyeri dada, atau kaki terasa perih/lecet. Bawa air minum dan permen/biskuit cadangan.',
        ],
      },
    ],
    keyPoints: [
      'Pilih aktivitas teratur (jalan kaki, bersepeda, senam) sesuai usia dan kemampuan tubuh.',
      'Selalu utamakan keamanan kaki dan sesuaikan intensitas dengan kondisi klinis Anda.',
    ],
    summary:
      'Olahraga teratur dan aman sesuai kondisi klinis membantu menurunkan gula darah sekaligus menjaga kesehatan jantung dan kaki.',
    references: [
      'PERKENI (2021). Pilar Latihan Jasmani pada Pengelolaan Diabetes Melitus.',
      'WHO Guidelines on Physical Activity and Sedentary Behaviour.',
    ],
  },
  {
    id: 'senam-kaki-dm',
    code: 'E',
    pillarLabel: 'Pilar 3 · Latihan Fisik & Perawatan Kaki',
    limitationNote: 'Intensitas disesuaikan kondisi klinis pasien; tunda beban gerak bila ada luka terbuka aktif.',
    title: 'Senam Kaki Diabetes Melitus',
    subtitle: '10 gerakan terstruktur untuk melancarkan aliran darah kaki dan mencegah luka diabetikum',
    image: '/src/assets/images/edu_senam_kaki_dm_1797403815406.jpg',
    imageAlt: 'Ilustrasi posisi duduk tegak melakukan senam kaki diabetes melitus dengan lembaran koran di lantai',
    intro:
      'Senam Kaki Diabetes Melitus adalah latihan fisik terarah pada otot dan persendian kaki untuk memperbaiki sirkulasi darah perifer, memperkuat otot-otot kecil kaki, dan menjaga kelenturan sendi guna mencegah timbulnya luka kaki diabetik (ulkus).',
    sections: [
      {
        heading: 'Manfaat Klinis Berdasarkan Jurnal Keperawatan',
        body: [
          'Berbagai penelitian keperawatan medikal bedah menunjukkan bahwa pelaksanaan senam kaki DM secara rutin (3 kali seminggu selama 15–30 menit) memberikan manfaat berikut:',
        ],
        bullets: [
          'Meningkatkan sirkulasi darah ke ujung kaki (ditandai perbaikan nilai Ankle Brachial Index / ABI).',
          'Mengurangi keluhan kesemutan, kebas, dan kram pada tungkai bawah akibat neuropati diabetik.',
          'Memperkuat otot intrinsik telapak kaki serta mencegah kelainan bentuk jari dan penumpukan tekanan di satu titik.',
        ],
      },
      {
        heading: 'Keamanan Kaki & Kondisi yang Perlu Diwaspadai (Kontraindikasi)',
        body: [
          'Sebelum memulai latihan, perhatikan keamanan kaki sesuai kondisi klinis pasien:',
        ],
        bullets: [
          'Boleh dilakukan pada pasien DM yang tidak memiliki luka terbuka aktif, nyeri dada, atau sesak napas berat.',
          'Jika terdapat luka terbuka (ulkus aktif), nanah, pembengkakan akut, atau nyeri hebat pada kaki, JANGAN lakukan gerakan yang menggesek/menekan area luka dan konsultasikan dulu dengan perawat atau dokter.',
          'Lakukan di atas lantai yang bersih, rata, tidak licin, dan duduklah di kursi yang kokoh tanpa bersandar.',
        ],
      },
      {
        heading: 'Ringkasan 10 Langkah Gerakan Senam Kaki DM',
        body: [
          'Siapkan 1 kursi kokoh dan 2 lembar kertas koran bekas yang bersih, lalu lakukan secara berurutan (masing-masing gerakan diulang 10 kali):',
        ],
        bullets: [
          '1. Duduk tegak di kursi (tidak bersandar) dengan kedua telapak kaki menyentuh lantai tanpa alas kaki.',
          '2. Tumit diletakkan di lantai, lalu gerakan jari-jari kedua kaki melengkung ke bawah seperti mencengkeram (cakar ayam) dan luruskan kembali (10 kali).',
          '3. Angkat telapak kaki ke atas dengan bertumpu pada tumit, turunkan, lalu angkat tumit dengan bertumpu pada jari-jari kaki secara bergantian (10 kali).',
          '4. Tumit bertumpu di lantai, angkat ujung telapak kaki dan buat gerakan memutar pergelangan kaki ke arah luar/samping (10 kali).',
          '5. Jari-jari kaki bertumpu di lantai, angkat kedua tumit dan buat gerakan memutar ke arah luar/samping (10 kali).',
          '6. Angkat salah satu lutut lurus ke depan, gerakkan ujung telapak kaki ke arah depan dan ke belakang (dorsofleksi–plantarfleksi) 10 kali, bergantian kaki kanan dan kiri.',
          '7. Angkat salah satu kaki lurus, putar pergelangan kaki ke arah dalam dan luar (10 kali per kaki).',
          '8. Angkat kedua kaki lurus bersamaan, lalu gerakkan kedua telapak kaki ke depan dan ke belakang secara bersamaan (10 kali).',
          '9. Angkat salah satu kaki lurus, tuliskan angka 0 sampai 9 di udara menggunakan ujung jari kaki, lakukan bergantian kanan dan kiri.',
          '10. Latihan Kertas Koran: Letakkan koran di lantai → bentuk menjadi bola dengan kedua kaki → buka kembali menjadi lembaran rata → robek menjadi 2 bagian lalu robek kecil-kecil dengan jari kaki → kumpulkan potongan di atas lembaran koran utuh dan bungkus menjadi satu bola dengan kedua kaki.',
        ],
      },
    ],
    keyPoints: [
      'Lakukan rutin 3 kali seminggu selama 15–30 menit sambil duduk santai namun tegak.',
      'Ikuti panduan praktik interaktif di bawah materi ini untuk menghitung setiap gerakan langkah demi langkah.',
      'Hentikan latihan jika kaki terasa nyeri, pusing, atau terdapat luka terbuka aktif.',
    ],
    summary:
      'Senam Kaki DM dengan gerakan pergelangan kaki, menulis angka 0–9 di udara, dan latihan kertas koran terbukti membantu melancarkan aliran darah kaki serta mencegah luka diabetik.',
    references: [
      'Kementerian Kesehatan RI. Pedoman Senam Kaki Diabetes Melitus untuk Pencegahan Ulkus Diabetikum.',
      'Suryanto & Astuti (Jurnal Keperawatan). Pengaruh Senam Kaki Diabetik terhadap Nilai Ankle Brachial Index (ABI) dan Sensitivitas Kaki Pasien DM Tipe 2.',
      'Wibisana, E. & Sofiani, Y. (Jurnal Ilmu Keperawatan). Pengaruh Senam Kaki terhadap Kadar Gula Darah dan Sirkulasi Perifer Pasien DM.',
    ],
  },
  {
    id: 'penggunaan-obat',
    code: 'F',
    pillarLabel: 'Pilar 4 · Terapi Farmakologi',
    limitationNote: 'Aplikasi ini tidak menentukan, mengubah, atau menggantikan resep dokter.',
    title: 'Aturan Minum Obat & Suntik Insulin',
    subtitle: 'Pentingnya kepatuhan waktu, dosis, penyimpanan insulin, dan tidak berhenti sendiri',
    intro:
      'Apabila pengaturan makan dan latihan fisik belum cukup menstabilkan gula darah, dokter akan meresepkan obat minum atau suntikan insulin.',
    sections: [
      {
        heading: 'Kepatuhan Waktu dan Dosis',
        body: [
          'Setiap obat memiliki aturan pakai yang berbeda—ada yang diminum sebelum makan, bersama suapan pertama, atau sesudah makan. Minum di jam yang sama setiap hari menjaga kadar gula tetap stabil.',
        ],
      },
      {
        heading: 'Penyimpanan dan Cara Aman Suntik Insulin',
        body: ['Insulin adalah hormon alami yang membantu menurunkan gula darah dengan aman:'],
        bullets: [
          'Simpan pena insulin baru yang belum dibuka di pintu kulkas (jangan di freezer). Pena yang sedang dipakai dapat disimpan di suhu ruang sejuk sesuai petunjuk kemasan.',
          'Pindahkan titik suntikan secara bergantian (rotasi) di area perut, paha luar, atau lengan atas agar jaringan kulit tidak mengeras.',
          'Setelah menyuntik insulin kerja cepat, segera makan sesuai jadwal agar tidak terjadi gula darah turun drastis.',
        ],
      },
    ],
    keyPoints: [
      'Jangan menghentikan atau mengubah dosis obat sendiri meski angka gula darah hari ini sudah normal.',
      'Segera laporkan ke dokter jika sering mengalami keringat dingin atau gemetar setelah minum obat.',
    ],
    summary:
      'Kepatuhan menggunakan obat dan insulin sesuai resep dokter menjaga gula darah terkendali dan melindungi organ vital.',
    references: [
      'Kementerian Kesehatan RI. Modul Edukasi Penggunaan Obat Diabetes Rasional.',
      'PERKENI (2021). Terapi Farmakologis Diabetes Melitus Tipe 2.',
    ],
  },
  {
    id: 'komplikasi-dm',
    code: 'G',
    pillarLabel: 'Pilar 1 · Edukasi Komplikasi',
    limitationNote: 'Pelengkap edukasi tatap muka oleh perawat.',
    title: 'Waspada Dampak & Komplikasi Diabetes',
    subtitle: 'Mengenali kegawatan cepat (hipoglikemia/hiperglikemia) dan komplikasi kronis',
    intro:
      'Gula darah yang dibiarkan terlalu rendah atau terlalu tinggi dalam waktu lama dapat mengganggu saraf, pembuluh darah, dan organ tubuh.',
    sections: [
      {
        heading: 'Kegawatan Mendadak yang Wajib Dikenali',
        body: ['Dua kondisi cepat yang perlu segera ditangani:'],
        bullets: [
          'Hipoglikemia (Gula Darah < 70 mg/dL): keringat dingin, tangan gemetar, jantung berdebar, pusing, lapar mendadak, hingga penurunan kesadaran.',
          'Hiperglikemia Berat: sangat haus, sering buang air kecil, mual, muntah, napas cepat berbau buah (aseton), dan sangat lemas.',
        ],
      },
      {
        heading: 'Komplikasi Jangka Panjang',
        body: ['Pengendalian gula darah dan tekanan darah mencegah dampak pada organ berikut:'],
        bullets: [
          'Mata: penglihatan buram bertahap (retinopati diabetik).',
          'Ginjal: penurunan fungsi penyaringan ginjal.',
          'Saraf Kaki (Neuropati): kesemutan, rasa terbakar, atau mati rasa sehingga luka kecil sering tidak disadari.',
          'Pembuluh Darah & Kaki Diabetik: penyempitan pembuluh darah memperlambat penyembuhan luka kaki.',
        ],
      },
    ],
    keyPoints: [
      'Kaki yang kebas membuat penderita sering tidak sadar ketika tergores atau melepuh.',
      'Pemeriksaan kaki setiap hari adalah langkah pencegahan terbaik.',
    ],
    summary:
      'Mengenali tanda bahaya gula darah rendah/tinggi dan menjaga kesehatan kaki mencegah komplikasi berat.',
    references: [
      'IDF Diabetes Complications Atlas.',
      'PERKENI (2021). Pencegahan Komplikasi Kronis Diabetes Melitus.',
    ],
  },
  {
    id: 'kapan-ke-faskes',
    code: 'H',
    pillarLabel: 'Pilar 1 & 5 · Tanda Bahaya',
    limitationNote: 'Jangan menunda pemeriksaan langsung ke dokter atau UGD bila muncul tanda bahaya.',
    title: 'Kapan Harus Segera ke Fasilitas Kesehatan atau RS',
    subtitle: 'Tanda bahaya medis dan tanda bahaya luka kaki yang tidak boleh ditunda',
    intro:
      'Mengetahui kapan harus segera berobat ke Puskesmas, klinik, atau UGD rumah sakit terdekat sangat penting untuk mencegah kondisi memburuk.',
    sections: [
      {
        heading: 'Tanda Bahaya yang Memerlukan Pemeriksaan Segera',
        body: ['Segera datangi dokter, perawat, atau IGD terdekat apabila mengalami salah satu gejala berikut:'],
        bullets: [
          'Mengantuk berat, bingung, sulit dibangunkan, pingsan, atau kejang.',
          'Gula darah < 70 mg/dL yang tidak membaik setelah diberi minum/makan manis atau berulang.',
          'Gula darah sangat tinggi disertai muntah terus-menerus, sesak napas, atau nyeri perut hebat.',
          'Nyeri dada, sesak napas mendadak, wajah mencong, bicara pelo, atau lemah anggota gerak sebelah.',
          'Luka di kaki mengeluarkan nanah, berbau tidak sedap, kemerahan dan bengkak melebar, tampak kehitaman, atau disertai demam menggigil.',
          'Penglihatan buram mendadak.',
        ],
      },
    ],
    keyPoints: [
      'Jangan menunggu jadwal kontrol berikutnya bila muncul tanda bahaya.',
      'Luka kaki dengan nanah, bau, kemerahan melebar, atau demam harus segera diperiksa langsung oleh tenaga kesehatan.',
    ],
    summary:
      'Penanganan cepat oleh tenaga kesehatan di fasilitas layanan kesehatan terdekat membantu menyelamatkan nyawa dan kesehatan kaki Anda.',
    references: [
      'Kementerian Kesehatan RI. Panduan Kegawatdaruratan Diabetes di Layanan Primer.',
    ],
  },
];

export interface SenamKakiStep {
  stepNumber: number;
  title: string;
  instruction: string;
  repetitions: string;
  durationSec: number;
  usesNewspaper: boolean;
  safetyTip: string;
}

export const SENAM_KAKI_STEPS: SenamKakiStep[] = [
  {
    stepNumber: 1,
    title: 'Posisi Duduk Tegak Awal',
    instruction:
      'Duduklah tegak di atas kursi yang kokoh tanpa bersandar ke sandaran kursi. Lepaskan alas kaki dan kaus kaki, lalu letakkan kedua telapak kaki rata menyentuh lantai yang bersih.',
    repetitions: 'Siap selama 20 detik',
    durationSec: 20,
    usesNewspaper: false,
    safetyTip: 'Pastikan lantai rata, bersih, tidak licin, dan tidak ada benda tajam.',
  },
  {
    stepNumber: 2,
    title: 'Gerakan Jari Kaki Mencengkeram (Cakar Ayam)',
    instruction:
      'Dengan tumit tetap menempel di lantai, angkat telapak bagian depan sedikit lalu gerakkan jari-jari kedua kaki melengkung ke bawah seperti mencengkeram, kemudian luruskan kembali.',
    repetitions: '10 kali hitungan',
    durationSec: 30,
    usesNewspaper: false,
    safetyTip: 'Gerakkan perlahan tanpa memaksakan jika terasa kram.',
  },
  {
    stepNumber: 3,
    title: 'Gerakan Jungkat-Jungkit Tumit dan Jari',
    instruction:
      'Tumit menempel di lantai sambil mengangkat ujung telapak kaki ke atas, lalu turunkan. Selanjutnya jari kaki menempel di lantai sambil mengangkat kedua tumit ke atas.',
    repetitions: '10 kali bergantian',
    durationSec: 30,
    usesNewspaper: false,
    safetyTip: 'Jaga keseimbangan duduk agar tubuh tetap tegak.',
  },
  {
    stepNumber: 4,
    title: 'Memutar Pergelangan Kaki (Tumit Bertumpu)',
    instruction:
      'Letakkan tumit kedua kaki di lantai, angkat ujung telapak kaki ke atas lalu buat gerakan memutar pergelangan kaki ke arah luar/samping.',
    repetitions: '10 kali putaran',
    durationSec: 30,
    usesNewspaper: false,
    safetyTip: 'Putar sesuai rentang nyaman sendi pergelangan kaki.',
  },
  {
    stepNumber: 5,
    title: 'Memutar Tumit (Jari Kaki Bertumpu)',
    instruction:
      'Letakkan jari-jari kaki bertumpu di lantai, angkat kedua tumit ke atas lalu buat gerakan memutar pergelangan kaki ke arah luar/samping.',
    repetitions: '10 kali putaran',
    durationSec: 30,
    usesNewspaper: false,
    safetyTip: 'Hindari menekan telapak jika ada bagian kulit yang terasa perih.',
  },
  {
    stepNumber: 6,
    title: 'Angkat Satu Lutut & Tekuk Telapak Kaki',
    instruction:
      'Angkat dan luruskan lutut kanan ke depan, lalu gerakkan ujung jari dan telapak kaki ke arah depan (menjauh) dan ke belakang (mendekat ke tubuh). Ulangi pada kaki kiri.',
    repetitions: '10 kali per kaki',
    durationSec: 40,
    usesNewspaper: false,
    safetyTip: 'Tarik napas teratur dan jangan menahan napas saat mengangkat kaki.',
  },
  {
    stepNumber: 7,
    title: 'Angkat Kaki Lurus & Putar Pergelangan',
    instruction:
      'Angkat salah satu tungkai lurus sedikit di atas lantai, kemudian putar pergelangan kaki ke arah dalam dan keluar. Lakukan bergantian kanan dan kiri.',
    repetitions: '10 kali per kaki',
    durationSec: 40,
    usesNewspaper: false,
    safetyTip: 'Jika paha cepat lelah, istirahat sejenak sebelum ganti sisi.',
  },
  {
    stepNumber: 8,
    title: 'Angkat Kedua Kaki Bersamaan',
    instruction:
      'Angkat kedua kaki lurus ke depan secara bersamaan (pegang sisi kursi bila perlu), lalu gerakkan kedua ujung telapak kaki ke depan dan ke belakang.',
    repetitions: '10 kali hitungan',
    durationSec: 35,
    usesNewspaper: false,
    safetyTip: 'Pegang tepi kursi dengan kedua tangan untuk menjaga kestabilan punggung.',
  },
  {
    stepNumber: 9,
    title: 'Menulis Angka 0 sampai 9 di Udara',
    instruction:
      'Angkat salah satu kaki lurus ke depan, lalu gerakkan pergelangan kaki untuk menulis angka 0, 1, 2, 3, 4, 5, 6, 7, 8, dan 9 di udara. Lakukan bergantian kaki kanan dan kiri.',
    repetitions: 'Angka 0–9 per kaki',
    durationSec: 45,
    usesNewspaper: false,
    safetyTip: 'Gerakan menulis berpusat pada pergelangan kaki, bukan seluruh panggul.',
  },
  {
    stepNumber: 10,
    title: 'Latihan Kertas Koran (Bentuk Bola, Robek, Bungkus)',
    instruction:
      'Letakkan 2 lembar koran di lantai. (1) Remas satu lembar menjadi bola dengan kedua kaki, lalu buka kembali hingga rata. (2) Robek koran menjadi dua dengan kaki, lalu robek satu bagian menjadi potongan kecil memakai jari kaki. (3) Pindahkan potongan kecil ke atas koran yang utuh, lalu bungkus menjadi satu bola besar menggunakan kedua kaki.',
    repetitions: '1 rangkaian lengkap',
    durationSec: 60,
    usesNewspaper: true,
    safetyTip: 'Jangan gunakan kertas dengan staples atau tepi tajam agar jari kaki tidak tergores.',
  },
];

export const FOOT_CARE_GUIDE = {
  title: 'Cara Merawat Kaki Sehari-hari',
  subtitle: '10 langkah mudah menjaga kaki penderita diabetes tetap bersih, sehat, dan bebas luka',
  image: '/src/assets/images/edu_perawatan_kaki_1797403815589.jpg',
  imageAlt: 'Perlengkapan perawatan kaki diabetes: handuk lembut, cermin pemeriksaan, pelembap, kaus kaki katun, dan sepatu nyaman',
  steps: [
    {
      title: '1. Periksa Kaki Sendiri Setiap Hari',
      detail:
        'Luangkan waktu setiap sore atau malam sebelum tidur untuk melihat seluruh kaki, apakah ada kulit lecet, kemerahan, kapalan, bengkak, atau kulit pecah-pecah.',
    },
    {
      title: '2. Lihat Bagian Telapak dan Sela Jari Kaki',
      detail:
        'Gunakan cermin kecil atau minta bantuan keluarga di rumah untuk mengecek telapak kaki dan sela-sela jari yang sulit dilihat sendiri.',
    },
    {
      title: '3. Cuci Kaki Setiap Hari hingga Bersih',
      detail:
        'Cuci kaki memakai air bersih yang suhunya biasa atau hangat kuku (jangan air panas) serta sabun yang lembut.',
    },
    {
      title: '4. Keringkan Kaki dengan Lembut Setelah Dicuci',
      detail:
        'Keringkan kaki memakai handuk bersih yang lembut dengan cara ditepuk-tepuk pelan, terutama di sela-sela jari kaki supaya tidak lembap dan tidak berjamur.',
    },
    {
      title: '5. Oleskan Pelembap Bila Kulit Terasa Kering',
      detail:
        'Oleskan pelembap tipis pada punggung kaki dan tumit yang kering, tetapi JANGAN dioleskan di sela-sela jari kaki.',
    },
    {
      title: '6. Pakai Sepatu atau Sandal yang Nyaman',
      detail:
        'Pilih alas kaki yang empuk, ukurannya pas (tidak sempit dan tidak longgar), tertutup di bagian depan, serta pakai kaus kaki katun yang bersih dan tidak terlalu ketat.',
    },
    {
      title: '7. Jangan Berjalan Tanpa Alas Kaki',
      detail:
        'Biasakan selalu memakai sandal atau sepatu yang aman, baik di luar rumah maupun di dalam rumah, agar kaki tidak tertusuk kerikil, benda tajam, atau terkena lantai panas.',
    },
    {
      title: '8. Raba Bagian Dalam Sepatu Sebelum Dipakai',
      detail:
        'Periksa bagian dalam sepatu dengan tangan sebelum memakainya untuk memastikan tidak ada batu kecil, lipatan keras, atau benda asing yang bisa melukai kaki.',
    },
    {
      title: '9. Jangan Pakai Benda Tajam pada Kaki',
      detail:
        'Hindari memotong kapalan, mata ikan, atau mengorek kuku terlalu dalam memakai silet atau pisau. Potong kuku lurus saja dan haluskan pinggirnya dengan kikir lembut.',
    },
    {
      title: '10. Minta Cek Kaki Berkala ke Tenaga Kesehatan',
      detail:
        'Saat jadwal kontrol ke fasilitas kesehatan terdekat, mintalah dokter atau perawat untuk ikut memeriksa rasa raba saraf dan aliran darah di kaki Anda secara berkala.',
    },
  ],
};

export const PHOTO_GUIDE_STEPS = [
  'Pastikan tempat cukup terang (dekat jendela atau nyalakan lampu ruangan yang jelas).',
  'Arahkan kamera lurus menghadap area luka dari atas (tidak miring).',
  'Pastikan seluruh area luka beserta sedikit kulit di sekitarnya terlihat jelas dalam foto.',
  'Tunggu sampai gambar fokus dan tidak buram sebelum menekan tombol foto.',
  'Hindari bayangan tangan atau tubuh menutupi bagian luka.',
  'Jangan memakai filter kamera atau efek pengubah warna.',
  'Jangan mengedit warna, kecerahan, atau memotong foto secara berlebihan.',
  'Jangan menyentuh, menekan, atau menggosok luka hanya demi mengambil foto.',
];

export const DANGER_SYMPTOMS = [
  { id: 'kemerahan_meluas', label: 'Kemerahan yang meluas di sekitar luka' },
  { id: 'pembengkakan', label: 'Pembengkakan pada kaki atau area luka' },
  { id: 'rasa_hangat', label: 'Peningkatan rasa hangat di sekitar luka' },
  { id: 'nanah', label: 'Keluar nanah dari luka' },
  { id: 'cairan_berbau', label: 'Cairan luka berbau tidak sedap' },
  { id: 'jaringan_kehitaman', label: 'Muncul jaringan berwarna kehitaman' },
  { id: 'luka_membesar', label: 'Luka tampak semakin membesar atau memburuk' },
  { id: 'demam_menggigil', label: 'Demam atau menggigil' },
];

export interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'Dasar Diabetes',
    question: 'Apa penyebab utama gula darah menjadi tinggi pada penyakit diabetes?',
    options: [
      'Tubuh kekurangan zat pengatur gula (insulin) atau insulin tidak bekerja dengan baik',
      'Terlalu banyak minum air putih di malam hari',
      'Kurang tidur selama satu malam',
      'Terlalu sering mandi air dingin',
    ],
    correctIndex: 0,
    explanation:
      'Diabetes terjadi karena tubuh kurang menghasilkan insulin atau insulin sulit memasukkan gula ke dalam sel tubuh, sehingga gula menumpuk di darah.',
  },
  {
    id: 'q2',
    topic: 'Terapi Nutrisi 3J',
    question: 'Apa arti dari aturan makan 3J bagi penderita diabetes?',
    options: ['Jarak, Jenis, Jaminan', 'Jumlah, Jenis, dan Jadwal', 'Jam, Jeda, Jatah', 'Jelas, Jauh, Jagung'],
    correctIndex: 1,
    explanation:
      'Aturan 3J berarti menjaga Jumlah (porsi makan), Jenis (makanan berserat dan rendah gula), serta Jadwal (jam makan yang teratur) secara individual.',
  },
  {
    id: 'q3',
    topic: 'Pilihan Makanan',
    question: 'Menu makan siang mana yang paling sesuai prinsip 3J untuk penderita diabetes?',
    options: [
      'Nasi putih porsi besar dengan teh manis dan gorengan',
      'Nasi secukupnya, ikan kembung bakar, sayur bening daun kelor, dan tempe kukus',
      'Mi instan dengan kerupuk dan minuman bersoda',
      'Kue manis dan minuman sirup kental manis',
    ],
    correctIndex: 1,
    explanation:
      'Ikan kembung, daun kelor, dan tempe kaya protein serta serat sehingga membantu menjaga gula darah tetap stabil.',
  },
  {
    id: 'q4',
    topic: 'Latihan Fisik Aman',
    question: 'Apa yang wajib diperhatikan sebelum dan saat penderita diabetes berjalan santai?',
    options: [
      'Berjalan tanpa alas kaki agar terasa lebih sejuk',
      'Memakai sepatu yang empuk, tertutup, ukurannya pas, dan kaus kaki bersih',
      'Berolahraga dalam keadaan perut kosong seharian tanpa minum',
      'Memakai sandal jepit longgar yang keras',
    ],
    correctIndex: 1,
    explanation:
      'Sepatu tertutup yang empuk dan kaus kaki katun melindungi telapak kaki agar tidak lecet atau terluka saat berolahraga.',
  },
  {
    id: 'q5',
    topic: 'Senam Kaki DM',
    question: 'Apa tujuan utama melakukan Senam Kaki Diabetes Melitus secara rutin?',
    options: [
      'Melancarkan peredaran darah kaki, memperkuat otot kaki, dan mencegah luka diabetikum',
      'Menggantikan seluruh dosis obat dari dokter',
      'Membuat kuku kaki tumbuh lebih cepat',
      'Menyembuhkan luka bernanah berat tanpa perawat',
    ],
    correctIndex: 0,
    explanation:
      'Sesuai jurnal keperawatan, senam kaki DM melancarkan sirkulasi darah perifer, meningkatkan sensitivitas saraf, dan mencegah luka kaki diabetikum.',
  },
  {
    id: 'q6',
    topic: 'Keamanan Senam Kaki',
    question: 'Apa alat sederhana yang biasa dipakai pada tahap akhir gerakan Senam Kaki DM?',
    options: [
      'Dua lembar kertas koran bekas untuk diremas menjadi bola dan dirobek dengan jari kaki',
      'Batu kerikil tajam untuk diinjak',
      'Air panas mendidih untuk merendam kaki',
      'Gunting kuku atau silet',
    ],
    correctIndex: 0,
    explanation:
      'Latihan meremas, membuka, merobek, dan membungkus kertas koran dengan kaki melatih kelenturan jari dan otot kecil telapak kaki secara aman.',
  },
  {
    id: 'q7',
    topic: 'Aturan Obat',
    question: 'Jika hasil cek gula darah hari ini sudah normal, apa yang sebaiknya dilakukan terhadap obat dari dokter?',
    options: [
      'Langsung berhenti minum obat sendiri tanpa memberi tahu dokter',
      'Mengurangi takaran obat setengahnya sesuka hati',
      'Tetap minum obat sesuai aturan dan tanyakan saat jadwal kontrol ke dokter',
      'Mengganti semua obat dokter dengan ramuan tanpa pemeriksaan',
    ],
    correctIndex: 2,
    explanation:
      'Gula darah menjadi normal justru karena obat dan pola hidup sedang bekerja baik. Mengubah atau menghentikan obat hanya boleh dilakukan atas saran dokter.',
  },
  {
    id: 'q8',
    topic: 'Tanda Bahaya',
    question: 'Manakah yang merupakan tanda gula darah terlalu rendah (di bawah 70 mg/dL)?',
    options: [
      'Keringat dingin, tangan gemetar, pusing, dan lemas mendadak',
      'Rambut rontok perlahan',
      'Kuku kaki tumbuh memanjang',
      'Kulit punggung terasa gatal ringan',
    ],
    correctIndex: 0,
    explanation:
      'Keringat dingin, gemetar, jantung berdebar, dan lemas mendadak adalah tanda hipoglikemia yang perlu segera ditangani.',
  },
  {
    id: 'q9',
    topic: 'Merawat Kaki',
    question: 'Di bagian kaki mana pelembap TIDAK boleh dioleskan setelah mencuci kaki?',
    options: ['Tumit yang kering', 'Punggung kaki', 'Sela-sela jari kaki', 'Pergelangan kaki'],
    correctIndex: 2,
    explanation:
      'Sela-sela jari kaki harus selalu dijaga tetap kering supaya tidak lembap dan tidak mudah ditumbuhi jamur.',
  },
  {
    id: 'q10',
    topic: 'Perawatan Luka',
    question: 'Tindakan apa yang DILARANG dilakukan sendiri di rumah pada luka kaki diabetes?',
    options: [
      'Menjaga perban dari perawat tetap bersih dan kering',
      'Memotong jaringan luka atau mengoleskan salep sembarangan tanpa petunjuk dokter/perawat',
      'Memeriksa apakah ada kemerahan meluas atau demam',
      'Mengistirahatkan kaki yang luka sesuai anjuran',
    ],
    correctIndex: 1,
    explanation:
      'Pasien tidak boleh memotong jaringan luka atau mengoleskan salep sembarangan karena sangat berisiko memperberat infeksi.',
  },
  {
    id: 'q11',
    topic: 'Tanda Bahaya Luka',
    question: 'Jika muncul nanah, bau tidak sedap, merah melebar, atau demam pada luka kaki, apa yang harus segera dilakukan?',
    options: [
      'Menunggu seminggu lagi karena hasil foto AI terlihat baik',
      'Menutupnya rapat dengan plester biasa lalu tetap bekerja berat',
      'Segera datang ke fasilitas kesehatan terdekat atau periksakan ke dokter dan perawat',
      'Merendam kaki di air panas mendidih',
    ],
    correctIndex: 2,
    explanation:
      'Keluhan tersebut adalah tanda bahaya yang harus segera diperiksa langsung oleh dokter atau perawat.',
  },
  {
    id: 'q12',
    topic: 'Batasan Aplikasi',
    question: 'Bagaimana posisi yang benar tentang peran aplikasi DiaCare AI dalam pengelolaan diabetes?',
    options: [
      'Menggantikan dokter, perawat, dan ahli gizi sepenuhnya',
      'Sebagai pelengkap edukasi tatap muka dan pemantauan mandiri yang tidak menggantikan diagnosis dokter maupun konsultasi ahli gizi',
      'Untuk menentukan dosis insulin pasien secara otomatis',
      'Sebagai pengganti pemeriksaan laboratorium rumah sakit',
    ],
    correctIndex: 1,
    explanation:
      'DiaCare AI adalah media edukasi dan pemantauan mandiri pelengkap yang tidak menggantikan konsultasi ahli gizi, perawat, maupun diagnosis dokter.',
  },
];

export const PWA_INSTALL_STEPS = [
  'Buka website DiaCare AI melalui Google Chrome di HP Android Anda.',
  'Tekan ikon menu tiga titik di pojok kanan atas browser.',
  'Pilih "Install App" atau "Tambahkan ke Layar Utama".',
  'Ikuti petunjuk pemasangan hingga selesai.',
  'Ikon DiaCare AI akan muncul pada layar utama ponsel Anda.',
];
