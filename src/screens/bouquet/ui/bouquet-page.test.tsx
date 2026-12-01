import { fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ProductDetail from '@/screens/bouquet';
import { CART_STORAGE_KEY } from '@/entities/cart';
import { products } from '@/entities/bouquet';

vi.mock('@/widgets/scroll-runtime', () => ({
  default: () => null,
}));

vi.mock('next/image', async () => {
  const React = await import('react');
  return {
    default: ({ src, alt, width, height, style }: {
      src: string;
      alt: string;
      width?: number;
      height?: number;
      style?: import('react').CSSProperties;
    }) => React.createElement('img', { src, alt, width, height, style }),
  };
});

vi.mock('next/link', async () => {
  const React = await import('react');
  return {
    default: ({ href, children, ...props }: { href: string; children?: ReactNode; className?: string; 'aria-label'?: string }) =>
      React.createElement('a', { ...props, href }, children),
  };
});

beforeEach(() => {
  window.localStorage.clear();
});

describe('ProductDetail', () => {
  it('changes the gallery image when a thumbnail is selected', () => {
    render(<ProductDetail product={products[0]} />);

    fireEvent.click(screen.getByRole('button', { name: 'Показать фотографию 2' }));

    expect(screen.getByRole('img', { name: 'Тихое утро — фотография 2' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Показать фотографию 2' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('adds the selected size, wrapping, message and quantity to the cart', () => {
    render(<ProductDetail product={products[0]} />);

    fireEvent.click(screen.getByText('Больше цветов и объёма'));
    fireEvent.click(screen.getByRole('radio', { name: /Подарочная/ }));
    fireEvent.change(screen.getByRole('textbox', { name: /Добавить открытку/ }), {
      target: { value: 'С любовью и теплом' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Увеличить количество' }));
    fireEvent.click(screen.getByRole('button', { name: /Добавить в корзину/ }));

    const savedCart = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) ?? '[]');
    expect(savedCart).toHaveLength(1);
    expect(savedCart[0]).toMatchObject({
      productId: 'mellow-morning',
      quantity: 2,
      size: 'L',
      wrapping: 'premium',
      cardMessage: 'С любовью и теплом',
      unitPrice: 129,
    });
    expect(screen.getByRole('status')).toHaveTextContent('Букет добавлен в вашу корзину.');
  });
});
