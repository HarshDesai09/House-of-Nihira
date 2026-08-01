/**
 * RPC boundary — TanStack Start server functions the frontend calls.
 *
 * Lives OUTSIDE the src/server folder so client modules may import it (the
 * import-protection plugin denies any client import of the server folder).
 * Domain logic is imported LAZILY inside each handler, so the server-only code
 * (node:fs / Cloudflare D1) never enters the client bundle — handler bodies are
 * stripped client-side and replaced by an RPC fetch.
 */
import { createServerFn } from "@tanstack/react-start";
import type { CreateOrderInput } from "@/server/commerce";
import type {
  Order,
  OrderItem,
  RepairRequest,
  Inquiry,
  ReturnRequest,
  Appointment,
  SavingsPlan,
  BuybackRequest,
} from "@/server/db";

// ── Live gold rates ────────────────────────────────────────────────────────
export const goldRatesFn = createServerFn({ method: "GET" }).handler(async () =>
  (await import("@/server/gold")).getGoldRates(),
);

export const instagramFeedFn = createServerFn({ method: "GET" }).handler(async () =>
  (await import("@/server/instagram")).getInstagramPosts(),
);

// ── Auth ─────────────────────────────────────────────────────────────────
export const sendOtpFn = createServerFn({ method: "POST" })
  .inputValidator((d: { phone: string }) => d)
  .handler(async ({ data }) => (await import("@/server/auth")).requestOtp(data.phone));

export const verifyOtpFn = createServerFn({ method: "POST" })
  .inputValidator((d: { phone: string; code: string; name?: string; refCode?: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/auth")).verifyOtp(data.phone, data.code, data.name, data.refCode),
  );

export const myReferralFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string }) => d)
  .handler(async ({ data }) => (await import("@/server/auth")).getMyReferral(data.token));

export const sessionFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string }) => d)
  .handler(async ({ data }) => (await import("@/server/auth")).getSession(data.token));

// ── Commerce ───────────────────────────────────────────────────────────────
export const validateCouponFn = createServerFn({ method: "POST" })
  .inputValidator((d: { code: string; subtotal: number }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).validateCoupon(data.code, data.subtotal),
  );

export const createOrderFn = createServerFn({ method: "POST" })
  .inputValidator((d: CreateOrderInput & { token?: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).createOrder(data, data.token));

export const confirmPaymentFn = createServerFn({ method: "POST" })
  .inputValidator((d: { orderId: string; reference: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).confirmPayment(data.orderId, data.reference),
  );

export const getOrderFn = createServerFn({ method: "POST" })
  .inputValidator((d: { id: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).getOrder(data.id));

export const myOrdersFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).listMyOrders(data.token));

// ── Leads / forms ────────────────────────────────────────────────────────
export const captureLeadFn = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      email: string;
      source: "spin" | "newsletter" | "waitlist";
      rewardCode?: string;
      phone?: string;
    }) => d,
  )
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).captureLead(
      data.email,
      data.source,
      data.rewardCode,
      data.phone,
    ),
  );

export const submitInquiryFn = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      name: string;
      phone: string;
      email?: string;
      productId?: string;
      productName?: string;
      message?: string;
    }) => d,
  )
  .handler(async ({ data }) => (await import("@/server/commerce")).submitInquiry(data));

export const submitRepairFn = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      name: string;
      phone: string;
      email?: string;
      service: string;
      description: string;
      photoName?: string;
    }) => d,
  )
  .handler(async ({ data }) => (await import("@/server/commerce")).submitRepair(data));

export const submitContactFn = createServerFn({ method: "POST" })
  .inputValidator((d: { name: string; email: string; phone?: string; message: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).submitContact(data));

// ── Admin ────────────────────────────────────────────────────────────────────
export const adminLoginFn = createServerFn({ method: "POST" })
  .inputValidator((d: { pin: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).adminLogin(data.pin));

export const adminRequestOtpFn = createServerFn({ method: "POST" })
  .inputValidator((d: { email: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).requestAdminOtp(data.email));

export const adminVerifyOtpFn = createServerFn({ method: "POST" })
  .inputValidator((d: { email: string; code: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).verifyAdminOtp(data.email, data.code),
  );

export const adminDataFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).adminData(data.token));

export const adminSetOrderStatusFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; orderId: string; status: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminSetOrderStatus(
      data.token,
      data.orderId,
      data.status as Order["status"],
    ),
  );

export const adminSetRepairStatusFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; repairId: string; status: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminSetRepairStatus(
      data.token,
      data.repairId,
      data.status as RepairRequest["status"],
    ),
  );

