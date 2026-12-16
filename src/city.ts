import {
  days,
  weather,
  seed as defaultSeed,
  venues,
  venueIds,
  waves,
  type Venue,
} from "./content";

export const weekdays = [
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
  "Minggu",
];
export const crowdLabels = ["Lengang", "Sepi", "Normal", "Ramai", "Padat"];
type Story = {
  scene?: "roadwork" | "wedding" | "stage";
  title: string;
  headline: string;
  text: string;
  flow: number;
  budget: number;
  rivals: number;
  interest: number;
  fee: number;
  peaks: number[];
  duration: number;
};

// Effects describe the whole trading day. Peaks concentrate the foot traffic
// within it. Times are minutes from opening, including the night market.
const stories: Record<Venue, Story[]> = {
  court: [
    {
      title: "Piala antarkampung",
      headline: "Dua laga, satu piala antarkampung",
      text: "Dua tim futsal tamu membawa rombongan suporter ke Lapangan Sore. Panitia membagi tribun menurut warna syal masing-masing kampung.",
      flow: 1.55,
      budget: 500,
      rivals: 1,
      interest: 0.09,
      fee: 0,
      peaks: [65, 165],
      duration: 25,
    },
    {
      title: "Latihan junior",
      headline: "Giliran tim junior merumput",
      text: "Pelatih memajukan jadwal latihan tim junior. Para orang tua diminta menjemput anak-anak seusai latihan sore.",
      flow: 1.16,
      budget: -500,
      rivals: 0,
      interest: 0.06,
      fee: 0,
      peaks: [75],
      duration: 30,
    },
    {
      title: "Tribun diperbaiki",
      headline: "Bangku tribun dibongkar",
      text: "Petugas mengganti papan kayu yang lapuk di sisi lapangan. Selama pekerjaan berlangsung, hanya satu tim yang mendapat jadwal latihan.",
      flow: 0.72,
      budget: 0,
      rivals: -1,
      interest: -0.03,
      fee: 0,
      peaks: [145],
      duration: 18,
    },
  ],
  kampung: [
    {
      scene: "wedding",
      title: "Hajatan warga",
      headline: "Hajatan warga semarakkan Kampung Melati",
      text: "Janur kuning menghiasi pintu gang. Keluarga kedua mempelai membagi undangan resepsi menjadi dua sesi agar para tamu mendapat tempat duduk.",
      flow: 1.65,
      budget: 1000,
      rivals: 2,
      interest: 0.09,
      fee: 7000,
      peaks: [45, 135],
      duration: 32,
    },
    {
      scene: "roadwork",
      title: "Perbaikan jalan",
      headline: "Penyeberangan barat ditutup",
      text: "Pekerja mengupas aspal di ujung barat Kampung Melati. Petugas mengalihkan pejalan kaki ke simpang utama selama perbaikan jalan.",
      flow: 0.62,
      budget: 0,
      rivals: -1,
      interest: -0.05,
      fee: -3000,
      peaks: [60],
      duration: 22,
    },
    {
      scene: "stage",
      title: "Pentas anak",
      headline: "Anak-anak Melati naik pentas",
      text: "Anak-anak kampung membawakan lakon pilihan mereka sendiri. Seusai pertunjukan, para pemain akan berfoto bersama keluarga di depan panggung.",
      flow: 1.35,
      budget: 500,
      rivals: 1,
      interest: 0.08,
      fee: 3000,
      peaks: [155],
      duration: 42,
    },
  ],
  park: [
    {
      title: "Senam bersama",
      headline: "Senam massal di tepi kolam",
      text: "Kelompok senam dari sejumlah kelurahan menggelar latihan bersama di taman. Instruktur memimpin gerakan dari pelataran air mancur.",
      flow: 1.27,
      budget: 0,
      rivals: 1,
      interest: 0.12,
      fee: 4000,
      peaks: [75],
      duration: 35,
    },
    {
      title: "Wisata sekolah",
      headline: "Dua sekolah bertamu ke taman",
      text: "Dua rombongan pelajar bergantian mengikuti tur kebun. Setiap murid mendapat tugas menggambar satu jenis tanaman yang mereka jumpai.",
      flow: 1.35,
      budget: -500,
      rivals: 0,
      interest: 0.04,
      fee: 2000,
      peaks: [35, 105],
      duration: 25,
    },
    {
      title: "Konser taman",
      headline: "Konser gratis di Taman Kota",
      text: "Orkes kota menggelar konser terbuka menjelang petang. Panitia mempersilakan penonton membawa tikar untuk duduk di rumput.",
      flow: 1.42,
      budget: 1000,
      rivals: 2,
      interest: 0.1,
      fee: 7000,
      peaks: [160],
      duration: 60,
    },
  ],
  office: [
    {
      title: "Hari gajian",
      headline: "Gaji cair, rencana makan bersama bermunculan",
      text: "Sejumlah perusahaan di kawasan halte mencairkan gaji hari ini. Beberapa regu kerja sudah memesan meja untuk makan bersama sepulang kantor.",
      flow: 1.2,
      budget: 1000,
      rivals: 1,
      interest: 0.07,
      fee: 7000,
      peaks: [155],
      duration: 65,
    },
    {
      title: "Kerja dari rumah",
      headline: "Gedung kantor lengang seharian",
      text: "Sejumlah perusahaan menerapkan jadwal kerja dari rumah. Hanya petugas piket dan teknisi yang dijadwalkan masuk ke gedung.",
      flow: 0.6,
      budget: 0,
      rivals: -1,
      interest: -0.06,
      fee: -11000,
      peaks: [190],
      duration: 35,
    },
    {
      title: "Bus pengganti",
      headline: "Bus pengganti singgah di halte",
      text: "Dua rute bus untuk sementara berbagi tempat pemberhentian. Petugas memasang papan rute darurat di depan kompleks perkantoran.",
      flow: 1.32,
      budget: -500,
      rivals: 0,
      interest: 0.08,
      fee: 3000,
      peaks: [95, 180],
      duration: 25,
    },
  ],
  market: [
    {
      title: "Festival kuliner",
      headline: "Festival kuliner buka tiga sesi",
      text: "Pedagang dari berbagai penjuru kota membawa sajian khas kampung masing-masing. Deretan gerai minuman menempati sisi pintu masuk pasar.",
      flow: 1.38,
      budget: 1000,
      rivals: 2,
      interest: 0.1,
      fee: 14000,
      peaks: [30, 115, 190],
      duration: 38,
    },
    {
      title: "Panggung musik",
      headline: "Dua grup lokal berbagi panggung",
      text: "Dua grup musik asal kota ini tampil bergantian di pasar. Panitia menyisihkan waktu di antara penampilan untuk mengganti peralatan panggung.",
      flow: 1.24,
      budget: 500,
      rivals: 1,
      interest: 0.12,
      fee: 9000,
      peaks: [72, 172],
      duration: 38,
    },
    {
      title: "Pasar hemat",
      headline: "Pedagang gelar malam obral",
      text: "Bendera potongan harga berjajar di lorong pasar. Paguyuban pedagang membagikan kupon belanja dalam dua gelombang malam ini.",
      flow: 1.15,
      budget: -1000,
      rivals: 1,
      interest: 0.02,
      fee: -7000,
      peaks: [50, 140],
      duration: 55,
    },
  ],
};

