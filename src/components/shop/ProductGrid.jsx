import ProductCard from "./ProductCard";

export default function ProductGrid({ products, emptyText = "Abhi koi product nahi hai." }) {
  if (products.length === 0) {
    return (
      <div className="rounded-sm border border-dashed border-[#d9cbd0] bg-white px-5 py-16 text-center">
        <p className="font-serif text-2xl text-[#43142d]">Nothing here just yet</p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#756a6e]">{emptyText}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 sm:gap-y-9 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {products.map((product) => (
        <ProductCard key={product.slug} product={product} />
      ))}
    </div>
  );
}