/**
 * nzamuwe.com: single source of truth for all site content.
 *
 * Every claim below traces to Prince's resume, a public repository,
 * a DOI archive, or a live demo.
 *
 * Shipped copy is written in a direct human voice: no em dashes, en dashes, or filler words.
 */

export const SITE = {
  name: "Prince Nzamuwe",
  brand: "Prince Nzamuwe",
  role: "Data Science · Machine Learning · Backend",
  /** Single source for the JSON-LD jobTitle — keeps structured data and page copy in lockstep. */
  jobTitle: "Data Scientist & Machine Learning Engineer",
  location: "Nairobi, Kenya",
  email: "prince@nzamuwe.com",
  phoneDisplay: "+254 757 723 708",
  phoneHref: "tel:+254757723708",
  whatsapp: "https://wa.me/254757723708",
  github: "https://github.com/princenzmw",
  linkedin: "https://www.linkedin.com/in/princenzmw/",
  x: "https://x.com/princenzmw",
  orcid: "https://orcid.org/0009-0003-0946-0097",
  kaggle: "https://www.kaggle.com/princenzmw",
  devpost: "https://devpost.com/princenzmw",
  credio: "https://credio.nzamuwe.com/",
  url: "https://nzamuwe.com",
  ogImage: "/og-image.png",
  resume: "/resume.pdf",
  resumeBackend: "/resume-backend.pdf",
} as const;

/** Real routes, not hash links: each nav item is a prerendered page. */
export const NAV = [
  { label: "About", href: "/about" },
  { label: "Projects", href: "/projects" },
  { label: "Research", href: "/research" },
  { label: "Experience", href: "/experience" },
  { label: "Contact", href: "/contact" },
] as const;

export const HERO = {
  kicker: "Nairobi, Kenya · Founder of MeritVane · Data, ML & Backend",
  // Role + proof in one screen, no generic tagline.
  // The accent word rotates (client enhancement); words[0] ships statically.
  headline: {
    plain: "Data scientist who ships",
    rotate: [
      "credit-risk models",
      "analytics dashboards",
      "backend APIs",
      "data apps end-to-end",
    ],
    plainAfter: "on real data, not toy datasets.",
  },
  subheadline:
    "Founder of MeritVane and third-year BSc Data Science & Analytics student at USIU-Africa (expected 2028), trained through ALX and Andela's ATLP. I build PostgreSQL schemas, calibrated Python ML pipelines, FastAPI services, and TypeScript web apps. Tested, documented, deployed.",
  primaryCta: { label: "View projects", href: "/projects" },
  secondaryCta: { label: "Data Science CV (PDF)", href: "/resume.pdf" },
  backendCta: { label: "Backend CV (PDF)", href: "/resume-backend.pdf" },
  tertiaryCta: { label: "Get in touch", href: "mailto:prince@nzamuwe.com" },
} as const;

/** Count-up targets. Every number is reproducible from the linked repository. */
export const STATS = [
  { value: 0.869, decimals: 3, suffix: "", label: "held-out ROC-AUC in Credio", href: "https://github.com/princenzmw/credit-risk-scorecard" },
  { value: 10000, decimals: 0, suffix: "", label: "concurrent race checks, 0 oversells in DukaPulse", href: "https://github.com/princenzmw/DukaPulse" },
  { value: 28.1, decimals: 1, suffix: "M", label: "Kenyan adults reconciled in FinAccess (84.8%)", href: "https://github.com/princenzmw/finaccess-kenya-dashboard" },
  { value: 55692, decimals: 0, suffix: "", label: "food price records across 233 Kenya markets", href: "https://github.com/princenzmw/mzigo-chakula" },
] as const;

export type ProjectGalleryItem = {
  src: string;
  alt: string;
  title: string;
  caption: string;
  badge?: string;
};

export type Project = {
  id: string;
  name: string;
  tagline: string;
  role: string;
  status: "live" | "in-development";
  problem: string;
  approach: string;
  results: string[];
  stack: string[];
  metrics: string[];
  code: string;
  codeLabel?: string;
  demo?: string;
  demoNote?: string;
  ogImage: string;
  previewImage: {
    src: string;
    alt: string;
    label: string;
  };
  gallery: ProjectGalleryItem[];
  receiptSnippet?: {
    title: string;
    language: string;
    code: string;
    source: string;
  };
  accent: string;
  accentSolid: string;
  featured?: boolean;
};

