export const seed = 7;
export const days = [
  { weather: "Cerah", rush: 120, interest: 0, ice: 0 },
  { weather: "Panas", rush: 120, interest: 0.12, ice: 1 },
  { weather: "Hujan", rush: 150, interest: -0.18, ice: -1 },
];
export const ingredients = ["tea", "sugar", "ice", "cups"] as const;
export type Key = (typeof ingredients)[number];
export type Stock = Record<Key, number>;
export const packs = { tea: 10, sugar: 20, ice: 20, cups: 20 };
export const cost = { tea: 1000, sugar: 250, ice: 200, cups: 300 };
export const sizes = ["small", "medium", "large"] as const;
export type Size = (typeof sizes)[number];
export const bundles = {
  small: { label: "Kecil", packs: 1, discount: 0 },
  medium: { label: "Sedang", packs: 3, discount: 10 },
  large: { label: "Besar", packs: 5, discount: 20 },
};
export function bundle(key: Key, size: Size) {
  const tier = bundles[size];
  const quantity = packs[key] * tier.packs;
  const price = (quantity * cost[key] * (100 - tier.discount)) / 100;
  return { ...tier, quantity, price };
}
export const order = { tea: 1, sugar: 1, ice: 2, cups: 1 };
export const defaults = {
  tea: 2,
  sugar: 3,
  ice: 2,
  price: 5000,
  pots: 1,
  order,
};

export const venues = {
  court: {
    name: "Lapangan Sore",
    rent: 0,
    unlock: 0,
    description:
      "Dua tim keluar setelah peluit. Siapkan teh sebelum antrean terbentuk.",
  },
  kampung: {
    name: "Kampung Melati",
    rent: 8000,
    unlock: 0,
    description:
      "Warga datang dari gang dan penyeberangan. Anak-anak pulang latihan bersama menjelang sore.",
  },
  park: {
    name: "Taman Kota",
    rent: 15000,
    unlock: 40,
    description:
      "Warga datang sepanjang sore. Taman biasanya lebih ramai saat akhir pekan.",
  },
  office: {
    name: "Halte Kantor",
    rent: 35000,
    unlock: 100,
    description:
      "Pekerja suka teh pekat dan sedikit gula. Mereka hanya mau menunggu 8 menit.",
  },
  market: {
    name: "Pasar Malam",
    rent: 55000,
    unlock: 200,
    description:
      "Dua gelombang pengunjung datang beruntun. Jaga stok dan percepat pelayanan.",
  },
} as const;
export type Venue = keyof typeof venues;
export const venueIds = Object.keys(venues) as Venue[];
export const equipment = {
  cooler: {
    name: "Kotak es",
    price: 45000,
    description: "Saat panas, es mencair 1 takar per jam, dari 2.",
  },
  kettle: {
    name: "Ketel cepat",
    price: 85000,
    description: "Waktu menyeduh turun dari 12 ke 7 menit.",
  },
  dispenser: {
    name: "Dispenser ekstra",
    price: 120000,
    description: "Tambah 10 gelas di semua ukuran lapak.",
  },
  large: {
    name: "Gerobak Besar",
    price: 65000,
  },
  kiosk: {
    name: "Kios Es Teh",
    price: 160000,
  },
} as const;
export const tools = ["cooler", "kettle", "dispenser"] as const;
export type Upgrade = keyof typeof equipment;
export const upgrades = Object.keys(equipment) as Upgrade[];
export const wage = 25000;
export const campaignDays = 14;
export function weather(day: number) {
  return days[day % days.length];
}
export function waves(venue: Venue, day: number) {
  switch (venue) {
    case "court":
      return [weather(day).rush];
    case "kampung":
      return [90];
    case "park":
      return [];
    case "office":
      return [180];
    case "market":
      return [45, 155];
  }
}

export const staffedQueueAdvice =
  "antrean panjang. Pertimbangkan lokasi yang lebih sepi saat ada acara besar.";
