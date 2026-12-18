import { staffedQueueAdvice } from "./content";

const english: Record<string, string> = {
  Senin: "Monday",
  Selasa: "Tuesday",
  Rabu: "Wednesday",
  Kamis: "Thursday",
  Jumat: "Friday",
  Sabtu: "Saturday",
  Minggu: "Sunday",
  Hari: "Day",
  Cerah: "Clear",
  Panas: "Hot",
  Hujan: "Rain",
  Lengang: "Quiet",
  Sepi: "Light",
  Normal: "Normal",
  Ramai: "Busy",
  Padat: "Packed",
  "Latihan futsal": "Futsal practice",
  "Pulang latihan": "After practice",
  "Jam pulang kantor": "Evening commute",
  "Jalan sore": "Afternoon stroll",
  "Pasar malam": "Night market",
  "Akhir pekan": "Weekend",
  "Stok setelah belanja": "Stock after shopping",
  Stok: "Stock",
  "Teh siap": "Tea ready",
  Gratis: "Free",
  "Sepanjang sore": "All afternoon",
  "prakiraan hari ini": "today's forecast",
  kemarin: "yesterday",
  "Saat ini": "Right now",
  Prakiraan: "Forecast",
  Keramaian: "Foot traffic",
  "Daya beli": "Spending",
  Persaingan: "Competition",
  "Minat teh": "Tea demand",
  Naik: "Up",
  Turun: "Down",
  Tetap: "Steady",
  dibanding: "vs.",
  "Lokasi baru": "New venue",
  "Sedang ramai": "Rush hour",
  Puncak: "Peak",
  mulai: "from",
  "Es cepat mencair": "Ice melts faster",
  "Kurangi takaran es": "Use less ice",
  "Kondisi saat ini": "Live conditions",
  "Prakiraan hari ini": "Today's forecast",
  "Baca Kabar Kota": "Read City News",
  "Kabar Kota": "City News",
  "KABAR KOTA": "CITY NEWS",
  Pratinjau: "Preview",
  gelas: "cups",
  langganan: "regulars",
  Popularitas: "Popularity",
  "Pelanggan yang puas menaikkan popularitas. Antrean dan stok habis berpengaruh sesuai porsi pelanggan yang batal. Popularitas turun paling banyak 2 poin per hari.":
    "Happy customers build popularity. Queues and stockouts count based on the share of customers who leave. Popularity can fall by up to 2 points per day.",
  Kepuasan: "Satisfaction",
  lalu: "then",
  "Edisi pekan": "Week",
  "Prakiraan cuaca": "Weather forecast",
  "Sore ini": "This afternoon",
  "Dibayar saat buka": "Due at opening",
  "Sisa uang": "Cash left",
  "Sewa Lokasi": "Rent a spot",
  "gelas terjual": "cups sold",
  "Ada berita": "Local news",
  "Buka:": "Unlock at",
  Dipilih: "Selected",
  Pilih: "Select",
  "Terkunci. Jual": "Locked. Sell",
  "gelas lagi. Lokasi saat ini:": "more cups. Current venue:",
  "★ Ada acara lokal. Baca Kabar Kota untuk jadwal sepekan.":
    "★ Local event. Read City News for this week's events.",
  Gerobak: "Tea cart",
  "Gerobak Besar": "Large cart",
  "Kios Es Teh": "Tea kiosk",
  "Kotak es": "Ice cooler",
  "Ketel cepat": "Fast kettle",
  "Dispenser ekstra": "Extra dispenser",
  "Saat panas, es mencair 1 takar per jam, dari 2.":
    "On hot days, only one scoop of ice melts per hour.",
  "Waktu menyeduh turun dari 12 ke 7 menit.":
    "Cuts brewing time from 12 to 7 minutes.",
  "Tambah 10 gelas di semua ukuran lapak.": "Holds 10 more cups at any stall.",
  "Ukuran terbesar · Semua lokasi": "Largest size · All venues",
  Batal: "Cancel",
  "Naik ke": "Upgrade to",
  Muat: "Holds",
  Dimiliki: "Owned",
  Beli: "Buy",
  "Staf Harian": "Daily staff",
  "Asisten kasir": "Cashier",
  hari: "day",
  Rekrut: "Hire",
  "Asisten membantu menyerahkan minuman dan menerima pembayaran. Kontrak berakhir saat tutup.":
    "The cashier hands out drinks and takes payment until closing time.",
  "Pelayanan per gelas": "Service per cup",
  "2 menit": "2 min",
  "4 menit": "4 min",
  "Maksimum per jam": "Hourly capacity",
  "30 gelas": "30 cups",
  "15 gelas": "15 cups",
  "Upah hari ini": "Today's wages",
  Sewa: "Rent",
  Alat: "Gear",
  Staf: "Staff",
  Resep: "Recipe",
  Harga: "Price",
  Belanja: "Shop",
  Biaya: "Costs",
  Hasil: "Results",
  Teh: "Tea",
  Gula: "Sugar",
  "Es batu": "Ice",
  Gelas: "Cups",
  "Harga jual": "Price",
  "Seduhan awal": "First brew",
  Kecil: "Small",
  Sedang: "Medium",
  Besar: "Large",
  porsi: "portions",
  takar: "scoops",
  buah: "cups",
  Kurangi: "Remove",
  Tambah: "Add",
  "Belanja Bahan": "Supplies",
  "Stok awal → akhir belanja": "On hand → after order",
  "Total bahan": "Supplies",
  "Hemat grosir": "Bulk savings",
  Kapasitas: "Capacity",
  "Sisa es dibuang saat tutup.": "Leftover ice melts at closing.",
  "Sisa bahan disimpan untuk besok.": "Leftovers carry over to tomorrow.",
  Pembatas: "Limited by",
  "porsi per teko": "portions per pot",
  "takar per teko": "scoops per pot",
  "takar per gelas": "scoops per cup",
  "10 gelas per teko": "10 cups per pot",
  "per gelas": "per cup",
  "Modal per gelas": "Cost per cup",
  "Margin per gelas": "Margin per cup",
  "Resep Es Teh": "Iced tea recipe",
  "Harga Jual": "Selling price",
  "Harga berlaku sampai lapak tutup. Harga yang terlalu tinggi bisa membuat pembeli pergi.":
    "Your price is set until closing. High prices may turn customers away.",
  "Target Penjualan": "Sales targets",
  "Biaya Hari Ini": "Today's costs",
  Upah: "Wages",
  "Alat baru": "New equipment",
  "Total biaya": "Total cost",
  "Hasil Usaha": "Results",
  "Laporan pertama tersedia setelah lapak tutup.":
    "Your first report will be ready after closing.",
  "Uang kembali": "Recover cash spent",
  "Tidak tercapai": "Out of reach",
  "Impas usaha": "Break even",
  "Estimasi dengan seduhan minimum, termasuk es yang tersisa. Kapasitas dihitung sebelum es mencair.":
    "Estimates assume minimum brewing and include leftover ice. Capacity is measured before ice melts.",
  Suara: "Sound",
  "Buka Lapak": "Open stall",
  "Melayani antrean": "Serving the queue",
  "Peluit! Pemain keluar": "Final whistle!",
  "Jam ramai": "Rush hour",
  "menit lagi": "min",
  "Jam ramai selesai": "Rush over",
  "Pengunjung sepanjang sore": "Visitors all afternoon",
  Penjualan: "Sales",
  Jeda: "Pause",
  Terjual: "Sold",
  Pendapatan: "Revenue",
  Antrean: "In line",
  "Pergi tanpa membeli": "Left without buying",
  "Lapak Hari Ini": "Today's stall",
  Asisten: "Cashier",
  Sendiri: "Solo",
  jam: "hr",
  "Konter cepat dengan asisten": "Express counter with cashier",
  Sisa: "Left",
  "Seduh 10": "Brew 10",
  Seduh: "Brewing",
  mnt: "min",
  Otomatis: "Auto brew",
  Lanjut: "Resume",
  Selesaikan: "Finish shift",
  Selesai: "Finish",
  Catatan: "Log",
  "Pejalan kaki": "Pedestrians",
  Berminat: "Interested",
  "Langganan kembali": "Returning",
  "Sisa teh / es": "Tea / ice left",
  "Es mencair": "Ice melted",
  "Antrean terpanjang": "Peak queue",
  "Stok habis": "Stockout",
  Omzet: "Revenue",
  "Laba usaha": "Net profit",
  "Uang akhir": "Closing cash",
  membeli: "bought",
  "batal membeli": "walked away",
  "Laba rugi": "P&L",
  Kemarin: "Previous",
  Terbaik: "Best",
  "Biaya bahan": "Ingredients",
  Terbuang: "Waste",
  "Laba kotor": "Gross profit",
  "Margin kotor": "Gross margin",
  "Total beban": "Expenses",
  "Margin usaha": "Net margin",
  Aset: "Assets",
  Kas: "Cash",
  Persediaan: "Inventory",
  "Lapak dan alat": "Stall and equipment",
  "Total aset": "Total assets",
  Ekuitas: "Equity",
  "Modal awal": "Initial capital",
  "Akumulasi laba rugi": "Retained earnings",
  "Total ekuitas": "Total equity",
  "Pembelian alat": "Gear purchases",
  Laba: "Profit",
  Pejalan: "Traffic",
  Ringkas: "Summary",
  Rincian: "Details",
  Grafik: "Charts",
  Keuangan: "Finance",
  Pelanggan: "Customers",
  Neraca: "Balance",
  "Hari sebelumnya": "Previous day",
  "Hari sesudahnya": "Next day",
  "Lanjut bermain": "Keep playing",
  "Hari berikutnya": "Next day",
  Tutup: "Close",
  Lanjutkan: "Resume",
  "Suara mati": "Sound off",
  "Suara aktif": "Sound on",
  Gerakan: "Motion",
  "Gerakan penuh": "Full motion",
  "Gerakan minimal": "Reduced motion",
  "Ekspor simpanan": "Export save",
  "Usaha baru": "New game",
  Datang: "Arrived",
  "Masuk antrean": "Queued",
  "Mulai seduh": "Brewing",
  Dilayani: "Served",
  Pergi: "Left",
  Bahan: "Supplies",
  "Mulai lagi?": "Start over?",
  "Simpanan lama akan diganti.": "This will replace your current save.",
  "Mulai dari awal": "Start over",
  Lewat: "Passed by",
  "Pilih lapak lain": "Chose a rival",
  "Kemahalan!": "Too pricey!",
  "Antre penuh": "Line full",
  "Kelamaan!": "Too slow!",
  "Es habis": "No ice",
  "Teh habis": "No tea",
  "Gelas habis": "No cups",
  "Seperti biasa!": "The usual!",
  "Segar!": "Refreshing!",
  "Rasa teh": "Tea flavor",
  Kemanisan: "Too sweet",
  "Kurang manis": "Needs sugar",
  "Takaran es": "Ice level",
  "Lama banget": "Long wait",
  "Gerobak es teh dan peralatan": "Tea cart and equipment",
  "Periksa resep dan harga": "Check the recipe and price",
  "Jumlah belanja tidak valid": "Invalid order quantity",
  "Kurangi seduhan awal atau tambah kapasitas di Alat":
    "Brew less at opening or upgrade your gear",
  "Lokasi belum terbuka": "Venue locked",
  "Peralatan tidak valid atau sudah dibeli":
    "Invalid or already owned equipment",
  "Beli Gerobak Besar sebelum membuka kios":
    "Buy the large cart before the kiosk",
  "Sedang menyeduh": "Brewing",
  "Waktu habis": "Time up",
  "Dispenser penuh": "Tank full",
  "Teh kurang": "Low tea",
  "Gula kurang": "Low sugar",
  "Simpanan bermasalah. Mencoba cadangan.": "Save damaged. Trying the backup.",
  "Gagal menyimpan. Ekspor dari menu.":
    "Save failed. Export your game from the menu.",
  "Grid isometrik": "Isometric grid",
  Opasitas: "Opacity",
  "Opasitas grid": "Grid opacity",
  "Batas lapak": "Stall outline",
  "Elips kolam": "Fountain guide",
  "Rute warga": "Walking routes",
  "Lapak & staf": "Stall & staff",
  "Simulasi hujan": "Simulate rain",
  Kursor: "Pointer",
  "Atur ulang": "Reset",
  "Pertahankan rencana hari ini.": "Today's plan worked well.",
  "teh habis. Seduh lebih awal.": "the tea ran out. Brew earlier.",
  "es habis. Beli lebih banyak es.": "the ice ran out. Buy more ice.",
  "gelas habis. Tambah stok gelas.": "you ran out of cups. Order more cups.",
  [staffedQueueAdvice]:
    "the line was long. Consider a quieter location on major event days.",
  "antrean panjang. Coba rekrut asisten.":
    "the line was long. Try hiring a cashier.",
  "harga terlalu tinggi. Coba turun Rp500.":
    "the price was high. Try charging Rp500 less.",
  "Piala antarkampung": "Village Cup",
  "Dua laga, satu piala antarkampung": "Two matches, one Village Cup",
  "Dua tim futsal tamu membawa rombongan suporter ke Lapangan Sore. Panitia membagi tribun menurut warna syal masing-masing kampung.":
    "Two visiting futsal teams have brought their supporters to Lapangan Sore. Organizers have divided the stands by village scarf color.",
  "Latihan junior": "Junior practice",
  "Giliran tim junior merumput": "Junior players take the court",
  "Pelatih memajukan jadwal latihan tim junior. Para orang tua diminta menjemput anak-anak seusai latihan sore.":
    "The coach has moved junior practice to an earlier slot. Parents will collect their children at the end of the afternoon session.",
  "Tribun diperbaiki": "Stand repairs",
  "Bangku tribun dibongkar": "Crews dismantle the bleachers",
  "Petugas mengganti papan kayu yang lapuk di sisi lapangan. Selama pekerjaan berlangsung, hanya satu tim yang mendapat jadwal latihan.":
    "Workers are replacing rotten planks along the sideline. Only one team has a practice slot while repairs are underway.",
  "Hajatan warga": "Local wedding",
  "Hajatan warga semarakkan Kampung Melati":
    "Wedding festivities in Kampung Melati",
  "Janur kuning menghiasi pintu gang. Keluarga kedua mempelai membagi undangan resepsi menjadi dua sesi agar para tamu mendapat tempat duduk.":
    "Woven palm leaves mark the entrance to the alley. The couple’s families have split the reception into two sittings so every guest has a seat.",
  "Perbaikan jalan": "Roadworks",
  "Penyeberangan barat ditutup": "Western crossing closed",
  "Pekerja mengupas aspal di ujung barat Kampung Melati. Petugas mengalihkan pejalan kaki ke simpang utama selama perbaikan jalan.":
    "Crews are stripping the asphalt at the west end of Kampung Melati. Pedestrians are being directed to the main junction during repairs.",
  "Pentas anak": "Children’s play",
  "Anak-anak Melati naik pentas": "Melati children take the stage",
  "Anak-anak kampung membawakan lakon pilihan mereka sendiri. Seusai pertunjukan, para pemain akan berfoto bersama keluarga di depan panggung.":
    "The children chose the play themselves. After the show, the cast will gather in front of the stage for family photos.",
  "Senam bersama": "Group workout",
  "Senam massal di tepi kolam": "A workout by the fountain",
  "Kelompok senam dari sejumlah kelurahan menggelar latihan bersama di taman. Instruktur memimpin gerakan dari pelataran air mancur.":
    "Fitness groups from several neighborhoods are meeting in the park. An instructor will lead the class from the fountain plaza.",
  "Wisata sekolah": "School trip",
  "Dua sekolah bertamu ke taman": "Two schools visit the gardens",
  "Dua rombongan pelajar bergantian mengikuti tur kebun. Setiap murid mendapat tugas menggambar satu jenis tanaman yang mereka jumpai.":
    "Two groups of students are taking turns touring the gardens. Each child has been asked to sketch a plant along the way.",
  "Konser taman": "Park concert",
  "Konser gratis di Taman Kota": "Free concert at Taman Kota",
  "Orkes kota menggelar konser terbuka menjelang petang. Panitia mempersilakan penonton membawa tikar untuk duduk di rumput.":
    "The city orchestra is playing outdoors at dusk. Organizers have invited concertgoers to bring mats and sit on the lawn.",
  "Hari gajian": "Payday",
  "Gaji cair, rencana makan bersama bermunculan":
    "Office teams make dinner plans on payday",
  "Sejumlah perusahaan di kawasan halte mencairkan gaji hari ini. Beberapa regu kerja sudah memesan meja untuk makan bersama sepulang kantor.":
    "Several employers near the bus stop paid staff today. Teams have already booked tables for dinner after work.",
  "Kerja dari rumah": "Remote work",
  "Gedung kantor lengang seharian": "A quiet day at the office",
  "Sejumlah perusahaan menerapkan jadwal kerja dari rumah. Hanya petugas piket dan teknisi yang dijadwalkan masuk ke gedung.":
    "Several firms have scheduled a work-from-home day. Only technicians and a small duty crew are due in the office.",
  "Bus pengganti": "Shuttle buses",
  "Bus pengganti singgah di halte": "Replacement buses share a stop",
  "Dua rute bus untuk sementara berbagi tempat pemberhentian. Petugas memasang papan rute darurat di depan kompleks perkantoran.":
    "Two bus routes are temporarily sharing one stop. Staff have posted a route map outside the office complex.",
  "Festival kuliner": "Food festival",
  "Festival kuliner buka tiga sesi": "Food festival opens in three sessions",
  "Pedagang dari berbagai penjuru kota membawa sajian khas kampung masing-masing. Deretan gerai minuman menempati sisi pintu masuk pasar.":
    "Vendors from across the city are serving neighborhood specialties. A row of drinks stalls lines the market entrance.",
  "Panggung musik": "Live music",
  "Dua grup lokal berbagi panggung": "Two local bands share the stage",
  "Dua grup musik asal kota ini tampil bergantian di pasar. Panitia menyisihkan waktu di antara penampilan untuk mengganti peralatan panggung.":
    "Two hometown bands are playing the night market. The stage crew has scheduled a break between sets to swap equipment.",
  "Pasar hemat": "Market sale",
  "Pedagang gelar malam obral": "Market traders hold a night sale",
  "Bendera potongan harga berjajar di lorong pasar. Paguyuban pedagang membagikan kupon belanja dalam dua gelombang malam ini.":
    "Sale banners line the aisles. The traders’ association will hand out shopping vouchers in two rounds tonight.",
};