/** Real repositories replace any placeholder links. Each project has a detail page at /projects/<id>. */
export const PROJECTS: Project[] = [
  {
    id: "credio",
    name: "Credio: Credit-Risk Scorecard",
    tagline: "Probability of default turned into decision-ready risk bands, live in the browser",
    role: "Solo: data, modeling, app, CI",
    status: "live",
    featured: true,
    problem:
      "Lenders don't need a leaderboard score. They need calibrated probabilities they can price. Predict the chance a borrower goes 90+ days past due within two years, then turn that probability into defensible risk bands.",
    approach:
      "Leak-free pipeline on 150,000 real borrower records, with special codes and 20% missing income handled inside the scikit-learn pipeline. I built a logistic scorecard baseline (0.823 ROC-AUC on validation) and a gradient-boosting model, then picked between them on a held-out test set, not on the leaderboard.",
    results: [
      "ROC-AUC 0.869 · PR-AUC 0.407 · KS 0.584 · Brier 0.0486",
      "Calibrated risk bands: observed default runs from 1.1% (safest band) to 39.0% (riskiest), with a cost-based approval threshold (0.16 at 5:1 FN:FP cost ratio)",
      "Tested class weights and SMOTE, then rejected both because they distorted predicted probabilities (Brier worsened from 0.0493 to 0.1398 and 0.0601)",
      "Streamlit app with per-applicant explanations, 19 unit tests, and GitHub Actions CI",
    ],
    stack: ["Python", "scikit-learn", "pandas", "Streamlit", "pytest", "GitHub Actions"],
    metrics: ["0.869 ROC-AUC", "0.407 PR-AUC", "150K borrowers", "19 tests"],
    code: "https://github.com/princenzmw/credit-risk-scorecard",
    demo: "https://credio.nzamuwe.com/",
    ogImage: "/assets/credio/og-image.png",
    previewImage: {
      src: "/assets/credio/app-score.webp",
      alt: "Credio Streamlit scoring screen showing a 36.2% probability of default and top risk drivers",
      label: "Live Applicant Scoring",
    },
    gallery: [
      {
        src: "/assets/credio/app-score.webp",
        alt: "Credio applicant scoring interface with risk band and feature attribution chart",
        title: "Applicant Scorecard & Explanation",
        caption: "Live Streamlit app showing predicted default odds, risk band assignment, and feature-level driver contributions at threshold 0.16.",
        badge: "Streamlit UI",
      },
      {
        src: "/assets/credio/app-performance.webp",
        alt: "Credio model performance view showing risk bands and calibration metrics",
        title: "Validation & Band Performance",
        caption: "Observed delinquency steps cleanly across Low (1.14%), Moderate (4.96%), High (12.81%), and Very High (38.98%) test bands.",
        badge: "Model Telemetry",
      },
      {
        src: "/assets/credio/calibration-test.webp",
        alt: "Calibration reliability plot on the 30,000-borrower held-out test split",
        title: "Held-Out Calibration Curve",
        caption: "Decile calibration check across 30,000 test borrowers confirming predicted probabilities track actual defaults without SMOTE distortion.",
        badge: "Brier 0.0486",
      },
    ],
    receiptSnippet: {
      title: "Champion vs. Resampling Audit (Validation Set, n = 30,000)",
      language: "text",
      source: "reports/resampling_check.csv",
      code: [
        "variant                                 roc_auc   pr_auc     ks    brier",
        "Logistic, no resampling                  0.8232   0.3542   0.514  0.0516",
        "Logistic, class_weight=balanced          0.8247   0.3554   0.514  0.1529  # broken odds",
        "Gradient boosting, no resampling [WIN]   0.8651   0.3936   0.572  0.0493  # shipped prior",
        "Gradient boosting, SMOTE                 0.8457   0.3504   0.540  0.0601  # rejected",
      ].join("\n"),
    },
    accent: "from-blue-600/20 via-primary/10 to-cyan-400/15",
    accentSolid: "border-l-blue-600",
  },
  {
    id: "finaccess",
    name: "FinAccess Kenya: Financial Inclusion Dashboard",
    tagline: "A 290 MB government survey made explorable at county level",
    role: "Solo: data engineering, analysis, BI",
    status: "live",
    problem:
      "Kenya's FinAccess 2024 survey (CBK · KNBS · FSD Kenya) ships as a 290 MB workbook that almost nobody can explore. I made household financial inclusion explorable at county level, with survey weights handled correctly.",
    approach:
      "A streaming prep script turned the 290 MB workbook into an 8 MB CSV: 19,750 adult records × 63 columns, weight variables included, reconciled against the published topline. On top of it sits a Power BI model with DAX measures.",
    results: [
      "Weighted results reconcile with the published topline: 84.8% formal access, 9.9% excluded",
      "County formal access ranges from 48.5% to 94.0%, a 45-point gap across Kenya",
      "Among adults without an ID, 63% are excluded from formal finance. With an ID, that figure is 5%",
    ],
    stack: ["Power BI (DAX)", "Python", "pandas"],
    metrics: ["28.1M weighted", "290 MB → 8 MB", "5 pages", "84.8% matched"],
    code: "https://github.com/princenzmw/finaccess-kenya-dashboard",
    demo: "https://app.powerbi.com/view?r=eyJrIjoiYTJjMDVkMmUtZGYxMC00ZTExLTlhZGEtYjcyZTZiNjk1YzhkIiwidCI6IjE2ZDgzZWU2LTI1NGEtNDY5ZC1hNmNjLTU0ZTJjYTIzMTNlNyIsImMiOjh9&embedImagePlaceholder=true&pageName=a09621f88fac873c711f",
    demoNote: "Interactive Power BI report published to web, backed by the bounded-memory Python XML ETL pipeline in the repository.",
    ogImage: "/assets/finaccess/og-image.png",
    previewImage: {
      src: "/assets/finaccess/summary.webp",
      alt: "FinAccess Kenya 2024 Power BI summary showing 28.14M represented adults and 84.8% formal financial access",
      label: "Published Power BI View",
    },
    gallery: [
      {
        src: "/assets/finaccess/summary.webp",
        alt: "FinAccess Kenya 2024 summary page reconciling 28.14M adults and 84.8% formal access",
        title: "Published Top-Line Reconciliation",
        caption: "Power BI summary matching CBK/KNBS published benchmarks: 28.14M adults represented, 84.8% formal access, 9.9% excluded.",
        badge: "Power BI Live",
      },
      {
        src: "/assets/finaccess/pipeline-overview-light.svg",
        alt: "FinAccess streaming XML extraction pipeline diagram",
        title: "Bounded-Memory XML ETL Flow",
        caption: "16 MB chunked streaming parser converts a 290 MB government workbook (~3 GB uncompressed XML) into a weighted 8 MB star-ready dataset.",
        badge: "Python ETL",
      },
    ],
    receiptSnippet: {
      title: "Weighted Survey Expansion & Formal Access Check",
      language: "text",
      source: "prepare_finaccess.py + DAX Model",
      code: [
        "Input workbook   : 290 MB xlsx (~3 GB XML) -> 16 MB chunked stream",
        "Clean output CSV : 8.0 MB | 19,750 adult rows x 63 columns",
        "Survey weight    : SUM(weight) = 28.14M Kenyan adults (47 counties)",
        "Topline audit    : Formal = 84.8% | Informal only = 5.2% | Excluded = 9.9%",
      ].join("\n"),
    },
    accent: "from-emerald-600/20 via-primary/10 to-teal-400/15",
    accentSolid: "border-l-emerald-600",
  },
  {
    id: "dukapulse",
    name: "DukaPulse: Stock & Sales App for Small Shops",
    tagline: "Inventory that can't oversell, forecasts that earn their keep",
    role: "Solo: full-stack · MLH Builders Week (Nov 2026)",
    status: "live",
    problem:
      "Small-shop owners track stock on paper and reorder on guesswork. DukaPulse is a full-stack retail POS and telemetry system with role-based access control, race-proof inventory checkouts, and demand forecasts that earn their compute by beating moving baselines.",
    approach:
      "FastAPI, TimescaleDB, and PostgreSQL on the backend with a kiosk POS and Streamlit analytics dashboard. Sales decrement atomically at the engine level with CHECK (current_stock >= 0) to eliminate oversell races, while restock uses SELECT FOR UPDATE row locks. Time-series events write to a 7-day chunk hypertable with continuous aggregates refreshing at 30-minute and 1-hour cadences on Timescale Cloud. Catalog search runs 384-dimensional FastEmbed ONNX embeddings with Swahili vernacular expansion.",
    results: [
      "30 tests (25 unit + 5 real-engine integration) · 10,000 concurrent checkout attempts · 0 oversells · 60 days of history",
      "Concurrency verified in CI: 16 threads racing 10,000 checkouts against 1 unit yield exactly 1 success, 9,999 × 409 InsufficientStockError, and zero oversells (tests/test_integration_engine.py#L160-L226)",
      "Forecasting tournament: Seasonal-Naive won 14/14 products (1.012% to 5.433% baseline MAPE vs 2.533% to 16.58% Holt Linear); ships the baseline by design (docs/receipts/forecast_mape.json)",
      "Semantic retrieval: ONNX all-MiniLM-L6-v2 matches vernacular queries (unga ya ugali 0.8611, sabuni ya kuoga 0.6119, mafuta ya kupika 0.7743) and out-of-map English terms (soap 0.5005, rice 0.5541, tea 0.4965)",
      "Auth0 RS256 token verification with RBAC staff margin redaction and restock 403; dev mode uses an isolated mock-token signer gated by DEV_MODE_MOCK_AUTH (secure by default, demo only)",
    ],
    stack: ["FastAPI", "TimescaleDB", "PostgreSQL", "pgvector", "Docker", "Streamlit", "Auth0", "pytest"],
    metrics: [
      "30 tests (25 unit + 5 real-engine integration)",
      "10,000 concurrent checkout attempts",
      "0 oversells",
      "60 days of history",
    ],
    code: "https://github.com/princenzmw/DukaPulse",
    codeLabel: "View the code",
    demo: "https://dukapulse-kiosk.onrender.com/kiosk",
    demoNote: "Built for MLH Global Hack Week: Builders Week (November 2026). Live Kiosk POS: https://dukapulse-kiosk.onrender.com/kiosk · Analytics Dashboard: https://dukapulse.streamlit.app.",
    ogImage: "/assets/dukapulse/og-image.png",
    previewImage: {
      src: "/assets/dukapulse/timeseries-analytics.webp",
      alt: "DukaPulse Streamlit analytics dashboard backed by TimescaleDB hypertables",
      label: "TimescaleDB Analytics",
    },
    gallery: [
      {
        src: "/assets/dukapulse/concurrency-race.webp",
        alt: "DukaPulse side-by-side HTTP 200 vs 409 concurrency race verification",
        title: "200 vs. 409 Race Proof",
        caption: "Competing checkouts against the last unit on shelf: one atomic decrement commits (200), the rival hits InsufficientStockError (409).",
        badge: "0 Oversells",
      },
      {
        src: "/assets/dukapulse/fastembed-search.webp",
        alt: "FastEmbed semantic search matching Swahili query unga ya ugali to Pembe and Jogoo maize flour",
        title: "Swahili ONNX Semantic Search",
        caption: "384-dim all-MiniLM-L6-v2 embeddings map vernacular terms like unga ya ugali (0.8611) cleanly to stocked SKUs.",
        badge: "FastEmbed ONNX",
      },
      {
        src: "/assets/dukapulse/mpesa-receipt.webp",
        alt: "Lipa na M-PESA checkout confirmation and atomic ledger receipt",
        title: "Lipa na M-PESA Checkout",
        caption: "Atomic stock decrement paired with itemized sales receipt creation in a single database transaction.",
        badge: "POS Kiosk",
      },
      {
        src: "/assets/dukapulse/rbac-staff-view.webp",
        alt: "Auth0 staff role with redacted profit margins and HTTP 403 restock guard",
        title: "Auth0 RBAC Margin Redaction",
        caption: "Cashier tokens mask wholesale unit margins in API payloads and reject restock mutations with HTTP 403.",
        badge: "Auth0 RS256",
      },
      {
        src: "/assets/dukapulse/owner-stock-ledger.webp",
        alt: "Owner role stock ledger revealing wholesale unit margins and tabular restock controls",
        title: "Owner Stock & Margin Ledger",
        caption: "Authenticated owners unlock cost margins and row-locked (SELECT FOR UPDATE) restock shipments.",
        badge: "Owner RBAC",
      },
      {
        src: "/assets/dukapulse/timeseries-analytics.webp",
        alt: "DukaPulse Streamlit TimescaleDB revenue and forecast tournament dashboard",
        title: "TimescaleDB Telemetry & Forecasts",
        caption: "7-day hypertable chunks and 30m/1h continuous aggregates feeding the Seasonal-Naive demand tournament.",
        badge: "Timescale Cloud",
      },
    ],
    receiptSnippet: {
      title: "Engine-Level Conditional Decrement & CI Stress Receipt",
      language: "sql",
      source: "app/services/checkout.py & tests/test_integration_engine.py",
      code: [
        "UPDATE inventory",
        "   SET current_stock = current_stock - :qty",
        " WHERE sku_id = :sku_id AND current_stock >= :qty",
        "RETURNING current_stock;  -- paired with CHECK (current_stock >= 0)",
        "",
        "-- 16 threads x 10,000 concurrent attempts on stock = 1:",
        "-- HTTP 200: 1 | HTTP 409: 9,999 | Final stock: 0 (never negative)",
      ].join("\n"),
    },
    accent: "from-amber-500/20 via-primary/10 to-orange-400/15",
    accentSolid: "border-l-amber-500",
  },
  {
    id: "mzigo-chakula",
    name: "Mzigo Chakula: Kenya Food Price Inflation BI",
    tagline: "20 years of county-level staple prices modeled in a 4-table star schema",
    role: "Lead Analyst & BI Architect: ETL, star schema, DAX, PBIR",
    status: "live",
    problem:
      "National food inflation headlines hide wide county-level gaps. A household in Turkana faces a different price path than one in Nairobi or Mombasa. Planners need market-level visibility into which counties, staples, and seasons carry the heaviest food-price burden.",
    approach:
      "Built a Git-trackable Power BI project (PBIP/TMDL) and Python validation pipeline on the World Bank Real Time Food Prices (RTFP) dataset for Kenya: 55,692 market records across 233 physical markets, 27 counties, and 238 consecutive months (January 2007 to October 2026). Modeled a 4-table star schema (dim_markets, dim_date, dim_commodity, fact_prices) with single-direction 1:* relationships, 4 Power Query M scripts, 15 DAX measures, and a 4-page PBIR report with 46 visuals.",
    results: [
      "55,692 market price observations cleaned and modeled across 233 markets in 27 Kenyan counties (2007 to 2026)",
      "4-table star schema in TMDL with 15 validated DAX measures, including a market-month deduplicated food price index and EDATE(-12) year-over-year inflation",
      "4-page PBIR report (46 visuals) covering Executive Pulse, County & Commodity, Trends & Diagnostics, and Decisions & Action",
      "Automated Python pytest suite validating ETL transforms, DAX calculations, and report deliverables",
    ],
    stack: ["Power BI (PBIP/TMDL)", "DAX", "Power Query (M)", "Python", "pandas", "pytest"],
    metrics: ["55,692 rows", "233 markets · 27 counties", "15 DAX measures", "46 PBIR visuals"],
    code: "https://github.com/princenzmw/mzigo-chakula",
    ogImage: "/assets/mzigo/og-image.png",
    previewImage: {
      src: "/assets/mzigo/executive-pulse.webp",
      alt: "Mzigo Chakula Page 1 Executive Pulse showing the 2007-2026 Kenya National Food Price Index trend and county inflation watchlist",
      label: "PBIR Executive Pulse",
    },
    gallery: [
      {
        src: "/assets/mzigo/executive-pulse.webp",
        alt: "Mzigo Chakula Page 1 Executive Pulse report page",
        title: "Page 1: Executive Pulse",
        caption: "238-month National Food Price Index trend alongside top 10 counties ranked by recent 12-month YoY inflation.",
        badge: "PBIR Page 1",
      },
      {
        src: "/assets/mzigo/county-commodity.webp",
        alt: "Mzigo Chakula Page 2 County and Commodity breakdown",
        title: "Page 2: County & Commodity Matrix",
        caption: "Side-by-side comparison of beans, maize, and goat price paths between ASAL and agri-urban counties.",
        badge: "PBIR Page 2",
      },
      {
        src: "/assets/mzigo/trends-diagnostics.webp",
        alt: "Mzigo Chakula Page 3 Trends and Diagnostics volatility page",
        title: "Page 3: Trends & Diagnostics",
        caption: "Coefficient-of-variation volatility tracking and seasonal price decomposition across 233 physical markets.",
        badge: "PBIR Page 3",
      },
      {
        src: "/assets/mzigo/decisions-action.webp",
        alt: "Mzigo Chakula Page 4 Decisions and Action watchlists",
        title: "Page 4: Decisions & Action",
        caption: "County watchlist thresholds flagging localized price spikes for intervention planners.",
        badge: "PBIR Page 4",
      },
      {
        src: "/assets/mzigo/model-diagram.webp",
        alt: "4-table TMDL star schema showing dim_markets, dim_date, dim_commodity, and fact_prices",
        title: "4-Table TMDL Star Schema",
        caption: "Single-direction 1:* relationships defined in Git-diffable TMDL with dim_markets, dim_date, dim_commodity, and fact_prices.",
        badge: "TMDL Schema",
      },
    ],
    receiptSnippet: {
      title: "Market-Month Deduplicated Food Price Index (DAX)",
      language: "dax",
      source: "pbip/mzigo-chakula.SemanticModel/definition/tables/fact_prices.tmdl",
      code: [
        "National Food Price Index :=",
        "AVERAGEX(",
        "    SUMMARIZE(fact_prices, fact_prices[mkt_id], fact_prices[date_key]),",
        "    CALCULATE(AVERAGE(fact_prices[food_price_index]))",
        ")",
      ].join("\n"),
    },
    accent: "from-violet-600/20 via-primary/10 to-fuchsia-400/15",
    accentSolid: "border-l-violet-600",
  },
];

