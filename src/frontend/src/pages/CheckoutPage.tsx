import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Loader2, Lock, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { ShoppingItem } from "../backend.d.ts";
import { useCart } from "../context/CartContext";
import { useCreateCheckoutSession, useCreateOrder } from "../hooks/useQueries";
import { formatPrice, getProductImage } from "../utils/productImage";

export function CheckoutPage() {
  const navigate = useNavigate();
  const { items, totalPrice, clearCart } = useCart();
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");

  const createOrder = useCreateOrder();
  const createCheckoutSession = useCreateCheckoutSession();

  const isLoading = createOrder.isPending || createCheckoutSession.isPending;

  const validate = (): boolean => {
    let valid = true;
    setNameError("");
    setEmailError("");

    if (!customerName.trim()) {
      setNameError("Full name is required");
      valid = false;
    }
    if (!customerEmail.trim()) {
      setEmailError("Email is required");
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      setEmailError("Please enter a valid email address");
      valid = false;
    }
    return valid;
  };

  const handleCheckout = async () => {
    if (!validate()) return;
    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    try {
      const orderItems = items.map((item) => ({
        productId: item.product.id,
        quantity: BigInt(item.quantity),
        price: item.product.price,
      }));

      const orderId = await createOrder.mutateAsync({
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        items: orderItems,
      });

      const shoppingItems: ShoppingItem[] = items.map((item) => ({
        productName: item.product.name,
        currency: "inr",
        quantity: BigInt(item.quantity),
        priceInCents: item.product.price * BigInt(100),
        productDescription: item.product.description,
      }));

      const origin = window.location.origin;
      const successUrl = `${origin}/thank-you?session_id={CHECKOUT_SESSION_ID}&order_id=${orderId.toString()}`;
      const cancelUrl = `${origin}/`;

      const checkoutUrl = await createCheckoutSession.mutateAsync({
        items: shoppingItems,
        successUrl,
        cancelUrl,
      });

      clearCart();
      window.location.href = checkoutUrl;
    } catch (err) {
      console.error("Checkout error:", err);
      toast.error("Checkout failed. Please try again.", {
        description: err instanceof Error ? err.message : "Unknown error",
      });
    }
  };

  if (items.length === 0 && !isLoading) {
    return (
      <main className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4">
        <div className="text-center">
          <ShoppingBag className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="font-display text-2xl mb-2">Your cart is empty</h1>
          <p className="text-muted-foreground text-sm mb-6">
            Add some items to your cart before checking out.
          </p>
          <Link to="/">
            <Button className="bg-brand hover:bg-brand-dark text-white font-brand uppercase tracking-wider">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-64px)] bg-background">
      {/* Breadcrumb */}
      <div className="border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            type="button"
            onClick={() => navigate({ to: "/" })}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors font-brand"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Shopping
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="font-display text-3xl sm:text-4xl mb-10 animate-fade-in">
          Checkout
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-10">
          {/* Left — Customer info */}
          <div className="bg-card border border-border p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-brand uppercase tracking-widest text-sm text-foreground mb-5">
                Contact Information
              </h2>
              <div className="space-y-4">
                <div>
                  <Label
                    htmlFor="name"
                    className="font-brand text-xs uppercase tracking-widest text-muted-foreground"
                  >
                    Full Name
                  </Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Priya Sharma"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (nameError) setNameError("");
                    }}
                    autoComplete="name"
                    className={`mt-1.5 font-body h-11 ${nameError ? "border-destructive" : ""}`}
                  />
                  {nameError && (
                    <p className="text-destructive text-xs mt-1">{nameError}</p>
                  )}
                </div>

                <div>
                  <Label
                    htmlFor="email"
                    className="font-brand text-xs uppercase tracking-widest text-muted-foreground"
                  >
                    Email Address
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="priya@example.com"
                    value={customerEmail}
                    onChange={(e) => {
                      setCustomerEmail(e.target.value);
                      if (emailError) setEmailError("");
                    }}
                    autoComplete="email"
                    className={`mt-1.5 font-body h-11 ${emailError ? "border-destructive" : ""}`}
                  />
                  {emailError && (
                    <p className="text-destructive text-xs mt-1">
                      {emailError}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <Separator />

            {/* Secure payment note */}
            <div className="flex items-start gap-3 text-sm text-muted-foreground bg-secondary/50 p-4 rounded-sm">
              <Lock className="w-4 h-4 text-brand shrink-0 mt-0.5" />
              <p>
                You'll be redirected to our secure payment partner{" "}
                <span className="text-foreground font-medium">Stripe</span> to
                complete your purchase. Your payment information is encrypted
                and never stored.
              </p>
            </div>

            {/* CTA */}
            <Button
              className="w-full h-12 bg-brand hover:bg-brand-dark text-white font-brand uppercase tracking-wider text-sm"
              onClick={handleCheckout}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 mr-2" />
                  Proceed to Payment — ₹{totalPrice.toLocaleString("en-IN")}
                </>
              )}
            </Button>
          </div>

          {/* Right — Order summary */}
          <div className="bg-card border border-border p-6 sticky top-24 self-start">
            <h2 className="font-brand uppercase tracking-widest text-sm text-foreground mb-5">
              Order Summary
            </h2>

            <div className="space-y-4 mb-6">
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
                    <div className="relative w-16 h-20 shrink-0 overflow-hidden rounded-sm bg-secondary">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-muted" />
                      )}
                      <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-brand text-white text-[10px] font-brand rounded-full flex items-center justify-center leading-none">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-body leading-snug line-clamp-2">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5 font-brand">
                        Size: {item.selectedSize}
                      </p>
                      <p className="text-sm font-brand font-semibold text-brand mt-1">
                        {formatPrice(
                          item.product.price * BigInt(item.quantity),
                        )}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <Separator className="mb-4" />

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground font-brand">
                  Subtotal
                </span>
                <span className="font-brand">
                  ₹{totalPrice.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground font-brand">
                  Shipping
                </span>
                <span className="font-brand text-brand">
                  {totalPrice >= 999 ? "Free" : "₹99"}
                </span>
              </div>
            </div>

            <Separator className="my-4" />

            <div className="flex justify-between">
              <span className="font-brand font-semibold uppercase tracking-wider text-sm">
                Total
              </span>
              <span className="font-brand font-bold text-xl text-brand">
                ₹
                {(totalPrice >= 999
                  ? totalPrice
                  : totalPrice + 99
                ).toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
