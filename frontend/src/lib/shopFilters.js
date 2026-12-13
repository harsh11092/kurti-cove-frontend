// lib/shopFilters.js
import { getCategoryByFilterValue } from "@/lib/categories";

export const PER_PAGE = 12;

export const PRICE_RANGES = [
  { value: "0-250", label: "Under ₹250", min: 0, max: 250 },
  { value: "250-500", label: "₹250 – ₹499", min: 250, max: 500 },
  { value: "500-1000", label: "₹500 – ₹999", min: 500, max: 1000 },
  { value: "1000+", label: "₹1000 & Above", min: 1000, max: Infinity },
];

export function parseFilters(searchParams = {}) {
  const categoryValues = [
    ...(searchParams.category ? String(searchParams.category).split(",") : []),
    ...(searchParams.filter
      ? String(searchParams.filter)
          .split(",")
          .filter((value) => getCategoryByFilterValue(value))
      : []),
  ];
  const categories = [...new Set(categoryValues)].map(
    (value) => getCategoryByFilterValue(value)?.slug ?? value
  );

  return {
    q: (searchParams.q ?? "").trim(),
    prices: searchParams.price ? String(searchParams.price).split(",") : [],
    categories,
    collections: searchParams.collection
      ? String(searchParams.collection).split(",")
      : [],
    sizes: searchParams.size ? String(searchParams.size).split(",") : [],
    page: Math.max(1, parseInt(searchParams.page ?? "1", 10) || 1),
  };
}

export function filterProducts(
  products,
  { q = "", prices = [], categories = [], collections = [], sizes = [] } = {}
) {
  const query = q.toLowerCase();

  return products.filter((p) => {
    const title = p.title ?? p.name ?? "";
    if (query && !title.toLowerCase().includes(query)) return false;

    if (prices.length) {
      const inRange = prices.some((v) => {
        const range = PRICE_RANGES.find((o) => o.value === v);
        return range && p.price >= range.min && p.price < range.max;
      });
      if (!inRange) return false;
    }

    if (
      categories.length &&
      !categories.some((category) => {
        if (p.category === category) return true;
        if (category === "straight-kurties") {
          return /\bstraight\b/i.test(title);
        }
        if (category === "a-line-kurties") {
          return /\ba[- ]line\b/i.test(title);
        }
        return false;
      })
    ) {
      return false;
    }

    if (
      collections.length &&
      !collections.some((collection) => p.collections?.includes(collection))
    ) {
      return false;
    }

    if (sizes.length && !sizes.some((size) => p.sizes?.includes(size))) {
      return false;
    }

    return true;
  });
}

export function paginate(items, page = 1, perPage = PER_PAGE) {
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * perPage;

  return {
    items: items.slice(start, start + perPage),
    currentPage,
    totalPages,
  };
}