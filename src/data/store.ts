export type ProductCategory = "Nail Sets" | "Beauty Products";

export type Product = {
  slug: string;
  name: string;
  category: ProductCategory;
  price: number;
  description: string;
  badge?: string;
  imageUrl?: string;
  imageUrls?: string[];
  imagePaths?: string[];
  isActive?: boolean;
};

export const products: Product[] = [
  {
    slug: "aurora-dream-set",
    name: "Aurora Dream Set",
    category: "Nail Sets",
    price: 34,
    description: "Handcrafted pastel press-ons with chrome finish.",
    badge: "Best Seller",
  },
  {
    slug: "moon-pearl-tips",
    name: "Moon Pearl Tips",
    category: "Nail Sets",
    price: 38,
    description: "Glossy almond set with pearl accents.",
  },
  {
    slug: "starlight-french",
    name: "Starlight French",
    category: "Nail Sets",
    price: 32,
    description: "Dreamy modern French tips with crystal shimmer.",
  },
  {
    slug: "mermaid-glaze-oil",
    name: "Mermaid Glaze Oil",
    category: "Beauty Products",
    price: 22,
    description: "Hydrating cuticle and nail oil with shimmer glow.",
    badge: "New",
  },
  {
    slug: "cloud-soft-balm",
    name: "Cloud Soft Balm",
    category: "Beauty Products",
    price: 19,
    description: "Lightweight hand balm for silky daily hydration.",
  },
  {
    slug: "dew-drop-serum",
    name: "Dew Drop Serum",
    category: "Beauty Products",
    price: 26,
    description: "Nourishing nail serum for healthy strength and shine.",
  },
];

export const featuredProductSlugs = [
  "aurora-dream-set",
  "mermaid-glaze-oil",
  "moon-pearl-tips",
  "cloud-soft-balm",
];

export const getProductsByCategory = (category: ProductCategory) =>
  products.filter((product) => product.category === category);

export const getFeaturedProducts = () =>
  products.filter((product) => featuredProductSlugs.includes(product.slug));

export const getProductBySlug = (slug: string) =>
  products.find((product) => product.slug === slug);
