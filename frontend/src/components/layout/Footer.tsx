const Footer = () => {
  return (
    <footer className="border-t border-gold-soft bg-ink-raised">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Brand */}
          <div>
            <h3 className="mb-4 font-display text-lg tracking-display font-semibold text-gold">
              Al-Noor Perfumes
            </h3>
            <p className="text-sm text-muted leading-relaxed">
              Premium Arabian fragrances crafted with tradition and passion since 2024.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="mb-4 text-xs font-body font-medium uppercase tracking-wider text-gold">
              Quick Links
            </h4>
            <ul className="space-y-3 text-sm text-muted">
              <li><a href="/" className="transition-colors hover:text-gold">Home</a></li>
              <li><a href="/products" className="transition-colors hover:text-gold">All Products</a></li>
              <li><a href="/order-lookup" className="transition-colors hover:text-gold">Track Order</a></li>
              <li><a href="/cart" className="transition-colors hover:text-gold">Shopping Cart</a></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="mb-4 text-xs font-body font-medium uppercase tracking-wider text-gold">
              Customer Service
            </h4>
            <ul className="space-y-3 text-sm text-muted">
              <li><a href="/about" className="transition-colors hover:text-gold">About Us</a></li>
              <li><a href="/contact" className="transition-colors hover:text-gold">Contact Us</a></li>
              <li><a href="/faq" className="transition-colors hover:text-gold">FAQ</a></li>
              <li><a href="/return-policy" className="transition-colors hover:text-gold">Return Policy</a></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="mb-4 text-xs font-body font-medium uppercase tracking-wider text-gold">
              Legal
            </h4>
            <ul className="space-y-3 text-sm text-muted">
              <li><a href="/privacy" className="transition-colors hover:text-gold">Privacy Policy</a></li>
              <li><a href="/terms" className="transition-colors hover:text-gold">Terms of Service</a></li>
            </ul>
          </div>
        </div>

        {/* Contact row */}
        <div className="mt-12 border-t border-gold-soft/30 pt-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-6 text-sm text-muted">
              <span className="flex items-center gap-2">
                <span className="text-gold-soft">◆</span>
                Charsadda, Pakistan
              </span>
              <span className="flex items-center gap-2">
                <span className="text-gold-soft">◆</span>
                +92 314 1945900
              </span>
              <span className="flex items-center gap-2">
                <span className="text-gold-soft">◆</span>
                alnoorperfume9@gmail.com
              </span>
            </div>
          </div>
        </div>

        <div className="ornament mt-12 mb-6" />

        <p className="text-center text-xs text-muted">
          &copy; {new Date().getFullYear()} Al-Noor Perfumes. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