export type ShippedBuildCategory = "ML & AI" | "Backend & Data Eng" | "Systems & Web";

export type ShippedBuild = {
  id: string;
  name: string;
  category: ShippedBuildCategory;
  venue: string;
  summary: string;
  proofMetric: string;
  stack: string[];
  code?: string;
  privateRepo?: boolean;
  demo?: string;
  highlight?: boolean;
};

/** Public repositories and live products beyond the 4 primary case studies. */
export const SHIPPED_BUILDS: ShippedBuild[] = [
  {
    id: "meritvane",
    name: "MeritVane: Remote Tech & AI Hiring Platform",
    category: "Systems & Web",
    venue: "Founder & Engineer · Dec 2026",
    summary:
      "Pay-transparent remote hiring platform with mandatory salary ranges, legal hiring regions, 30-day freshness crons, capped proof-of-work apps (5 to 100), daily ATS Ghost Radar (/radar), 2026 Pay Oracle (/pay), GitHub-verified Builder Cards (/builders), and a 4-tool MCP server (/api/mcp).",
    proofMetric: "Live · Postgres RLS + Paystack + /api/v1 + /api/mcp",
    stack: ["Next.js", "TypeScript", "Supabase", "Cloudflare Workers", "Paystack", "MCP"],
    privateRepo: true,
    demo: "https://meritvane.com/",
    highlight: true,
  },
  {
    id: "nuktaqr",
    name: "NuktaQR: Dynamic QR & Prepress Studio",
    category: "Systems & Web",
    venue: "Open Source (AGPL-3.0) · Dec 2026",
    summary:
      "Full-stack Next.js 16 and Zod v4 Turborepo platform for dynamic QR routing, boolean-unioned SVG 1.1 and DeviceCMYK prepress PDF exports, Avery/Letter/A4 print presets, opt-in dark theme, Apple Wallet .pkpass signing, and a 7-tool MCP server.",
    proofMetric: "67 tests passing (6 smoke skipped) · 0 open issues",
    stack: ["TypeScript", "Next.js 16", "Zod v4", "Cloudflare Workers", "PostgreSQL", "MCP SDK"],
    code: "https://github.com/princenzmw/nuktaqr",
    demo: "https://qr.nzamuwe.com/",
    highlight: true,
  },
  {
    id: "sokorelay",
    name: "SokoRelay: Multi-Agent Procurement Network",
    category: "ML & AI",
    venue: "Open Agentic Web (Apache-2.0) · Dec 2026",
    summary:
      "Four-origin Open Agentic Web procurement desk for Kenyan maize, beans, and goats backed by 55,692 World Bank RTFP rows (233 markets, 27 counties), browser-only sly_data privacy vaults, ECDSA P-256 signed receipts, and a public 5-tool MCP Worker.",
    proofMetric: "20 adversarial security checks · 5-tool MCP Worker",
    stack: ["TypeScript", "Cloudflare Pages", "Cloudflare Workers", "MCP", "Web Crypto"],
    code: "https://github.com/princenzmw/sokorelay",
    demo: "https://sokorelay.pages.dev/",
    highlight: true,
  },
  {
    id: "sokomind",
    name: "SokoMind: Privacy-First Hybrid AI Shop Ledger",
    category: "ML & AI",
    venue: "#BuildHybridAI 2026 (Nov 2026)",
    summary:
      "Offline-ready micro-retail ledger parsing Swahili, Sheng, and English credit notes locally via Chrome Gemini Nano, masking phone numbers, M-PESA codes, and IDs before any cloud fallback via Firebase AI Logic and App Check.",
    proofMetric: "12 tests passing · App Check + Firestore",
    stack: ["TypeScript", "React", "Firebase AI Logic", "Gemini Nano", "App Check"],
    code: "https://github.com/princenzmw/sokomind-hybrid",
    demo: "https://sokomind-hybrid-2026.web.app/",
  },
  {
    id: "necrobol",
    name: "NecroBOL: COBOL-85 Interpreter & Modernizer",
    category: "Systems & Web",
    venue: "Kiroween 2026 (Nov 2026)",
    summary:
      "Browser IBM 3270 workbench featuring a zero-eval COBOL-85 lexer and time-travel interpreter, Exorcist static bug detector, TypeScript/Python transpiler, and a stdio MCP server exposing 4 mainframe tools to agents.",
    proofMetric: "10 engine/MCP tests · 4 MCP tools",
    stack: ["TypeScript", "COBOL-85", "React", "MCP SDK", "Vitest"],
    code: "https://github.com/princenzmw/necrobol-kiroween",
    demo: "https://necrobol-kiroween-2026.web.app/",
  },
  {
    id: "grid-ops-search",
    name: "grid-ops-search: Hybrid Vector & Time-Series CLI",
    category: "Backend & Data Eng",
    venue: "Tiger Data / PostgreSQL (Nov 2026)",
    summary:
      "Joins 1536-dim pgvector operational note embeddings (StreamingDiskANN with HNSW fallback) against 5-minute TimescaleDB substation telemetry rollups in one SQL query, with keyless deterministic embedding fallback.",
    proofMetric: "16 pytest CI tests · Ruff lint",
    stack: ["Python", "PostgreSQL", "TimescaleDB", "pgvector", "pgvectorscale"],
    code: "https://github.com/princenzmw/grid-ops-search",
  },
  {
    id: "voltstream",
    name: "VoltStream: Power-Grid Telemetry Monitor",
    category: "Backend & Data Eng",
    venue: "MLH Builders Week (Nov 2026)",
    summary:
      "Streams simulated load and voltage readings from four substations into a TimescaleDB hypertable on Tiger Cloud, feeding a live Streamlit KPI and 5-minute rollup monitor.",
    proofMetric: "6 pytest tests · GitHub Actions CI",
    stack: ["Python", "TimescaleDB", "Streamlit", "Plotly"],
    code: "https://github.com/princenzmw/voltstream",
  },
  {
    id: "tiririka",
    name: "Tiririka: Pay-Per-Litre Solana Water Kiosk Protocol",
    category: "Systems & Web",
    venue: "MLH Solana Hackathon (Nov 2026)",
    summary:
      "Off-chain Ed25519 payment channels on Solana allowing informal-settlement water kiosks to settle dozens of micro-dispenses with one on-chain close transaction.",
    proofMetric: "7 channel/Anchor tests · Live Devnet",
    stack: ["TypeScript", "Next.js", "Solana", "Anchor"],
    code: "https://github.com/princenzmw/tiririka",
    demo: "https://tiririka.vercel.app/",
  },
];

