const Privacy = () => {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <h1 className="mb-4 font-display text-4xl font-semibold text-cream">Privacy Policy</h1>
      <p className="mb-12 text-sm text-muted font-body">Last updated: July 2026</p>

      <div className="space-y-8 text-sm text-muted font-body leading-relaxed">
        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Information We Collect</h2>
          <p>When you place an order or contact us, we collect the following information:</p>
          <ul className="mt-2 list-inside list-disc space-y-1 pl-4">
            <li>Your full name</li>
            <li>Email address</li>
            <li>Phone number</li>
            <li>Delivery address</li>
            <li>Order details</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">How We Use Your Information</h2>
          <p>We use your information solely for:</p>
          <ul className="mt-2 list-inside list-disc space-y-1 pl-4">
            <li>Processing and delivering your orders</li>
            <li>Communicating with you about your order</li>
            <li>Responding to your inquiries and support requests</li>
            <li>Improving our products and services</li>
          </ul>
          <p className="mt-2">We do not use your information for marketing purposes without your explicit consent.</p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Data Protection</h2>
          <p>
            We implement appropriate security measures to protect your personal information.
            Your data is stored securely and is not shared with third parties except as necessary
            to fulfill your order (e.g., sharing your address with our delivery partner).
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Cookies</h2>
          <p>
            We use a minimal cookie — specifically, an encrypted cart cookie — to remember the
            items in your shopping cart. This cookie does not track you across other websites.
            No other tracking cookies are used.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Your Rights</h2>
          <p>You have the right to:</p>
          <ul className="mt-2 list-inside list-disc space-y-1 pl-4">
            <li>Request access to the personal data we hold about you</li>
            <li>Request correction of inaccurate data</li>
            <li>Request deletion of your data</li>
            <li>Withdraw consent at any time where we rely on your consent</li>
          </ul>
          <p className="mt-2">To exercise any of these rights, please contact us via our Contact page.</p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Contact</h2>
          <p>
            If you have any questions about this Privacy Policy, please reach out to us at
            info@alnoorperfumes.com or through our Contact page.
          </p>
        </section>
      </div>
    </div>
  );
};

export default Privacy;
