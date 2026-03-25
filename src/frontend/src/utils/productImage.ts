import img3 from "/assets/generated/product-top-1.dim_600x700.jpg";
import img4 from "/assets/generated/product-top-2.dim_600x700.jpg";
import img7 from "/assets/generated/product-top-3.dim_600x700.jpg";
import img8 from "/assets/generated/product-top-4.dim_600x700.jpg";
import img1 from "/assets/generated/product-tshirt-1.dim_600x700.jpg";
import img2 from "/assets/generated/product-tshirt-2.dim_600x700.jpg";
import img5 from "/assets/generated/product-tshirt-3.dim_600x700.jpg";
import img6 from "/assets/generated/product-tshirt-4.dim_600x700.jpg";

const productImageMap: Record<number, string> = {
  1: img1,
  2: img2,
  3: img3,
  4: img4,
  5: img5,
  6: img6,
  7: img7,
  8: img8,
};

const keywordMap: Record<string, string> = {
  white: img1,
  black: img2,
  sage: img3,
  navy: img4,
  pink: img5,
  mustard: img6,
  yellow: img6,
  terracotta: img7,
  burgundy: img8,
};

export function getProductImage(id: bigint, name: string): string {
  const numId = Number(id);
  if (productImageMap[numId]) return productImageMap[numId];

  const lower = name.toLowerCase();
  for (const [keyword, path] of Object.entries(keywordMap)) {
    if (lower.includes(keyword)) return path;
  }

  return ""; // fallback to gradient
}

export function formatPrice(price: bigint): string {
  return `\u20b9${Number(price).toLocaleString("en-IN")}`;
}
