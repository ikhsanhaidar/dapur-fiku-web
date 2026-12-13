"use client";

import type { Site } from "@/lib/content";
import { track } from "@/lib/analytics";
import { waUrl } from "@/lib/order";

export function AskWhatsApp({ site }: { site: Site }) {
  return (
    <a
      className="btn btn-outline"
      href={waUrl(site.whatsapp, site.askGreeting)}
      target="_blank"
      rel="noopener"
      onClick={() => track("tanya_whatsapp")}
    >
      Tanya via WhatsApp
    </a>
  );
}
