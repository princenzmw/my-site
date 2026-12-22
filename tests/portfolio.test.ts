/**
 * tests/portfolio.test.ts — data integrity for the site's single source of truth.
 * If any of these fail, the site is making a claim the data can't back.
 */
import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  SITE,
  NAV,
  HERO,
  STATS,
  PROJECTS,
  SHIPPED_BUILDS,
  OPEN_SOURCE,
  PUBLICATIONS,
  ABOUT,
  SKILLS,
  COURSEWORK,
  EDUCATION,
  CERTIFICATIONS,
  EXPERIENCE,
  CONSULTING,
  CONTACT,
  FOOTER,
} from "../src/lib/portfolio";

const publicFile = (sitePath: string) =>
  fileURLToPath(new URL(`../public${sitePath}`, import.meta.url));

const OLD_EMAIL = /princenzma@gmail\.com/i;
const FINGERPRINT = /vly|TechCorp|DataFlow|github\.com\/example|happy-otter|blissful-ocelot|tunzasiri/i;

describe("SITE identity", () => {
  it("uses the current email and consistent phone formats", () => {
    expect(SITE.email).toBe("prince@nzamuwe.com");
    expect(OLD_EMAIL.test(JSON.stringify(SITE))).toBe(false);
    expect(SITE.phoneHref).toBe("tel:+254757723708");
    expect(SITE.whatsapp).toBe("https://wa.me/254757723708");
    expect(SITE.phoneDisplay).toBe("+254 757 723 708");
  });

  it("points at the production domain, owned GitHub, and verified ORCID", () => {
    expect(SITE.url).toBe("https://nzamuwe.com");
    expect(SITE.github).toBe("https://github.com/princenzmw");
    expect(SITE.orcid).toBe("https://orcid.org/0009-0003-0946-0097");
    expect(SITE.jobTitle.length).toBeGreaterThan(3);
  });

  it("exposes real routes, not hash links, and every route is a prerendered page", () => {
    expect(NAV.map((n) => n.href)).toEqual(["/about", "/projects", "/research", "/experience", "/contact"]);
    for (const n of NAV) expect(n.href.startsWith("/#")).toBe(false);
    expect(PROJECTS.map((p) => `/projects/${p.id}`).sort()).toEqual([
      "/projects/credio",
      "/projects/dukapulse",
      "/projects/finaccess",
      "/projects/mzigo-chakula",
    ]);
  });

  it("keeps a human voice: no em-dashes, en-dashes, or slop words anywhere in shipped copy", () => {
    const copy = JSON.stringify({
      SITE, NAV, HERO, STATS, PROJECTS, SHIPPED_BUILDS, OPEN_SOURCE, PUBLICATIONS,
      ABOUT, SKILLS, COURSEWORK, EDUCATION, CERTIFICATIONS, EXPERIENCE, CONSULTING, CONTACT, FOOTER,
    });
    expect(copy).not.toContain("\u2014");
    expect(copy).not.toContain("\u2013");
    expect(copy).not.toMatch(/seamless|cutting-edge|world-class|passionate|actionable/i);
    expect(copy).not.toMatch(/\binternships?\b|\bpart-time\b/i);
    expect(FINGERPRINT.test(copy)).toBe(false);
  });
});

describe("PROJECTS — every card makes only supportable claims", () => {
  it("has four fully-populated projects with real preview and OG assets on disk", () => {
    expect(PROJECTS).toHaveLength(4);
    for (const p of PROJECTS) {
      expect(p.id.length).toBeGreaterThan(2);
      expect(p.name.length).toBeGreaterThan(5);
      expect(p.tagline.length).toBeGreaterThan(10);
      expect(p.problem.length).toBeGreaterThan(40);
      expect(p.approach.length).toBeGreaterThan(40);
      expect(p.results.length).toBeGreaterThan(0);
      expect(p.metrics.length).toBeGreaterThanOrEqual(3);
      expect(p.stack.length).toBeGreaterThanOrEqual(3);
      expect(existsSync(publicFile(p.ogImage))).toBe(true);
      expect(existsSync(publicFile(p.previewImage.src))).toBe(true);
      for (const g of p.gallery) {
        expect(existsSync(publicFile(g.src))).toBe(true);
      }
    }
  });

  it("links only to owned repositories", () => {
    for (const p of PROJECTS) {
      expect(p.code.startsWith("https://github.com/princenzmw")).toBe(true);
    }
    expect(PROJECTS.find((p) => p.id === "credio")?.code).toBe(
      "https://github.com/princenzmw/credit-risk-scorecard",
    );
    expect(PROJECTS.find((p) => p.id === "finaccess")?.code).toBe(
      "https://github.com/princenzmw/finaccess-kenya-dashboard",
    );
    expect(PROJECTS.find((p) => p.id === "dukapulse")?.code).toBe(
      "https://github.com/princenzmw/DukaPulse",
    );
    expect(PROJECTS.find((p) => p.id === "mzigo-chakula")?.code).toBe(
      "https://github.com/princenzmw/mzigo-chakula",
    );
  });

  it("keeps the live flagship demos honest and linked", () => {
    const credio = PROJECTS.find((p) => p.id === "credio");
    expect(credio?.status).toBe("live");
    expect(credio?.demo).toBe("https://credio.nzamuwe.com/");
    expect(credio?.results.join(" ")).toContain("0.869");
    expect(credio?.results.join(" ")).toContain("0.407");
    expect(credio?.results.join(" ")).toContain("19 unit tests");

    const fin = PROJECTS.find((p) => p.id === "finaccess");
    expect(fin?.status).toBe("live");
    expect(fin?.demo?.startsWith("https://app.powerbi.com/view?r=")).toBe(true);
    expect(fin?.results.join(" ")).toContain("84.8%");

    const duka = PROJECTS.find((p) => p.id === "dukapulse");
    expect(duka?.status).toBe("live");
    expect(duka?.demo).toBe("https://dukapulse-kiosk.onrender.com/kiosk");
    expect(duka?.code).toBe("https://github.com/princenzmw/DukaPulse");
    expect(duka?.role).toContain("Builders Week");
    expect(duka?.results.join(" ")).toContain("30 tests");
    expect(duka?.results.join(" ")).toContain("10,000");

    const mzigo = PROJECTS.find((p) => p.id === "mzigo-chakula");
    expect(mzigo?.status).toBe("live");
    expect(mzigo?.results.join(" ")).toContain("55,692");
    expect(mzigo?.results.join(" ")).toContain("15 validated DAX measures");
  });
});