export type OpenSourcePR = {
  repo: string;
  prNumber: number;
  title: string;
  status: "merged" | "open";
  ciStatus?: "passing" | "awaiting" | "review";
  checks: string;
  summary: string;
  href: string;
};

export const OPEN_SOURCE: OpenSourcePR[] = [
  {
    repo: "translate/translate",
    prNumber: 6899,
    title: "fix(ts2): handle relative line offsets and EOF in serialize_hook",
    status: "merged",
    checks: "Merged Jan 1, 2027 · +63 / -2",
    summary: "Converts stored line numbers to int for relative offsets and exits serialize_hook() cleanly when find() returns -1.",
    href: "https://github.com/translate/translate/pull/6899",
  },
  {
    repo: "translate/translate",
    prNumber: 6898,
    title: "fix(optrecurse): detect equivalent overwrite paths and keep streams open",
    status: "merged",
    checks: "Merged Jan 1, 2027 · +58 / -6",
    summary: "Uses os.path.samefile() with realpath fallback to prevent 0-byte truncation and stops 4 converters from closing caller streams.",
    href: "https://github.com/translate/translate/pull/6898",
  },
  {
    repo: "apache/iceberg-python",
    prNumber: 5179,
    title: "PyArrow: Use _field_path in _downcast_ns_types for dotted field names",
    status: "merged",
    checks: "Merged Dec 30, 2026 · +33 / -3",
    summary: "Reuses _field_path() in _downcast_ns_types() so nanosecond timestamp and time filters match dotted field names.",
    href: "https://github.com/apache/iceberg-python/pull/5179",
  },
  {
    repo: "apache/iceberg-python",
    prNumber: 5180,
    title: "Table: Require slash boundary in ObjectStoreLocationProvider prefix check",
    status: "merged",
    checks: "Merged Dec 30, 2026 · +25 / -1",
    summary: "Normalizes trailing slashes and enforces a '/' path boundary so sibling prefixes keep their table path context.",
    href: "https://github.com/apache/iceberg-python/pull/5180",
  },
  {
    repo: "apache/iceberg-python",
    prNumber: 5099,
    title: "Core: Handle empty and 0-byte tables in bin_pack_arrow_table()",
    status: "merged",
    checks: "Merged Dec 30, 2026 · +17 / -0",
    summary: "Short-circuits empty and zero-byte Arrow tables in bin_pack_arrow_table() to avoid invalid splits and adds unit coverage.",
    href: "https://github.com/apache/iceberg-python/pull/5099",
  },
  {
    repo: "py-pdf/pypdf",
    prNumber: 4726,
    title: "BUG: Write /F instead of /Flags in Text annotation",
    status: "merged",
    checks: "Merged Dec 28, 2026 · +16 / -6",
    summary: "Uses the PDF spec /F annotation flag key via AnnotationDictionaryAttributes in Text.__init__ with round-trip test assertions.",
    href: "https://github.com/py-pdf/pypdf/pull/4726",
  },
  {
    repo: "up-for-grabs/up-for-grabs.net",
    prNumber: 6808,
    title: "Add NuktaQR",
    status: "merged",
    checks: "Merged Dec 28, 2026 · +16 / -0",
    summary: "Listed NuktaQR with labeled good first issues and setup metadata in the up-for-grabs.net directory.",
    href: "https://github.com/up-for-grabs/up-for-grabs.net/pull/6808",
  },
  {
    repo: "apache/iceberg-python",
    prNumber: 5083,
    title: "Core: Hash ListType via __getnewargs__ instead of dict_values identity",
    status: "merged",
    checks: "Merged Dec 27, 2026 · +6 / -1",
    summary: "Fixes ListType hashing so equal ListType instances produce identical hashes across instances.",
    href: "https://github.com/apache/iceberg-python/pull/5083",
  },
  {
    repo: "songtianlun/selfhost-hub",
    prNumber: 69,
    title: "Add NuktaQR (EN & ZH-CN)",
    status: "merged",
    checks: "Merged Dec 25, 2026 · +52 / -0",
    summary: "Added bilingual English and Simplified Chinese listings for NuktaQR in selfhost-hub.",
    href: "https://github.com/songtianlun/selfhost-hub/pull/69",
  },
  {
    repo: "apache/iceberg-python",
    prNumber: 5015,
    title: "Build: Enable ruff PT030 and PT031 rules",
    status: "merged",
    checks: "Merged Dec 24, 2026 · +9 / -8",
    summary: "Enabled ruff PT030 and PT031 rules and fixed all 7 pytest.warns violations across 3 test files (315 tests passed locally).",
    href: "https://github.com/apache/iceberg-python/pull/5015",
  },
  {
    repo: "py-pdf/pypdf",
    prNumber: 4640,
    title: "TST: Enable type checking for actions, annotations, and protocols tests",
    status: "merged",
    checks: "Merged Dec 23, 2026 · +197 / -103",
    summary: "Enabled strict mypy type checking across actions, annotations, and protocols test suites (4 files).",
    href: "https://github.com/py-pdf/pypdf/pull/4640",
  },
  {
    repo: "apache/iceberg-python",
    prNumber: 4984,
    title: "Build: Enable ruff RSE and FLY rules",
    status: "merged",
    checks: "Merged Dec 23, 2026 · +9 / -7",
    summary: "Enabled ruff RSE and FLY lint rules in pyproject.toml and cleaned up 5 RSE102 and 2 FLY002 violations across 6 files.",
    href: "https://github.com/apache/iceberg-python/pull/4984",
  },
  {
    repo: "apache/iceberg-python",
    prNumber: 4931,
    title: "Build: Use builtins.list where class methods shadow list",
    status: "merged",
    checks: "Merged Dec 20, 2026 · +11 / -7",
    summary: "Replaced shadowed list annotations with builtins.list across resolver, glue, hive, and schema conversion modules (4 files).",
    href: "https://github.com/apache/iceberg-python/pull/4931",
  },
  {
    repo: "apache/iceberg-python",
    prNumber: 4932,
    title: "Fix: Remove ignored parent_snapshot_id argument from SetSnapshotRefUpdate",
    status: "merged",
    checks: "Merged Dec 20, 2026 · +0 / -1",
    summary: "Removed an ignored parent_snapshot_id argument passed into SetSnapshotRefUpdate in pyiceberg/table/update/snapshot.py.",
    href: "https://github.com/apache/iceberg-python/pull/4932",
  },
  {
    repo: "apache/iceberg-python",
    prNumber: 4937,
    title: "Build: Cast catalog format_version to TableVersion and drop type ignores",
    status: "merged",
    checks: "Merged Dec 20, 2026 · +32 / -11",
    summary: "Cast format_version to TableVersion across four catalog modules and dropped redundant Schema annotations and # type: ignore comments.",
    href: "https://github.com/apache/iceberg-python/pull/4937",
  },
  {
    repo: "cognizant-ai-labs/agentic-web",
    prNumber: 282,
    title: "Add SokoRelay network to docs/agentic_websites.md",
    status: "merged",
    checks: "Merged Dec 19, 2026 · +4 / -0",
    summary: "Listed SokoRelay's four-origin Kenyan wholesale procurement network in the official Open Agentic Web directory.",
    href: "https://github.com/cognizant-ai-labs/agentic-web/pull/282",
  },
  {
    repo: "apache/iceberg-python",
    prNumber: 4888,
    title: "Build: Use builtins.type for as_bound return annotations",
    status: "merged",
    checks: "Merged Dec 18, 2026 · +21 / -20",
    summary: "Removed 20 bare # type: ignore suppressions in pyiceberg/expressions/__init__.py using builtins.type[...]; 677 expression tests passed.",
    href: "https://github.com/apache/iceberg-python/pull/4888",
  },
  {
    repo: "translate/translate",
    prNumber: 6776,
    title: "feat(json2po): support webextension personality and extracted comments",
    status: "merged",
    checks: "Merged Nov 25, 2026 · +162 / -5",
    summary: "Added WebExtension JSON personality and extracted comment handling in the translate-toolkit converter.",
    href: "https://github.com/translate/translate/pull/6776",
  },
  {
    repo: "translate/translate",
    prNumber: 6775,
    title: "feat(html): support data-translate-attribute for custom attributes",
    status: "merged",
    checks: "Merged Nov 25, 2026 · +105 / -9",
    summary: "Enabled custom translatable HTML attribute extraction via data-translate-attribute.",
    href: "https://github.com/translate/translate/pull/6775",
  },
  {
    repo: "arnaudmiribel/streamlit-extras",
    prNumber: 422,
    title: "fix(build): resolve npm to npm.cmd on Windows",
    status: "merged",
    checks: "Merged Nov 25, 2026 · +5 / -2",
    summary: "Fixed Windows build tooling lookup so frontend component builds resolve npm.cmd reliably.",
    href: "https://github.com/arnaudmiribel/streamlit-extras/pull/422",
  },
  {
    repo: "translate/translate",
    prNumber: 6766,
    title: "feat(poterminology): sort multiple translations by frequency",
    status: "merged",
    checks: "Merged Nov 23, 2026 · +67 / -3",
    summary: "Deterministic frequency ordering in create_termunit covered by 3 unit tests.",
    href: "https://github.com/translate/translate/pull/6766",
  },
  {
    repo: "apache/iceberg-python",
    prNumber: 5390,
    title: "Core: Reject non-finite Decimals cleanly in to_bytes",
    status: "open",
    ciStatus: "passing",
    checks: "19/19 checks passing · approved · +11 / -1",
    summary: "Checks isinstance(exponent, int) before negating in to_bytes(DecimalType) so NaN, sNaN, and Infinity raise a clear ValueError.",
    href: "https://github.com/apache/iceberg-python/pull/5390",
  },
  {
    repo: "apache/iceberg-python",
    prNumber: 5389,
    title: "Core: Skip non-deletion-vector blobs when reading Puffin DVs",
    status: "open",
    ciStatus: "passing",
    checks: "19/19 checks passing · approved · +36 / -0",
    summary: "Filters deletion_vectors_from_puffin_file() to deletion-vector-v1 blobs so mixed Puffin files do not fail with KeyError.",
    href: "https://github.com/apache/iceberg-python/pull/5389",
  },
  {
    repo: "translate/translate",
    prNumber: 6918,
    title: "fix(jsonl10n): parse boolean string targets accurately",
    status: "open",
    ciStatus: "review",
    checks: "Review pending · +42 / -0",
    summary: "Parses true/false string targets explicitly for boolean JSON units while preserving bool conversion for non-string values.",
    href: "https://github.com/translate/translate/pull/6918",
  },
  {
    repo: "translate/translate",
    prNumber: 6917,
    title: "fix(checks): compare variable counts before filtering mismatches",
    status: "open",
    ciStatus: "review",
    checks: "25/26 checks passing · +59 / -17",
    summary: "Uses collections.Counter before overwriting vars1/vars2 so reordered and repeated variables compare accurately.",
    href: "https://github.com/translate/translate/pull/6917",
  },
  {
    repo: "translate/translate",
    prNumber: 6916,
    title: "fix(aresource): handle escaped backslashes before closing quotes",
    status: "open",
    ciStatus: "passing",
    checks: "26/26 checks passing · +52 / -2",
    summary: "Replaces fixed-width quote lookbehinds with a single-pass backslash-counting scanner in DecodingXMLParser.",
    href: "https://github.com/translate/translate/pull/6916",
  },
  {
    repo: "translate/translate",
    prNumber: 6915,
    title: "fix(mo): harden msgctxt splitting and header charset parsing",
    status: "open",
    ciStatus: "review",
    checks: "Review pending · +103 / -3",
    summary: "Uses split(maxsplit=1) for msgctxt, validates header charsets with ParseError, and resets encoding to constructor default.",
    href: "https://github.com/translate/translate/pull/6915",
  },
  {
    repo: "translate/translate",
    prNumber: 6897,
    title: "fix(poparser): update current encoding when restarting parser",
    status: "open",
    ciStatus: "passing",
    checks: "26/26 checks passing · +165 / -6",
    summary: "Updates _current_encoding on restart, compares canonical codec names, ignores non-header charsets, and preserves the Latin-1 fallback.",
    href: "https://github.com/translate/translate/pull/6897",
  },
  {
    repo: "narwhals-dev/narwhals",
    prNumber: 4404,
    title: "fix(pyarrow): distinguish string None/null literals from nulls in to_dummies",
    status: "open",
    ciStatus: "review",
    checks: "Review pending · +31 / -6",
    summary: "Checks validity and dictionary null_count instead of formatted strings so literal 'None' and 'null' keep distinct columns.",
    href: "https://github.com/narwhals-dev/narwhals/pull/4404",
  },
  {
    repo: "py-pdf/pypdf",
    prNumber: 4735,
    title: "BUG: Forward parent, before, and is_open in add_outline_item_destination()",
    status: "open",
    ciStatus: "review",
    checks: "20/21 checks passing · +45 / -6",
    summary: "Routes PageObject destinations through add_outline_item() so outline metadata and sibling order survive PDF serialization.",
    href: "https://github.com/py-pdf/pypdf/pull/4735",
  },
  {
    repo: "narwhals-dev/narwhals",
    prNumber: 4391,
    title: "fix: support empty separator in PyArrow and pandas[pyarrow] str.split",
    status: "open",
    ciStatus: "review",
    checks: "Review pending · +132 / -1",
    summary: "Splits UTF-8 code points in NumPy blocks with int32 offset checks and PyArrow 13 compatibility guards.",
    href: "https://github.com/narwhals-dev/narwhals/pull/4391",
  },
  {
    repo: "738/awesome-url-shortener",
    prNumber: 191,
    title: "Add NuktaQR to self-hosted open source",
    status: "open",
    ciStatus: "review",
    checks: "Review pending · +2 / -1",
    summary: "Proposes listing NuktaQR in the self-hosted open-source section of awesome-url-shortener.",
    href: "https://github.com/738/awesome-url-shortener/pull/191",
  },
  {
    repo: "unicodeveloper/awesome-nextjs",
    prNumber: 909,
    title: "Add NuktaQR to Apps",
    status: "open",
    ciStatus: "review",
    checks: "Review pending · +1 / -0",
    summary: "Proposes listing NuktaQR under Apps in awesome-nextjs.",
    href: "https://github.com/unicodeveloper/awesome-nextjs/pull/909",
  },
  {
    repo: "py-pdf/pypdf",
    prNumber: 4713,
    title: "TST: Enable type checking for configuration, constants, and pdfa tests",
    status: "open",
    ciStatus: "passing",
    checks: "18/19 checks passing · +13 / -11",
    summary: "Enables strict mypy type checking across configuration, constants, and pdfa test suites (4 files) and resolves Ruff SIM103.",
    href: "https://github.com/py-pdf/pypdf/pull/4713",
  },
  {
    repo: "vega/altair",
    prNumber: 4202,
    title: "fix: validate 2-element sequence in selection_interval and clarify docs (#3896)",
    status: "open",
    ciStatus: "passing",
    checks: "13/13 checks passing · re-review pending · +84 / -4",
    summary: "Rejects non-2-element sequences early and separates continuous endpoints from categorical selections in docs, docstring, and error text.",
    href: "https://github.com/vega/altair/pull/4202",
  },
  {
    repo: "narwhals-dev/narwhals",
    prNumber: 4212,
    title: "fix(pyarrow): preserve leading NaN in cum_max and cum_min",
    status: "open",
    ciStatus: "awaiting",
    checks: "Awaiting CI approval · +129 / -5",
    summary: "Aligns PyArrow backend cumulative min/max null handling with Polars and pandas semantics.",
    href: "https://github.com/narwhals-dev/narwhals/pull/4212",
  },
  {
    repo: "arnaudmiribel/streamlit-extras",
    prNumber: 421,
    title: "feat(directory_tree): add sort parameter to allow preserving insertion order",
    status: "open",
    ciStatus: "passing",
    checks: "6/6 checks passing · +91 / -8",
    summary: "Lets callers keep custom dict ordering instead of forced alphabetical directory sorting.",
    href: "https://github.com/arnaudmiribel/streamlit-extras/pull/421",
  },
];

