import { Link } from 'react-router-dom';

const ReturnPolicy = () => {
  const steps = [
    { number: '01', title: 'Request a Return', description: 'Contact us within 7 days of delivery via our contact form, phone, or email with your order ID.' },
    { number: '02', title: 'Pack the Item', description: 'Pack the perfume securely in its original packaging with all seals intact.' },
    { number: '03', title: 'We Arrange Pickup', description: 'We will schedule a pickup from your address — no shipping costs for you.' },
    { number: '04', title: 'Refund Processed', description: 'Once inspected, your refund is processed within 3–5 business days.' },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      {/* Hero */}
      <div className="mb-16 text-center">
        <div className="mb-6 inline-flex items-center gap-3 border border-gold-soft/30 px-5 py-2" style={{ borderRadius: '2px' }}>
          <span className="text-gold-soft text-xs uppercase tracking-widest font-body font-medium">Our Promise</span>
        </div>
        <h1 className="mb-4 font-display text-4xl md:text-5xl font-semibold text-cream leading-tight">
          Love It Or Return It.
          <br />
          <span className="text-gold">7 Days, No Questions Asked.</span>
        </h1>
        <p className="mx-auto max-w-2xl text-base text-muted font-body">
          Your satisfaction is our priority. If you are not completely happy with your purchase,
          return it within 7 days for a full refund.
        </p>
      </div>

      {/* How It Works */}
      <section className="mb-16">
        <h2 className="mb-8 font-display text-2xl font-semibold text-cream">How It Works</h2>
        <div className="space-y-8">
          {steps.map((step) => (
            <div key={step.number} className="flex gap-6">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-gold-soft/50 text-gold font-display text-sm" style={{ borderRadius: '2px' }}>
                {step.number}
              </span>
              <div>
                <h3 className="mb-1 font-display text-lg font-semibold text-cream">{step.title}</h3>
                <p className="text-sm text-muted font-body leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Conditions */}
      <section className="mb-16 rounded-sm border border-gold-soft/30 bg-ink-raised p-8">
        <h2 className="mb-4 font-display text-xl font-semibold text-cream">Conditions</h2>
        <ul className="space-y-2 text-sm text-muted font-body">
          <li className="flex items-start gap-2">
            <span className="text-gold mt-0.5">•</span>
            <span>Perfume must be unused and in its original packaging with all seals intact.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-gold mt-0.5">•</span>
            <span>Return request must be made within 7 calendar days of delivery.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-gold mt-0.5">•</span>
            <span>Free pickup is arranged by us — no shipping charges for you.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-gold mt-0.5">•</span>
            <span>Sale items or discounted products may not be eligible — please check at time of purchase.</span>
          </li>
        </ul>
      </section>

      {/* Exclusions */}
      <section className="mb-16">
        <h2 className="mb-4 font-display text-xl font-semibold text-cream">Exclusions</h2>
        <p className="text-sm text-muted font-body leading-relaxed">
          The following items are not eligible for return: clearance or final-sale items,
          products that have been opened or used, and items returned without original packaging.
        </p>
      </section>

      {/* Refund Process */}
      <section className="mb-16">
        <h2 className="mb-4 font-display text-xl font-semibold text-cream">Refund Process</h2>
        <p className="text-sm text-muted font-body leading-relaxed">
          Once we receive and inspect your return, we will process the refund within 3–5 business days.
          The refund will be issued via bank transfer or store credit, as per your preference.
          We will notify you via email once the refund has been processed.
        </p>
      </section>

      {/* CTA */}
      <div className="text-center">
        <p className="mb-6 text-sm text-muted font-body">
          Have a question about returns? We are happy to help.
        </p>
        <Link to="/contact" className="btn-primary py-3 px-8 text-sm">
          Get in Touch
        </Link>
      </div>
    </div>
  );
};

export default ReturnPolicy;
