import { brand } from "./brand.config";

/** Dashboard engagement widgets — RankForge AI SEO theme */
export const dopamineContent = {
  milestones: [
    { threshold: 1, label: "First article", icon: "FileText", reward: "You started ranking content." },
    { threshold: 3, label: "Content builder", icon: "TrendingUp", reward: "Keep publishing consistently." },
    { threshold: 10, label: "SEO power user", icon: "Crown", reward: "Your article library is growing." },
  ],
  earningsCounter: {
    label: "Articles in library",
    startValue: 0,
    incrementMin: 1,
    incrementMax: 1,
    intervalMs: 12000,
  },
  testimonials: [
    { name: "Alex M.", location: "TX", quote: "RankForge helped me publish my first SEO article in under an hour.", amount: "$0" },
    { name: "Jordan K.", location: "FL", quote: "The headline picker alone saved me hours of research.", amount: "$0" },
    { name: "Sam R.", location: "CA", quote: "Copy-paste HTML export made publishing on my blog effortless.", amount: "$0" },
  ],
  trustBar: {
    items: [
      { label: "256-bit Encrypted", icon: "Shield" },
      { label: "Member support", icon: "Headphones" },
      { label: brand.productName, icon: "Star" },
    ],
  },
} as const;
