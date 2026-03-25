import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle,
  Loader2,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { useGetOrder, useGetStripeSessionStatus } from "../hooks/useQueries";
import { formatPrice } from "../utils/productImage";

export function ThankYouPage() {
  const params = new URLSearchParams(window.location.search);
  const sessionId = params.get("session_id");
  const orderIdParam = params.get("order_id");
  const orderId = orderIdParam ? BigInt(orderIdParam) : null;

  const sessionQuery = useGetStripeSessionStatus(sessionId);
  const orderQuery = useGetOrder(orderId);

  const isLoading = sessionQuery.isLoading || orderQuery.isLoading;
  const sessionStatus = sessionQuery.data;
  const order = orderQuery.data;

  const isSuccess = sessionStatus?.__kind__ === "completed";
  const isFailed = sessionStatus?.__kind__ === "failed";

  if (!sessionId && !orderIdParam) {
    return (
      <main className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <XCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
          <h1 className="font-display text-3xl mb-2">Something went wrong</h1>
          <p className="text-muted-foreground text-sm mb-6">
            We couldn't find your order information.
          </p>
          <Link to="/">
            <Button className="bg-brand hover:bg-brand-dark text-white font-brand uppercase tracking-wider">
              Return to Shop
            </Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-64px)] bg-background">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        {/* Loading state */}
        {isLoading && (
          <div className="text-center space-y-4">
            <div className="w-20 h-20 rounded-full bg-brand-light flex items-center justify-center mx-auto">
              <Loader2 className="w-9 h-9 text-brand animate-spin" />
            </div>
            <h1 className="font-display text-3xl">Confirming your order...</h1>
            <p className="text-muted-foreground text-sm">
              We're verifying your payment. This may take a moment.
            </p>
          </div>
        )}

        {/* Success state */}
        {!isLoading && isSuccess && (
          <div className="space-y-8 animate-fade-in">
            {/* Success icon */}
            <div className="text-center">
              <div className="w-24 h-24 rounded-full bg-brand-light flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-12 h-12 text-brand" />
              </div>
              <p className="text-brand font-brand uppercase tracking-[0.2em] text-xs mb-2">
                Order Confirmed
              </p>
              <h1 className="font-display text-4xl sm:text-5xl text-foreground leading-tight">
                Thank You!
              </h1>
              <p className="text-muted-foreground mt-3 text-base max-w-sm mx-auto">
                Your order has been placed successfully. We'll send you a
                confirmation shortly.
              </p>
            </div>

            {/* Order details card */}
            <div className="bg-card border border-border p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-brand uppercase tracking-widest text-sm">
                  Order Details
                </h2>
                {orderId && (
                  <span className="text-xs text-muted-foreground font-brand">
                    #{orderId.toString().padStart(6, "0")}
                  </span>
                )}
              </div>

              {order && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-brand uppercase tracking-widest text-muted-foreground">
                        Customer
                      </p>
                      <p className="text-sm mt-1 font-body">
                        {order.customerName}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-brand uppercase tracking-widest text-muted-foreground">
                        Email
                      </p>
                      <p className="text-sm mt-1 font-body truncate">
                        {order.customerEmail}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-brand uppercase tracking-widest text-muted-foreground">
                        Status
                      </p>
                      <p className="text-sm mt-1 font-brand capitalize text-brand">
                        {order.status}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-brand uppercase tracking-widest text-muted-foreground">
                        Total
                      </p>
                      <p className="text-sm mt-1 font-brand font-bold text-brand">
                        {formatPrice(order.totalAmount)}
                      </p>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <p className="text-xs font-brand uppercase tracking-widest text-muted-foreground mb-3">
                      Items Ordered
                    </p>
                    <div className="space-y-2">
                      {order.items.map((item, idx) => (
                        <div
                          key={`${item.productId}-${idx}`}
                          className="flex items-center justify-between text-sm"
                        >
                          <span className="text-foreground font-body">
                            Product #{item.productId.toString()} ×{" "}
                            {Number(item.quantity)}
                          </span>
                          <span className="text-brand font-brand font-medium">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {!order && orderId && (
                <div className="text-center py-4">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground mx-auto" />
                </div>
              )}
            </div>

            {/* What's next */}
            <div className="bg-secondary/50 border border-border p-6 space-y-3">
              <h3 className="font-brand uppercase tracking-widest text-xs text-muted-foreground">
                What's Next
              </h3>
              <ul className="space-y-2 text-sm text-foreground">
                {[
                  "You'll receive an order confirmation email shortly",
                  "Your items will be dispatched within 2-3 business days",
                  "Track your shipment via the link in your email",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="text-brand mt-0.5">•</span>
                    <span className="font-body">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link to="/" className="block">
              <Button className="w-full h-12 bg-brand hover:bg-brand-dark text-white font-brand uppercase tracking-wider text-sm">
                Continue Shopping
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        )}

        {/* Failed state */}
        {!isLoading && isFailed && (
          <div className="text-center space-y-6">
            <div className="w-24 h-24 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
              <XCircle className="w-12 h-12 text-destructive" />
            </div>
            <div>
              <h1 className="font-display text-4xl mb-2">Payment Failed</h1>
              <p className="text-muted-foreground text-sm max-w-sm mx-auto">
                {sessionStatus?.__kind__ === "failed"
                  ? sessionStatus.failed.error
                  : "Your payment could not be processed. Please try again."}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/checkout">
                <Button className="bg-brand hover:bg-brand-dark text-white font-brand uppercase tracking-wider">
                  Try Again
                </Button>
              </Link>
              <Link to="/">
                <Button
                  variant="outline"
                  className="font-brand uppercase tracking-wider border-border hover:border-brand hover:text-brand"
                >
                  Return to Shop
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* No session data yet but not loading */}
        {!isLoading && !sessionStatus && sessionId && (
          <div className="text-center space-y-4">
            <ShoppingBag className="w-16 h-16 text-muted-foreground mx-auto" />
            <h1 className="font-display text-3xl">Order Processing</h1>
            <p className="text-muted-foreground text-sm">
              Your order is being confirmed. Please check back in a moment.
            </p>
            <Link to="/">
              <Button
                variant="outline"
                className="font-brand uppercase tracking-wider border-brand text-brand hover:bg-brand hover:text-white"
              >
                Return to Shop
              </Button>
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
