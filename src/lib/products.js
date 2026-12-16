import { categories } from "@/lib/categories";

const productApiBase = (
  process.env.KURTICOVE_PRODUCT_API_URL ||
  "https://kurti-cove-backend.onrender.com/api/product"
).replace(/\/+$/, "");

const categorySlugs = {
  "co-ord": "co-ord-kurti-sets",
  embroidered: "embroidered-kurties",
  printed: "printed-kurties",
  short: "short-kurties",
  cotton: "cotton-kurties",
  festive: "festive-kurtis",
  rayon: "rayon-kurties",
  long: "long-kurties",
};

const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

function toPlainText(value = "") {
  return value
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeProduct(product) {
  if (
    !product ||
    typeof product._id !== "string" ||
    typeof product.name !== "string" ||
    typeof product.price !== "number" ||
    !Array.isArray(product.images)
  ) {
    throw new Error("The product API returned a product with an invalid shape.");
  }

  const hasDiscount =
    typeof product.discountPrice === "number" &&
    product.discountPrice < product.price;
  const imageUrls = product.images.filter(
    (image) => typeof image === "string" && image.length > 0
  );
  const collections = [
    ...(product.isNewArrival ? ["new-arrivals"] : []),
    ...(product.isBestSeller ? ["best-sellers"] : []),
    ...(product.onSale ? ["on-sale"] : []),
  ];

  return {
    ...product,
    slug: product._id,
    title: product.name,
    image: imageUrls[0] ?? "",
    images: imageUrls,
    category: categorySlugs[product.category] ?? product.category,
    price: hasDiscount ? product.discountPrice : product.price,
    mrp: hasDiscount ? product.price : undefined,
    discount: hasDiscount
      ? Math.round((1 - product.discountPrice / product.price) * 100)
      : 0,
    collections,
    sizes: Array.isArray(product.sizes) ? product.sizes : [],
    description: toPlainText(product.description),
    sku: product._id,
  };
}

async function requestProductData(path, { notFoundIsNull = false } = {}) {
  if (!productApiBase) {
    console.warn(
      "Missing KURTICOVE_PRODUCT_API_URL. Configure it in .env.local."
    );
    return null;
  }

  let response;
  try {
    response = await fetch(`${productApiBase}${path}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    console.warn("Product API is unavailable:", error);
    return null;
  }

  if (response.status === 404 && notFoundIsNull) return null;
  if (!response.ok) {
    throw new Error(`Product API request failed with status ${response.status}.`);
  }

  const result = await response.json();
  if (result?.success !== true || result.data == null) {
    if (notFoundIsNull && result?.data == null) return null;
    throw new Error("The product API returned an unsuccessful response.");
  }

  return result.data;
}

export async function getAllProducts() {
  const data = await requestProductData("?page=1&limit=100");
  if (data == null) return [];
  if (!Array.isArray(data)) {
    throw new Error("The product API did not return a product list.");
  }
  return data.map(normalizeProduct);
}

export async function getProductCategories() {
  const data = await requestProductData("/categories");
  if (data == null) return categories;
  if (!Array.isArray(data)) {
    throw new Error("The product API did not return category data.");
  }

  return data.flatMap((item) => {
    if (!item || typeof item.name !== "string") {
      throw new Error("The product API returned a category with an invalid shape.");
    }

    const slug = categorySlugs[item.name];
    const category = categories.find((entry) => entry.slug === slug);
    return category ? [{ ...category, count: item.count }] : [];
  });
}

export async function getProductBySlug(slug) {
  let productId = slug;

  if (!/^[a-f\d]{24}$/i.test(slug)) {
    const products = await getAllProducts();
    const matchingProduct = products.find(
      (product) => slugify(product.name) === slug
    );
    if (!matchingProduct) return null;
    productId = matchingProduct._id;
  }

  const data = await requestProductData(`/${encodeURIComponent(productId)}`, {
    notFoundIsNull: true,
  });
  return data ? normalizeProduct(data) : null;
}

export async function getProductsByCategory(categorySlug) {
  const category = categories.find((item) => item.slug === categorySlug);
  if (!category) return [];

  if (!category.apiCategory) {
    const products = await getAllProducts();
    return products.filter(
      (product) =>
        product.category === categorySlug ||
        (categorySlug === "straight-kurties" &&
          /\bstraight\b/i.test(product.name)) ||
        (categorySlug === "a-line-kurties" &&
          /\ba[- ]line\b/i.test(product.name))
    );
  }

  const data = await requestProductData(
    `?category=${encodeURIComponent(category.apiCategory)}&page=1&limit=100`
  );
  if (data == null) return [];
  if (!Array.isArray(data)) {
    throw new Error("The product API did not return a category product list.");
  }
  return data.map(normalizeProduct);
}

export async function getRelatedProducts(product, limit = 5) {
  const data = await requestProductData(
    `/similar?productId=${encodeURIComponent(product._id ?? product.slug)}`
  );
  if (data == null) return [];
  if (!Array.isArray(data)) {
    throw new Error("The product API did not return similar products.");
  }
  return data.map(normalizeProduct).slice(0, limit);
}