const normal: Record<Venue, string> = {
  court: "Latihan futsal",
  kampung: "Pulang latihan",
  office: "Jam pulang kantor",
  park: "Jalan sore",
  market: "Pasar malam",
};
const baseline: Record<
  Venue,
  { budget: number; rivals: number; rate: number }
> = {
  court: { budget: 5500, rivals: 1, rate: 0.126 },
  kampung: { budget: 5000, rivals: 2, rate: 0.15 },
  park: { budget: 5000, rivals: 2, rate: 0.214 },
  office: { budget: 7000, rivals: 2, rate: 0.152 },
  market: { budget: 5500, rivals: 3, rate: 0.145 },
};
function hash(n: number) {
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return (n ^ (n >>> 16)) >>> 0;
}
export function weatherAt(
  day: number,
  tick: number,
  seed: number,
  legacy = false,
) {
  if (legacy || day < 3) return weather(day);
  const pattern = hash(seed + day * 389) % 10;
  if (pattern === 0 || pattern === 1)
    return tick >= 90 && tick < 155 ? days[2] : days[0];
  if (pattern === 2) return tick < 120 ? days[2] : days[0];
  return days[pattern < 5 ? 2 : pattern < 8 ? 1 : 0];
}
export function localStory(id: Venue, day: number, seed: number) {
  const index = venueIds.indexOf(id),
    week = Math.floor(day / 7),
    weekday = day % 7;
  // Three districts have a story each day. Rotate the districts
  // and the stories independently so later weeks have different calendars.
  const calendar = hash((seed ^ defaultSeed) + week * 723);
  const rotation = calendar % 5;
  const slot = (weekday * 2 + index + rotation) % 5;
  return slot >= 2
    ? stories[id][(weekday + index * 2 + Math.floor(calendar / 5)) % 3]
    : undefined;
}

