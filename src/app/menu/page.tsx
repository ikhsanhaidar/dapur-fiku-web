import type { Metadata } from "next";
import { MenuOrder } from "@/components/menu/MenuOrder";
import { SiteHeader } from "@/components/SiteHeader";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Menu PO",
  description: "Pilih menu, ukuran, dan tanggal ambil, lalu kirim pesanan pre-order lewat WhatsApp.",
};

export default function MenuPage() {
  const { site, menu } = getContent();
  return (
    <div className="page">
      <SiteHeader variant="menu" site={site} />
      <main>
        <MenuOrder menu={menu} site={site} />
      </main>
    </div>
  );
}