export const adminSetInquiryStatusFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; id: string; status: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminSetInquiryStatus(
      data.token,
      data.id,
      data.status as Inquiry["status"],
    ),
  );

export const adminSetInquiryNoteFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; id: string; note: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminSetInquiryNote(data.token, data.id, data.note),
  );

// ── Content pages (CMS) ─────────────────────────────────────────────────────
export const adminListPagesFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).adminListPages(data.token));

export const adminUpsertPageFn = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      token?: string;
      id?: string;
      slug: string;
      title: string;
      body: string;
      published?: boolean;
      seoTitle?: string;
      seoDescription?: string;
      showInFooter?: boolean;
    }) => d,
  )
  .handler(async ({ data }) => {
    const { token, ...input } = data;
    return (await import("@/server/commerce")).adminUpsertPage(token, input);
  });

export const adminDeletePageFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; id: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminDeletePage(data.token, data.id),
  );

export const publicPageFn = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).getPublicPage(data.slug));

export const footerPagesFn = createServerFn({ method: "GET" }).handler(async () =>
  (await import("@/server/commerce")).getFooterPages(),
);

export const publishedPagesFn = createServerFn({ method: "GET" }).handler(async () =>
  (await import("@/server/commerce")).getPublishedPages(),
);

export const adminListCouponsFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).adminListCoupons(data.token));

export const adminUpsertCouponFn = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      token?: string;
      coupon: {
        code: string;
        type: string;
        value: number;
        minOrder?: number;
        label: string;
        active: boolean;
      };
    }) => d,
  )
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminUpsertCoupon(data.token, data.coupon),
  );

export const adminDeleteCouponFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; code: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminDeleteCoupon(data.token, data.code),
  );

export const adminInventoryFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).adminInventory(data.token));

export const adminSetStockFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; productId: string; stock: number }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminSetStock(data.token, data.productId, data.stock),
  );

export const productStockFn = createServerFn({ method: "POST" })
  .inputValidator((d: { productId: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).getProductStock(data.productId));

// ── Product overrides (admin edits name/price/image/active) ────────────────────

export const adminProductsFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).adminListProducts(data.token));

export const adminSetProductFn = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      token?: string;
      productId: string;
      patch: {
        name?: string;
        price?: number;
        salePrice?: number;
        image?: string;
        images?: string[];
        description?: string;
        collection?: string;
        certification?: string;
        sizes?: string[];
        weightGrams?: number;
        specs?: { label: string; value: string }[];
        active?: boolean;
        featured?: boolean;
        video?: string;
        dynamicPricing?: boolean;
        karat?: number;
        makingPct?: number;
        stoneValue?: number;
      };
    }) => d,
  )
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminSetProduct(data.token, data.productId, data.patch),
  );

export const adminEnableDynamicAllFn = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      token?: string;
      items: {
        productId: string;
        weightGrams: number;
        karat: number;
        makingPct: number;
        stoneValue: number;
      }[];
    }) => d,
  )
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminEnableDynamicAll(data.token, data.items),
  );

export const adminRecomputeDynamicFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminRecomputeDynamicPrices(data.token),
  );

export const productOverridesFn = createServerFn({ method: "GET" }).handler(async () =>
  (await import("@/server/commerce")).getProductOverrides(),
);

// Lazy per-product image loader. Keeps base64 uploads out of the bulk catalog
// payload; the client requests media in small batches for products that have it.
export const productMediaFn = createServerFn({ method: "POST" })
  .inputValidator((d: { ids: string[] }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).getProductMedia(data.ids ?? []));

// Admin: upload an image, returns an R2 CDN URL (or the base64 unchanged until
// R2 is configured) to store on the product.
export const uploadImageFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; dataUri: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).uploadProductImage(data.token, data.dataUri),
  );

// ── Loyalty ──────────────────────────────────────────────────────────────────
export const myPointsFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).getMyPoints(data.token));

// ── Gift cards ───────────────────────────────────────────────────────────────
export const issueGiftCardFn = createServerFn({ method: "POST" })
  .inputValidator((d: { amount: number; to?: string; message?: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).issueGiftCard(data.amount, data.to, data.message),
  );

export const checkGiftCardFn = createServerFn({ method: "POST" })
  .inputValidator((d: { code: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).checkGiftCard(data.code));

// ── Returns ──────────────────────────────────────────────────────────────────
export const submitReturnFn = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      orderId: string;
      name: string;
      email?: string;
      reason: string;
      type: "return" | "exchange";
      notes?: string;
    }) => d,
  )
  .handler(async ({ data }) => (await import("@/server/commerce")).submitReturn(data));

