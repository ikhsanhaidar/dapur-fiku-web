export type AnalyticsEvent = "kirim_whatsapp" | "pesan_acara" | "tanya_whatsapp";

export function track(event: AnalyticsEvent): void {
  void event;
}
