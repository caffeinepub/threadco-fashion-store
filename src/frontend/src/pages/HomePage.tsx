import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import { Award, Lock, RefreshCw, Truck } from "lucide-react";
import { useState } from "react";
import type { Product } from "../backend.d.ts";
import { ProductCard } from "../components/ProductCard";
import { ProductDetailModal } from "../components/ProductDetailModal";
import { useCart } from "../context/CartContext";
import { useGetProducts } from "../hooks/useQueries";

type FilterTab = "All" | "T-Shirts" | "Tops";

const FILTER_TABS: FilterTab[] = ["All", "T-Shirts", "Tops"];

const FALLBACK_PRODUCTS: Product[] = [
  {
    id: BigInt(1),
    name: "White Oversized Cotton Tee",
    category: "T-Shirts",
    price: BigInt(699),
    description:
      "A relaxed, oversized silhouette crafted from 100% premium cotton. Perfect for effortless everyday styling.",
    fabric: "100% Premium Cotton",
    fit: "Oversized",
    careInstructions: "Machine wash cold, tumble dry low",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    stock: BigInt(45),
  },
  {
    id: BigInt(2),
    name: "Black Slim Fit Crew Neck Tee",
    category: "T-Shirts",
    price: BigInt(599),
    description:
      "A clean, contemporary silhouette in our signature slim fit. The essential black tee, elevated.",
    fabric: "95% Cotton, 5% Elastane",
    fit: "Slim Fit",
    careInstructions: "Machine wash cold, do not bleach",
    sizes: ["XS", "S", "M", "L", "XL"],
    stock: BigInt(30),
  },
  {
    id: BigInt(3),
    name: "Sage Green Linen Crop Top",
    category: "Tops",
    price: BigInt(849),
    description:
      "Breathable linen crop top in a calming sage hue. Pairs beautifully with high-waist trousers or denim.",
    fabric: "100% Linen",
    fit: "Cropped, Regular",
    careInstructions: "Hand wash cold, lay flat to dry",
    sizes: ["XS", "S", "M", "L", "XL"],
    stock: BigInt(20),
  },
  {
    id: BigInt(4),
    name: "Navy Striped Boat Neck Top",
    category: "Tops",
    price: BigInt(799),
    description:
      "A timeless Breton stripe meets a sophisticated boat neckline. A wardrobe staple redefined.",
    fabric: "100% Pima Cotton",
    fit: "Regular Fit",
    careInstructions: "Machine wash cold, iron on low heat",
    sizes: ["S", "M", "L", "XL", "XXL"],
    stock: BigInt(15),
  },
  {
    id: BigInt(5),
    name: "Dusty Pink Ribbed Tee",
    category: "T-Shirts",
    price: BigInt(649),
    description:
      "Softly textured ribbed knit in a romantic dusty pink. A delicate piece that goes from day to evening.",
    fabric: "60% Cotton, 40% Modal",
    fit: "Semi-fitted",
    careInstructions: "Hand wash cold, reshape while damp",
    sizes: ["XS", "S", "M", "L"],
    stock: BigInt(25),
  },
  {
    id: BigInt(6),
    name: "Mustard Yellow Graphic Tee",
    category: "T-Shirts",
    price: BigInt(749),
    description:
      "A bold graphic print on warm mustard cotton. Express your individuality with statement streetwear.",
    fabric: "100% Organic Cotton",
    fit: "Regular Fit",
    careInstructions: "Machine wash cold inside out, do not tumble dry",
    sizes: ["S", "M", "L", "XL", "XXL"],
    stock: BigInt(35),
  },
  {
    id: BigInt(7),
    name: "Terracotta Linen Collar Top",
    category: "Tops",
    price: BigInt(949),
    description:
      "An elegant collared top in earthy terracotta linen. Effortlessly sophisticated for work or leisure.",
    fabric: "100% French Linen",
    fit: "Relaxed, Boxy",
    careInstructions: "Hand wash cold or dry clean",
    sizes: ["XS", "S", "M", "L", "XL"],
    stock: BigInt(12),
  },
  {
    id: BigInt(8),
    name: "Burgundy Long Sleeve Top",
    category: "Tops",
    price: BigInt(899),
    description:
      "A rich burgundy long-sleeve in ultra-soft jersey. The perfect layering piece for transitional weather.",
    fabric: "95% Viscose, 5% Spandex",
    fit: "Fitted",
    careInstructions: "Machine wash cold, hang to dry",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    stock: BigInt(22),
  },
];

