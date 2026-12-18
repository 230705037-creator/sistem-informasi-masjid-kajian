export interface RukunItem {
  id: string;
  number: number;
  title: string;
  subtitle?: string;
  description: string;
  iconName:
    | "Sparkles"
    | "Clock"
    | "HeartHandshake"
    | "Moon"
    | "Compass"
    | "Sun"
    | "Feather"
    | "BookOpen"
    | "Users"
    | "Hourglass"
    | "Scale";
}

export interface WudhuStep {
  id: string;
  number: number;
  title: string;
  type: "Rukun" | "Sunnah";
  description: string;
  arabic?: string;
  latin?: string;
  arti?: string;
}

export interface SholatStep {
  id: string;
  number: number;
  title: string;
  movement: string;
  arabic: string;
  latin: string;
  arti: string;
}

export const RUKUN_ISLAM: RukunItem[] = [
  {
    id: "syahadat",
    number: 1,
    title: "Mengucap Dua Kalimat Syahadat",
    subtitle: "Persaksian Tauhid & Risalah",
    description:
      "Bersaksi dengan lisan dan meyakini dalam hati bahwa tiada Tuhan selain Allah SWT dan Nabi Muhammad SAW adalah utusan Allah.",
    iconName: "Sparkles",
  },
  {
    id: "sholat",
    number: 2,
    title: "Mendirikan Sholat Lima Waktu",
    subtitle: "Tiang Agama",
    description:
      "Menunaikan sholat fardhu Subuh, Dzuhur, Ashar, Maghrib, dan Isya tepat pada waktunya dengan khusyuk dan sesuai tuntunan.",
    iconName: "Clock",
  },
  {
    id: "zakat",
    number: 3,
    title: "Menunaikan Zakat",
    subtitle: "Penyucian Harta & Jiwa",
    description:
      "Mengeluarkan sebagian harta yang telah mencapai nisab dan haul (zakat mal) serta zakat fitrah kepada golongan yang berhak menerimanya.",
    iconName: "HeartHandshake",
  },
  {
    id: "puasa",
    number: 4,
    title: "Berpuasa di Bulan Ramadhan",
    subtitle: "Pengendalian Diri & Ketakwaan",
    description:
      "Menahan diri dari makan, minum, dan segala hal yang membatalkan puasa sejak terbit fajar hingga terbenam matahari di bulan Ramadhan.",
    iconName: "Moon",
  },
  {
    id: "haji",
    number: 5,
    title: "Menunaikan Ibadah Haji",
    subtitle: "Bagi yang Mampu",
    description:
      "Mengunjungi Baitullah (Ka'bah) di Makkah untuk melaksanakan rangkaian manasik haji bagi umat Islam yang mampu secara fisik, finansial, dan keamanan.",
    iconName: "Compass",
  },
];

export const RUKUN_IMAN: RukunItem[] = [
  {
    id: "iman-allah",
    number: 1,
    title: "Iman kepada Allah SWT",
    description:
      "Meyakini dengan sepenuh hati bahwa Allah SWT Maha Esa, Pencipta, Pemelihara, dan Pengatur alam semesta beserta seluruh isinya.",
    iconName: "Sun",
  },
  {
    id: "iman-malaikat",
    number: 2,
    title: "Iman kepada Malaikat-Malaikat Allah",
    description:
      "Meyakini keberadaan malaikat sebagai makhluk ghaib yang diciptakan dari cahaya, selalu taat, dan menjalankan tugas-tugas dari Allah SWT.",
    iconName: "Feather",
  },
  {
    id: "iman-kitab",
    number: 3,
    title: "Iman kepada Kitab-Kitab Allah",
    description:
      "Meyakini bahwa Allah SWT menurunkan kitab-kitab suci (Taurat, Zabur, Injil, dan Al-Qur'an sebagai penyempurna) sebagai pedoman hidup manusia.",
    iconName: "BookOpen",
  },
  {
    id: "iman-rasul",
    number: 4,
    title: "Iman kepada Rasul-Rasul Allah",
    description:
      "Meyakini bahwa Allah mengutus para nabi dan rasul untuk menyampaikan wahyu dan membimbing umat manusia menuju jalan kebenaran.",
    iconName: "Users",
  },
  {
    id: "iman-hari-akhir",
    number: 5,
    title: "Iman kepada Hari Akhir",
    description:
      "Meyakini bahwa kehidupan dunia akan berakhir, diikuti hari kebangkitan, hisab (perhitungan amal), serta balasan surga dan neraka.",
    iconName: "Hourglass",
  },
  {
    id: "iman-qada-qadar",
    number: 6,
    title: "Iman kepada Qada dan Qadar",
    description:
      "Meyakini ketetapan dan takdir Allah SWT atas segala sesuatu, baik maupun buruk, seraya tetap berikhtiar dan bertawakal kepada-Nya.",
    iconName: "Scale",
  },
];

