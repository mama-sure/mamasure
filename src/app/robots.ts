// app/robots.ts
import type { MetadataRoute } from "next";

const BASE_URL = "https://www.mamasure.com";

const privatePaths = [
  "/api/",
  "/admin/",
  "/studio/",
  "/preview/",
  "/draft/",
  "/dashboard/",
  "/account/",
  "/profile/",
  "/wallet/",
  "/payments/",
  "/pay/",
  "/mpesa/",
  "/claims/",
  "/policies/",
  "/kyc/",
  "/verify/",
  "/onboarding/",
  "/auth/",
  "/login",
  "/signup",
  "/register",
  "/reset-password",

  "/*?*token=",
  "/*?*sessionid=",
];

const aiTrainingBots = [
  "GPTBot",
  "CCBot",
  "Google-Extended",
  "anthropic-ai",
  "ClaudeBot",
  "Bytespider",
];

const scraperBots = ["AhrefsBot", "SemrushBot", "MJ12bot"];

export default function robots(): MetadataRoute.Robots {
  // Block everything on Vercel preview/staging deployments
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
    return {
      rules: [{ userAgent: "*", disallow: "/" }],
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: privatePaths,
      },
      { userAgent: aiTrainingBots, disallow: "/" },
      { userAgent: scraperBots, disallow: "/" },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}