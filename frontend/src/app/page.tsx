import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { MarketingSections } from "@/components/landing/MarketingSections";
import { ResourcesSection } from "@/components/landing/ResourcesSection";
import { CtaSection } from "@/components/landing/CtaSection";
import { fetchSiteContent } from "@/lib/content";

// ============================================================================
// LANDING PAGE — async Server Component.
//
// It fetches the admin-editable marketing content on the server (fresh each
// request, cache: "no-store") and passes it down. Staying server-rendered
// keeps first paint fast and SEO-friendly; nothing here needs the browser.
// ============================================================================
export default async function LandingPage() {
  const content = await fetchSiteContent();

  return (
    <main>
      <HeroSection />
      <HowItWorks />
      <MarketingSections content={content} />
      <ResourcesSection />
      <CtaSection />
    </main>
  );
}
