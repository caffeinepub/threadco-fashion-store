import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { useCart } from "../context/CartContext";

interface NavbarProps {
  onCartOpen: () => void;
}

const NAV_LINKS = [
  { label: "All", filter: "All" },
  { label: "T-Shirts", filter: "T-Shirts" },
  { label: "Tops", filter: "Tops" },
];

export function Navbar({ onCartOpen }: NavbarProps) {
  const { totalItems } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const routerState = useRouterState();
  const isHome = routerState.location.pathname === "/";

  return (
    <header className="sticky top-0 z-30 bg-background/98 backdrop-blur-sm">
      {/* ── Announcement strip ── */}
      <div className="bg-foreground text-background text-center py-2 px-4">
        <p className="text-[10px] font-brand uppercase tracking-[0.2em]">
          Free shipping on orders above ₹999 &nbsp;·&nbsp; New collection now
          live
        </p>
      </div>

      {/* ── Main bar ── */}
      <div className="border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[60px]">
            {/* Logo */}
            <Link
              to="/"
              className="flex items-baseline gap-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-sm"
            >
              <span className="font-display text-[1.6rem] leading-none tracking-tight text-foreground">
                Thread
              </span>
              <span className="font-display text-[1.6rem] leading-none tracking-tight text-brand">
                Co
              </span>
            </Link>

            {/* Desktop nav */}
            <nav
              className="hidden md:flex items-center gap-0"
              aria-label="Main navigation"
            >
              {NAV_LINKS.map(({ label }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => navigate({ to: "/" })}
                  className={`
                    relative px-5 h-[60px] flex items-center
                    text-[11px] font-brand uppercase tracking-[0.15em]
                    transition-colors duration-150
                    after:absolute after:bottom-0 after:left-5 after:right-5 after:h-[2px]
                    after:transition-transform after:duration-200 after:origin-left
                    ${
                      isHome
                        ? "text-foreground after:bg-brand after:scale-x-100"
                        : "text-muted-foreground hover:text-foreground after:bg-brand after:scale-x-0 hover:after:scale-x-100"
                    }
                  `}
                >
                  {label}
                </button>
              ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-1">
              {/* Cart */}
              <button
                type="button"
                onClick={onCartOpen}
                className="relative p-2.5 hover:bg-secondary rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                aria-label={`Shopping cart, ${totalItems} items`}
              >
                <ShoppingBag className="w-[18px] h-[18px]" />
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-brand text-white text-[9px] font-brand rounded-full w-[18px] h-[18px] flex items-center justify-center leading-none tabular-nums">
                    {totalItems > 99 ? "99+" : totalItems}
                  </span>
                )}
              </button>

              {/* Mobile menu toggle */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((p) => !p)}
                className="md:hidden p-2.5 hover:bg-secondary rounded-sm transition-colors"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-background">
            {NAV_LINKS.map(({ label }) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate({ to: "/" });
                }}
                className="block w-full text-left px-6 py-3.5 text-[11px] font-brand uppercase tracking-[0.15em] text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors border-b border-border/60 last:border-b-0"
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
