type BrandLogo =

  | { type: "image"; src: string; alt: string }

  | { type: "icon"; icon: string };



export const brand = {

  /** Software display name — set via NEXT_PUBLIC_PRODUCT_NAME in .env */

  productName: process.env.NEXT_PUBLIC_PRODUCT_NAME ?? "RankForge AI",

  storagePrefix: "rankforge",

  tagline: "AI-Powered SEO Income Engine",

  authTagline: "Secure member access",

  signupTagline: "Create your account",

  logo: {

    type: "icon",

    icon: "FileText",

  } as BrandLogo,

  colors: {

    primary: "#10B981",

    secondary: "#34D399",

    accent: "#F59E0B",

    promoAccent: "#F59E0B",

    promoCta: "#10B981",

    page: "#060B10",

    sidebar: "#0F1720",

    panel: "#111827",

    authPage: "#060B10",

    text: "#FFFFFF",

    muted: "#94A3B8",

  },

  fonts: {

    brand: "Plus Jakarta Sans",

    ui: "Inter",

  },

  get metadata() {

    const name = process.env.NEXT_PUBLIC_PRODUCT_NAME ?? "RankForge AI";

    return {

      title: `${name} | AI-Powered SEO Income Engine`,

      description: `${name} — write SEO articles with affiliate CTAs, images, and publish-ready HTML.`,

    };

  },

} as const;



export type BrandConfig = typeof brand;

