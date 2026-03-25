import { Heart } from "lucide-react";

export function Footer() {
  const year = new Date().getFullYear();
  const hostname = encodeURIComponent(window.location.hostname);
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${hostname}`;

  return (
    <footer className="border-t border-border bg-card mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Brand */}
          <div className="text-center md:text-left">
            <div className="flex items-center gap-0.5 justify-center md:justify-start mb-2">
              <span className="font-display text-xl tracking-tight text-foreground">
                Thread
              </span>
              <span className="font-display text-xl tracking-tight text-brand">
                Co
              </span>
            </div>
            <p className="text-xs text-muted-foreground max-w-xs font-body">
              Premium tops & T-shirts for the modern wardrobe. Crafted with
              care, designed for life.
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-wrap gap-6 justify-center text-xs font-brand uppercase tracking-widest text-muted-foreground">
            {["Shop", "About", "Returns", "Contact"].map((link) => (
              <button
                type="button"
                key={link}
                className="hover:text-foreground transition-colors"
              >
                {link}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>© {year} ThreadCo. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Built with <Heart className="w-3.5 h-3.5 text-brand fill-brand" />{" "}
            using{" "}
            <a
              href={caffeineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand hover:underline underline-offset-2"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
