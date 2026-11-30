'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  bouquetSizes,
  money,
  wrappingOptions,
  type BouquetSizeId,
  type Product,
  type WrappingId,
} from '@/lib/products';

type QuickViewDialogProps = {
  product: Product;
  onClose: () => void;
  onAdd: (product: Product, selection: { size: BouquetSizeId; wrapping: WrappingId }) => void;
};

export default function QuickViewDialog({ product, onClose, onAdd }: QuickViewDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<BouquetSizeId>('M');
  const [wrapping, setWrapping] = useState<WrappingId>('classic');
  const [activeImage, setActiveImage] = useState(0);
  const selectedSize = bouquetSizes.find((option) => option.id === size) ?? bouquetSizes[1];
  const selectedWrapping = wrappingOptions.find((option) => option.id === wrapping) ?? wrappingOptions[0];
  const price = useMemo(
    () => Math.round(product.price * selectedSize.multiplier + selectedWrapping.price),
    [product.price, selectedSize, selectedWrapping],
  );
  const gallery = product.gallery.slice(0, 3);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const dialog = dialogRef.current;
    const focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const firstFocusable = dialog?.querySelector<HTMLElement>(focusableSelector);
    firstFocusable?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !dialog) return;
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(focusableSelector));
      if (!focusable.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [onClose]);

  return (
    <div
      className="quick-view-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="quick-view-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        tabIndex={-1}
      >
        <button className="quick-view-dialog__close" type="button" onClick={onClose} aria-label="Закрыть быстрый просмотр">
          <span aria-hidden="true">×</span>
        </button>

        <div className="quick-view-dialog__gallery">
          <div className="quick-view-dialog__image" style={{ position: 'relative' }}>
            <Image
              src={gallery[activeImage] ?? product.image}
              alt={`${product.name} — фотография ${activeImage + 1}`}
              fill
              sizes="(max-width: 760px) 100vw, 46vw"
              priority
            />
            {product.badge && <span className="quick-view-dialog__badge">{product.badge}</span>}
          </div>
          {gallery.length > 1 && (
            <div className="quick-view-dialog__thumbs" aria-label="Фотографии букета">
              {gallery.map((photo, index) => (
                <button
                  key={photo}
                  type="button"
                  className={activeImage === index ? 'is-active' : ''}
                  style={{ position: 'relative' }}
                  aria-label={`Показать фотографию ${index + 1}`}
                  aria-pressed={activeImage === index}
                  onClick={() => setActiveImage(index)}
                >
                  <Image src={photo} alt="" fill sizes="72px" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="quick-view-dialog__content">
          <span className="eyebrow eyebrow--muted">{product.category} · FLEURÉ COLLECTION</span>
          <h2 id="quick-view-title">{product.name}</h2>
          <p className="quick-view-dialog__note">{product.note}</p>
          <p className="quick-view-dialog__description">{product.description}</p>
          <div className="quick-view-dialog__meta">
            <span>СОСТАВ</span><strong>{product.stems}</strong>
            <span>СВЕЖЕСТЬ</span><strong>{product.freshness}</strong>
          </div>

          <fieldset className="quick-view-choice">
            <legend>Размер букета</legend>
            <div className="quick-view-choice__sizes">
              {bouquetSizes.map((option) => (
                <button
                  type="button"
                  key={option.id}
                  className={size === option.id ? 'is-selected' : ''}
                  aria-pressed={size === option.id}
                  onClick={() => setSize(option.id)}
                >
                  <span>{option.id}</span>
                  <small>{money(Math.round(product.price * option.multiplier + selectedWrapping.price))}</small>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="quick-view-choice quick-view-choice--wrap">
            <legend>Упаковка</legend>
            <div className="quick-view-choice__wrapping">
              {wrappingOptions.map((option) => (
                <label key={option.id} className={wrapping === option.id ? 'is-selected' : ''}>
                  <input
                    type="radio"
                    name={`quick-view-wrapping-${product.id}`}
                    value={option.id}
                    checked={wrapping === option.id}
                    onChange={() => setWrapping(option.id)}
                  />
                  <span>{option.label}</span>
                  <small>{option.price ? `+${money(option.price)}` : 'Включена'}</small>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="quick-view-dialog__buy-row">
            <div><span>СТОИМОСТЬ</span><strong>{money(price)}</strong></div>
            <button type="button" onClick={() => onAdd(product, { size, wrapping })}>
              Добавить в корзину <span aria-hidden="true">↗</span>
            </button>
          </div>
          <Link className="quick-view-dialog__full-link" href={`/bouquets/${product.id}`} onClick={onClose}>
            Подробнее о букете <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
