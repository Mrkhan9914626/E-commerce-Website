import Accordion from '../components/ui/Accordion';

const FAQ = () => {
  const categories = [
    {
      category: 'Orders',
      items: [
        {
          id: 'orders-1',
          title: 'How does Cash on Delivery work?',
          content: 'You select your items, proceed to checkout, and choose Cash on Delivery. We deliver your order to your doorstep, and you pay the delivery driver in cash. No advance payment needed.',
        },
        {
          id: 'orders-2',
          title: 'When will my order arrive?',
          content: 'Orders are typically processed within 24 hours. Delivery within major cities takes 2–4 business days, while other areas may take 4–7 business days depending on your location.',
        },
        {
          id: 'orders-3',
          title: 'Can I change my shipping address after placing an order?',
          content: 'Please contact us as soon as possible via our Contact page or call us. We can update your address if the order has not yet been dispatched.',
        },
      ],
    },
    {
      category: 'Products',
      items: [
        {
          id: 'products-1',
          title: 'Are your perfumes authentic/original?',
          content: 'Yes, absolutely. We source our products directly from trusted suppliers and guarantee 100% authenticity. Every bottle is genuine and of the highest quality.',
        },
        {
          id: 'products-2',
          title: 'How long does the fragrance last?',
          content: 'Our perfumes are highly concentrated, typically lasting 6–8 hours on skin and longer on clothing. Longevity varies by fragrance composition and individual skin chemistry.',
        },
        {
          id: 'products-3',
          title: 'What sizes are available?',
          content: 'We offer our fragrances in multiple sizes, typically 30ml and 50ml bottles. Check the product detail page for available size options.',
        },
      ],
    },
    {
      category: 'Returns & Exchanges',
      items: [
        {
          id: 'returns-1',
          title: 'Can I return a perfume?',
          content: 'Yes! We offer a 7-day return policy. If you are not satisfied with your purchase, you can return the unused product in its original packaging within 7 days of delivery. See our full Return Policy for details.',
        },
        {
          id: 'returns-2',
          title: 'How long does a refund take?',
          content: 'Refunds are processed within 3–5 business days after we receive and inspect the returned item. The amount is refunded via bank transfer or store credit, as per your preference.',
        },
      ],
    },
    {
      category: 'Payment',
      items: [
        {
          id: 'payment-1',
          title: 'What payment methods do you accept?',
          content: 'We currently offer Cash on Delivery (COD) for all orders across Pakistan. We are working on introducing online payment options in the future.',
        },
        {
          id: 'payment-2',
          title: 'Is COD available everywhere in Pakistan?',
          content: 'Cash on Delivery is available across all major cities and most towns in Pakistan. If you are in a remote area, please contact us to confirm delivery availability.',
        },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-12 text-center">
        <h1 className="mb-4 font-display text-4xl font-semibold text-cream">Frequently Asked Questions</h1>
        <p className="text-base text-muted font-body">
          Everything you need to know about shopping at Al-Noor Perfumes.
        </p>
      </div>

      {/* Categories */}
      <div className="space-y-12">
        {categories.map((cat) => (
          <section key={cat.category}>
            <h2 className="mb-2 font-display text-xl font-semibold text-gold">{cat.category}</h2>
            <Accordion items={cat.items} />
          </section>
        ))}
      </div>

      {/* CTA */}
      <div className="mt-16 rounded-sm border border-gold-soft/30 bg-ink-raised p-8 text-center">
        <h2 className="mb-3 font-display text-xl font-semibold text-cream">Still have questions?</h2>
        <p className="mb-6 text-sm text-muted font-body">
          We are here to help. Reach out to us and we will get back to you as soon as possible.
        </p>
        <a href="/contact" className="btn-primary py-3 px-8 text-sm">
          Contact Us
        </a>
      </div>
    </div>
  );
};

export default FAQ;
