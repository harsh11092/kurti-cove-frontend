export const categories = [
  { slug: "cotton-kurties", filterValue: "cotton", apiCategory: "cotton", label: "Cotton Kurties", image: "/images/categories/cotton.jpg", description: "Light aur breathable cotton kurtis." },
  { slug: "straight-kurties", filterValue: "suits", apiCategory: null, label: "Straight Kurties", image: "/images/categories/streight.jpg", description: "Classic straight-cut kurtis." },
  { slug: "a-line-kurties", filterValue: "a-line", apiCategory: null, label: "A-Line Kurties", image: "/images/categories/a-line.jpg", description: "A-line silhouette ke kurtis." },
  { slug: "short-kurties", filterValue: "short", apiCategory: "short", label: "Short Kurties", image: "/images/categories/short.jpg", description: "Short length ki kurtis." },
  { slug: "embroidered-kurties", filterValue: "embroidered", apiCategory: "embroidered", label: "Embroidered Kurties", image: "/images/categories/embroidery.jpg", description: "Hand aur machine embroidery wali kurtis." },
  { slug: "festive-kurtis", filterValue: "festive", apiCategory: "festive", label: "Festive Kurtis", image: "/images/categories/festive.jpg", description: "Tyohar aur occasion ke liye kurtis." },
  { slug: "rayon-kurties", filterValue: "rayon", apiCategory: "rayon", label: "Rayon Kurties", image: "/images/categories/rayon.jpg", description: "Soft rayon fabric ki kurtis." },
  { slug: "printed-kurties", filterValue: "printed", apiCategory: "printed", label: "Printed Kurties", image: "/images/categories/printed.jpg", description: "Printed design wali kurtis." },
  { slug: "long-kurties", queryKey: "filter", filterValue: "long", apiCategory: "long", label: "Long Kurties", image: "/images/categories/long.jpg", description: "Full length kurtis." },
  { slug: "co-ord-kurti-sets", queryKey: "filter", filterValue: "co-ord", apiCategory: "co-ord", label: "Co-ord Kurti Sets", image: "/images/categories/co-ord.jpg", description: "Matching co-ord sets." },
];

export function getCategoryBySlug(slug) {
  return categories.find((cat) => cat.slug === slug);
}

export function getCategoryByFilterValue(value) {
  return categories.find(
    (category) => category.slug === value || category.filterValue === value
  );
}