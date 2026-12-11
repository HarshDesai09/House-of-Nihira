import { createFileRoute } from "@tanstack/react-router";
import { LegalLayout } from "@/components/site/LegalLayout";
import { CmsPage } from "@/components/site/CmsPage";
import { publicPageFn } from "@/rpc";

export const Route = createFileRoute("/terms")({
  component: TermsPage,
  loader: async () => {
    const r = await publicPageFn({ data: { slug: "terms" } });
    return { cms: r?.ok ? r.page : null };
  },
  head: ({ loaderData }) => ({
    meta: loaderData?.cms
      ? [
          { title: `${loaderData.cms.seoTitle || loaderData.cms.title}, House of Nihira` },
          { name: "description", content: loaderData.cms.seoDescription || loaderData.cms.title },
        ]
      : [
          { title: "Terms of Service, House of Nihira" },
          {
            name: "description",
            content:
              "The terms and conditions governing your use of the House of Nihira website and purchases.",
          },
        ],
    links: [{ rel: "canonical", href: "https://houseofnihira.com/terms" }],
  }),
});

function TermsPage() {
  const { cms } = Route.useLoaderData();
  if (cms) return <CmsPage page={cms} />;
  return (
    <LegalLayout
      title="Terms of Service"
      updated="5 June 2026"
      intro="These terms govern your use of houseofnihira.com and any purchase you make. Please read them carefully. By placing an order you agree to these terms."
      sections={[
        {
          heading: "Products & Pricing",
          body: [
            "All jewellery is handcrafted and BIS Hallmarked. Gold and diamond weights are accurate to industry tolerances. Stone colour may vary slightly from images due to screen settings.",
            "Prices are shown in Indian Rupees (INR) and include applicable GST. Gold-rate-linked prices may change; the price at the time of order confirmation applies.",
            "We reserve the right to correct pricing errors and to limit quantities.",
          ],
        },
        {
          heading: "Orders & Payment",
          body: [
            "An order is confirmed once payment is successfully received via Razorpay (card, UPI, netbanking) or accepted for Cash on Delivery where available.",
            "We may cancel an order due to stock unavailability, suspected fraud, or pricing errors, with a full refund.",
          ],
        },
        {
          heading: "Certification & Authenticity",
          body: [
            "Diamonds above 0.30ct ship with an IGI or GIA certificate. All gold carries a BIS Hallmark with HUID. Certificates can be verified on our Verify page.",
          ],
        },
        {
          heading: "Warranty & Care",
          body: [
            "Every piece carries a lifetime warranty against manufacturing defects and complimentary annual cleaning. The warranty excludes damage from misuse, accidents, or unauthorised repairs.",
          ],
        },
        {
          heading: "Intellectual Property",
          body: [
            "All content, designs, images, and the House of Nihira name are our property and may not be reproduced without permission.",
          ],
        },
        {
          heading: "Limitation of Liability",
          body: [
            "To the extent permitted by law, House of Nihira is not liable for indirect or consequential losses. Our maximum liability is limited to the value of the product purchased.",
            "These terms are governed by the laws of India, with jurisdiction in Hyderabad, Telangana.",
          ],
        },
      ]}
    />
  );
}