export type PublicationLink = {
  label: string;
  href: string;
};

export type Publication = {
  id: string;
  title: string;
  venue: string;
  publishedDate: string;
  summary: string;
  links: PublicationLink[];
  bibtex: string;
  contrasts: {
    label: string;
    detail: string;
  }[];
};

export const PUBLICATIONS: Publication[] = [
  {
    id: "nairobi-single-motherhood-sampling-bias",
    title:
      "Beyond Korogocho and Viwandani: Sampling Bias and External Validity in Research on Single Motherhood in Nairobi, Kenya",
    venue: "Working Paper (SocArXiv) | Under Review at Demographic Research | November 2026",
    publishedDate: "2026-11-25",
    summary:
      "Audited 10 empirical studies, 2008-2022 KDHS analyses, and 2019 KNBS census counts to test how far findings from Nairobi's two NUHDSS informal settlements (<2% of the city's 4.40M residents) generalize to single mothers across Nairobi's formal and mixed-income estates (~40% of the city). Documents structural drivers of informal-settlement sampling bias, including Kenya's unmapped 11-sub-county vs. 17-constituency boundary split, and proposes a cross-stratum analytical framework and multi-channel non-HDSS recruitment standards.",
    links: [
      {
        label: "Preprint (SocArXiv)",
        href: "https://doi.org/10.31235/osf.io/y96u8",
      },
      {
        label: "Replication Data & Python Code (Zenodo)",
        href: "https://doi.org/10.5281/zenodo.24564828",
      },
      {
        label: "Companion Study Protocol (Zenodo)",
        href: "https://doi.org/10.5281/zenodo.24393200",
      },
    ],
    bibtex: [
      "@article{nzamuwe2026beyond,",
      "  author  = {Nzamuwe, Prince},",
      "  title   = {Beyond Korogocho and Viwandani: Sampling Bias and External Validity in Research on Single Motherhood in Nairobi, Kenya},",
      "  year    = {2026},",
      "  month   = {nov},",
      "  journal = {SocArXiv (Under Review at Demographic Research)},",
      "  doi     = {10.31235/osf.io/y96u8},",
      "  url     = {https://doi.org/10.31235/osf.io/y96u8}",
      "}",
    ].join("\n"),
    contrasts: [
      {
        label: "Education & Work Divide",
        detail:
          "Only 14.9% of single mothers in Korogocho completed secondary school and 86.3% in the JAMO cohort lack regular salaried jobs, whereas post-secondary attainment among never-married Kenyan women rose from 9.5% to 21.7% in the 2022 KDHS.",
      },
      {
        label: "Childcare Model Mismatch",
        detail:
          "Policies centered on low-cost informal settlement daycares miss mixed-income estates such as Zimmerman in Roysambu, where 41.2% of single mothers rely on paid domestic workers.",
      },
      {
        label: "Census vs. Constituency Gap",
        detail:
          "KNBS publishes 11 Nairobi census sub-counties while IEBC maps 17 constituencies and 85 wards with no official crosswalk, pushing quantitative sampling frames back onto legacy HDSS zones.",
      },
    ],
  },
];

