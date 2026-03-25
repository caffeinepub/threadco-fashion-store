import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import { formatPrice, getProductImage } from "../utils/productImage";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, removeFromCart, updateQuantity, totalPrice } = useCart();
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
    } else {
      setVisible(false);
      const timer = setTimeout(() => setMounted(false), 350);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  const handleCheckout = () => {
    onClose();
    navigate({ to: "/checkout" });
  };

  if (!mounted) return null;

  return (
    <>
      {/* Backdrop */}
      <button
        type="button"
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-40 w-full h-full transition-opacity duration-200 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
        aria-label="Close cart"
      />

      {/* Drawer */}
      <div
        className={`fixed right-0 top-0 bottom-0 w-full max-w-[420px] bg-card shadow-drawer z-50 flex flex-col         transition-transform ease-in-out duration-300 ${
          visible ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-brand" />
            <h2 className="font-brand font-semibold text-lg uppercase tracking-wider">
              Your Cart
            </h2>
            {items.length > 0 && (
              <span className="bg-brand text-white text-xs font-brand rounded-full w-5 h-5 flex items-center justify-center">
                {items.reduce((s, i) => s + i.quantity, 0)}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-secondary rounded-sm transition-colors"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Empty state */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6">
            <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center">
              <ShoppingBag className="w-9 h-9 text-muted-foreground" />
            </div>
            <div className="text-center">
              <p className="font-display text-xl text-foreground">
                Cart is empty
              </p>
              <p className="text-muted-foreground text-sm mt-1">
                Add some pieces to your cart
              </p>
            </div>
            <Button
              variant="outline"
              onClick={onClose}
              className="font-brand uppercase tracking-wider border-brand text-brand hover:bg-brand hover:text-white transition-colors"
            >
              Continue Shopping
            </Button>
          </div>
        ) : (
          <>
            {/* Items */}
            <ScrollArea className="flex-1">
              <div className="px-6 py-4 space-y-4">
                {items.map((item) => {
                  const imgSrc = getProductImage(
                    item.product.id,
                    item.product.name,
                  );
                  return (
                    <div
                      key={`${item.product.id}-${item.selectedSize}`}
                      className="flex gap-4"
                    >
                      {/* Thumbnail */}
                      <div className="w-20 h-24 shrink-0 overflow-hidden rounded-sm bg-secondary">
                        {imgSrc ? (
                          <img
                            src={imgSrc}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full bg-muted" />
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="font-display text-sm leading-snug line-clamp-2">
                          {item.product.name}
                        </p>
                        <p className="text-xs text-muted-foreground font-brand mt-1">
                          Size: {item.selectedSize}
                        </p>
                        <p className="font-brand font-semibold text-brand text-sm mt-1">
                          {formatPrice(item.product.price)}
                        </p>

                        {/* Qty controls */}
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.selectedSize,
                                item.quantity - 1,
                              )
                            }
                            className="w-7 h-7 border border-border flex items-center justify-center hover:border-brand hover:text-brand transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center text-sm font-brand">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.selectedSize,
                                item.quantity + 1,
                              )
                            }
                            className="w-7 h-7 border border-border flex items-center justify-center hover:border-brand hover:text-brand transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              removeFromCart(item.product.id, item.selectedSize)
                            }
                            className="ml-auto p-1.5 text-muted-foreground hover:text-destructive transition-colors"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>

            {/* Footer */}
            <div className="px-6 py-5 border-t border-border space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-brand uppercase tracking-wider text-sm text-muted-foreground">
                  Subtotal
                </span>
                <span className="font-brand font-bold text-lg text-foreground">
                  ₹{totalPrice.toLocaleString("en-IN")}
                </span>
              </div>
              <Separator />
              <p className="text-xs text-muted-foreground">
                Shipping & taxes calculated at checkout
              </p>
              <Button
                className="w-full bg-brand hover:bg-brand-dark text-white font-brand uppercase tracking-wider h-12 text-sm"
                onClick={handleCheckout}
              >
                Checkout
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
