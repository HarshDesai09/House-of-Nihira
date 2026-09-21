import { createFileRoute } from "@tanstack/react-router";
import { LegalLayout } from "@/components/site/LegalLayout";
import { deliveryWindow } from "@/config/businessConfig";

export const Route = createFileRoute("/shipping-policy")({
  component: ShippingPolicyPage,
  head: () => ({
    meta: [
      { title: "Shipping & Refund Policy, House of Nihira" },
      {
        name: "description",
        content:
          "Delivery timelines, shipping charges, returns, and refund policy for House of Nihira.",
      },
    ],
  }),
});

function ShippingPolicyPage() {
  return (
    <LegalLayout
      title="Shipping & Refund Policy"
      updated="5 June 2026"
      intro="We want your House of Nihira piece to reach you safely and beautifully. Here's everything about delivery, returns, and refunds."
      sections={[
        {
          heading: "Shipping",
          body: [
            "Complimentary, fully-insured delivery on all orders across India. Your piece is signature-required on delivery.",
            `Dispatch within 1–2 business days for in-stock items; 4–6 weeks for custom and made-to-order pieces. Standard delivery arrives in ${deliveryWindow}.`,
            "International shipping is available on request, contact us for a quote and timeline.",
          ],
        },
        {
          heading: "Order Tracking",
          body: [
            "Once dispatched, you'll receive a tracking number by SMS and email. You can also track your order any time on our Track Order page.",
          ],
        },
        {
          heading: "Returns & Exchanges",
          body: [
            "We accept returns within 14 days of delivery for unworn, unaltered pieces in original packaging with all certificates.",
            "Custom-designed, engraved, and resized pieces are final sale and cannot be returned.",
            "One complimentary ring resize is offered within 30 days. Start a return on our Returns page.",
          ],
        },
        {
          heading: "Refunds",
          body: [
            "Once we receive and inspect your returned item, refunds are processed within 5–7 business days to your original payment method.",
            "Making charges are non-refundable on buyback. Shipping for eligible returns is free, we provide a prepaid, insured label.",
          ],
        },
        {
          heading: "Lifetime Buyback & Exchange",
          body: [
            "Exchange any House of Nihira gold piece at 100% of its prevailing gold value, or sell it back at 95%. See our Buyback page for details.",
          ],
        },
      ]}
    />
  );
}
