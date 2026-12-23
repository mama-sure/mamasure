import type { Metadata } from "next";
import Script from "next/script";
import { Poppins } from "next/font/google";

import "./globals.css";

import TawkWidget from "@/components/TawkWidget";
import { IdleSession } from "@/components/auth/IdleSession";

export const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const SITE_TITLE = "Mama sure — Plan for Motherhood Before the Journey Begins";
const SITE_DESCRIPTION =
  "Africa's maternal healthcare planning platform. Prepare financially for pregnancy, delivery and maternal care through trusted hospital partnerships and smart savings planning.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.mamasure.com"),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: "Mama sure",
    type: "website",
    locale: "en_KE",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

const GA_ID = "G-3KXR8FPBLJ";
const CLARITY_ID = "yy14b5fao3";

const gtagInit = `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '${GA_ID}');
`;

const clarityInit = `
  (function(c,l,a,r,i,t,y){
    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i+"?ref=bwt";
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
  })(window, document, "clarity", "script", "${CLARITY_ID}");
`;

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "url": "https://www.mamasure.com",
  "potentialAction": {
    "@type": "SearchAction",
    "target": "https://www.mamasure.com/",
    "query-input": "required name=search_term_string"
  }
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "MamaSure",
  url: "https://www.mamasure.com",
  logo: "https://www.mamasure.com/logo.png",
  description: SITE_DESCRIPTION,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Nairobi",
    addressRegion: "Nairobi County",
    addressCountry: "KE",
  },
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+254742522702",
    contactType: "Customer Service",
  },
  sameAs: [
    "https://www.facebook.com/profile.php?id=61594733979554",
    "https://www.instagram.com/mamasure_ke/",
    "https://www.linkedin.com/company/mama-sure/",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={poppins.className}>
      <body className="min-h-screen bg-white font-sans antialiased">
        <div className="flex min-h-screen flex-col">
          <main className="flex-1">{children}</main>
        </div>

        <TawkWidget />

        <IdleSession />

        {/* Google Analytics */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
          strategy="afterInteractive"
        />
        <Script id="gtag-init" strategy="afterInteractive">
          {gtagInit}
        </Script>

        {/* Microsoft Clarity */}
        <Script id="clarity-init" strategy="afterInteractive">
          {clarityInit}
        </Script>

        {/* Organization schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        {/* Website schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />

        {/* Sync localStorage auth token → ms_auth cookie for middleware */}
        <Script id="auth-cookie-sync" strategy="afterInteractive">
          {"(function syncAuthCookie() { try { var hasToken = !!localStorage.getItem(\"mamasure_access\"); var hasCookie = document.cookie.split(\";\").some(function(c) { return c.trim().startsWith(\"ms_auth=\"); }); if (hasToken && !hasCookie) { document.cookie = \"ms_auth=1; path=/; max-age=3600; SameSite=Lax\"; } } catch (e) {} })();"}
        </Script>
      </body>
    </html>
  );
}