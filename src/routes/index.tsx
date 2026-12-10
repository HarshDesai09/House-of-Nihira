import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Hero3D } from "@/components/site/Hero3D";
import { TrustRibbon } from "@/components/site/TrustRibbon";
import { FestivalBanner } from "@/components/site/FestivalBanner";
import { Collections } from "@/components/site/Collections";
import { Featured } from "@/components/site/Featured";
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

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "House of Nihira — Timeless Elegance. Crafted for Generations." },
      {
        name: "description",
        content:
          "House of Nihira — handcrafted diamond rings, gold necklaces, bridal jewellery, mangalsutra and fine Indian jewellery. BIS Hallmarked. IGI Certified. Mumbai.",
      },
      { property: "og:title", content: "House of Nihira — Luxury Indian Jewellery" },
      {
        property: "og:description",
        content:
          "Timeless Elegance. Crafted for Generations. Shop fine Indian jewellery — diamonds, gold, bridal sets & more.",
      },
      {
        name: "keywords",
        content:
          "luxury jewellery India, diamond jewellery, bridal jewellery, gold rings, mangalsutra, bangles, House of Nihira",
      },
    ],
  }),
});

function Index() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <JsonLd data={organizationSchema()} />
      <JsonLd data={websiteSchema()} />
      <Header />
      <Hero3D />
      <TrustRibbon />
      <FestivalBanner />
      <Collections />
      <Featured />
      <BridalBanner />
      <BestSellers />
      <DiscoverTools />
      <WhyNihira />
      <Testimonials />
      <InstagramGallery />
      <PressSection />
      <RecentlyViewed />
      <Newsletter />
      <VisitStore />
      <Footer />
    </main>
  );
}
