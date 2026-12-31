import type { Cents } from "@/lib/money";

export const categories = [
  { id: "stocks", label: "US Stocks", blurb: "Shares in American companies" },
  { id: "etfs", label: "ETFs", blurb: "Baskets of many investments in one" },
  { id: "crypto", label: "Cryptocurrency", blurb: "Digital assets with large price swings" },
  { id: "realestate", label: "Real Estate", blurb: "Property income without the property" },
  { id: "fixed", label: "Fixed Income", blurb: "Bonds that pay regular interest" },
  { id: "commodities", label: "Commodities", blurb: "Precious metals held as a store of value" },
] as const;
export type CategoryId = (typeof categories)[number]["id"];
export const categoryLabel = (id: CategoryId) => categories.find((c) => c.id === id)!.label;

/** Return to today from 1 day, 1 week, 1, 3 and 6 months, 1 and 2 years ago. */
export type Performance = [d1: number, w1: number, m1: number, m3: number, m6: number, y1: number, y2: number];

export interface Asset {
  id: string;
  symbol: string;
  name: string;
  category: CategoryId;
  /** Simulated price when the practice portfolio was opened. */
  price: Cents;
  /** Daily volatility used by the price simulation. */
  volatility: number;
  performance: Performance;
  about: string;
  /** Shares, coins or fund units outstanding, for a market value estimate. */
  supply: number;
  /** Annual income as a ratio of price. */
  yield: number;
  pe?: number;
  unit: string;
  color: string;
  ink?: string;
  logo?: string;
  /** Short text used when there is no logo mark. */
  mono?: string;
}