export const WUDHU_STEPS: WudhuStep[] = [
  {
    id: "wudhu-1",
    number: 1,
    title: "Niat & Membaca Basmalah",
    type: "Rukun",
    description:
      "Berniat di dalam hati untuk menghilangkan hadas kecil karena Allah SWT sambil membaca Basmalah sebelum membasuh anggota wudhu.",
    arabic: "نَوَيْتُ الْوُضُوْءَ لِرَفْعِ الْحَدَثِ الْاَصْغَرِ فَرْضًا لِلّٰهِ تَعَالٰى",
    latin: "Nawaitul wudhuu-a liraf'il hadatsil ashghari fardhan lillaahi ta'aalaa.",
    arti: "Saya niat berwudhu untuk menghilangkan hadas kecil fardhu karena Allah Ta'ala.",
  },
  {
    id: "wudhu-2",
    number: 2,
    title: "Membasuh Kedua Telapak Tangan",
    type: "Sunnah",
    description:
      "Membasuh kedua telapak tangan hingga pergelangan tangan sebanyak 3 kali, dimulai dari tangan kanan lalu kiri sambil menyela-nyela jari.",
  },
  {
    id: "wudhu-3",
    number: 3,
    title: "Berkumur-kumur (Madhmadhah)",
    type: "Sunnah",
    description:
      "Mengambil air dengan tangan kanan lalu berkumur-kumur sebanyak 3 kali untuk membersihkan sisa makanan di dalam mulut.",
  },
  {
    id: "wudhu-4",
    number: 4,
    title: "Menghirup Air ke Hidung (Istinsyaq)",
    type: "Sunnah",
    description:
      "Menghirup air secukupnya ke dalam lubang hidung lalu mengeluarkannya kembali (istintsar) sebanyak 3 kali.",
  },
  {
    id: "wudhu-5",
    number: 5,
    title: "Membasuh Seluruh Wajah",
    type: "Rukun",
    description:
      "Membasuh seluruh bagian wajah secara merata sebanyak 3 kali, mulai dari tempat tumbuhnya rambut hingga dagu, dan dari telinga kanan ke telinga kiri.",
  },
  {
    id: "wudhu-6",
    number: 6,
    title: "Membasuh Kedua Tangan hingga Siku",
    type: "Rukun",
    description:
      "Membasuh tangan kanan terlebih dahulu hingga melewati siku sebanyak 3 kali, kemudian dilanjutkan dengan tangan kiri sebanyak 3 kali.",
  },
  {
    id: "wudhu-7",
    number: 7,
    title: "Mengusap Sebagian Kepala / Rambut",
    type: "Rukun",
    description:
      "Mengusap sebagian kepala atau rambut dengan air yang baru sebanyak 3 kali (atau minimal 1 kali usapan merata dari depan ke belakang).",
  },
  {
    id: "wudhu-8",
    number: 8,
    title: "Membasuh Kedua Kaki hingga Mata Kaki",
    type: "Rukun",
    description:
      "Membasuh kaki kanan terlebih dahulu hingga melewati mata kaki sambil menyela jari-jari kaki sebanyak 3 kali, lalu kaki kiri sebanyak 3 kali.",
  },
  {
    id: "wudhu-9",
    number: 9,
    title: "Tertib & Membaca Doa Setelah Wudhu",
    type: "Rukun",
    description:
      "Melakukan seluruh rukun wudhu secara berurutan (tertib) tanpa mendahulukan yang akhir, kemudian menghadap kiblat dan membaca doa setelah wudhu.",
  },
];

