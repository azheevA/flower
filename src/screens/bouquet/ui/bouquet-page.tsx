'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { addCartLine, createCartLine, getCartCount, readCart, writeCart, type CartLine } from '@/entities/cart';
import { bouquetSizes, money, products, wrappingOptions, type BouquetSizeId, type Product, type WrappingId } from '@/entities/bouquet';
import { getFavoritesSnapshot, getServerFavoritesSnapshot, parseFavoritesSnapshot, subscribeToFavorites, toggleFavorite, writeFavorites } from '@/entities/favorite';
import ScrollRuntime from '@/widgets/scroll-runtime';

type ProductDetailProps = { product: Product };

export default function ProductDetail({ product }: ProductDetailProps) {
  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState<BouquetSizeId>('M');
  const [wrapping, setWrapping] = useState<WrappingId>('classic');
  const [cardMessage, setCardMessage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [cartCount, setCartCount] = useState(0);
  const [added, setAdded] = useState(false);
  const favoritesSnapshot = useSyncExternalStore(subscribeToFavorites, getFavoritesSnapshot, getServerFavoritesSnapshot);
  const favorites = useMemo(() => parseFavoritesSnapshot(favoritesSnapshot), [favoritesSnapshot]);
  const isFavorite = favorites.includes(product.id);

  const selectedSize = bouquetSizes.find((option) => option.id === size) ?? bouquetSizes[1];
  const selectedWrapping = wrappingOptions.find((option) => option.id === wrapping) ?? wrappingOptions[0];
  const price = useMemo(() => Math.round(product.price * selectedSize.multiplier + selectedWrapping.price), [product.price, selectedSize, selectedWrapping]);
  const relatedProducts = products.filter((item) => item.id !== product.id && item.category === product.category).slice(0, 3);
  const recommendations = relatedProducts.length >= 2
    ? relatedProducts
    : [...relatedProducts, ...products.filter((item) => item.id !== product.id && !relatedProducts.some((related) => related.id === item.id))].slice(0, 3);

  useEffect(() => {
    const updateCount = () => setCartCount(getCartCount(readCart()));
    updateCount();
    window.addEventListener('storage', updateCount);
    window.addEventListener('fleure-cart-change', updateCount);
    return () => {
      window.removeEventListener('storage', updateCount);
      window.removeEventListener('fleure-cart-change', updateCount);
    };
  }, []);

  const addToCart = () => {
    const line = createCartLine(product.id, { size, wrapping, cardMessage }, quantity);
    if (!line) return;

    const nextCart: CartLine[] = addCartLine(readCart(), line);
    writeCart(nextCart);
    setCartCount(getCartCount(nextCart));
    setAdded(true);
  };

  const handleQuantity = (delta: number) => {
    setQuantity((current) => Math.min(20, Math.max(1, current + delta)));
    setAdded(false);
  };

  const changeGalleryImage = (direction: -1 | 1) => {
    setActiveImage((current) => (current + direction + product.gallery.length) % product.gallery.length);
  };

  return (
    <main className="product-page">
      <ScrollRuntime />
      <div className="announcement-bar product-announcement">
        <span>ЦВЕТЫ С НАСТРОЕНИЕМ</span>
        <span className="announcement-bar__center">Бесплатная доставка от 90 € по городу</span>
        <Link href="/#delivery">Условия доставки <span aria-hidden="true">↗</span></Link>
      </div>

      <header className="product-site-header">
        <Link className="flower-logo" href="/" aria-label="Fleuré — на главную">
          <span className="flower-logo__mark" aria-hidden="true">✳</span>
          <span className="flower-logo__word">fleuré<span>atelier floral</span></span>
        </Link>
        <nav aria-label="Навигация по магазину">
          <Link href="/#catalog">Букеты</Link>
          <Link href="/#atelier">Мастерская</Link>
          <Link href="/#delivery">Доставка</Link>
        </nav>
        <Link className="product-header-cart" href="/?cart=1" aria-label={`Открыть корзину, товаров: ${cartCount}`}>
          <span>Корзина</span><b>{cartCount}</b>
        </Link>
      </header>

      <div className="product-breadcrumb section-wrap" aria-label="Хлебные крошки">
        <Link href="/">Главная</Link><span>/</span><Link href="/#catalog">Букеты</Link><span>/</span><span>{product.name}</span>
      </div>

      <section className="product-detail section-wrap">
        <div className="product-gallery">
          <div
            className="product-gallery__main"
            style={{ position: 'relative' }}
            tabIndex={0}
            role="group"
            aria-roledescription="карусель фотографий"
            aria-label={`Фотографии букета ${product.name}`}
            onKeyDown={(event) => {
              if (event.key === 'ArrowRight') {
                event.preventDefault();
                changeGalleryImage(1);
              } else if (event.key === 'ArrowLeft') {
                event.preventDefault();
                changeGalleryImage(-1);
              }
            }}
          >
            <Image src={product.gallery[activeImage]} alt={`${product.name} — фотография ${activeImage + 1}`} fill sizes="(max-width: 760px) 100vw, 52vw" priority loading="eager" />
            {product.badge && <span className="product-gallery__badge">{product.badge}</span>}
            <button type="button" className="product-gallery__arrow product-gallery__arrow--prev" aria-label="Предыдущая фотография" onClick={() => changeGalleryImage(-1)}>‹</button>
            <button type="button" className="product-gallery__arrow product-gallery__arrow--next" aria-label="Следующая фотография" onClick={() => changeGalleryImage(1)}>›</button>
            <span className="product-gallery__counter" aria-live="polite">{String(activeImage + 1).padStart(2, '0')} / {String(product.gallery.length).padStart(2, '0')}</span>
          </div>
          <div className="product-gallery__thumbs" aria-label="Фотографии букета">
            {product.gallery.map((photo, index) => (
              <button
                className={activeImage === index ? 'is-active' : ''}
                style={{ position: 'relative' }}
                key={photo}
                type="button"
                aria-label={`Показать фотографию ${index + 1}`}
                aria-pressed={activeImage === index}
                onClick={() => setActiveImage(index)}
              >
                <Image src={photo} alt="" fill sizes="(max-width: 760px) 33vw, 16vw" />
              </button>
            ))}
          </div>
          <div className="product-gallery__caption"><span>FLEURÉ STUDIO</span><span>THE ART OF GIVING</span></div>
        </div>

        <div className="product-detail__content">
          <div className="eyebrow eyebrow--muted">{product.category} · FLEURÉ COLLECTION</div>
          <div className="product-title-row">
            <h1>{product.name}</h1>
            <button
              type="button"
              className={`product-detail__favorite${isFavorite ? ' is-favorite' : ''}`}
              aria-label={isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'}
              aria-pressed={isFavorite}
              onClick={() => writeFavorites(toggleFavorite(favorites, product.id))}
            >
              <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20.8 8.7c0 5-8.8 11-8.8 11s-8.8-6-8.8-11A4.7 4.7 0 0 1 12 6.1a4.7 4.7 0 0 1 8.8 2.6Z" /></svg>
              <span>{isFavorite ? 'В избранном' : 'В избранное'}</span>
            </button>
          </div>
          <p className="product-detail__note">{product.note}</p>
          <p className="product-detail__description">{product.description}</p>

          <div className="product-detail__specs">
            <div><span>СОСТАВ</span><strong>{product.stems}</strong></div>
            <div><span>СВЕЖЕСТЬ</span><strong>{product.freshness}</strong></div>
          </div>

          <fieldset className="product-choice">
            <legend><span>01</span> Выберите размер <small>Размер M — как на фотографии</small></legend>
            <div className="size-options">
              {bouquetSizes.map((option) => (
                <button key={option.id} className={size === option.id ? 'is-selected' : ''} type="button" aria-pressed={size === option.id} onClick={() => { setSize(option.id); setAdded(false); }}>
                  <span>{option.id}</span><strong>{money(Math.round(product.price * option.multiplier + selectedWrapping.price))}</strong><small>{option.description}</small>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="product-choice product-choice--wrap">
            <legend><span>02</span> Упаковка</legend>
            <div className="wrap-options">
              {wrappingOptions.map((option) => (
                <label key={option.id} className={wrapping === option.id ? 'is-selected' : ''}>
                  <input type="radio" name="wrapping" value={option.id} checked={wrapping === option.id} onChange={() => { setWrapping(option.id); setAdded(false); }} />
                  <span className="wrap-options__radio" />
                  <span className="wrap-options__copy"><strong>{option.label}</strong><small>{option.description}</small></span>
                  <b>{option.price ? `+${money(option.price)}` : 'Включена'}</b>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="product-card-message">
            <label htmlFor="gift-message"><span>03</span> Добавить открытку <small>По желанию · до 180 символов</small></label>
            <textarea id="gift-message" value={cardMessage} maxLength={180} onChange={(event) => { setCardMessage(event.target.value); setAdded(false); }} placeholder="Напишите несколько тёплых слов…" rows={3} />
            <div className="product-card-message__foot"><span>Напечатаем и вложим в конверт</span><span>{cardMessage.length}/180</span></div>
          </div>

          <div className="product-detail__buy">
            <div className="product-quantity" aria-label="Количество букетов">
              <button type="button" onClick={() => handleQuantity(-1)} disabled={quantity <= 1} aria-label="Уменьшить количество">−</button>
              <span>{quantity}</span>
              <button type="button" onClick={() => handleQuantity(1)} disabled={quantity >= 20} aria-label="Увеличить количество">+</button>
            </div>
            <div className="product-detail__price"><span>ИТОГО ЗА {quantity} ШТ.</span><strong>{money(price * quantity)}</strong></div>
          </div>

          {added ? (
            <div className="product-added" role="status" aria-live="polite">
              <span>Букет добавлен в вашу корзину.</span>
              <Link href="/?cart=1">Перейти к оформлению ↗</Link>
            </div>
          ) : (
            <button type="button" className="product-add-button" onClick={addToCart}>Добавить в корзину <span>{money(price * quantity)} <b aria-hidden="true">↗</b></span></button>
          )}

          <div className="product-detail__delivery"><span>✳</span><p><strong>Бережная доставка</strong><br />Сегодня или в удобный для вас день. От 90 € — бесплатно.</p></div>
          <div className="product-detail__accordions">
            <details><summary>Как ухаживать за букетом <span>＋</span></summary><ul>{product.care.map((tip) => <li key={tip}>{tip}</li>)}</ul></details>
            <details><summary>Состав и сезонность <span>＋</span></summary><p>Мы используем свежие сезонные цветы. Если отдельный сорт временно недоступен, флорист подберёт замену в той же цветовой гамме и настроении, сохранив характер композиции.</p></details>
            <details><summary>Доставка и получение <span>＋</span></summary><p>Букет собирается в день отправки и бережно упаковывается для перевозки. Точное время и стоимость доставки согласовываются при оформлении заказа.</p></details>
          </div>
        </div>
      </section>

      <div className="product-sticky-buy">
        <div className="product-sticky-buy__price"><span>{product.name} · {size}</span><strong>{money(price * quantity)}</strong></div>
        <button type="button" onClick={addToCart}>{added ? 'Добавить ещё' : 'В корзину'} <span aria-hidden="true">↗</span></button>
      </div>

      <section className="product-recommendations section-wrap">
        <div className="section-heading"><div><div className="eyebrow eyebrow--muted">Ещё немного красоты</div><h2>Вам может <em>понравиться</em></h2></div><Link className="underlined-link" href="/#catalog">Вся коллекция ↗</Link></div>
        <div className="product-recommendations__grid">
          {recommendations.map((item) => (
            <Link href={`/bouquets/${item.id}`} className="recommendation-card" key={item.id}>
              <div style={{ position: 'relative' }}><Image src={item.image} alt={item.note} fill sizes="(max-width: 760px) 90px, 112px" loading="lazy" /></div>
              <span>{item.category}</span><strong>{item.name}</strong><b>{money(item.price)}</b>
            </Link>
          ))}
        </div>
      </section>

      <footer className="product-page-footer"><Link href="/" className="flower-logo"><span className="flower-logo__word">fleuré<span>atelier floral</span></span></Link><span>Цветы, которые становятся частью ваших историй.</span><Link href="/#catalog">Вернуться к коллекции ↑</Link></footer>
    </main>
  );
}
