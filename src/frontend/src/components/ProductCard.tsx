import { Button } from "@/components/ui/button";
import { Eye, ShoppingBag, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Product } from "../backend.d.ts";
import { useCart } from "../context/CartContext";
import { formatPrice, getProductImage } from "../utils/productImage";

interface ProductCardProps {
  product: Product;
  onOpenDetail: (product: Product) => void;
  onBuyNow: (product: Product) => void;
}

const GRADIENT_FALLBACKS = [
  "linear-gradient(135deg, #e8d5c4 0%, #c4a882 100%)",
  "linear-gradient(135deg, #d4c5e2 0%, #a882c4 100%)",
  "linear-gradient(135deg, #c4e2d5 0%, #82c4a8 100%)",
  "linear-gradient(135deg, #e2c4c4 0%, #c48282 100%)",
];

export function ProductCard({
  product,
  onOpenDetail,
  onBuyNow,
}: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const { addToCart } = useCart();

  const imgSrc = getProductImage(product.id, product.name);
  const fallback =
    GRADIENT_FALLBACKS[Number(product.id) % GRADIENT_FALLBACKS.length];
  const defaultSize = product.sizes[0] ?? "M";
  const isOutOfStock = product.stock === BigInt(0);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, defaultSize);
    toast.success(`${product.name} added to cart`, {
      description: `Size: ${defaultSize}`,
    });
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    onBuyNow(product);
  };

  return (
    <article className="group bg-card overflow-hidden flex flex-col shadow-card hover:shadow-card-hover transition-shadow duration-300">
      {/* ── Image ── */}
      <button
        type="button"
        onClick={() => onOpenDetail(product)}
        className="relative overflow-hidden aspect-[3/4] w-full block"
        aria-label={`View details for ${product.name}`}
        tabIndex={0}
      >
        {imgSrc && !imgError ? (
          <img
            src={imgSrc}
            alt={product.name}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            loading="lazy"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center"
            style={{ background: fallback }}
          >
            <span className="text-white/60 text-sm font-brand uppercase tracking-widest">
              ThreadCo
            </span>
          </div>
        )}

        {/* Hover overlay — "Quick View" */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors duration-300 flex items-center justify-center">
          <span
            className="
              flex items-center gap-2 px-5 py-2.5
              bg-white text-foreground text-xs font-brand uppercase tracking-widest
              opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0
              transition-all duration-300 ease-out
              shadow-md
            "
          >
            <Eye className="w-3.5 h-3.5" />
            Quick View
          </span>
        </div>

        {/* Category pill */}
        <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-foreground text-[10px] font-brand uppercase tracking-[0.15em] px-2.5 py-1 shadow-xs">
          {product.category}
        </span>

        {/* Low-stock badge */}
        {product.stock > 0 && product.stock <= 5 && (
          <span className="absolute top-3 right-3 bg-brand text-white text-[10px] font-brand uppercase tracking-widest px-2.5 py-1">
            Only {Number(product.stock)} left
          </span>
        )}

        {/* Out-of-stock overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
            <span className="text-xs font-brand uppercase tracking-widest text-foreground/60 border border-foreground/20 px-3 py-1.5">
              Sold Out
            </span>
          </div>
        )}
      </button>

      {/* ── Info ── */}
      <div className="px-4 pt-4 pb-5 flex flex-col gap-4">
        {/* Name + Price — two clear anchors */}
        <div>
          <h3 className="font-display text-[1.05rem] leading-snug text-foreground line-clamp-2">
            {product.name}
          </h3>
          <p className="mt-1.5 font-brand font-semibold text-lg text-brand tracking-tight">
            {formatPrice(product.price)}
          </p>
        </div>

        {/* CTAs — full-width stack, taller, clearer hierarchy */}
        <div className="flex flex-col gap-2">
          <Button
            className="w-full h-11 text-xs font-brand bg-foreground hover:bg-foreground/85 text-background uppercase tracking-[0.12em] transition-colors"
            onClick={handleBuyNow}
            disabled={isOutOfStock}
          >
            <Zap className="w-3.5 h-3.5 mr-2 shrink-0" />
            Buy Now
          </Button>
          <Button
            variant="outline"
            className="w-full h-10 text-xs font-brand border-border hover:border-brand hover:text-brand uppercase tracking-[0.12em] transition-colors"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
          >
            <ShoppingBag className="w-3.5 h-3.5 mr-2 shrink-0" />
            Add to Cart
          </Button>
        </div>
      </div>
    </article>
  );
}