export const ABOUT = {
  kicker: "About",
  // Lede under the h1 on /about — sets the evidence contract in one line.
  title: "Everything below links to the code that proves it.",
  paragraphs: [
    "I got into data science through a question about money: who gets credit, and why? That question became Credio, a credit-risk scorecard trained on 150,000 real borrower records. Building it taught me why calibrated probabilities matter more than a leaderboard metric, and why a model you can't explain shouldn't ship.",
    "I trained deliberately. Nine months in the Andela Technical Leadership Program, shipping features of a full-stack e-commerce app in a 9-person Agile team, including the PostgreSQL schema behind it. Django and React work at Ida Technology. The ALX Software Engineering Foundations phase before that. The pattern in all of it: build end to end, test as you go, and let other people rerun your work.",
    "The parts of data work I care about are the unglamorous ones: correct survey weights, calibrated probabilities, honest baselines, and code other people can rerun without having to ask you questions. My GitHub (github.com/princenzmw) and ORCID (0009-0003-0946-0097) carry the receipts for everything on this site.",
  ],
  currently:
    "Now: third year of the BSc in Data Science & Analytics at United States International University-Africa (USIU-Africa), Nairobi (expected 2028), while building MeritVane (meritvane.com), NuktaQR (qr.nzamuwe.com), SokoRelay, and open-source Python contributions.",
} as const;