describe("SHIPPED_BUILDS & OPEN_SOURCE", () => {
  it("lists eight builds (owned repos plus live private products) and excludes TunzaSiri", () => {
    expect(SHIPPED_BUILDS).toHaveLength(8);
    for (const b of SHIPPED_BUILDS) {
      if (b.privateRepo) {
        expect(b.code).toBeUndefined();
        expect(b.demo?.startsWith("https://")).toBe(true);
      } else {
        expect(b.code?.startsWith("https://github.com/princenzmw/")).toBe(true);
      }
      expect(b.id).not.toContain("tunzasiri");
    }
  });

  it("lists valid GitHub PR URLs for open-source contributions", () => {
    expect(OPEN_SOURCE).toHaveLength(13);
    for (const pr of OPEN_SOURCE) {
      expect(pr.href).toMatch(/^https:\/\/github\.com\/[^/]+\/[^/]+\/pull\/\d+$/);
    }
  });
});

describe("STATS — the proof band", () => {
  it("has four figures covering all four flagship systems", () => {
    expect(STATS).toHaveLength(4);
    for (const s of STATS) {
      expect(s.href.startsWith("https://github.com/princenzmw/")).toBe(true);
      expect(s.label.length).toBeGreaterThan(10);
    }
    expect(STATS.find((s) => s.value === 0.869)?.decimals).toBe(3);
  });
});

describe("Background sections", () => {
  it("tell the honest timeline with real employers only", () => {
    const orgs = EXPERIENCE.map((e) => `${e.title} ${e.org}`).join(" ");
    expect(orgs).toContain("Andela Technical Leadership Program");
    expect(orgs).toContain("Ida Technology");
    expect(orgs).toContain("Builders Week");
    expect(orgs).not.toMatch(/senior/i);
  });

  it("lists education and certifications without placeholders", () => {
    expect(EDUCATION.some((e) => e.title.includes("BSc Data Science & Analytics"))).toBe(true);
    expect(CERTIFICATIONS.length).toBeGreaterThanOrEqual(3);
    for (const c of CERTIFICATIONS) {
      expect(c.name.length).toBeGreaterThan(5);
      expect(c.issuer.length).toBeGreaterThan(2);
      expect(c.href.startsWith("https://")).toBe(true);
    }
  });

  it("keeps every skill group backed by a proof link", () => {
    expect(SKILLS.length).toBe(3);
    for (const g of SKILLS) {
      expect(g.tools.length).toBeGreaterThanOrEqual(6);
      expect(g.proof.href.startsWith("https://")).toBe(true);
      expect(g.proof.label.length).toBeGreaterThan(5);
    }
  });
});

describe("PUBLICATIONS — verified DOIs and metadata", () => {
  it("lists the SocArXiv working paper and Zenodo replication links verbatim", () => {
    expect(PUBLICATIONS.length).toBeGreaterThanOrEqual(1);
    const paper = PUBLICATIONS.find((p) => p.id === "nairobi-single-motherhood-sampling-bias");
    expect(paper?.title).toBe(
      "Beyond Korogocho and Viwandani: Sampling Bias and External Validity in Research on Single Motherhood in Nairobi, Kenya",
    );
    expect(paper?.venue).toBe(
      "Working Paper (SocArXiv) | Under Review at Demographic Research | November 2026",
    );
    const hrefs = paper?.links.map((l) => l.href) ?? [];
    expect(hrefs).toEqual([
      "https://doi.org/10.31235/osf.io/y96u8",
      "https://doi.org/10.5281/zenodo.24564828",
      "https://doi.org/10.5281/zenodo.24393200",
    ]);
  });
});
