export type AnalyticsEvent = "kirim_whatsapp" | "pesan_acara" | "tanya_whatsapp";

declare global {
  interface Window {
    umami?: { track: (event: string) => void };
  }
}

/** Mencatat klik ke Umami bila skripnya termuat. Analitik tidak boleh mengganggu pesanan. */
export function track(event: AnalyticsEvent): void {
  try {
    window.umami?.track(event);
  } catch {
    // Diblokir ad-blocker atau gagal jaringan: abaikan.
  }
}
