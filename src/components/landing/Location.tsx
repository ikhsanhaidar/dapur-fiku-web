import type { Site } from "@/lib/content";
import styles from "./landing.module.css";

export function Location({ site }: { site: Site }) {
  return (
    <section className={styles.section}>
      <span className="eyebrow">Ambil di sini</span>
      <h2 className={styles.h2Small}>
        {site.address}, <em>Bekasi</em>
      </h2>
      {site.mapsEmbedUrl && (
        <iframe
          className={styles.map}
          src={site.mapsEmbedUrl}
          title="Peta lokasi Dapur Fiku"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      )}
      <p className="label">Jam ambil · {site.pickupHours}</p>
      <a className="btn btn-outline" href={site.mapsUrl} target="_blank" rel="noopener">
        Buka di Google Maps
      </a>
    </section>
  );
}
