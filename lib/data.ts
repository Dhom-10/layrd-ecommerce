import { Product } from "@/types/models";

const cakeSizes = { label: "Size", values: ["Small", "Regular", "Large"] };
const sweetness = { label: "Sweetness", values: ["Regular", "Sugar", "No Sugar"] };

export const products: Product[] = [
  {
    productID: 1,
    name: "Strawberry Matcha",
    price: 9,
    tag: "LIMITED",
    description: "Vibrant, creamy fusion of earthy matcha and sweet strawberry.",
    longDescription:
      "A vibrant, creamy fusion of earthy matcha and sweet strawberry. Smooth matcha cream is layered with bright strawberry for a treat that is fresh, balanced and just a little bit indulgent.",
    imageUrl: "/images/strawberry-matcha.jpg",
    category: "Limited",
    flavors: ["Fruity", "Creamy"],
    size: "150ml",
    options: cakeSizes,
    sizePrices: { SMALL: 6.5, REGULAR: 9, LARGE: 12 },
    featured: true,
  },
  {
    productID: 2,
    name: "Single Espresso",
    price: 4,
    tag: "CLASSIC",
    description: "Compact shot of rich, bold coffee sealed for freshness and ready to enjoy anywhere.",
    longDescription:
      "A compact shot of rich, bold coffee. Freshly ground beans, perfectly measured and tamped, sealed to preserve purity and ready to enjoy anywhere.",
    imageUrl: "/images/single-espresso.jpg",
    category: "Coffee",
    flavors: ["Classic"],
    size: "50ml",
    options: sweetness,
    featured: true,
  },
  {
    productID: 3,
    name: "Oreo Cheesecake",
    price: 8,
    tag: "POPULAR",
    description: "Creamy dessert that blends cheesecake with crushed Oreos.",
    longDescription:
      "A creamy dessert that blends smooth cheesecake with crushed Oreos. Every spoonful gives you that classic cookies-and-cream crunch in a velvety layer.",
    imageUrl: "/images/oreo-cheesecake.jpg",
    category: "Cakes",
    flavors: ["Cookie", "Creamy"],
    size: "150ml",
    options: cakeSizes,
    sizePrices: { SMALL: 5.5, REGULAR: 8, LARGE: 11 },
    featured: true,
  },
  {
    productID: 4,
    name: "Fruit Salad",
    price: 9,
    tag: "",
    description: "Bright, creamy cheesecake layered with mixed fresh fruits for a refreshing bite.",
    longDescription:
      "A bright, creamy cheesecake layered with mixed fresh fruits for a refreshing bite, delivering a vibrant blend of sweetness and tang that feels light, juicy, and uplifting. Each spoonful brings a burst of fresh flavor wrapped in smooth, velvety cheesecake for a perfectly balanced treat.",
    imageUrl: "/images/fruit-salad.jpg",
    category: "Cakes",
    flavors: ["Fruity", "Creamy"],
    size: "150ml",
    options: cakeSizes,
    sizePrices: { SMALL: 6.5, REGULAR: 9, LARGE: 12 },
  },
  {
    productID: 5,
    name: "Lotus Cheesecake",
    price: 8,
    tag: "",
    description: "Lotus-infused cheesecake for a sweet, deeply comforting flavor.",
    longDescription:
      "Lotus-infused cheesecake for a sweet, deeply comforting flavor. Caramelised biscuit crumbs and silky cream come together in every layer.",
    imageUrl: "/images/lotus-cheesecake.jpg",
    category: "Cakes",
    flavors: ["Cookie", "Creamy"],
    size: "150ml",
    options: cakeSizes,
    sizePrices: { SMALL: 5.5, REGULAR: 8, LARGE: 11 },
  },
  {
    productID: 6,
    name: "Kinder Bueno",
    price: 9,
    tag: "",
    description: "Hazelnut-cream cheesecake blended with chocolate wafers for Kinder Bueno lovers.",
    longDescription:
      "Hazelnut-cream cheesecake blended with chocolate wafers. Made for Kinder Bueno lovers who want something rich, nutty and chocolatey.",
    imageUrl: "/images/kinder-bueno.jpg",
    category: "Cakes",
    flavors: ["Chocolatey", "Creamy"],
    size: "150ml",
    options: cakeSizes,
    sizePrices: { SMALL: 6.5, REGULAR: 9, LARGE: 12 },
  },
  {
    productID: 7,
    name: "Tiramisu",
    price: 9,
    tag: "",
    description: "Infused with espresso and cocoa, capturing the rich indulgence of classic tiramisu.",
    longDescription:
      "Infused with espresso and cocoa, capturing the rich indulgence of classic tiramisu. Soft layers of cream and coffee-soaked sponge in every can.",
    imageUrl: "/images/tiramisu.jpg",
    category: "Cakes",
    flavors: ["Classic", "Chocolatey"],
    size: "150ml",
    options: cakeSizes,
    sizePrices: { SMALL: 6.5, REGULAR: 9, LARGE: 12 },
  },
  {
    productID: 8,
    name: "Double Espresso",
    price: 4,
    tag: "",
    description: "Bold, concentrated burst of rich coffee, with the grab-and-go convenience.",
    longDescription:
      "A bold, concentrated burst of rich coffee with grab-and-go convenience. Two shots, sealed fresh.",
    imageUrl: "/images/double-espresso.jpg",
    category: "Coffee",
    flavors: ["Classic"],
    size: "100ml",
    options: sweetness,
  },
  {
    productID: 9,
    name: "Classic Bundle",
    price: 30,
    tag: "",
    description: "Curated 4-pack including Tiramisu, Lotus, Oreo, and Fruit Salad cheesecakes.",
    imageUrl: "/images/classic-bundle.jpg",
    category: "Bundles",
    flavors: ["Classic", "Cookie", "Fruity"],
    size: "4-Pack",
  },
  {
    productID: 10,
    name: "Espresso Duo",
    price: 6,
    tag: "",
    description: "Single and double duo offers a balanced caffeine pairing.",
    imageUrl: "/images/espresso-duo.jpg",
    category: "Bundles",
    flavors: ["Classic"],
    size: "4-Pack",
  },
  {
    productID: 11,
    name: "Espresso Bundle",
    price: 14,
    tag: "",
    description: "Mixed espresso bundle for four. Or four for yourself.",
    imageUrl: "/images/espresso-duo.jpg",
    category: "Bundles",
    flavors: ["Classic"],
    size: "4-Pack",
  },
];

export function getProduct(id: number): Product | undefined {
  return products.find((p) => p.productID === id);
}

export const SHIPPING_FEE = 1.99;
export const TAX_RATE = 0.05;
