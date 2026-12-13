import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getContent } from "@/lib/content";
import { currentYear } from "@/lib/year";

export default async function Home() {
  const { site } = getContent();
  return (
    <div className="page">
      <SiteHeader variant="landing" site={site} />
      <main />
      <SiteFooter site={site} year={await currentYear()} />
    </div>
  );
}