export function HomePage() {
  const [activeFilter, setActiveFilter] = useState<FilterTab>("All");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const { data: backendProducts, isLoading } = useGetProducts();

  const allProducts: Product[] =
    backendProducts && backendProducts.length > 0
      ? backendProducts
      : FALLBACK_PRODUCTS;

  const filteredProducts = allProducts.filter((p) => {
    if (activeFilter === "All") return true;
    if (activeFilter === "T-Shirts")
      return (
        p.category.toLowerCase().includes("t-shirt") ||
        p.category.toLowerCase().includes("tshirt")
      );
    if (activeFilter === "Tops")
      return p.category.toLowerCase().includes("top");
    return true;
  });

  const handleOpenDetail = (product: Product) => {
    setSelectedProduct(product);
    setModalOpen(true);
  };

  const handleBuyNow = (product: Product, size?: string) => {
    const selectedSize = size || product.sizes[0] || "M";
    addToCart(product, selectedSize, 1);
    setModalOpen(false);
    navigate({ to: "/checkout" });
  };

  return (
    <main>
      {/* Hero Banner */}
      <section className="relative overflow-hidden">
        <div className="relative h-[420px] sm:h-[500px] md:h-[560px]">
          <img
            src="/assets/generated/hero-banner.dim_1200x500.jpg"
            alt="ThreadCo — New Collection"
            className="w-full h-full object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />

          <div className="absolute inset-0 flex items-center">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
              <div className="max-w-lg animate-fade-in">
                <p className="text-white/80 font-brand uppercase tracking-[0.2em] text-xs mb-4">
                  New Collection 2026
                </p>
                <h1 className="font-display text-4xl sm:text-5xl md:text-6xl text-white leading-[1.1]">
                  Effortless Style.
                  <br />
                  <span style={{ color: "oklch(0.88 0.06 42)" }}>
                    Every Day.
                  </span>
                </h1>
                <p className="text-white/70 mt-4 text-base sm:text-lg max-w-sm font-body">
                  Premium tops & T-shirts designed for comfort, crafted for
                  life.
                </p>
                <div className="mt-8 flex items-center gap-5">
                  <button
                    type="button"
                    onClick={() =>
                      document
                        .getElementById("products")
                        ?.scrollIntoView({ behavior: "smooth" })
                    }
                    className="bg-white hover:bg-white/90 text-foreground font-brand uppercase tracking-[0.15em] px-8 py-3.5 text-xs transition-colors inline-block shadow-sm"
                  >
                    Shop Now
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      document
                        .getElementById("products")
                        ?.scrollIntoView({ behavior: "smooth" })
                    }
                    className="text-white/80 hover:text-white font-brand uppercase tracking-[0.15em] text-xs underline underline-offset-4 decoration-white/40 transition-colors"
                  >
                    View Collection
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section
        id="products"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16"
      >
        {/* Section header */}
        <div className="text-center mb-10">
          {/* Decorative rule with diamond */}
          <div className="flex items-center justify-center gap-4 mb-5">
            <span className="flex-1 max-w-[100px] h-px bg-border" />
            <span className="w-1.5 h-1.5 rotate-45 bg-brand inline-block shrink-0" />
            <span className="flex-1 max-w-[100px] h-px bg-border" />
          </div>
          <p className="text-brand font-brand uppercase tracking-[0.25em] text-[10px] mb-3">
            New Season
          </p>
          <h2 className="font-display text-3xl sm:text-4xl text-foreground">
            The Edit
          </h2>
        </div>

        {/* Filter Tabs */}
        <div className="flex justify-center gap-1 mb-10">
          {FILTER_TABS.map((tab) => (
            <button
              type="button"
              key={tab}
              onClick={() => setActiveFilter(tab)}
              className={`
                px-5 py-2.5 text-xs font-brand uppercase tracking-widest transition-all
                ${
                  activeFilter === tab
                    ? "bg-brand text-white"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }
              `}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }, (_, i) => `skeleton-${i}`).map((key) => (
              <div key={key} className="space-y-3">
                <Skeleton className="aspect-[3/4] w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <div className="flex gap-2">
                  <Skeleton className="h-9 flex-1" />
                  <Skeleton className="h-9 flex-1" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-24">
            <p className="font-display text-2xl text-muted-foreground">
              No products found
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter("All")}
              className="mt-4 text-brand font-brand text-sm underline underline-offset-4"
            >
              View all products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id.toString()}
                product={product}
                onOpenDetail={handleOpenDetail}
                onBuyNow={(p) => handleBuyNow(p)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Brand Values Strip */}
      <section className="border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-border divide-y md:divide-y-0">
            {[
              {
                icon: <Truck className="w-4 h-4" />,
                label: "Free Shipping",
                desc: "On orders above ₹999",
              },
              {
                icon: <RefreshCw className="w-4 h-4" />,
                label: "Easy Returns",
                desc: "15-day return policy",
              },
              {
                icon: <Award className="w-4 h-4" />,
                label: "Premium Quality",
                desc: "Ethically sourced fabrics",
              },
              {
                icon: <Lock className="w-4 h-4" />,
                label: "Secure Payment",
                desc: "100% encrypted checkout",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="flex flex-col items-center gap-2 px-6 py-8 text-center"
              >
                <span className="text-brand">{item.icon}</span>
                <p className="font-brand font-semibold text-xs uppercase tracking-[0.15em] text-foreground mt-0.5">
                  {item.label}
                </p>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onBuyNow={handleBuyNow}
      />
    </main>
  );
}