/** Evidence-linked groups, no percentage bars. */
export const SKILLS = [
  {
    area: "Data & Machine Learning",
    tools: ["Python", "pandas", "scikit-learn", "SQL", "PostgreSQL", "MySQL", "Power BI (DAX/TMDL)", "R", "MATLAB"],
    proof: { label: "Credio scorecard · Mzigo Chakula", href: "https://github.com/princenzmw/credit-risk-scorecard" },
  },
  {
    area: "Web & Software",
    tools: ["FastAPI", "Django", "Flask", "TypeScript", "JavaScript", "React", "Next.js", "REST APIs", "Auth0/JWT", "Streamlit"],
    proof: { label: "DukaPulse POS · SokoMind · grid-ops-search", href: "https://github.com/princenzmw/DukaPulse" },
  },
  {
    area: "Tools & Practice",
    tools: ["Git/GitHub", "GitHub Actions (CI)", "Docker", "pytest", "Vitest", "Playwright", "TimescaleDB", "pgvector", "Code review"],
    proof: { label: "Merged & CI-green open-source PRs", href: "https://github.com/apache/iceberg-python/pull/4888" },
  },
] as const;

/** USIU coursework — runs in the marquee ticker under Skills on /about. */
export const COURSEWORK = [
  "Statistical Modeling",
  "Machine Learning",
  "Statistical Inference",
  "Data Warehousing & Mining",
  "Optimization",
  "Statistical Computing",
  "Data Structures & Algorithms",
  "Database Systems",
] as const;

