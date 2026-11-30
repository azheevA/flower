import { fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import QuickViewDialog from '@/components/products/quick-view-dialog';
import { products } from '@/lib/products';

vi.mock('next/image', async () => {
  const React = await import('react');
  return {
    default: ({ src, alt, width, height }: { src: string; alt: string; width?: number; height?: number }) =>
      React.createElement('img', { src, alt, width, height }),
  };
});

vi.mock('next/link', async () => {
  const React = await import('react');
  return {
    default: ({ href, children, ...props }: { href: string; children?: ReactNode; className?: string; onClick?: () => void }) =>
      React.createElement('a', { ...props, href }, children),
  };
});

describe('QuickViewDialog', () => {
  it('updates the displayed price and adds the selected variant', () => {
    const onAdd = vi.fn();
    const onClose = vi.fn();
    const { container } = render(<QuickViewDialog product={products[0]} onAdd={onAdd} onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: /^L/ }));
    fireEvent.click(screen.getByRole('radio', { name: /Подарочная/ }));
    expect(container.querySelector('.quick-view-dialog__buy-row strong')).toHaveTextContent('129 €');

    fireEvent.click(screen.getByRole('button', { name: /Добавить в корзину/ }));
    expect(onAdd).toHaveBeenCalledWith(products[0], { size: 'L', wrapping: 'premium' });
  });

  it('closes on Escape', () => {
    const onClose = vi.fn();
    render(<QuickViewDialog product={products[0]} onAdd={vi.fn()} onClose={onClose} />);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledOnce();
  });
});
