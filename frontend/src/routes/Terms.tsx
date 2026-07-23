const Terms = () => {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <h1 className="mb-4 font-display text-4xl font-semibold text-cream">Terms of Service</h1>
      <p className="mb-12 text-sm text-muted font-body">Last updated: July 2026</p>

      <div className="space-y-8 text-sm text-muted font-body leading-relaxed">
        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Acceptance of Terms</h2>
          <p>
            By using the Al-Noor Perfumes website and placing an order, you agree to be bound by
            these Terms of Service. If you do not agree, please do not use our services.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Orders & Pricing</h2>
          <p>
            All prices are listed in Pakistani Rupees (PKR) and are subject to change without notice.
            We reserve the right to refuse or cancel any order. In the event of a pricing error,
            we will contact you to confirm before proceeding.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Payment</h2>
          <p>
            We currently accept Cash on Delivery (COD) as our sole payment method. Payment is collected
            at the time of delivery. No advance payment is required.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Shipping & Delivery</h2>
          <p>
            We deliver across Pakistan. Delivery times vary by location — typically 2–4 business days
            in major cities and 4–7 business days elsewhere. Risk of loss passes to you upon delivery.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Returns & Refunds</h2>
          <p>
            Our 7-day return policy applies to all eligible items. Please see our
            <a href="/return-policy" className="text-gold hover:underline"> Return Policy</a> for full details.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Limitation of Liability</h2>
          <p>
            Al-Noor Perfumes shall not be liable for any indirect, incidental, or consequential damages
            arising from the use of our products or website. Our total liability is limited to the
            purchase price of the product in question.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Governing Law</h2>
          <p>
            These terms are governed by the laws of the Islamic Republic of Pakistan. Any disputes
            shall be subject to the exclusive jurisdiction of the courts in Lahore, Pakistan.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-cream">Contact</h2>
          <p>
            For questions about these Terms, please contact us at info@alnoorperfumes.com or
            through our Contact page.
          </p>
        </section>
      </div>
    </div>
  );
};

export default Terms;
