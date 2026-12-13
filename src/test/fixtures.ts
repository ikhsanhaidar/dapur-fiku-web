import type { Menu, Site } from "@/lib/content";

export const site: Site = {
  name: "Dapur Fiku",
  categoryLabel: "Jus, kue kering & hampers",
  whatsapp: "6281234567890",
  instagram: "https://instagram.com/dapurfiku",
  address: "Jl. Melati 5",
  mapsUrl: "https://maps.google.com/?q=dapur+fiku",
  pickupHours: "Setiap hari, 10.00–17.00",
  cutoffTime: "18:00",
  maxDaysAhead: 14,
  closedDates: [],
  heroLine: "Jus dan kue kering rumahan.",
  whyPreorder: [{ title: "Dibuat setelah dipesan", text: "Segar." }],
  about: { title: "Arti nama Fiku", story: "Cerita." },
  events: { text: "Minimal 20 porsi.", whatsappGreeting: "Halo, saya mau pesan untuk acara.", image: null },
  askGreeting: "Halo, saya mau tanya.",
};

export const menu: Menu = {
  categories: [
    { id: "jus", label: "Jus" },
    { id: "kue-kering", label: "Kue kering" },
  ],
  products: [
    {
      id: "nastar",
      name: "Nastar",
      category: "kue-kering",
      description: "Isi selai nanas.",
      image: null,
      featured: true,
      fullDates: [],
      sizes: [
        { id: "kecil", label: "Toples kecil", price: 60000 },
        { id: "besar", label: "Toples besar", price: 85000, packagingFee: 3000 },
      ],
    },
    {
      id: "jus",
      name: "Jus Mangga",
      category: "jus",
      description: "Mangga segar.",
      image: null,
      featured: true,
      fullDates: ["2026-12-19"],
      sizes: [{ id: "1l", label: "Botol 1 L", price: 45000 }],
    },
  ],
};
