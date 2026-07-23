const Footer = () => {
  return (
    <footer className="border-t border-cream-200 bg-charcoal-900 text-cream-100">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          {/* Brand */}
          <div>
            <h3 className="mb-3 font-display text-lg font-semibold text-gold-400">
              Al-Noor Perfumes
            </h3>
            <p className="text-sm text-cream-300">
              Premium Arabian fragrances crafted with tradition and passion since 2024.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gold-400">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm text-cream-300">
              <li>
                <a href="/products" className="transition-colors hover:text-gold-400">
                  All Products
                </a>
              </li>
              <li>
                <a href="/order-lookup" className="transition-colors hover:text-gold-400">
                  Track Order
                </a>
              </li>
              <li>
                <a href="/cart" className="transition-colors hover:text-gold-400">
                  Shopping Cart
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gold-400">
              Contact
            </h4>
            <ul className="space-y-2 text-sm text-cream-300">
              <li>📍 Lahore, Pakistan</li>
              <li>📞 +92 300 1234567</li>
              <li>✉️ info@alnoorperfumes.com</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-charcoal-700 pt-6 text-center text-sm text-cream-400">
          <p>&copy; {new Date().getFullYear()} Al-Noor Perfumes. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
