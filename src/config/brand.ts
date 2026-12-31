/**
 * Single source of truth for the brand.
 * Change the values here to rebrand the whole app: name, colours, logo, copy.
 * After changing colours or the logo, run `npm run icons` to rebuild the PWA icons.
 */
export const brand = {
  name: "Flowvest",
  tagline: "Build wealth with a clear view.",
  description: "Practice building a dollar investment portfolio with simulated prices and funds.",
  /** Shown on every screen. Keep it: it tells people no real money is involved. */
  practiceLabel: "Practice portfolio",

  colors: {
    /** Growth accent: charts, highlights, active states. */
    primary: "#00B86B",
    /** Main actions and brand surfaces. */
    deep: "#063D2B",
  },

  /** Logo mark, drawn in a 24x24 box and filled with the current text colour. */
  logoPaths: [
    "M7.6 4h11.2a2.2 2.2 0 0 1 0 4.4H9.8a2.8 2.8 0 0 0-2.8 2.8v.2A5.6 5.6 0 0 1 5.4 9.6V6.2A2.2 2.2 0 0 1 7.6 4Z",
    "M9.8 10.6h6.4a2.2 2.2 0 0 1 0 4.4h-3.6a2.8 2.8 0 0 0-2.8 2.8 2.2 2.2 0 0 1-4.4 0V15a4.4 4.4 0 0 1 4.4-4.4Z",
  ],

  currency: "USD",
  locale: "en-US",
  /** localStorage key. Changing it starts everyone on a fresh practice portfolio. */
  storageKey: "flowvest-practice",
  referencePrefix: "PRACTICE",
  defaultPin: "1234",
} as const;
