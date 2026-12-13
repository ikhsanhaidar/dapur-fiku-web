import Image from "next/image";
import Link from "next/link";
import type { Site } from "@/lib/content";
import { waUrl } from "@/lib/order";
import styles from "./shared.module.css";

export function SiteHeader({ variant, site }: { variant: "landing" | "menu"; site: Site }) {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.brand} aria-label="Ke beranda Dapur Fiku">
        <Image src="/logo-dapur-fiku.png" alt="" width={46} height={46} priority />
        <span aria-hidden="true">{site.name}</span>
      </Link>
      {variant === "landing" ? (
        <Link href="/menu" className={`btn btn-primary ${styles.headerCta}`}>
          Pre-order
        </Link>
      ) : (
        <a
          href={waUrl(site.whatsapp, site.askGreeting)}
          className={styles.iconButton}
          aria-label="Chat WhatsApp"
          target="_blank"
          rel="noopener"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 12a9 9 0 0 1-13.5 7.8L3 21l1.3-4.4A9 9 0 1 1 21 12z" />
          </svg>
        </a>
      )}
    </header>
  );
}