export const adminSetReturnStatusFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; returnId: string; status: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminSetReturnStatus(
      data.token,
      data.returnId,
      data.status as ReturnRequest["status"],
    ),
  );

// ── Reviews ──────────────────────────────────────────────────────────────────
export const submitReviewFn = createServerFn({ method: "POST" })
  .inputValidator((d: { productId: string; name: string; rating: number; text: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).submitReview(data));

export const listReviewsFn = createServerFn({ method: "POST" })
  .inputValidator((d: { productId: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).listReviews(data.productId));

// ── Custom products (public feed) ──────────────────────────────────────────────
export const customProductsFn = createServerFn({ method: "GET" }).handler(async () =>
  (await import("@/server/commerce")).getCustomProducts(),
);

// ── Admin: order fulfilment ─────────────────────────────────────────────────────
export const adminSetTrackingFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; orderId: string; number: string; carrier?: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminSetTracking(
      data.token,
      data.orderId,
      data.number,
      data.carrier,
    ),
  );

export const adminCreateOrderFn = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      token?: string;
      items: OrderItem[];
      address: Record<string, string>;
      paymentMethod: string;
      markPaid?: boolean;
    }) => d,
  )
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminCreateOrder(data.token, {
      items: data.items,
      address: data.address,
      paymentMethod: data.paymentMethod,
      markPaid: data.markPaid,
    }),
  );

// ── Admin: review moderation ─────────────────────────────────────────────────────
export const adminSetReviewHiddenFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; id: string; hidden: boolean }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminSetReviewHidden(data.token, data.id, data.hidden),
  );

export const adminDeleteReviewFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; id: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminDeleteReview(data.token, data.id),
  );

// ── Admin: gift cards ────────────────────────────────────────────────────────────
export const adminSetGiftCardActiveFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; code: string; active: boolean }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminSetGiftCardActive(data.token, data.code, data.active),
  );

// ── Admin: loyalty points ────────────────────────────────────────────────────────
export const adminAdjustPointsFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; userId: string; delta: number }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminAdjustPoints(data.token, data.userId, data.delta),
  );

// ── Admin: custom products + bulk ─────────────────────────────────────────────────
export const adminCreateProductFn = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      token?: string;
      name: string;
      category: string;
      collection?: string;
      price: number;
      salePrice?: number;
      image?: string;
      images?: string[];
      description?: string;
      sku?: string;
      weightGrams?: number;
      material?: string;
      certification?: string;
      sizes?: string[];
      specs?: { label: string; value: string }[];
      video?: string;
      featured?: boolean;
      dynamicPricing?: boolean;
      karat?: number;
      makingPct?: number;
      stoneValue?: number;
      badge?: string;
      stock?: number;
    }) => d,
  )
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminCreateProduct(data.token, data),
  );

export const adminUpdateProductFn = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      token?: string;
      id: string;
      patch: {
        name?: string;
        category?: string;
        collection?: string;
        price?: number;
        salePrice?: number;
        image?: string;
        images?: string[];
        description?: string;
        sku?: string;
        weightGrams?: number;
        material?: string;
        certification?: string;
        sizes?: string[];
        specs?: { label: string; value: string }[];
        video?: string;
        featured?: boolean;
        dynamicPricing?: boolean;
        karat?: number;
        makingPct?: number;
        stoneValue?: number;
        badge?: string;
        stock?: number;
        active?: boolean;
      };
    }) => d,
  )
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminUpdateProduct(data.token, data.id, data.patch),
  );

export const adminDeleteProductFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; id: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminDeleteProduct(data.token, data.id),
  );

export const adminBulkPriceFn = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      token?: string;
      items: { productId: string; basePrice: number }[];
      percent: number;
      roundTo?: number;
    }) => d,
  )
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminBulkPrice(
      data.token,
      data.items,
      data.percent,
      data.roundTo,
    ),
  );

export const adminBulkStockFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; productIds: string[]; stock: number }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminBulkStock(data.token, data.productIds, data.stock),
  );

// ── Admin: settings ──────────────────────────────────────────────────────────────
export const adminSetSettingsFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; values: Record<string, string> }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminSetSettings(data.token, data.values),
  );

// ── Public settings (analytics + store info) ──────────────────────────────────────
export const publicSettingsFn = createServerFn({ method: "GET" }).handler(async () =>
  (await import("@/server/commerce")).getPublicSettings(),
);

// ── Appointments ──────────────────────────────────────────────────────────────────
export const submitAppointmentFn = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      name: string;
      phone: string;
      email?: string;
      type: "virtual" | "in-store";
      preferredDate: string;
      message?: string;
    }) => d,
  )
  .handler(async ({ data }) => (await import("@/server/commerce")).submitAppointment(data));

export const adminSetAppointmentStatusFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; id: string; status: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminSetAppointmentStatus(
      data.token,
      data.id,
      data.status as Appointment["status"],
    ),
  );

// ── Back-in-stock alerts ────────────────────────────────────────────────────────────
export const submitStockAlertFn = createServerFn({ method: "POST" })
  .inputValidator((d: { productId: string; email: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).submitStockAlert(data));

// ── Product Q&A ──────────────────────────────────────────────────────────────────────
export const submitQuestionFn = createServerFn({ method: "POST" })
  .inputValidator((d: { productId: string; name: string; question: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).submitQuestion(data));

export const listQuestionsFn = createServerFn({ method: "POST" })
  .inputValidator((d: { productId: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).listQuestions(data.productId));

export const adminAnswerQuestionFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; id: string; answer: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminAnswerQuestion(data.token, data.id, data.answer),
  );

export const adminDeleteQuestionFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; id: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminDeleteQuestion(data.token, data.id),
  );

// ── AI shopping concierge ──────────────────────────────────────────────────────
export const conciergeFn = createServerFn({ method: "POST" })
  .inputValidator((d: { messages: { role: "user" | "assistant"; content: string }[] }) => d)
  .handler(async ({ data }) => (await import("@/server/concierge")).askConcierge(data.messages));

// ── Gift registry ──────────────────────────────────────────────────────────────
export const saveMyRegistryFn = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      token?: string;
      title: string;
      eventType: string;
      eventDate?: string;
      message?: string;
      productIds: string[];
    }) => d,
  )
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).saveMyRegistry(data.token, data),
  );

export const getMyRegistryFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).getMyRegistry(data.token));

export const getRegistryFn = createServerFn({ method: "POST" })
  .inputValidator((d: { code: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).getRegistry(data.code));

export const reserveRegistryItemFn = createServerFn({ method: "POST" })
  .inputValidator((d: { code: string; productId: string; byName?: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).reserveRegistryItem(data.code, data.productId, data.byName),
  );

// ── Buyback / exchange valuation ────────────────────────────────────────────────
export const submitBuybackFn = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      name: string;
      phone: string;
      email?: string;
      itemType: string;
      weightGrams?: number;
      purity?: string;
      intent: string;
      description?: string;
    }) => d,
  )
  .handler(async ({ data }) => (await import("@/server/commerce")).submitBuyback(data));

export const adminSetBuybackStatusFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; id: string; status: string; estimate?: number }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminSetBuybackStatus(
      data.token,
      data.id,
      data.status as BuybackRequest["status"],
      data.estimate,
    ),
  );

// ── Gold Savings Scheme ──────────────────────────────────────────────────────────
export const enrollSavingsFn = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      token?: string;
      name: string;
      phone: string;
      email?: string;
      monthlyAmount: number;
      tenureMonths?: number;
    }) => d,
  )
  .handler(async ({ data }) => (await import("@/server/commerce")).enrollSavings(data.token, data));

export const getMySavingsFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).getMySavings(data.token));

export const adminSetSavingsStatusFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; id: string; status: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminSetSavingsStatus(
      data.token,
      data.id,
      data.status as SavingsPlan["status"],
    ),
  );

// ── Loyalty profile + tiers ──────────────────────────────────────────────────────
export const getMyProfileFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string }) => d)
  .handler(async ({ data }) => (await import("@/server/auth")).getMyProfile(data.token));

export const updateMyProfileFn = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      token?: string;
      name?: string;
      email?: string;
      birthday?: string;
      anniversary?: string;
    }) => d,
  )
  .handler(async ({ data }) => (await import("@/server/auth")).updateMyProfile(data.token, data));

// ── Newsletter campaigns ─────────────────────────────────────────────────────────
export const adminNewsletterAudienceFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminNewsletterAudience(data.token),
  );

export const adminSendNewsletterFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; subject: string; body: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminSendNewsletter(data.token, data.subject, data.body),
  );

// ── Abandoned cart recovery ──────────────────────────────────────────────────────
export const saveAbandonedCartFn = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      token?: string;
      email: string;
      items: { name: string; qty: number; price: number }[];
      total: number;
    }) => d,
  )
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).saveAbandonedCart(data.token, data),
  );

export const adminSendCartRecoveryFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string; id: string }) => d)
  .handler(async ({ data }) =>
    (await import("@/server/commerce")).adminSendCartRecovery(data.token, data.id),
  );
