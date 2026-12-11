import { createFileRoute } from "@tanstack/react-router";
import { LegalLayout } from "@/components/site/LegalLayout";
import { CmsPage } from "@/components/site/CmsPage";
import { publicPageFn } from "@/rpc";
import { STORE } from "@/data/brand";

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
  loader: async () => {
    const r = await publicPageFn({ data: { slug: "privacy" } });
    return { cms: r?.ok ? r.page : null };
  },
  head: ({ loaderData }) => ({
    meta: loaderData?.cms
      ? [
          { title: `${loaderData.cms.seoTitle || loaderData.cms.title}, House of Nihira` },
          { name: "description", content: loaderData.cms.seoDescription || loaderData.cms.title },
        ]
      : [
          { title: "Privacy Policy, House of Nihira" },
          {
            name: "description",
            content: "How House of Nihira collects, uses, and protects your personal information.",
          },
        ],
    links: [{ rel: "canonical", href: "https://houseofnihira.com/privacy" }],
  }),
});

function PrivacyPage() {
  const { cms } = Route.useLoaderData();
  if (cms) return <CmsPage page={cms} />;
  return (
    <LegalLayout
      title="Privacy Policy"
      updated="5 June 2026"
      intro="House of Nihira respects your privacy. This policy explains what information we collect, how we use it, and the choices you have. By using our website you agree to the practices described here."
      sections={[
        {
          heading: "Information We Collect",
          body: [
            "Account & contact details: your name, mobile number, email, and shipping address when you create an account or place an order.",
            "Order information: items purchased, payment status, and delivery details. We do not store full card numbers, payments are processed securely by Razorpay.",
            "Usage data: pages viewed, wishlist and cart contents (stored in your browser), and device information used to improve the site.",
          ],
        },
        {
          heading: "How We Use Your Information",
          body: [
            "To process and deliver your orders, send order confirmations, and provide customer support.",
            "To send you transactional messages (OTP, order updates) and, only with your consent, marketing about new collections and offers.",
            "To prevent fraud, comply with legal obligations, and improve our products and service.",
          ],
        },
        {
          heading: "Sharing Your Information",
          body: [
            "We share data only with trusted partners who help us operate: payment gateways (Razorpay), SMS/email providers, and logistics partners, strictly to fulfil your order.",
            "We never sell your personal data. We may disclose information if required by law.",
          ],
        },
        {
          heading: "Data Security & Retention",
          body: [
            "We use industry-standard security including encrypted connections (HTTPS) and tokenised sessions. Payment data is handled by PCI-DSS compliant providers.",
            "We retain order records as required for tax and warranty purposes. You can request deletion of your account data at any time.",
          ],
        },
        {
          heading: "Your Rights",
          body: [
            `You may access, correct, or delete your personal information, and opt out of marketing, by emailing ${STORE.email}.`,
            "Cookies: we use minimal cookies/local storage to remember your bag, wishlist, and preferences. You can clear these in your browser at any time.",
          ],
        },
      ]}
    />
  );
}