export const DOA_SETELAH_WUDHU = {
  arabic:
    "أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيْكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُوْلُهُ. اَللّٰهُمَّ اجْعَلْنِيْ مِنَ التَّوَّابِيْنَ وَاجْعَلْنِيْ مِنَ الْمُتَطَهِّرِيْنَ",
  latin:
    "Asyhadu allaa ilaaha illallaahu wahdahu laa syariika lahu, wa asyhadu anna Muhammadan 'abduhu wa rasuuluhu. Allaahummaj'alnii minat-tawwaabiina waj'alnii minal-mutathahhiriin.",
  arti:
    "Aku bersaksi bahwa tiada Tuhan selain Allah Yang Maha Esa, tiada sekutu bagi-Nya, dan aku bersaksi bahwa Nabi Muhammad adalah hamba dan utusan-Nya. Ya Allah, jadikanlah aku termasuk orang-orang yang bertaubat dan jadikanlah aku termasuk orang-orang yang menyucikan diri.",
};

export const SHOLAT_STEPS: SholatStep[] = [
  {
    id: "sholat-1",
    number: 1,
    title: "Berdiri Tegak & Niat",
    movement:
      "Berdiri tegak menghadap kiblat bagi yang mampu, pandangan diarahkan ke tempat sujud, lalu menghadirkan niat sholat fardhu di dalam hati.",
    arabic:
      "أُصَلِّيْ فَرْضَ الظُّهْرِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلّٰهِ تَعَالٰى",
    latin:
      "Ushalli fardhadz-dzuhri arba'a raka'aatin mustaqbilal qiblati adaa-an lillaahi ta'aalaa.",
    arti:
      "Aku berniat sholat fardhu Dzuhur empat rakaat menghadap kiblat karena Allah Ta'ala. (Niat disesuaikan dengan waktu sholat).",
  },
  {
    id: "sholat-2",
    number: 2,
    title: "Takbiratul Ihram",
    movement:
      "Mengangkat kedua tangan sejajar dengan bahu atau telinga sambil menghadapkan telapak tangan ke arah kiblat, lalu bersedekap di dada.",
    arabic: "اَللّٰهُ أَكْبَرُ",
    latin: "Allaahu Akbar",
    arti: "Allah Maha Besar.",
  },
  {
    id: "sholat-3",
    number: 3,
    title: "Membaca Doa Iftitah",
    movement:
      "Tetap dalam posisi berdiri dan bersedekap (tangan kanan di atas tangan kiri di dada/perut) sambil membaca doa iftitah dengan lirih.",
    arabic:
      "اَللّٰهُ أَكْبَرُ كَبِيْرًا وَالْحَمْدُ لِلّٰهِ كَثِيْرًا وَسُبْحَانَ اللّٰهِ بُكْرَةً وَأَصِيْلًا",
    latin:
      "Allaahu akbar kabiiran walhamdu lillaahi katsiiran wa subhaanallaahi bukratan wa ashiilaa.",
    arti:
      "Allah Maha Besar dengan sebesar-besarnya, segala puji bagi Allah dengan pujian yang banyak, dan Maha Suci Allah pada waktu pagi dan petang.",
  },
  {
    id: "sholat-4",
    number: 4,
    title: "Membaca Surat Al-Fatihah & Surat Pendek",
    movement:
      "Membaca Surat Al-Fatihah dengan tartil sebagai rukun sholat, kemudian dilanjutkan dengan membaca surat pendek dari Al-Qur'an pada rakaat pertama dan kedua.",
    arabic:
      "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ ۝ الْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِيْنَ ۝ الرَّحْمٰنِ الرَّحِيْمِ ۝ مٰلِكِ يَوْمِ الدِّيْنِ",
    latin:
      "Bismillaahir-rahmaanir-rahiim. Alhamdu lillaahi rabbil 'aalamiin. Ar-rahmaanir-rahiim. Maaliki yaumid-diin...",
    arti:
      "Dengan nama Allah Yang Maha Pengasih, Maha Penyayang. Segala puji bagi Allah, Tuhan seluruh alam. Yang Maha Pengasih, Maha Penyayang. Pemilik hari pembalasan...",
  },
  {
    id: "sholat-5",
    number: 5,
    title: "Rukuk",
    movement:
      "Membungkukkan badan hingga punggung rata (90 derajat), kedua telapak tangan memegang lutut dengan jari-jari direnggangkan, dan tuma'ninah.",
    arabic: "سُبْحَانَ رَبِّيَ الْعَظِيْمِ وَبِحَمْدِهِ",
    latin: "Subhaana rabbiyal 'azhiimi wa bihamdih (dibaca 3x)",
    arti: "Maha Suci Tuhanku Yang Maha Agung dan dengan memuji-Nya.",
  },
  {
    id: "sholat-6",
    number: 6,
    title: "I'tidal (Bangkit dari Rukuk)",
    movement:
      "Bangkit berdiri tegak kembali sambil mengangkat kedua tangan sejajar bahu atau telinga, lalu menurunkan tangan dengan tenang (tuma'ninah).",
    arabic:
      "سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ ۝ رَبَّنَا لَكَ الْحَمْدُ",
    latin: "Sami'allaahu liman hamidah. Rabbanaa lakal hamdu.",
    arti:
      "Allah Maha Mendengar orang yang memuji-Nya. Wahai Tuhan kami, bagi-Mu segala puji.",
  },
  {
    id: "sholat-7",
    number: 7,
    title: "Sujud",
    movement:
      "Menempelkan 7 anggota sujud ke lantai: dahi dan hidung, kedua telapak tangan, kedua lutut, serta ujung jari-jari kedua kaki menghadap kiblat.",
    arabic: "سُبْحَانَ رَبِّيَ الْأَعْلٰى وَبِحَمْدِهِ",
    latin: "Subhaana rabbiyal a'laa wa bihamdih (dibaca 3x)",
    arti: "Maha Suci Tuhanku Yang Maha Tinggi dan dengan memuji-Nya.",
  },
  {
    id: "sholat-8",
    number: 8,
    title: "Duduk di Antara Dua Sujud",
    movement:
      "Duduk iftirasy (menduduki telapak kaki kiri dan menegakkan telapak kaki kanan), kedua telapak tangan diletakkan di atas paha dekat lutut.",
    arabic:
      "رَبِّ اغْفِرْ لِيْ وَارْحَمْنِيْ وَاجْبُرْنِيْ وَارْفَعْنِيْ وَارْزُقْنِيْ وَاهْدِنِيْ وَعَافِنِيْ وَاعْفُ عَنِّيْ",
    latin:
      "Rabbighfirlii warhamnii wajburnii warfa'nii warzuqnii wahdinii wa 'aafinii wa'fu 'annii.",
    arti:
      "Ya Tuhanku, ampunilah aku, rahmatilah aku, cukupkanlah kekuranganku, angkatlah derajatku, berilah aku rezeki, berilah aku petunjuk, sehatkanlah aku, dan maafkanlah aku.",
  },
  {
    id: "sholat-9",
    number: 9,
    title: "Tasyahud Awal & Akhir",
    movement:
      "Duduk iftirasy pada tasyahud awal dan duduk tawarruk pada tasyahud akhir, jari telunjuk kanan menunjuk ke arah kiblat saat membaca kalimat syahadat.",
    arabic:
      "اَلتَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلّٰهِ، اَلسَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ",
    latin:
      "At-tahiyyaatul mubaarakaatush-shalawaatuth-thayyibaatu lillaah. Assalaamu 'alaika ayyuhan-nabiyyu wa rahmatullaahi wa barakaatuh...",
    arti:
      "Segala kehormatan, keberkahan, rahmat, dan kebaikan adalah milik Allah. Semoga keselamatan, rahmat Allah, dan berkah-Nya tercurah kepadamu wahai Nabi...",
  },
  {
    id: "sholat-10",
    number: 10,
    title: "Salam",
    movement:
      "Menoleh ke kanan hingga pipi terlihat dari belakang sambil mengucapkan salam, kemudian menoleh ke kiri sambil mengucapkan salam.",
    arabic: "اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ",
    latin: "Assalaamu 'alaikum wa rahmatullaah.",
    arti: "Semoga keselamatan dan rahmat Allah terlimpah kepada kalian.",
  },
];
