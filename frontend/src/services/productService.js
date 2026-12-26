
const API_URL = "https://dummyjson.com";

// Fetch all products
export async function getProducts(limit = 5) {
  const response = await fetch(
    `${API_URL}/products?limit=${limit}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch products");
  }

  return response.json();
}

// Fetch single product by ID
export async function getProductById(id) {
  const response = await fetch(
    `${API_URL}/products/${id}`
  );

  if (!response.ok) {
    return null;
  }

  return response.json();
}

// Fetch products by category
export async function getProductsByCategory(slug) {
  const response = await fetch(
    `${API_URL}/products/category/${slug}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch category products");
  }

  return response.json();
}
