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
} from '@/entities/bouquet';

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
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[rgba(37,32,28,0.54)] p-4 backdrop-blur-[7px] animate-[fade-in_.2s_ease_both] motion-reduce:animate-none sm:p-7 max-[760px]:items-end max-[760px]:p-0"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="relative grid max-h-[min(760px,calc(100dvh_-_56px))] w-full max-w-[990px] grid-cols-1 overflow-y-auto bg-paper shadow-[0_28px_90px_rgba(22,18,15,0.25)] animate-[quick-view-in_.28s_cubic-bezier(.2,.65,.3,1)_both] md:grid-cols-2 focus:outline-none motion-reduce:animate-none max-[760px]:max-h-[min(92dvh,900px)] max-[760px]:grid-rows-[auto_1fr] max-[760px]:overflow-y-auto max-[760px]:overscroll-contain max-[760px]:animate-[quick-view-mobile-in_.28s_ease_both]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        tabIndex={-1}
      >
        <button
          className="absolute top-[14px] right-[14px] z-[3] grid size-10 place-items-center rounded-full border border-[rgba(52,45,42,0.14)] bg-[rgba(250,247,242,0.92)] font-display text-[28px] leading-none text-ink transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-deep max-[760px]:fixed max-[760px]:top-3 max-[760px]:right-3"
          type="button"
          onClick={onClose}
          aria-label="Закрыть быстрый просмотр"
        >
          <span aria-hidden="true">×</span>
        </button>

        <div className="min-w-0 bg-[#eee8df] p-4 sm:p-6 max-[760px]:px-3 max-[760px]:pt-3 max-[760px]:pb-0">
          <div className="relative aspect-[0.79] min-h-[300px] w-full overflow-hidden bg-[#e6ddd3] sm:min-h-[420px] max-[760px]:aspect-[1.35] max-[760px]:max-h-[38dvh] max-[760px]:min-h-0">
            <Image
              src={gallery[activeImage] ?? product.image}
              alt={`${product.name} — фотография ${activeImage + 1}`}
              fill
              sizes="(max-width: 760px) 100vw, 46vw"
              priority
              loading="eager"
              className="object-cover"
            />
            {product.badge && (
              <span className="absolute top-[14px] left-[14px] bg-[rgba(250,247,242,0.93)] px-[11px] py-2 text-[7px] tracking-[0.13em] text-[#6b5b4f] uppercase">
                {product.badge}
              </span>
            )}
          </div>
          {gallery.length > 1 && (
            <div className="mt-[10px] grid grid-cols-[repeat(3,58px)] justify-center gap-[9px] max-[760px]:mt-[7px] max-[760px]:gap-[7px]" aria-label="Фотографии букета">
              {gallery.map((photo, index) => (
                <button
                  key={photo}
                  type="button"
                  className={`relative aspect-[1.15] overflow-hidden border bg-[#e2d9cf] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep ${activeImage === index ? 'border-sage-deep' : 'border-transparent'}`}
                  aria-label={`Показать фотографию ${index + 1}`}
                  aria-pressed={activeImage === index}
                  onClick={() => setActiveImage(index)}
                >
                  <Image src={photo} alt="" fill sizes="72px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-col justify-center px-6 pt-12 pb-8 sm:px-[clamp(28px,4vw,58px)] sm:pt-[46px] sm:pb-9 max-[760px]:px-[23px] max-[760px]:pt-6 max-[760px]:pb-[calc(28px_+_env(safe-area-inset-bottom))]">
          <span className="eyebrow eyebrow--muted">{product.category} · FLEURÉ COLLECTION</span>
          <h2 id="quick-view-title" className="mt-[15px] mb-[5px] font-display text-[clamp(38px,4vw,55px)] max-[760px]:mt-[10px] max-[760px]:text-[43px] leading-[0.98] font-normal tracking-[-0.055em] text-ink">
            {product.name}
          </h2>
          <p className="m-0 text-[9px] tracking-[0.06em] text-[#9c897e]">{product.note}</p>
          <p className="mt-[18px] mb-5 text-[10px] max-[760px]:mt-[10px] max-[760px]:mb-[14px] max-[760px]:text-[9px] leading-[1.8] text-[#82756b]">{product.description}</p>

          <div className="grid grid-cols-[90px_1fr] gap-x-3 gap-y-[7px] border-y border-[var(--line)] py-[13px] max-[760px]:py-[10px]">
            <span className="text-[7px] tracking-[0.14em] text-[#a18d82]">СОСТАВ</span>
            <strong className="text-[9px] font-medium text-ink-soft">{product.stems}</strong>
            <span className="text-[7px] tracking-[0.14em] text-[#a18d82]">СВЕЖЕСТЬ</span>
            <strong className="text-[9px] font-medium text-ink-soft">{product.freshness}</strong>
          </div>

          <fieldset className="mt-[18px] min-w-0 border-0 p-0 max-[760px]:mt-[14px]">
            <legend className="mb-[9px] font-display text-[19px] text-ink max-[760px]:text-[17px]">Размер букета</legend>
            <div className="grid grid-cols-3 gap-[7px]">
              {bouquetSizes.map((option) => (
                <button
                  type="button"
                  key={option.id}
                  className={`flex min-h-[58px] flex-col items-center justify-center gap-[5px] border text-ink-soft transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-deep ${size === option.id ? 'border-sage-deep bg-[#edf0e9]' : 'border-[var(--line)] bg-transparent hover:bg-[#f5f1eb]'}`}
                  aria-pressed={size === option.id}
                  onClick={() => setSize(option.id)}
                >
                  <span className="font-display text-[21px] leading-none">{option.id}</span>
                  <small className="text-[8px] text-muted">{money(Math.round(product.price * option.multiplier + selectedWrapping.price))}</small>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-[18px] min-w-0 border-0 p-0 max-[760px]:mt-[14px]">
            <legend className="mb-[9px] font-display text-[19px] text-ink max-[760px]:text-[17px]">Упаковка</legend>
            <div className="grid gap-[6px]">
              {wrappingOptions.map((option) => (
                <label
                  key={option.id}
                  className={`flex min-h-[37px] cursor-pointer items-center gap-[9px] border px-[9px] py-[6px] text-ink-soft transition-colors ${wrapping === option.id ? 'border-[rgba(89,106,83,0.5)] bg-[#edf0e9]' : 'border-transparent bg-[rgba(238,232,223,0.52)] hover:bg-[#eee8df]'}`}
                >
                  <input
                    type="radio"
                    name={`quick-view-wrapping-${product.id}`}
                    value={option.id}
                    checked={wrapping === option.id}
                    onChange={() => setWrapping(option.id)}
                    className="accent-sage-deep"
                  />
                  <span className="flex-1 text-[8px]">{option.label}</span>
                  <small className="text-[8px] text-muted">{option.price ? `+${money(option.price)}` : 'Включена'}</small>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-[22px] flex items-center justify-between gap-3 max-[760px]:sticky max-[760px]:bottom-[-1px] max-[760px]:mx-[-23px] max-[760px]:mb-[-24px] max-[760px]:border-t max-[760px]:border-[var(--line)] max-[760px]:bg-[rgba(250,247,242,0.97)] max-[760px]:px-[23px] max-[760px]:pt-3 max-[760px]:pb-[calc(14px_+_env(safe-area-inset-bottom))]">
            <div className="flex flex-col gap-[5px]">
              <span className="text-[7px] tracking-[0.14em] text-[#a18d82]">СТОИМОСТЬ</span>
              <strong className="font-display text-[31px] leading-none text-ink">{money(price)}</strong>
            </div>
            <button
              type="button"
              onClick={() => onAdd(product, { size, wrapping })}
              className="inline-flex min-h-12 items-center justify-between gap-[13px] bg-sage-deep px-[15px] text-[8px] font-bold tracking-[0.08em] text-[#fffaf3] uppercase transition-colors hover:bg-rose-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-deep max-[760px]:min-h-[45px] max-[760px]:text-[7px]"
            >
              Добавить в корзину <span aria-hidden="true">↗</span>
            </button>
          </div>
          <Link
            className="mt-[14px] self-start border-b border-[var(--line)] pb-1 text-[8px] tracking-[0.08em] text-[#897b71] transition-colors hover:border-rose-deep hover:text-rose-deep max-[760px]:mt-[30px]"
            href={`/bouquets/${product.id}`}
            onClick={onClose}
          >
            Подробнее о букете <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
