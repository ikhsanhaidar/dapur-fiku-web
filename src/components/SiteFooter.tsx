import Image from "next/image";
import Link from "next/link";
import type { Site } from "@/lib/content";
import { waUrl } from "@/lib/order";
import styles from "./shared.module.css";

export function SiteFooter({ site, year }: { site: Site; year: number }) {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerBrand}>
        <Image src="/logo-dapur-fiku.png" alt="" width={56} height={56} />
        <div>
          <div className={styles.footerName}>{site.name}</div>
          <div className={styles.footerTag}>{site.categoryLabel} · Bekasi</div>
        </div>
      </div>
      <nav className={styles.footerLinks} aria-label="Tautan">
        <a href={site.instagram} target="_blank" rel="noopener">
          Instagram
        </a>
        <a href={waUrl(site.whatsapp, site.askGreeting)} target="_blank" rel="noopener">
          WhatsApp
        </a>
        <Link href="/menu">Menu</Link>
      </nav>
      <span className={styles.copyright}>
        © {year} {site.name}
      </span>
    </footer>
  );
}
