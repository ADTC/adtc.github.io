export type OfferPrice = {
  low: number;
  high: number;
  note?: string;
};

export type Offer = {
  slug: string;
  title: string;
  summary: string;
  details: string[];
  price: OfferPrice | null;
  featured?: boolean;
};

export const budgetBands = [
  { value: "low", label: "Low" },
  { value: "mid", label: "Middle" },
  { value: "high", label: "High" },
] as const;

export type BudgetBand = (typeof budgetBands)[number]["value"];

export const isBudgetBand = (value: unknown): value is BudgetBand =>
  typeof value === "string" && budgetBands.some((band) => band.value === value);

export const budgetLabel = (band: BudgetBand) => budgetBands.find((item) => item.value === band)!.label;

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export const formatPriceRange = (price: OfferPrice) => `${usd.format(price.low)}–${usd.format(price.high)}`;

export const formatPrice = (price: OfferPrice) =>
  price.note ? `${formatPriceRange(price)}, ${price.note}` : formatPriceRange(price);

export const offers = [
  {
    slug: "core-web-vitals",
    title: "Core Web Vitals and SEO rescue",
    summary:
      "An audit, fixes to reach a target Lighthouse and Core Web Vitals score, and a before-and-after report for a Next.js, Astro or Shopify site.",
    details: [],
    price: { low: 2500, high: 5000, note: "per site" },
    featured: true,
  },
  {
    slug: "ai-connector",
    title: "AI connector build",
    summary:
      "Adding an MCP server or ChatGPT/Claude app connector to an existing SaaS product, with OAuth account linking.",
    details: [],
    price: { low: 6000, high: 12000 },
    featured: true,
  },
  {
    slug: "headless-cms",
    title: "Headless CMS migration",
    summary:
      "Moving WordPress or a legacy CMS to Sanity or Hygraph with Next.js or Astro, including SEO-safe redirects and editor training.",
    details: [],
    price: { low: 8000, high: 20000, note: "depending on page count and content types" },
    featured: true,
  },
  {
    slug: "shopify-upgrade",
    title: "Shopify store performance and theme upgrade",
    summary: "Moving to Online Store 2.0 with speed fixes and app cleanup, building on my Shopify Expert background.",
    details: [],
    price: { low: 4000, high: 10000 },
    featured: true,
  },
  {
    slug: "aws-tune-up",
    title: "AWS cost and reliability tune-up",
    summary:
      "Spot or Graviton instances, autoscaling, Terraform for the existing setup, and CloudWatch alerts, with savings shown in the report.",
    details: [],
    price: { low: 4000, high: 8000, note: "or a share of the first year's savings" },
  },
  {
    slug: "accessibility",
    title: "Accessibility fix sprint",
    summary: "A WCAG 2.1 AA audit and fixes for a web app, with a compliance summary.",
    details: [],
    price: { low: 3000, high: 7000 },
  },
  {
    slug: "email-templates",
    title: "Email template system",
    summary:
      "MJML or React Email templates that work in all major email clients, delivered as a reusable component kit for Marketo, HubSpot or another email platform.",
    details: [],
    price: { low: 2500, high: 6000, note: "for a kit of 5–10 templates" },
  },
  {
    slug: "ai-automation",
    title: "AI automation pipeline",
    summary:
      "Google Apps Script or the Gemini API automating a repetitive workflow for a non-engineering team, with handover docs.",
    details: [],
    price: { low: 3000, high: 8000, note: "per workflow" },
  },
  {
    slug: "payments",
    title: "Payments and integrations setup",
    summary: "Adding Stripe, Auth0, DocuSign or the Wise API to an existing app, with tests and webhook handling.",
    details: [],
    price: { low: 3000, high: 7000, note: "per integration" },
  },
  {
    slug: "mvp-hardening",
    title: "AI-built MVP hardening",
    summary:
      "Reviewing an app built with an AI coding tool and taking it to production, covering security, tests, CI/CD and deployment.",
    details: [],
    price: { low: 5000, high: 15000 },
  },
  {
    slug: "something-else",
    title: "Something else",
    summary: "Work that isn't one of the offers above. Tell me what you need, and mention a budget if you already have one.",
    details: [],
    price: null,
  },
] satisfies Offer[];

export const findOffer = (slug: string) => offers.find((offer) => offer.slug === slug);