export const EDUCATION = [
  {
    title: "BSc Data Science & Analytics",
    org: "United States International University-Africa (USIU-Africa), Nairobi",
    period: "Sep 2024 to Sep 2028 (expected) · 3rd year",
    points: [
      "Mastercard Foundation Scholar: full academic scholarship awarded for leadership and academic excellence.",
      "Coursework across modeling, ML, data engineering, and optimization, applied directly in the projects above.",
    ],
  },
  {
    title: "ALX Software Engineering Programme",
    org: "Remote",
    period: "Jun 2023 to May 2024 · Foundations Phase (9 months)",
    points: ["Project repositories public on GitHub."],
  },
] as const;

export const CERTIFICATIONS = [
  {
    name: "Certificate of Competence in Software Development (Industrial-Based Training)",
    issuer: "Rwanda TVET Board & Ida Technology",
    href: "https://www.linkedin.com/in/princenzmw/details/certifications/",
  },
  {
    name: "Introduction to Back-End Development",
    issuer: "Meta (Coursera)",
    href: "https://www.coursera.org/account/accomplishments/verify/Q8VBEPM7UWZV",
  },
  {
    name: "JavaScript Algorithms and Data Structures",
    issuer: "freeCodeCamp",
    href: "https://freecodecamp.org/certification/princenzmw/javascript-algorithms-and-data-structures-v8",
  },
  {
    name: "Artificial Intelligence Fundamentals",
    issuer: "IBM SkillsBuild",
    href: "https://www.credly.com/badges/0dab507a-1b76-4d5f-9244-26d6da1ca4e3",
  },
] as const;

/** The honest timeline, fully sourced from the résumé and public logs. */
export const EXPERIENCE = [
  {
    title: "Founder & Engineer · MeritVane",
    org: "meritvane.com · Remote",
    period: "Dec 2026 to present",
    points: [
      "Built and run a pay-transparent remote tech, data, and AI hiring platform enforcing annual salary ranges, explicit legal hiring regions, 30-day listing expiry with daily freshness crons, and capped proof-of-work applications (5 to 100 in Postgres).",
      "Shipped Next.js 16 on Cloudflare Workers, Supabase Postgres with RLS and private signed CV storage, domain-verified employer badges, Paystack checkout with HMAC-SHA512 webhooks, and Resend transactional/digest emails.",
      "Added daily ATS Ghost Radar (/radar) against Ashby, Greenhouse, and Lever APIs, a 2026 Africa/EMEA take-home Pay Oracle (/pay) with live FX, opt-in GitHub-verified Builder Cards (/builders, /u/[handle]), a read-only JSON API (/api/v1/*), and a stateless 4-tool MCP server (/api/mcp).",
    ],
  },
  {
    title: "Independent Research & Open Source",
    org: "Nairobi, Kenya · SocArXiv / Zenodo / GitHub",
    period: "2024 to present",
    points: [
      "Authored Nairobi single-motherhood sampling-bias paper (under review at Demographic Research) with open replication CSV/Python artifacts archived on Zenodo.",
      "Shipped 21 merged upstream PRs across apache/iceberg-python (#4888, #4931, #4932, #4937, #4984, #5015, #5083, #5099, #5179, #5180), translate/translate (#6766, #6775, #6776, #6898, #6899), py-pdf/pypdf (#4640, #4726), streamlit-extras (#422), cognizant-ai-labs/agentic-web (#282), songtianlun/selfhost-hub (#69), and up-for-grabs/up-for-grabs.net (#6808), plus 16 open PRs across translate/translate (#6897, #6915-#6918), narwhals (#4212, #4391, #4404), apache/iceberg-python (#5389, #5390, approved), py-pdf/pypdf (#4713, #4735), vega/altair (#4202), streamlit-extras (#421), and two directory listings.",
      "Built Credio, FinAccess Kenya, Mzigo Chakula (55,692 World Bank food price records), SokoRelay, NuktaQR (qr.nzamuwe.com), and grid-ops-search alongside USIU-Africa coursework.",
    ],
  },
  {
    title: "Builder · #BuildHybridAI, Kiroween & MLH Builders Week",
    org: "Online Hackathons",
    period: "Nov 2026",
    points: [
      "Built and deployed DukaPulse (FastAPI + TimescaleDB POS with 10,000-attempt CI race proof), SokoMind (Chrome Gemini Nano + Firebase AI Logic retail ledger), NecroBOL (COBOL-85 interpreter + stdio MCP server), and Tiririka (Solana payment channels).",
    ],
  },
  {
    title: "Apprentice · Andela Technical Leadership Program (ATLP)",
    org: "Kigali, Rwanda (remote)",
    period: "Jan 2024 to Sep 2024",
    points: [
      "Shipped 5 merged PRs and completed 18 peer code reviews in a 9-person Agile squad, delivering 5 Swagger-documented REST endpoints (password reset, admin role management) and 2 React admin pages.",
      "Authored 22 Jest unit tests for profile and permission controllers and designed normalized PostgreSQL tables for products, users, and orders.",
    ],
  },
  {
    title: "Software Development Trainee · Ida Technology (Industrial-Based Training)",
    org: "Kigali, Rwanda (on-site)",
    period: "Dec 2023 to Jun 2024",
    points: [
      "Completed a 6-month Rwanda Ministry of Education and RTB certified program spanning 6 competence modules across Python frameworks, HTML/CSS/JavaScript, React, Next.js, Node.js, and DevOps.",
      "Built Django user auth and online flight booking modules (7 templates), 4 responsive Figma-to-HTML/CSS/Django interfaces, and Django REST Framework endpoints with JWT authentication.",
    ],
  },
] as const;

/** Collaborations and consulting. */
export const CONSULTING = {
  text: "Available for select data, ML, backend engineering, and analytics dashboard collaborations (remote or Nairobi).",
} as const;

export const CONTACT = {
  heading: "Let's build something real",
  text: "Want to collaborate on a product, data pipeline, or research project? Email is fastest, and I reply within a day.",
} as const;

export const FOOTER = {
  referencesLine: "References & background checks welcome.",
  privacyLine:
    "Privacy: this site uses Plausible Analytics, which is cookie-free, stores no personal data, and does no cross-site tracking.",
  copyright: `© ${new Date().getFullYear()} Prince Nzamuwe. All rights reserved.`,
} as const;
