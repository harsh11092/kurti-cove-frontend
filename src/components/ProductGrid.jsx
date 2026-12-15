import ProductCard from "./ProductCard";

export default function ProductGrid({ products, emptyText = "Abhi koi product nahi hai." }) {
  if (products.length === 0) {
    return <p className="py-20 text-center text-gray-500">{emptyText}</p>;
  }

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.slug} product={product} />
      ))}
    </div>
  );
}