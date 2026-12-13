import { About } from "@/components/landing/About";
import { ClosingCta } from "@/components/landing/ClosingCta";
import { Events } from "@/components/landing/Events";
import { Faq } from "@/components/landing/Faq";
import { Favorites } from "@/components/landing/Favorites";
import { Hero } from "@/components/landing/Hero";
import { HowToOrder } from "@/components/landing/HowToOrder";
import { Location } from "@/components/landing/Location";
import { MenuThisWeek } from "@/components/landing/MenuThisWeek";
import { Reviews } from "@/components/landing/Reviews";
import { WhyPreorder } from "@/components/landing/WhyPreorder";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Ticker } from "@/components/Ticker";
import { getContent } from "@/lib/content";
import { currentYear } from "@/lib/year";

export default async function Home() {
  const { site, menu, faq, reviews } = getContent();
  const featured = menu.products.filter((p) => p.featured);
  const cutoff = site.cutoffTime.replace(":", ".");

  return (
    <div className="page">
      <SiteHeader variant="landing" site={site} />
      <main>
        <Hero site={site} featured={featured[0]} />
        <Ticker items={["PO buka sekarang", `Pesan sebelum pukul ${cutoff} untuk besok`, "Kuota terbatas"]} />
        <WhyPreorder items={site.whyPreorder} />
        <MenuThisWeek menu={menu} />
        <Favorites products={featured} />
        <HowToOrder />
        <Events site={site} />
        <About about={site.about} />
        <Reviews reviews={reviews} />
        <Faq items={faq} />
        <Location site={site} />
        <ClosingCta site={site} />
      </main>
      <SiteFooter site={site} year={await currentYear()} />
    </div>
  );
}
