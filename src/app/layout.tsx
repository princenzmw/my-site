import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Geist } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { PUBLICATIONS, SITE } from "@/lib/portfolio";

const satoshi = localFont({
  src: "../fonts/Satoshi-Variable.woff2",
  variable: "--font-heading",
  weight: "300 900",
  display: "optional",
  preload: true,
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

// Geist_Mono replaced with zero-wire-transfer native system monospace stack

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Prince Nzamuwe | Data Scientist & ML Engineer in Nairobi, Kenya",
    template: "%s | Prince Nzamuwe",
  },
  description:
    "Founder of MeritVane, data scientist, and ML engineer in Nairobi. Built Credio (ROC-AUC 0.869), FinAccess, DukaPulse, NuktaQR, SokoRelay, and research.",
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
  authors: [{ name: SITE.name, url: SITE.github }],
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-48x48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE.name,
    locale: "en_KE",
    title: "Prince Nzamuwe: Data Science · Machine Learning · Backend",
    description:
      "Projects with measurable results and live demos: Credio (ROC-AUC 0.869), FinAccess Kenya (19,750 adults, weighted), DukaPulse, and Mzigo Chakula. Code first, claims second.",
    images: [
      {
        url: SITE.ogImage,
        width: 1200,
        height: 630,
        alt: "Prince Nzamuwe: Data Science · Machine Learning · Backend",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Prince Nzamuwe: Data Science · Machine Learning · Backend",
    description:
      "Credit-risk models, analytics dashboards, and full-stack data apps, with receipts.",
    images: [SITE.ogImage],
  },
};

/* theme-color lives in viewport (NOT metadata) since Next 14 — metadata placement silently does nothing */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafbfd" },
    { media: "(prefers-color-scheme: dark)", color: "#090e19" },
  ],
};

/** JSON-LD structured data for Prince Nzamuwe (USIU-Africa, BSc Data Science & Analytics, 2024 to 2028). */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE.url}/#person`,
      name: SITE.name,
      givenName: "Prince",
      familyName: "Nzamuwe",
      jobTitle: SITE.jobTitle,
      email: `mailto:${SITE.email}`,
      telephone: "+254757723708",
      url: `${SITE.url}/`,
      image: `${SITE.url}/assets/prince-portrait.webp`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Nairobi",
        addressCountry: "KE",
      },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "United States International University-Africa",
      },
      worksFor: {
        "@type": "Organization",
        name: "MeritVane",
        url: "https://meritvane.com",
      },
      knowsAbout: [
        "Machine Learning",
        "Credit Risk Modeling",
        "Python",
        "scikit-learn",
        "PostgreSQL",
        "FastAPI",
        "React",
        "Power BI",
        "Data Visualization",
        "Survey Data Analysis",
        "Software Engineering",
      ],
      sameAs: [SITE.linkedin, SITE.github, SITE.orcid, SITE.kaggle, SITE.devpost],
    },
    {
      "@type": "ScholarlyArticle",
      headline: PUBLICATIONS[0].title,
      datePublished: PUBLICATIONS[0].publishedDate,
      author: { "@id": `${SITE.url}/#person` },
      publisher: { "@type": "Organization", name: "SocArXiv" },
      sameAs: PUBLICATIONS[0].links.map((l) => l.href),
      url: `${SITE.url}/research`,
    },
    {
      "@type": "WebSite",
      name: "Prince Nzamuwe: Portfolio",
      url: `${SITE.url}/`,
      inLanguage: "en",
      publisher: { "@id": `${SITE.url}/#person` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE.url}/`,
      url: `${SITE.url}/`,
      image: `${SITE.url}/assets/prince-portrait.webp`,
      mainEntity: { "@id": `${SITE.url}/#person` },
      dateModified: process.env.BUILD_DATE,
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${satoshi.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
        {/* Plausible on the REAL domain — closes audit issue C2.
            The queue shim makes custom events fire reliably even before
            script.js finishes loading. Raw defer tag (not next/script) so it
            ships in the static HTML. */}
        <script
          data-domain="nzamuwe.com"
          dangerouslySetInnerHTML={{
            __html:
              "window.plausible=window.plausible||function(){(window.plausible.q=window.plausible.q||[]).push(arguments)};" +
              "window.addEventListener('load',function(){var s=document.createElement('script');s.src='https://plausible.io/js/script.js';s.defer=true;s.setAttribute('data-domain','nzamuwe.com');document.head.appendChild(s);});",
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
