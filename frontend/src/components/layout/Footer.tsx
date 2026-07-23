const Footer = () => {
  return (
    <footer className="border-t border-gold-soft bg-ink-raised">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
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
              <li>
                <a href="/products" className="transition-colors hover:text-gold">
                  All Products
                </a>
              </li>
              <li>
                <a href="/order-lookup" className="transition-colors hover:text-gold">
                  Track Order
                </a>
              </li>
              <li>
                <a href="/cart" className="transition-colors hover:text-gold">
                  Shopping Cart
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="mb-4 text-xs font-body font-medium uppercase tracking-wider text-gold">
              Contact
            </h4>
            <ul className="space-y-3 text-sm text-muted">
              <li className="flex items-center gap-2">
                <span className="text-gold-soft">◆</span>
                Lahore, Pakistan
              </li>
              <li className="flex items-center gap-2">
                <span className="text-gold-soft">◆</span>
                +92 300 1234567
              </li>
              <li className="flex items-center gap-2">
                <span className="text-gold-soft">◆</span>
                info@alnoorperfumes.com
              </li>
            </ul>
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