export function forecast(
  id: Venue,
  day: number,
  seed: number,
  popularity = 40,
  legacy = false,
) {
  const story = legacy ? undefined : localStory(id, day, seed);
  const weekday = day % 7;
  const weekend = weekday >= 5;
  const profile = baseline[id];
  const weekendFlow = !weekend
    ? 1
    : id === "park"
      ? 2
      : id === "office"
        ? 0.6
        : id === "market"
          ? 1.16
          : 1.1;
  const changes = [0, 90, 120, 155]
    .filter(
      (t) =>
        !t ||
        weatherAt(day, t, seed, legacy) !== weatherAt(day, t - 1, seed, legacy),
    )
    .map((t) => ({ at: t, sky: weatherAt(day, t, seed, legacy) }));
  const sky = changes[0].sky;
  const peaks = story?.peaks ?? (id === "court" ? [sky.rush] : waves(id, day));
  const duration = story?.duration ?? (id === "court" ? 24 : 60);
  const baseRent = venues[id].rent;
  const rent = legacy
    ? baseRent
    : baseRent +
      (story?.fee ?? 0) +
      (weekend
        ? { court: 0, kampung: 1000, park: 5000, office: -6000, market: 5000 }[
            id
          ]
        : 0) -
      (sky.ice < 0 && id !== "court" ? Math.round(baseRent / 10000) * 1000 : 0);
  const rivals = Math.max(
    0,
    Math.min(
      4,
      profile.rivals +
        (story?.rivals ?? 0) +
        (weekend && id === "park" ? 1 : 0) -
        (sky.ice < 0 ? 1 : 0),
    ),
  );
  const bonus = story?.budget ?? 0;
  const interest = (story?.interest ?? 0) + (popularity - 40) * 0.004;
  const rate =
    profile.rate *
    (story?.flow ?? 1) *
    weekendFlow *
    (1 + (popularity - 40) * 0.002);
  const title =
    story?.title ?? (weekend && id === "park" ? "Akhir pekan" : normal[id]);
  return {
    id,
    day,
    seed,
    title,
    scene: story?.scene,
    event: !!story,
    weekend,
    peaks,
    duration,
    changes,
    rent,
    rivals,
    bonus,
    budget: profile.budget + bonus,
    rate,
    interest,
    legacy,
  };
}
export type Forecast = ReturnType<typeof forecast>;

export function conditions(f: Forecast, tick: number) {
  const sky = f.changes.findLast((c) => c.at <= tick)!.sky;
  const peak = f.peaks.find((p) => tick >= p && tick < p + f.duration);
  let surge = 1;
  if (peak !== undefined) {
    surge =
      f.id === "court"
        ? 4.6
        : f.id === "office"
          ? 3
          : f.id === "kampung" && !f.event
            ? (tick - peak) % 12 < 4
              ? 5.5
              : 0.45
            : 3.5;
  }
  const flow = f.rate * surge * (sky.ice < 0 ? 0.8 : sky.ice > 0 ? 1.09 : 1);
  const demand =
    0.67 + sky.interest + f.interest + (peak === undefined ? 0 : 0.14);
  return { sky, flow, demand, peak };
}
export function ratings(f: Forecast, tick?: number) {
  // Integrate the forecast between rush and weather boundaries. Never sample
  // the actual random arrivals or reveal a headcount in the planning UI.
  let flow = 0,
    interest = 0;
  if (tick === undefined) {
    const cuts = [
      0,
      240,
      ...f.changes.map((c) => c.at),
      ...f.peaks.flatMap((t) => [t, t + f.duration]),
    ];
    if (f.id === "kampung" && !f.event)
      for (let t = 90; t < 150; t += 12) cuts.push(t, t + 4);
    cuts.sort((a, b) => a - b);
    for (let i = 1; i < cuts.length; i++) {
      const span = cuts[i] - cuts[i - 1];
      if (!span) continue;
      const state = conditions(f, cuts[i - 1]);
      flow += (state.flow * span) / 240;
      interest += (state.demand * state.flow * span) / 240;
    }
    interest /= flow;
  } else {
    const state = conditions(f, tick);
    flow = state.flow;
    interest = state.demand;
  }
  const grade = (value: number) => Math.min(5, Math.max(1, Math.round(value)));
  return [
    grade(flow * 11.5),
    grade((f.budget - 3500) / 650),
    1 + f.rivals,
    grade((interest - 0.36) * 9),
  ];
}
