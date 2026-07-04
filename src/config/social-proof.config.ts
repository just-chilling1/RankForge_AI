export const socialProof = {
  enabled: true,
  loginPage: {
    activeMembers: 128,
    earnedThisMonth: "",
    rating: "",
  },
  ticker: {
    onlineCount: 0,
    messages: [] as string[],
  },
  toast: {
    messages: [
      { name: "Marcus T.", action: "published an article", amount: "+1 rank" },
      { name: "Sarah L.", action: "generated SEO content", amount: "2.4k words" },
      { name: "James R.", action: "exported HTML", amount: "live page" },
      { name: "Emily K.", action: "completed workflow", amount: "step 3/3" },
      { name: "David P.", action: "saved draft", amount: "article #12" },
    ] as { name: string; action: string; amount: string }[],
    intervalMinMs: 12000,
    intervalMaxMs: 20000,
  },
} as const;