/** Prices, performance and statistics are simulated. They are not market data. */
export const assets: Asset[] = [
  {
    id: "aapl", symbol: "AAPL", name: "Apple", category: "stocks", price: 24_630, volatility: 0.013,
    performance: [0.0214, 0.031, 0.052, 0.094, 0.141, 0.118, 0.305],
    about: "Apple designs the iPhone, Mac, iPad and Apple Watch, and runs services such as the App Store and iCloud. Its results depend heavily on iPhone upgrades and growth in services.",
    supply: 14.9e9, yield: 0.0042, pe: 33.1, unit: "share", color: "#111315", logo: "apple",
  },
  {
    id: "nvda", symbol: "NVDA", name: "NVIDIA", category: "stocks", price: 18_745, volatility: 0.026,
    performance: [0.0582, 0.071, 0.034, 0.162, 0.288, 0.395, 1.42],
    about: "NVIDIA makes the graphics processors and systems behind gaming, data centres and artificial intelligence. Demand from a small number of very large customers drives most of its sales.",
    supply: 24.3e9, yield: 0.0002, pe: 47.6, unit: "share", color: "#76B900", ink: "#0b1400", logo: "nvidia",
  },
  {
    id: "tsla", symbol: "TSLA", name: "Tesla", category: "stocks", price: 41_280, volatility: 0.032,
    performance: [0.0615, -0.024, -0.083, -0.121, 0.196, 0.044, 0.62],
    about: "Tesla builds electric vehicles, batteries and energy storage. Its share price moves more than most large companies because expectations for future products are high.",
    supply: 3.2e9, yield: 0, pe: 118.4, unit: "share", color: "#E31937", logo: "tesla",
  },
  {
    id: "msft", symbol: "MSFT", name: "Microsoft", category: "stocks", price: 49_820, volatility: 0.012,
    performance: [0.0186, 0.012, 0.028, 0.047, 0.092, 0.156, 0.331],
    about: "Microsoft sells Windows, Office and the Azure cloud platform, and owns LinkedIn and Xbox. Cloud services are its largest source of growth.",
    supply: 7.43e9, yield: 0.0067, pe: 35.8, unit: "share", color: "#F3F4F6", logo: "microsoft",
  },
  {
    id: "amzn", symbol: "AMZN", name: "Amazon", category: "stocks", price: 23_160, volatility: 0.017,
    performance: [0.0264, 0.038, -0.017, 0.058, 0.077, 0.132, 0.49],
    about: "Amazon runs the largest online store in the United States and the AWS cloud business, which earns most of its operating profit.",
    supply: 10.6e9, yield: 0, pe: 34.9, unit: "share", color: "#131A22", ink: "#FF9900", logo: "amazon",
  },
  {
    id: "googl", symbol: "GOOGL", name: "Alphabet", category: "stocks", price: 27_915, volatility: 0.015,
    performance: [-0.0072, 0.014, 0.041, 0.133, 0.342, 0.462, 0.98],
    about: "Alphabet is the parent of Google, YouTube and Google Cloud. Most of its revenue still comes from advertising.",
    supply: 12.1e9, yield: 0.003, pe: 26.2, unit: "share", color: "#4285F4", logo: "google",
  },
  {
    id: "meta", symbol: "META", name: "Meta Platforms", category: "stocks", price: 65_540, volatility: 0.019,
    performance: [-0.0231, -0.041, -0.062, -0.088, -0.071, 0.083, 0.84],
    about: "Meta owns Facebook, Instagram and WhatsApp. It earns nearly all of its revenue from advertising while investing heavily in artificial intelligence.",
    supply: 2.52e9, yield: 0.0032, pe: 24.3, unit: "share", color: "#0467DF", logo: "meta",
  },
  {
    id: "jpm", symbol: "JPM", name: "JPMorgan Chase", category: "stocks", price: 31_270, volatility: 0.012,
    performance: [-0.0118, 0.006, 0.019, 0.034, 0.083, 0.287, 0.81],
    about: "JPMorgan Chase is the largest bank in the United States by assets, covering consumer banking, investment banking and asset management.",
    supply: 2.72e9, yield: 0.0186, pe: 15.4, unit: "share", color: "#0F5EA8", logo: "chase",
  },
  {
    id: "voo", symbol: "VOO", name: "Vanguard S&P 500", category: "etfs", price: 61_240, volatility: 0.008,
    performance: [0.0172, 0.021, 0.018, 0.043, 0.098, 0.149, 0.388],
    about: "This fund tracks the S&P 500, a list of about 500 large American companies. One unit spreads your money across all of them at a low annual cost.",
    supply: 2.4e9, yield: 0.0118, unit: "unit", color: "#96151D", mono: "V",
  },
  {
    id: "qqq", symbol: "QQQ", name: "Invesco QQQ", category: "etfs", price: 60_410, volatility: 0.011,
    performance: [0.0241, 0.027, 0.016, 0.052, 0.131, 0.196, 0.53],
    about: "This fund follows the Nasdaq-100, which leans towards large technology companies. It has tended to move more than the wider market.",
    supply: 0.65e9, yield: 0.0047, unit: "unit", color: "#0A1F8F", mono: "Q",
  },
  {
    id: "schd", symbol: "SCHD", name: "Schwab US Dividend", category: "etfs", price: 2_782, volatility: 0.007,
    performance: [-0.0036, 0.004, 0.011, 0.022, 0.049, 0.031, 0.112],
    about: "This fund holds established American companies with a record of paying dividends. It is often used for income rather than fast growth.",
    supply: 2.5e9, yield: 0.0372, unit: "unit", color: "#00A3E0", ink: "#04222e", mono: "S",
  },
  {
    id: "btc", symbol: "BTC", name: "Bitcoin", category: "crypto", price: 9_642_000, volatility: 0.024,
    performance: [0.050944309, 0.063, 0.079, -0.112, -0.094, 0.036, 1.18],
    about: "Bitcoin is the first and largest cryptocurrency, with a fixed limit of 21 million coins. Its price can rise or fall by large amounts in a single day.",
    supply: 19.95e6, yield: 0, unit: "coin", color: "#F7931A", logo: "bitcoin",
  },
  {
    id: "eth", symbol: "ETH", name: "Ethereum", category: "crypto", price: 341_250, volatility: 0.031,
    performance: [0.0537, 0.044, 0.091, -0.176, 0.128, -0.064, 0.47],
    about: "Ethereum is a network for running applications and digital contracts. Its coin, ether, pays for activity on the network.",
    supply: 120.7e6, yield: 0, unit: "coin", color: "#627EEA", logo: "ethereum",
  },
  {
    id: "sol", symbol: "SOL", name: "Solana", category: "crypto", price: 14_820, volatility: 0.038,
    performance: [-0.0384, -0.072, 0.055, -0.268, -0.041, -0.213, 0.36],
    about: "Solana is a blockchain built for fast, low-cost transactions. It is newer than Bitcoin and Ethereum and its price is less stable.",
    supply: 560e6, yield: 0, unit: "coin", color: "#1A1026", ink: "#19FB9B", mono: "SOL",
  },
  {
    id: "vnq", symbol: "VNQ", name: "Vanguard Real Estate", category: "realestate", price: 9_135, volatility: 0.009,
    performance: [-0.0064, -0.011, 0.009, -0.024, 0.017, -0.012, 0.058],
    about: "This fund owns shares in companies that hold offices, apartments, warehouses and other property. Rents are passed on as regular income.",
    supply: 0.37e9, yield: 0.0385, unit: "unit", color: "#7A1F2B", mono: "RE",
  },
  {
    id: "o", symbol: "O", name: "Realty Income", category: "realestate", price: 5_842, volatility: 0.009,
    performance: [-0.0093, -0.006, 0.022, 0.013, 0.036, 0.081, 0.094],
    about: "Realty Income owns thousands of shops and warehouses on long leases and pays a dividend every month.",
    supply: 0.91e9, yield: 0.0551, pe: 53.2, unit: "share", color: "#0B4F8A", mono: "O",
  },
  {
    id: "bnd", symbol: "BND", name: "Vanguard Total Bond", category: "fixed", price: 7_426, volatility: 0.0032,
    performance: [-0.0019, 0.002, 0.004, 0.011, 0.023, 0.034, 0.051],
    about: "This fund holds thousands of US government and high-quality company bonds. It aims for steady income with smaller price moves than shares.",
    supply: 1.8e9, yield: 0.0384, unit: "unit", color: "#8C2332", mono: "B",
  },
  {
    id: "tlt", symbol: "TLT", name: "iShares 20+ Year Treasury", category: "fixed", price: 8_914, volatility: 0.008,
    performance: [-0.0057, -0.013, -0.008, 0.019, 0.012, -0.021, -0.066],
    about: "This fund holds long-dated US government bonds. They are backed by the government, but their price falls when interest rates rise.",
    supply: 0.55e9, yield: 0.0436, unit: "unit", color: "#1B1B1F", mono: "T",
  },
  {
    id: "xau", symbol: "XAU", name: "Gold", category: "commodities", price: 418_050, volatility: 0.008,
    performance: [0.0043, 0.016, 0.027, 0.084, 0.203, 0.446, 0.92],
    about: "Gold is priced per troy ounce and pays no income. Many investors hold it because it often behaves differently from shares.",
    supply: 6.95e9, yield: 0, unit: "ounce", color: "#D4A537", ink: "#2b1f04", mono: "Au",
  },
  {
    id: "xag", symbol: "XAG", name: "Silver", category: "commodities", price: 5_264, volatility: 0.015,
    performance: [-0.0149, 0.022, 0.048, 0.137, 0.318, 0.612, 1.05],
    about: "Silver is priced per troy ounce. It is used in industry as well as jewellery, so its price follows both investor demand and manufacturing.",
    supply: 56e9, yield: 0, unit: "ounce", color: "#AEB6BF", ink: "#171b20", mono: "Ag",
  },
];

const byId = new Map(assets.map((a) => [a.id, a]));
export const getAsset = (id: string | undefined) => (id ? byId.get(id) : undefined);
export const mustAsset = (id: string) => byId.get(id)!;
