import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Input from '../components/ui/Input';
import SizeVariantSelector from '../components/product/SizeVariantSelector';

/**
 * Regression tests for N1 (September 2026 audit).
 *
 * The shared Input had a <label> with no htmlFor and an <input> with no id, so
 * screen readers announced every field on the site as unlabelled and clicking
 * a label did not focus its input. The error text was rendered but never
 * linked, so aria-invalid fired with no explanation attached.
 */

describe('Input accessibility', () => {
  it('associates the label with the input', () => {
    render(<Input label="Full Name" />);
    // getByLabelText only resolves through a real label/control association.
    expect(screen.getByLabelText('Full Name')).toBeInTheDocument();
  });

  it('links the error message to the input so it is announced', () => {
    render(<Input label="Email" error="Invalid email format" />);
    const input = screen.getByLabelText('Email');

    expect(input).toHaveAttribute('aria-invalid', 'true');
    const describedBy = input.getAttribute('aria-describedby');
    expect(describedBy).toBeTruthy();
    expect(document.getElementById(describedBy!)).toHaveTextContent('Invalid email format');
  });

  it('gives each instance its own ids so repeated fields do not collide', () => {
    render(
      <>
        <Input label="First" error="bad" />
        <Input label="Second" error="bad" />
      </>,
    );
    const first = screen.getByLabelText('First');
    const second = screen.getByLabelText('Second');
    expect(first.id).not.toBe(second.id);
    expect(first.getAttribute('aria-describedby')).not.toBe(
      second.getAttribute('aria-describedby'),
    );
  });

  it('respects an explicit id when one is supplied', () => {
    render(<Input label="Phone" id="custom-phone" />);
    expect(screen.getByLabelText('Phone')).toHaveAttribute('id', 'custom-phone');
  });
});

describe('Size selector accessibility', () => {
  const variants = [
    { id: 'a', size_ml: 50, price_pkr: 5000, in_stock: true, low_stock: false },
    { id: 'b', size_ml: 100, price_pkr: 9000, in_stock: false, low_stock: false },
  ];

  it('disables only the sizes that are actually sold out', () => {
    render(
      <SizeVariantSelector variants={variants} selectedVariantId="a" onSelect={() => {}} />,
    );
    expect(screen.getByRole('button', { name: /50 millilitres/ })).toBeEnabled();
    expect(screen.getByRole('button', { name: /100 millilitres.*sold out/ })).toBeDisabled();
  });

  it('exposes the selected size to assistive technology', () => {
    render(
      <SizeVariantSelector variants={variants} selectedVariantId="a" onSelect={() => {}} />,
    );
    expect(screen.getByRole('button', { name: /50 millilitres/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('announces that everything is sold out when nothing is available', () => {
    const soldOut = variants.map((v) => ({ ...v, in_stock: false }));
    render(
      <SizeVariantSelector variants={soldOut} selectedVariantId={null} onSelect={() => {}} />,
    );
    expect(screen.getByRole('status')).toHaveTextContent(/out of stock/i);
  });
});
