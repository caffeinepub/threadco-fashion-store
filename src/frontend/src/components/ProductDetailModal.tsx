import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Droplets, Package, Scissors, ShoppingBag, X, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Product } from "../backend.d.ts";
import { useCart } from "../context/CartContext";
import { formatPrice, getProductImage } from "../utils/productImage";

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onBuyNow: (product: Product, size: string) => void;
}

const GRADIENT_FALLBACKS = [
  "linear-gradient(135deg, #e8d5c4 0%, #c4a882 100%)",
  "linear-gradient(135deg, #d4c5e2 0%, #a882c4 100%)",
  "linear-gradient(135deg, #c4e2d5 0%, #82c4a8 100%)",
  "linear-gradient(135deg, #e2c4c4 0%, #c48282 100%)",
];

export function ProductDetailModal({
  product,
  isOpen,
  onClose,
  onBuyNow,
}: ProductDetailModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [imgError, setImgError] = useState(false);
  const [visible, setVisible] = useState(false);
  const { addToCart } = useCart();

  const imgSrc = product ? getProductImage(product.id, product.name) : "";
  const fallback = product
    ? GRADIENT_FALLBACKS[Number(product.id) % GRADIENT_FALLBACKS.length]
    : "";

  useEffect(() => {
    if (isOpen) {
      // Small delay to trigger CSS transition
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
    } else {
      setVisible(false);
      setSelectedSize("");
      setImgError(false);
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  const handleAddToCart = () => {
    if (!product) return;
    const size = selectedSize || product.sizes[0] || "M";
    addToCart(product, size);
    toast.success(`${product.name} added to cart`, {
      description: `Size: ${size}`,
    });
    onClose();
  };

  const handleBuyNow = () => {
    if (!product) return;
    const size = selectedSize || product.sizes[0] || "M";
    onBuyNow(product, size);
  };

  if (!isOpen && !visible) return null;

  return (
    <>
      {/* Backdrop */}
      <button
        type="button"
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-200 w-full h-full ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
        aria-label="Close modal"
      />

      {/* Modal */}
      <div
        className={`fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[860px] md:max-h-[88vh] bg-card rounded-sm z-50 overflow-hidden shadow-2xl flex flex-col transition-all duration-300 ${
          visible
            ? "opacity-100 scale-100 translate-y-0"
            : "opacity-0 scale-95 translate-y-3"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label={product?.name}
      >
        {product && (
          <div className="flex flex-col md:flex-row flex-1 min-h-0 overflow-auto">
            {/* Image */}
            <div className="md:w-[44%] shrink-0 aspect-[3/4] md:aspect-auto">
              {imgSrc && !imgError ? (
                <img
                  src={imgSrc}
                  alt={product.name}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  className="w-full h-full min-h-[260px] flex items-center justify-center"
                  style={{ background: fallback }}
                >
                  <span className="text-white/60 text-sm font-brand uppercase tracking-widest">
                    ThreadCo
                  </span>
                </div>
              )}
            </div>

            {/* Details */}
            <div className="flex-1 p-6 md:p-8 flex flex-col gap-5 overflow-y-auto">
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[11px] font-brand uppercase tracking-widest text-brand">
                    {product.category}
                  </span>
                  <h2 className="font-display text-2xl md:text-3xl mt-1 leading-tight">
                    {product.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 hover:bg-secondary rounded-sm transition-colors shrink-0"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Price & Stock */}
              <div className="flex items-center gap-4">
                <span className="font-brand font-bold text-2xl text-brand">
                  {formatPrice(product.price)}
                </span>
                <Badge
                  variant={product.stock > 0 ? "secondary" : "destructive"}
                  className="font-brand text-xs uppercase tracking-wider"
                >
                  {product.stock > 0
                    ? `${Number(product.stock)} in stock`
                    : "Out of Stock"}
                </Badge>
              </div>

              {/* Description */}
              <p className="text-muted-foreground text-sm leading-relaxed">
                {product.description}
              </p>

              {/* Size selector */}
              <div>
                <p className="text-xs font-brand uppercase tracking-widest text-muted-foreground mb-2">
                  Select Size
                </p>
                <div className="flex gap-2 flex-wrap">
                  {product.sizes.map((size) => (
                    <button
                      type="button"
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`
                        min-w-[48px] h-10 px-3 border text-sm font-brand uppercase tracking-wide transition-all
                        ${
                          selectedSize === size
                            ? "border-brand bg-brand text-white"
                            : "border-border hover:border-brand text-foreground"
                        }
                      `}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                {!selectedSize && (
                  <p className="text-xs text-muted-foreground mt-1.5">
                    Default: {product.sizes[0]} — click to select a size
                  </p>
                )}
              </div>

              {/* Product Details */}
              <div className="grid grid-cols-1 gap-3">
                <DetailRow
                  icon={<Scissors className="w-4 h-4" />}
                  label="Fabric"
                  value={product.fabric}
                />
                <DetailRow
                  icon={<Package className="w-4 h-4" />}
                  label="Fit"
                  value={product.fit}
                />
                <DetailRow
                  icon={<Droplets className="w-4 h-4" />}
                  label="Care"
                  value={product.careInstructions}
                />
              </div>

              {/* CTAs */}
              <div className="flex gap-3 mt-auto pt-2">
                <Button
                  variant="outline"
                  className="flex-1 font-brand border-border hover:border-brand hover:text-brand uppercase tracking-wider transition-colors"
                  onClick={handleAddToCart}
                  disabled={product.stock === BigInt(0)}
                >
                  <ShoppingBag className="w-4 h-4 mr-2" />
                  Add to Cart
                </Button>
                <Button
                  className="flex-1 font-brand bg-brand hover:bg-brand-dark text-white uppercase tracking-wider transition-colors"
                  onClick={handleBuyNow}
                  disabled={product.stock === BigInt(0)}
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Buy Now
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3 items-start">
      <span className="text-brand mt-0.5 shrink-0">{icon}</span>
      <div>
        <span className="text-[11px] font-brand uppercase tracking-widest text-muted-foreground block">
          {label}
        </span>
        <span className="text-sm text-foreground">{value}</span>
      </div>
    </div>
  );
}
