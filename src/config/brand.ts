/**
 * Single source of truth for the brand.
 * Change the values here to rebrand the whole app: name, colours, logo, copy.
 * After changing colours or the logo, run `npm run icons` to rebuild the PWA icons.
 */
export const brand = {
  name: "FlowPay",
  tagline: "Digital dollars, minus the noise.",
  description: "An interactive digital dollar banking prototype using virtual funds only.",
  demoLabel: "Demo • Virtual funds",

  colors: {
    /** Primary brand colour. */
    primary: "#00D64F",
    /** Text and icons placed on top of the primary colour. */
    onPrimary: "#04140A",
    /** Primary colour as text on white, darkened so it stays readable. */
    primaryText: "#007A2E",
  },

  /** Logo mark, drawn in a 24x24 box and filled with the current text colour. */
  logoPaths: [
    "M7.6 4h11.2a2.2 2.2 0 0 1 0 4.4H9.8a2.8 2.8 0 0 0-2.8 2.8v.2A5.6 5.6 0 0 1 5.4 9.6V6.2A2.2 2.2 0 0 1 7.6 4Z",
    "M9.8 10.6h6.4a2.2 2.2 0 0 1 0 4.4h-3.6a2.8 2.8 0 0 0-2.8 2.8 2.2 2.2 0 0 1-4.4 0V15a4.4 4.4 0 0 1 4.4-4.4Z",
  ],

  currency: "USD",
  locale: "en-US",
  /** localStorage key. Changing it starts everyone on a fresh demo account. */
  storageKey: "flowpay-demo",
  referencePrefix: "DEMO",
  defaultPin: "1234",
} as const;
