export const SITE_URL = "https://chroma-kit.vercel.app/";
export const SITE_NAME = "Chroma Kit";
export const SITE_TITLE = "Chroma Kit: Material Design 3 Theme Generator";
export const REPOSITORY_URL = "https://github.com/oscar370/chroma-kit";
export const SITE_DESCRIPTION =
  "Generate Material Design 3 color themes from a color or an image, preview them on real components and export them to daisyUI, Tailwind CSS or plain CSS.";

export const OG_IMAGE = {
  url: new URL("og-image.png", SITE_URL).href,
  width: 1200,
  height: 630,
  alt: "Chroma Kit showing a Material Design 3 palette generated from an image",
};

export const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  image: OG_IMAGE.url,
  applicationCategory: "DesignApplication",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript",
  inLanguage: "en",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  license: "https://www.gnu.org/licenses/gpl-3.0.html",
  sameAs: [REPOSITORY_URL],
};

// Escaping `<` keeps a `</script>` inside any value from closing the tag early.
export function jsonLdScript(data: object): string {
  const json = JSON.stringify(data).replaceAll("<", "\\u003c");
  return `<script type="application/ld+json">${json}</script>`;
}
