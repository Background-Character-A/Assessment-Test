const MOTIFS = {
  plate: `<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true"><ellipse cx="48" cy="52" rx="32" ry="12"/><ellipse cx="48" cy="50" rx="21" ry="7"/><circle cx="48" cy="50" r="2.5" fill="var(--mango)" stroke="none"/></svg>`,
  bowl: `<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="M24 50h48M28 50a20 16 0 0 0 40 0"/><path d="M38 42c-2 4-2 5 0 8M50 44c-2 3-2 4 0 6M62 42c-2 3-2 4 0 6" fill="var(--mango)"/></svg>`,
  skewer: `<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="M22 72L60 22" stroke="var(--mango)"/><rect x="38" y="30" width="15" height="15" rx="4" transform="rotate(-22 45 37)"/><rect x="47" y="17" width="15" height="15" rx="4" transform="rotate(-22 54 24)"/></svg>`,
  glass: `<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="M31 18h34l-27 62"/><path d="M34 40l29-7M40 62l13-3" stroke="var(--mango)"/></svg>`,
  mug: `<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true"><rect x="26" y="34" width="40" height="48" rx="7"/><path d="M66 44h8a9 9 0 0 1 0 18h-7"/><path d="M37 28c-2 4-2 6 0 9M50 28c-2 4-2 6 0 9M63 28c-2 4-2 6 0 9" stroke="var(--mango)"/></svg>`,
  cone: `<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="M35 26h26l-3 44 18 6H20l18-6z"/><path d="M38 46h16M38 56h10" stroke="var(--mango)"/><circle cx="48" cy="36" r="4" fill="var(--mango)" stroke="none"/></svg>`
};

const PRESENT = {
  "Lechon Kawali": { cat: "Mains", desc: "Double-fried pork belly, crispy skin, soy-vinegar dip", tint: "#f0d9b8", motif: "plate" },
  "Chicken Adobo": { cat: "Mains", desc: "Soy and garlic braise with bay leaf and cracked pepper", tint: "#e6dcc2", motif: "bowl" },
  "Inihaw na Liempo": { cat: "Mains", desc: "Char-grilled pork belly with sinamak vinegar", tint: "#eec9b0", motif: "skewer" },
  "Kare-Kare": { cat: "Mains", desc: "Oxtail stew in peanut sauce, bagoong on the side", tint: "#efd9c9", motif: "bowl" },
  "Sinigang na Baboy": { cat: "Soups", desc: "Sour tamarind broth with pork, kangkong, radish", tint: "#dde5cb", motif: "bowl" },
  "Bulalo": { cat: "Soups", desc: "Beef shank soup with marrow, corn, and cabbage", tint: "#d7e2d2", motif: "bowl" },
  "Tinolang Manok": { cat: "Soups", desc: "Ginger chicken soup with papaya and chili leaves", tint: "#e3e8ce", motif: "bowl" },
  "Pancit Canton": { cat: "Soups", desc: "Stir-fried egg noodles with shrimp and kikiam", tint: "#f2e3c0", motif: "plate" },
  "Halo-Halo": { cat: "Desserts", desc: "Shaved ice with leche flan, ube, macapuno, kaong", tint: "#ead6e8", motif: "cone" },
  "Leche Flan": { cat: "Desserts", desc: "Silky caramel custard, chilled", tint: "#f4dcb8", motif: "plate" },
  "Turon": { cat: "Desserts", desc: "Fried banana rolls in caramelized sugar", tint: "#f0e1bc", motif: "skewer" },
  "Sago't Gulaman": { cat: "Drinks", desc: "Brown sugar drink with sago pearls", tint: "#dde6d8", motif: "glass" },
  "Calamansi Iced Tea": { cat: "Drinks", desc: "Fresh-squeezed calamansi over brewed tea", tint: "#e7e4c8", motif: "glass" },
  "Kapeng Barako": { cat: "Drinks", desc: "Strong coffee from Batangas Highlands", tint: "#ebdcc8", motif: "mug" },
  "Halo Pitcher": { cat: "Drinks", desc: "Share a pitcher of the signature drink, serves 4", tint: "#e6dcc2", motif: "glass" }
};

const DEFAULT_META = { cat: "Mains", desc: "Fresh from the kitchen", tint: "#e6dcc2", motif: "plate" };

const FALLBACK_MENU = [
  { id: 1, name: "Lechon Kawali", price: 349 },
  { id: 2, name: "Chicken Adobo", price: 215 },
  { id: 3, name: "Inihaw na Liempo", price: 229 },
  { id: 4, name: "Kare-Kare", price: 285 },
  { id: 5, name: "Sinigang na Baboy", price: 199 },
  { id: 6, name: "Bulalo", price: 249 },
  { id: 7, name: "Tinolang Manok", price: 189 },
  { id: 8, name: "Pancit Canton", price: 165 },
  { id: 9, name: "Halo-Halo", price: 145 },
  { id: 10, name: "Leche Flan", price: 95 },
  { id: 11, name: "Turon", price: 85 },
  { id: 12, name: "Sago't Gulaman", price: 55 },
  { id: 13, name: "Calamansi Iced Tea", price: 65 },
  { id: 14, name: "Kapeng Barako", price: 75 },
  { id: 15, name: "Halo Pitcher", price: 380 }
].map((d) => ({ ...d, ...(PRESENT[d.name] || DEFAULT_META) }));

const peso = (n) => "&#8369;" + n.toLocaleString("en-PH");

let PRODUCTS = null;

async function loadProducts() {
  try {
    const res = await fetch("api/products.php", { cache: "no-store" });
    if (!res.ok) throw new Error("API unavailable");
    const rows = await res.json();
    if (!Array.isArray(rows)) throw new Error("Bad API response");
    PRODUCTS = rows.map((p) => ({
      id: Number(p.id),
      name: String(p.name),
      price: Number(p.price),
      ...(PRESENT[p.name] || DEFAULT_META)
    }));
  } catch (err) {
    PRODUCTS = FALLBACK_MENU.slice();
  }
  return PRODUCTS;
}

function getMenu() {
  return PRODUCTS || FALLBACK_MENU;
}
