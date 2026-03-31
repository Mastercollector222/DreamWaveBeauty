import { collection, doc, getDoc, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  type Product,
  type ProductCategory,
  getFeaturedProducts,
  getProductBySlug,
  getProductsByCategory,
  products,
} from "@/data/store";

const isValidCategory = (value: string): value is ProductCategory =>
  value === "Nail Sets" || value === "Beauty Products";

const toProduct = (raw: Record<string, unknown>): Product | null => {
  const slug = typeof raw.slug === "string" ? raw.slug : null;
  const name = typeof raw.name === "string" ? raw.name : null;
  const category = typeof raw.category === "string" && isValidCategory(raw.category) ? raw.category : null;
  const description = typeof raw.description === "string" ? raw.description : null;
  const price = typeof raw.price === "number" ? raw.price : null;

  if (!slug || !name || !category || !description || price === null) {
    return null;
  }

  const imageUrls = Array.isArray(raw.imageUrls)
    ? raw.imageUrls.filter((value): value is string => typeof value === "string")
    : [];

  const imagePaths = Array.isArray(raw.imagePaths)
    ? raw.imagePaths.filter((value): value is string => typeof value === "string")
    : [];

  const legacyImageUrl = typeof raw.imageUrl === "string" ? raw.imageUrl : undefined;
  const primaryImageUrl = imageUrls[0] ?? legacyImageUrl;

  return {
    slug,
    name,
    category,
    description,
    price,
    badge: typeof raw.badge === "string" ? raw.badge : undefined,
    imageUrl: primaryImageUrl,
    imageUrls: imageUrls.length > 0 ? imageUrls : primaryImageUrl ? [primaryImageUrl] : undefined,
    imagePaths: imagePaths.length > 0 ? imagePaths : undefined,
    isActive: typeof raw.isActive === "boolean" ? raw.isActive : true,
  };
};

const getFirestoreProducts = async (): Promise<Product[]> => {
  const snapshot = await getDocs(query(collection(db, "products"), orderBy("name")));

  return snapshot.docs
    .map((item) => toProduct(item.data() as Record<string, unknown>))
    .filter((item): item is Product => Boolean(item))
    .filter((item) => item.isActive !== false);
};

export const getCatalogProducts = async (): Promise<Product[]> => {
  try {
    const firestoreProducts = await getFirestoreProducts();
    if (firestoreProducts.length > 0) {
      return firestoreProducts;
    }
  } catch {
    return products;
  }

  return products;
};

export const getCatalogProductsByCategory = async (category: ProductCategory): Promise<Product[]> => {
  const catalog = await getCatalogProducts();
  const filtered = catalog.filter((product) => product.category === category);
  if (filtered.length > 0) {
    return filtered;
  }

  return getProductsByCategory(category);
};

export const getCatalogFeaturedProducts = async (limitCount = 4): Promise<Product[]> => {
  const catalog = await getCatalogProducts();
  const featuredFromCatalog = catalog.filter((product) => {
    const normalizedBadge = product.badge?.toLowerCase() ?? "";
    return normalizedBadge.includes("featured") || normalizedBadge.includes("best seller");
  });

  if (featuredFromCatalog.length > 0) {
    return featuredFromCatalog.slice(0, limitCount);
  }

  const activeCatalog = catalog.filter((product) => product.isActive !== false);
  if (activeCatalog.length > 0) {
    return activeCatalog.slice(0, limitCount);
  }

  return getFeaturedProducts().slice(0, limitCount);
};

export const getCatalogProductBySlug = async (slug: string): Promise<Product | undefined> => {
  try {
    const productDoc = await getDoc(doc(db, "products", slug));
    if (productDoc.exists()) {
      const candidate = toProduct(productDoc.data() as Record<string, unknown>);
      if (candidate && candidate.isActive !== false) {
        return candidate;
      }
    }
  } catch {
    return getProductBySlug(slug);
  }

  return getProductBySlug(slug);
};