export let language: "id" | "en" = "id";
try {
  if (localStorage.getItem("teh-language") === "en") language = "en";
} catch {}

export function switchLanguage() {
  language = language === "id" ? "en" : "id";
  try {
    localStorage.setItem("teh-language", language);
  } catch {}
}

export function t(text: string): string {
  return language === "en" ? (english[text] ?? text) : text;
}

export function people(count: number) {
  if (language === "id") return count + " orang";
  return count + (count === 1 ? " person" : " people");
}

// Save files contain the original Indonesian messages, including older reports.
export function advice(text: string) {
  text = text.replace(
    "antrean panjang. Coba naikkan harga saat ramai.",
    staffedQueueAdvice,
  );
  if (language === "id") return text;
  const match = text.match(/^(\d+) (.+)$/);
  if (!match) return t(text);
  const [, count, message] = match;
  const reason = "orang batal karena ";
  if (message.startsWith(reason))
    return count + " left because " + t(message.slice(reason.length));
  if (message.startsWith("orang pergi"))
    return count + " left while tea was brewing. Brew earlier.";
  if (message.startsWith("porsi tersisa"))
    return "Tea left over: " + count + " cups. Brew less.";
  if (message.startsWith("takar es tersisa"))
    return "Ice left over: " + count + " scoops. Check your order.";
  return text;
}

export function orderError(message: string) {
  if (language === "id") return message;
  if (message.startsWith("Uang kurang "))
    return (
      "Short by " + message.slice("Uang kurang ".length).replaceAll(".", ",")
    );
  return message
    .split(", ")
    .map((part) => {
      const missing = part.match(/^(.+) kurang (\d+)$/);
      return missing ? t(missing[1]) + " short by " + missing[2] : t(part);
    })
    .join(", ");
}
