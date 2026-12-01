import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addCartLine,
  CART_STORAGE_KEY,
  createCartLine,
  getCartCount,
  getCartSnapshot,
  getUnitPrice,
  readCart,
  subscribeToCart,
  writeCart,
  type CartSelection,
} from '@/entities/cart';
import { products } from '@/entities/bouquet';

const defaultSelection: CartSelection = {
  size: 'M',
  wrapping: 'classic',
  cardMessage: '',
};

const productId = 'mellow-morning';

beforeEach(() => {
  window.localStorage.clear();
});

describe('cart pricing', () => {
  it('uses the base price for a medium bouquet with classic wrapping', () => {
    expect(getUnitPrice(productId, defaultSelection)).toBe(89);
  });

  it('recalculates the price for size and wrapping options', () => {
    expect(getUnitPrice(productId, {
      size: 'L',
      wrapping: 'premium',
      cardMessage: '',
    })).toBe(129);
  });

  it('returns zero for unknown products', () => {
    expect(getUnitPrice('missing-product', defaultSelection)).toBe(0);
  });
});

describe('createCartLine', () => {
  it('trims and limits the gift message and creates a stable key', () => {
    const line = createCartLine(productId, {
      ...defaultSelection,
      cardMessage: `  ${'a'.repeat(190)}  `,
    });

    expect(line).not.toBeNull();
    expect(line?.cardMessage).toHaveLength(180);
    expect(line?.key).toBe(`${productId}::M::classic::${'a'.repeat(180)}`);
  });

  it('rejects unknown products and invalid quantities', () => {
    expect(createCartLine('missing-product', defaultSelection)).toBeNull();
    expect(createCartLine(productId, defaultSelection, 0)).toBeNull();
    expect(createCartLine(productId, defaultSelection, 1.5)).toBeNull();
    expect(createCartLine(productId, defaultSelection, 1000)).toBeNull();
    expect(createCartLine(productId, { ...defaultSelection, size: 'XL' } as unknown as CartSelection)).toBeNull();
    expect(createCartLine(productId, { ...defaultSelection, cardMessage: 123 } as unknown as CartSelection)).toBeNull();
  });
});

describe('addCartLine', () => {
  it('merges lines with the same bouquet options and gift message', () => {
    const first = createCartLine(productId, defaultSelection, 1);
    const second = createCartLine(productId, defaultSelection, 2);

    expect(first).not.toBeNull();
    expect(second).not.toBeNull();
    const result = addCartLine([first!], second!);

    expect(result).toHaveLength(1);
    expect(result[0].quantity).toBe(3);
  });

  it('caps a merged cart line at 999 items', () => {
    const first = createCartLine(productId, defaultSelection, 999)!;
    const second = createCartLine(productId, defaultSelection, 20)!;

    expect(addCartLine([first], second)[0].quantity).toBe(999);
  });

  it('keeps different customizations as separate cart lines', () => {
    const classic = createCartLine(productId, defaultSelection)!;
    const giftWrapped = createCartLine(productId, {
      size: 'M',
      wrapping: 'premium',
      cardMessage: '',
    })!;

    expect(addCartLine([classic], giftWrapped)).toHaveLength(2);
  });
});

describe('cart persistence', () => {
  it('writes and reads cart lines from localStorage', () => {
    const line = createCartLine(productId, defaultSelection, 2)!;
    writeCart([line]);

    expect(readCart()).toEqual([line]);
    expect(getCartCount(readCart())).toBe(2);
  });


  it('exposes a stable string snapshot for React external-store subscriptions', () => {
    const line = createCartLine(productId, defaultSelection, 2)!;
    writeCart([line]);

    expect(getCartSnapshot()).toBe(window.localStorage.getItem(CART_STORAGE_KEY));
  });

  it('notifies subscribers whenever the cart is written', () => {
    const onStoreChange = vi.fn();
    const unsubscribe = subscribeToCart(onStoreChange);
    const line = createCartLine(productId, defaultSelection)!;

    writeCart([line]);

    expect(onStoreChange).toHaveBeenCalledOnce();
    unsubscribe();
    writeCart([]);
    expect(onStoreChange).toHaveBeenCalledOnce();
  });

  it('returns an empty cart for invalid JSON or a non-array value', () => {
    window.localStorage.setItem(CART_STORAGE_KEY, '{broken json');
    expect(readCart()).toEqual([]);

    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ productId }));
    expect(readCart()).toEqual([]);
  });


  it('removes malformed and unsupported cart entries', () => {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([
      { productId: 42, quantity: 1, size: 'M', wrapping: 'classic', cardMessage: '' },
      { productId, quantity: 1, size: 'XL', wrapping: 'classic', cardMessage: '' },
      { productId, quantity: 1, size: 'M', wrapping: 'tissue', cardMessage: '' },
      { productId, quantity: 1, size: 'M', wrapping: 'classic', cardMessage: 123 },
      { productId, quantity: 1000, size: 'M', wrapping: 'classic', cardMessage: '' },
    ]));

    expect(readCart()).toEqual([]);
  });

  it('does not throw when browser storage is unavailable', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage disabled');
    });

    expect(() => writeCart([])).not.toThrow();
    setItem.mockRestore();
  });

  it('drops invalid lines and recalculates prices instead of trusting stored values', () => {
    const product = products.find((item) => item.id === productId)!;
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([
      {
        key: 'tampered-key',
        productId,
        quantity: 1,
        size: 'M',
        wrapping: 'classic',
        cardMessage: '  Привет  ',
        unitPrice: 0.01,
      },
      {
        key: 'invalid-line',
        productId,
        quantity: -4,
        size: 'M',
        wrapping: 'classic',
        cardMessage: '',
        unitPrice: product.price,
      },
      null,
    ]));

    expect(readCart()).toEqual([{
      key: `${productId}::M::classic::Привет`,
      productId,
      quantity: 1,
      size: 'M',
      wrapping: 'classic',
      cardMessage: 'Привет',
      unitPrice: product.price,
    }]);
  });
});
