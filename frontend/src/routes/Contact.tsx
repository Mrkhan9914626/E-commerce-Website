import { useState } from 'react';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import * as api from '../services/api';
import { ApiError } from '../services/api';

interface FormErrors {
  name?: string;
  phone?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    const phoneEntered = formData.phone.trim().length > 0;
    const emailEntered = formData.email.trim().length > 0;

    if (!phoneEntered && !emailEntered) {
      newErrors.phone = 'Phone or email is required';
      newErrors.email = 'Phone or email is required';
    }

    if (phoneEntered) {
      const raw = formData.phone.trim();
      const digitsOnly = raw.replace(/\D/g, '');

      if (raw.startsWith('+92')) {
        if (digitsOnly.length !== 12) {
          newErrors.phone = 'Phone with +92 must be exactly 12 digits (e.g. +92 314 1945900)';
        }
      } else if (/^03/.test(digitsOnly)) {
        if (digitsOnly.length !== 11) {
          newErrors.phone = 'Phone starting with 03 must be exactly 11 digits (e.g. 0314 1945900)';
        }
      } else {
        newErrors.phone = 'Please enter a valid Pakistani number starting with 03 or +92';
      }
    }

    if (emailEntered && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validate()) return;

    setSubmitting(true);
    try {
      await api.submitContactForm(formData);
      setSuccess(true);
      setFormData({ name: '', phone: '', email: '', subject: '', message: '' });
    } catch (err) {
      if (err instanceof ApiError) {
        setSubmitError(err.message);
      } else {
        setSubmitError('Something went wrong. Please try again later.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <div className="mb-6 inline-flex items-center justify-center w-16 h-16 border border-gold-soft/50" style={{ borderRadius: '2px' }}>
          <span className="text-gold text-2xl">✓</span>
        </div>
        <h1 className="mb-4 font-display text-3xl font-semibold text-cream">Message Sent!</h1>
        <p className="mb-8 text-base text-muted font-body">
          Thank you for reaching out. We have received your message and will get back to you within 24 hours.
        </p>
        <button
          onClick={() => setSuccess(false)}
          className="btn-secondary py-3 px-8 text-sm"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-12 text-center">
        <h1 className="mb-4 font-display text-4xl font-semibold text-cream">Get in Touch</h1>
        <p className="text-base text-muted font-body">
          Have a question, feedback, or need assistance? We are here to help.
        </p>
      </div>

      <div className="grid gap-12 md:grid-cols-2">
        {/* ─── Contact Form ─────────────────────────── */}
        <div>
          {submitError && (
            <div className="mb-6 rounded-sm border border-red-800 bg-red-900/20 p-4">
              <p className="text-sm text-red-400 font-body">{submitError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <Input
              label="Name"
              name="name"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              error={errors.name}
              placeholder="Your full name"
              required
            />

            <Input
              label="Phone Number"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              error={errors.phone}
              placeholder="+92 3XX XXXXXXX"
            />

            <Input
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              error={errors.email}
              placeholder="your@email.com"
            />

            <p className="-mt-2 text-xs text-muted font-body">
              Provide at least a phone number or email so we can reach you back.
            </p>

            <Input
              label="Subject"
              name="subject"
              value={formData.subject}
              onChange={(e) => handleChange('subject', e.target.value)}
              error={errors.subject}
              placeholder="How can we help?"
            />

            <div>
              <label
                htmlFor="contact-message"
                className="mb-1.5 block text-xs font-body font-medium uppercase tracking-wider text-muted"
              >
                Message *
              </label>
              <textarea
                id="contact-message"
                name="message"
                value={formData.message}
                onChange={(e) => handleChange('message', e.target.value)}
                placeholder="Tell us more about your inquiry..."
                rows={5}
                className={`input-field resize-y ${errors.message ? 'text-red-400 border-red-500' : ''}`}
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? 'contact-message-error' : undefined}
                required
              />
              {errors.message && (
                <p id="contact-message-error" role="alert" className="mt-1 text-xs text-red-400 font-body">{errors.message}</p>
              )}
            </div>

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? 'Sending...' : 'Send Message'}
            </Button>
          </form>
        </div>

        {/* ─── Contact Details ─────────────────────────── */}
        <div>
          <h2 className="mb-6 font-display text-xl font-semibold text-cream">Contact Information</h2>
          <div className="space-y-6">
            <div className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-gold-soft/30 text-gold" style={{ borderRadius: '2px' }}>
                ◆
              </span>
              <div>
                <h3 className="mb-1 font-body text-sm font-medium text-cream">Address</h3>
                <p className="text-sm text-muted font-body">Charsadda, Pakistan</p>
              </div>
            </div>

            <div className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-gold-soft/30 text-gold" style={{ borderRadius: '2px' }}>
                ◆
              </span>
              <div>
                <h3 className="mb-1 font-body text-sm font-medium text-cream">Phone</h3>
                <p className="text-sm text-muted font-body">+92 314 1945900</p>
              </div>
            </div>

            <div className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-gold-soft/30 text-gold" style={{ borderRadius: '2px' }}>
                ◆
              </span>
              <div>
                <h3 className="mb-1 font-body text-sm font-medium text-cream">Email</h3>
                <p className="text-sm text-muted font-body">alnoorperfume9@gmail.com</p>
              </div>
            </div>

            <div className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-gold-soft/30 text-gold" style={{ borderRadius: '2px' }}>
                ◆
              </span>
              <div>
                <h3 className="mb-1 font-body text-sm font-medium text-cream">Hours</h3>
                <p className="text-sm text-muted font-body">Monday – Saturday, 10 AM – 7 PM</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
