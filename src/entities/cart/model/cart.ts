import { bouquetSizes, products, wrappingOptions, type BouquetSizeId, type WrappingId } from '@/entities/bouquet';

export const CART_STORAGE_KEY = 'fleure-cart-v1';

const EMPTY_CART_SNAPSHOT = '[]';
let volatileCartSnapshot = EMPTY_CART_SNAPSHOT;

export type CartLine = {
  key: string;
  productId: string;
  quantity: number;
  size: BouquetSizeId;
  wrapping: WrappingId;
  cardMessage: string;
  unitPrice: number;
};

export type CartSelection = {
  size: BouquetSizeId;
  wrapping: WrappingId;
  cardMessage: string;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isSize = (value: unknown): value is BouquetSizeId =>
  value === 'S' || value === 'M' || value === 'L';

const isWrapping = (value: unknown): value is WrappingId =>
  value === 'classic' || value === 'natural' || value === 'premium';

export function getUnitPrice(productId: string, selection: CartSelection) {
  const product = products.find((item) => item.id === productId);
  const size = bouquetSizes.find((item) => item.id === selection.size);
  const wrapping = wrappingOptions.find((item) => item.id === selection.wrapping);
  if (!product || !size || !wrapping) return 0;
  return Math.round(product.price * size.multiplier + wrapping.price);
}

export function createCartLine(productId: string, selection: CartSelection, quantity = 1): CartLine | null {
  const product = products.find((item) => item.id === productId);
  if (!product || !isSize(selection.size) || !isWrapping(selection.wrapping)) return null;
  if (typeof selection.cardMessage !== 'string') return null;
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 999) return null;

  const normalizedMessage = selection.cardMessage.trim().slice(0, 180);
  const key = [productId, selection.size, selection.wrapping, normalizedMessage].join('::');

  return {
    key,
    productId,
    quantity,
    size: selection.size,
    wrapping: selection.wrapping,
    cardMessage: normalizedMessage,
    unitPrice: getUnitPrice(productId, selection),
  };
}

export function addCartLine(lines: CartLine[], newLine: CartLine) {
  const existing = lines.find((line) => line.key === newLine.key);
  if (!existing) return [...lines, newLine];
  return lines.map((line) => line.key === newLine.key
    ? { ...line, quantity: Math.min(999, line.quantity + newLine.quantity) }
    : line);
}

function normalizeCartLine(value: unknown): CartLine | null {
  if (!isRecord(value)) return null;
  if (typeof value.productId !== 'string' || typeof value.quantity !== 'number') return null;
  if (!Number.isSafeInteger(value.quantity) || value.quantity < 1 || value.quantity > 999) return null;
  if (!isSize(value.size) || !isWrapping(value.wrapping)) return null;
  if (typeof value.cardMessage !== 'string') return null;

  return createCartLine(value.productId, {
    size: value.size,
    wrapping: value.wrapping,
    cardMessage: value.cardMessage,
  }, Math.min(value.quantity, 999));
}

export function getCartSnapshot(): string {
  if (typeof window === 'undefined') return EMPTY_CART_SNAPSHOT;

  try {
    return window.localStorage.getItem(CART_STORAGE_KEY) ?? EMPTY_CART_SNAPSHOT;
  } catch {
    return volatileCartSnapshot;
  }
}

export function getServerCartSnapshot() {
  return EMPTY_CART_SNAPSHOT;
}

export function parseCartSnapshot(snapshot: string): CartLine[] {
  try {
    const parsed: unknown = JSON.parse(snapshot);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeCartLine).filter((line): line is CartLine => line !== null);
  } catch {
    return [];
  }
}

export function subscribeToCart(onStoreChange: () => void) {
  if (typeof window === 'undefined') return () => undefined;

  window.addEventListener('storage', onStoreChange);
  window.addEventListener('pageshow', onStoreChange);
  window.addEventListener('focus', onStoreChange);
  window.addEventListener('fleure-cart-change', onStoreChange);

  return () => {
    window.removeEventListener('storage', onStoreChange);
    window.removeEventListener('pageshow', onStoreChange);
    window.removeEventListener('focus', onStoreChange);
    window.removeEventListener('fleure-cart-change', onStoreChange);
  };
}

export function readCart(): CartLine[] {
  return parseCartSnapshot(getCartSnapshot());
}

export function writeCart(lines: CartLine[]) {
  if (typeof window === 'undefined') return;

  const snapshot = JSON.stringify(lines);
  volatileCartSnapshot = snapshot;

  try {
    window.localStorage.setItem(CART_STORAGE_KEY, snapshot);
  } catch {
    // Keep the current tab functional even when browser storage is unavailable.
  }

  window.dispatchEvent(new Event('fleure-cart-change'));
}

export function getCartCount(lines: CartLine[]) {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}
