import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { TrustRibbon } from "@/components/site/TrustRibbon";
import { FestivalBanner } from "@/components/site/FestivalBanner";
import { Collections } from "@/components/site/Collections";
import { Featured } from "@/components/site/Featured";
import { FeaturedProducts } from "@/components/site/FeaturedProducts";
import { BridalBanner } from "@/components/site/BridalBanner";
import { BestSellers } from "@/components/site/BestSellers";
import { WhyNihira } from "@/components/site/WhyNihira";
import { Testimonials } from "@/components/site/Testimonials";
import { InstagramGallery } from "@/components/site/InstagramGallery";
import { DiscoverTools } from "@/components/site/DiscoverTools";
import { PressSection } from "@/components/site/PressSection";
import { RecentlyViewed } from "@/components/site/RecentlyViewed";
import { Newsletter } from "@/components/site/Newsletter";
import { VisitStore } from "@/components/site/VisitStore";
import { Footer } from "@/components/site/Footer";
import { JsonLd, organizationSchema, websiteSchema } from "@/components/site/JsonLd";
import { publicSettingsFn } from "@/rpc";

export const Route = createFileRoute("/")({
  component: Index,
  loader: async () => {
    const settings = (await publicSettingsFn()) as Record<string, string>;
    return { settings };
  },
  head: ({ loaderData }) => {
    const s = loaderData?.settings ?? {};
    const title =
      s.seo_title || "House of Nihira — Timeless Elegance. Crafted for Generations.";
    const description =
      s.seo_description ||
      "House of Nihira — handcrafted diamond rings, gold necklaces, bridal jewellery, mangalsutra and fine Indian jewellery. BIS Hallmarked. IGI Certified.";
    const keywords =
      s.seo_keywords ||
      "luxury jewellery India, diamond jewellery, bridal jewellery, gold rings, mangalsutra, bangles, House of Nihira";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { name: "keywords", content: keywords },
      ],
    };
  },
});

function Index() {
  const { settings } = Route.useLoaderData() as { settings: Record<string, string> };
  const show = (key: string) => settings[`home_hide_${key}`] !== "1";
  return (
    <main className="min-h-screen bg-background text-foreground">
      <JsonLd data={organizationSchema()} />
      <JsonLd data={websiteSchema()} />
      <Header />
      <Hero
        tagline={settings.home_hero_tagline || undefined}
        intro={settings.home_hero_intro || undefined}
        ctaPrimary={settings.home_cta_primary || undefined}
        ctaSecondary={settings.home_cta_secondary || undefined}
      />
      <TrustRibbon />
      <FestivalBanner />
      {show("featuredproducts") && <FeaturedProducts />}
      {show("collections") && <Collections />}
      {show("featured") && <Featured />}
      {show("bridal") && <BridalBanner />}
      {show("bestsellers") && <BestSellers />}
      {show("discover") && <DiscoverTools />}
      {show("why") && <WhyNihira />}
      {show("testimonials") && <Testimonials />}
      {show("instagram") && <InstagramGallery />}
      {show("press") && <PressSection />}
      <RecentlyViewed />
      {show("newsletter") && <Newsletter />}
      {show("visit") && <VisitStore />}
      <Footer />
    </main>
  );
}
