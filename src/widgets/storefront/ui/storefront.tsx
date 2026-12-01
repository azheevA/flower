"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import type {
  FormEvent,
  KeyboardEvent as ReactKeyboardEvent,
  ReactElement,
} from "react";
import {
  categories,
  image,
  money,
  products,
  searchProducts,
  sortProducts,
  type Category,
  type Product,
  type ProductSort,
} from "@/entities/bouquet";
import {
  addCartLine,
  createCartLine,
  getCartCount,
  getCartSnapshot,
  getServerCartSnapshot,
  parseCartSnapshot,
  subscribeToCart,
  writeCart,
  type CartLine,
} from "@/entities/cart";
import {
  getFavoritesSnapshot,
  getServerFavoritesSnapshot,
  parseFavoritesSnapshot,
  subscribeToFavorites,
  toggleFavorite as toggleFavoriteId,
  writeFavorites,
} from "@/entities/favorite";
import QuickViewDialog from "@/features/product-quick-view";
import CatalogSearchPanel from "@/features/catalog-search";
import ScrollRuntime from "@/widgets/scroll-runtime";
import type { BouquetSizeId, WrappingId } from "@/entities/bouquet";

type IconName =
  | "bag"
  | "heart"
  | "search"
  | "arrow"
  | "close"
  | "plus"
  | "minus"
  | "menu"
  | "truck"
  | "flower"
  | "instagram"
  | "leaf"
  | "gift"
  | "check";

function Icon({
  name,
  size = 20,
  filled = false,
}: {
  name: IconName;
  size?: number;
  filled?: boolean;
}): ReactElement {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.55,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };
  switch (name) {
    case "bag":
      return (
        <svg {...common}>
          <path d="M5 8h14l1 13H4L5 8Z" />
          <path d="M9 9V6a3 3 0 0 1 6 0v3" />
        </svg>
      );
    case "heart":
      return (
        <svg {...common} fill={filled ? "currentColor" : "none"}>
          <path d="M20.8 8.7c0 5-8.8 11-8.8 11s-8.8-6-8.8-11A4.7 4.7 0 0 1 12 6.1a4.7 4.7 0 0 1 8.8 2.6Z" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 4.5 4.5" />
        </svg>
      );
    case "arrow":
      return (
        <svg {...common}>
          <path d="M4 12h15m-6-6 6 6-6 6" />
        </svg>
      );
    case "close":
      return (
        <svg {...common}>
          <path d="m6 6 12 12M18 6 6 18" />
        </svg>
      );
    case "plus":
      return (
        <svg {...common}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case "minus":
      return (
        <svg {...common}>
          <path d="M5 12h14" />
        </svg>
      );
    case "menu":
      return (
        <svg {...common}>
          <path d="M4 8h16M4 16h16" />
        </svg>
      );
    case "truck":
      return (
        <svg {...common}>
          <path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z" />
          <circle cx="7.5" cy="18" r="1.7" />
          <circle cx="17.5" cy="18" r="1.7" />
        </svg>
      );
    case "flower":
      return (
        <svg {...common}>
          <path d="M12 12c-3-5-1-8 1.5-8 2.4 0 3.2 3.1-1.5 8Zm0 0c5-3 8-1 8 1.5 0 2.4-3.1 3.2-8-1.5Zm0 0c3 5 1 8-1.5 8-2.4 0-3.2-3.1 1.5-8Zm0 0c-5 3-8 1-8-1.5 0-2.4 3.1-3.2 8 1.5Z" />
          <circle cx="12" cy="12" r="1.7" />
        </svg>
      );
    case "instagram":
      return (
        <svg {...common}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.7" cy="6.6" r=".8" fill="currentColor" stroke="none" />
        </svg>
      );
    case "leaf":
      return (
        <svg {...common}>
          <path d="M20 4C10 3 4 7 4 14c0 3.2 2.1 5 4.8 5C16 19 20 12 20 4Z" />
          <path d="M4 21c3-6 7-9 12-12" />
        </svg>
      );
    case "gift":
      return (
        <svg {...common}>
          <path d="M3 10h18v11H3zM2 6h20v4H2zM12 6v15" />
          <path d="M12 6C7 6 5 4.5 6.2 2.8 7.7.8 11 3.5 12 6Zm0 0c5 0 7-1.5 5.8-3.2C16.3.8 13 3.5 12 6Z" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <path d="m5 12 4.5 4.5L19 7" />
        </svg>
      );
    default:
      throw new Error("Unknown icon");
  }
}

function FlowerLogo() {
  return (
    <a className="flower-logo" href="#home" aria-label="Fleuré — на главную">
      <span className="flower-logo__mark">
        <Icon name="flower" size={27} />
      </span>
      <span className="flower-logo__word">
        fleuré<span>atelier floral</span>
      </span>
    </a>
  );
}

export default function Storefront() {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState<Category>("Все");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null,
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [sortBy, setSortBy] = useState<ProductSort>("featured");
  const cartDialogRef = useRef<HTMLElement | null>(null);
  const [checkout, setCheckout] = useState(false);
  const [orderSent, setOrderSent] = useState(false);
  const cartSnapshot = useSyncExternalStore(
    subscribeToCart,
    getCartSnapshot,
    getServerCartSnapshot,
  );
  const cart = useMemo(() => parseCartSnapshot(cartSnapshot), [cartSnapshot]);
  const favoritesSnapshot = useSyncExternalStore(
    subscribeToFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot,
  );
  const favorites = useMemo(
    () => parseFavoritesSnapshot(favoritesSnapshot),
    [favoritesSnapshot],
  );
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [newsletterDone, setNewsletterDone] = useState(false);
  const [toast, setToast] = useState("");

  const searchResults = useMemo(
    () => searchProducts(products, searchTerm),
    [searchTerm],
  );

  const searchSuggestions = useMemo(() => {
    const matches = searchTerm.trim()
      ? searchResults
      : products.filter((product) => Boolean(product.badge));
    return matches.slice(0, 6);
  }, [searchResults, searchTerm]);

  const filteredProducts = useMemo(() => {
    const filtered = searchResults.filter((product) => {
      const matchesCategory =
        activeCategory === "Все" || product.category === activeCategory;
      const matchesFavorites = !favoritesOnly || favorites.includes(product.id);
      return matchesCategory && matchesFavorites;
    });

    return sortProducts(filtered, sortBy);
  }, [activeCategory, searchResults, favoritesOnly, favorites, sortBy]);

  const cartItems = useMemo(
    () =>
      cart
        .map((line) => ({
          ...line,
          product: products.find((item) => item.id === line.productId),
        }))
        .filter(
          (item): item is CartLine & { product: Product } =>
            Boolean(item.product) && item.quantity > 0,
        ),
    [cart],
  );
  const itemCount = getCartCount(cart);
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("cart") !== "1") return;

    const frame = window.requestAnimationFrame(() => {
      setCartOpen(true);
      window.history.replaceState(
        window.history.state,
        "",
        `${window.location.pathname}${window.location.hash}`,
      );
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!cartOpen && !menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setCartOpen(false);
        setMenuOpen(false);
        setCheckout(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cartOpen, menuOpen]);

  useEffect(() => {
    if (!cartOpen) return;

    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const dialog = cartDialogRef.current;
    const getFocusable = () =>
      dialog?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ) ?? [];

    const firstFocusable = getFocusable()[0];
    (firstFocusable ?? dialog)?.focus();

    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !dialog) return;
      const focusable = getFocusable();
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

    document.addEventListener("keydown", trapFocus);
    return () => {
      document.removeEventListener("keydown", trapFocus);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [cartOpen]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const addToCart = (
    product: Product,
    selection: { size?: BouquetSizeId; wrapping?: WrappingId } = {},
  ) => {
    const line = createCartLine(product.id, {
      size: selection.size ?? "M",
      wrapping: selection.wrapping ?? "classic",
      cardMessage: "",
    });
    if (!line) return;
    writeCart(addCartLine(cart, line));
    setToast(`${product.name} добавлен в корзину`);
    setQuickViewProduct(null);
  };

  const changeQuantity = (key: string, delta: number) => {
    writeCart(
      cart
        .map((line) =>
          line.key === key
            ? {
                ...line,
                quantity: Math.min(999, Math.max(0, line.quantity + delta)),
              }
            : line,
        )
        .filter((line) => line.quantity > 0),
    );
  };

  const removeCartLine = (key: string) => {
    writeCart(cart.filter((line) => line.key !== key));
  };

  const toggleFavorite = (id: string) => {
    writeFavorites(toggleFavoriteId(favorites, id));
  };

  const closeQuickView = useCallback(() => setQuickViewProduct(null), []);

  const showCatalogSearchResults = () => {
    setSearchOpen(false);
    setActiveSuggestion(-1);
    setActiveCategory("Все");
    setFavoritesOnly(false);
    document
      .getElementById("catalog")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const selectSearchSuggestion = (product: Product) => {
    setSearchOpen(false);
    setSearchTerm("");
    setActiveSuggestion(-1);
    router.push(`/bouquets/${product.id}`);
  };

  const handleSearchKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && searchSuggestions.length) {
      event.preventDefault();
      setActiveSuggestion((current) =>
        current >= searchSuggestions.length - 1 ? 0 : current + 1,
      );
    } else if (event.key === "ArrowUp" && searchSuggestions.length) {
      event.preventDefault();
      setActiveSuggestion((current) =>
        current <= 0 ? searchSuggestions.length - 1 : current - 1,
      );
    } else if (
      event.key === "Enter" &&
      activeSuggestion >= 0 &&
      searchSuggestions[activeSuggestion]
    ) {
      event.preventDefault();
      selectSearchSuggestion(searchSuggestions[activeSuggestion]);
    } else if (event.key === "Enter" && searchTerm.trim()) {
      event.preventDefault();
      showCatalogSearchResults();
    } else if (event.key === "Escape") {
      setSearchOpen(false);
      setActiveSuggestion(-1);
    }
  };

  const submitNewsletter = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNewsletterDone(true);
  };

  const submitOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setOrderSent(true);
    writeCart([]);
  };

  return (
    <main className="storefront" id="home">
      <ScrollRuntime />
      <div className="announcement-bar">
        <span>ЦВЕТЫ С НАСТРОЕНИЕМ</span>
        <span className="announcement-bar__center">
          Бесплатная доставка от 90 € по городу
        </span>
        <a href="#delivery">
          Условия доставки <Icon name="arrow" size={14} />
        </a>
      </div>

      <header className="store-header">
        <button
          className="store-header__menu"
          type="button"
          aria-label="Открыть меню"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          <Icon name="menu" />
        </button>
        <FlowerLogo />
        <nav className="store-nav" aria-label="Основная навигация">
          <a href="#catalog">Букеты</a>
          <a href="#atelier">Наша мастерская</a>
          <a href="#delivery">Доставка</a>
          <a href="#journal">Журнал</a>
        </nav>
        <div className="store-header__actions">
          <button
            type="button"
            className={`icon-button${searchOpen ? " is-active" : ""}`}
            aria-label={searchOpen ? "Закрыть поиск" : "Поиск"}
            aria-expanded={searchOpen}
            onClick={() => {
              setSearchOpen((value) => !value);
              setActiveSuggestion(-1);
            }}
          >
            <Icon name="search" />
          </button>
          <button
            type="button"
            className={`icon-button store-header__favorites${favoritesOnly ? " is-active" : ""}`}
            aria-label={`Избранное: ${favorites.length}`}
            aria-pressed={favoritesOnly}
            onClick={() => {
              if (!favorites.length) {
                setToast("Пока нет избранных букетов");
                return;
              }
              setActiveCategory("Все");
              setSearchTerm("");
              setFavoritesOnly((value) => !value);
              document
                .getElementById("catalog")
                ?.scrollIntoView({ behavior: "smooth" });
              setToast(
                favoritesOnly
                  ? "Показан весь каталог"
                  : "Показаны избранные букеты",
              );
            }}
          >
            <Icon name="heart" filled={favoritesOnly} />
            <span>{favorites.length || ""}</span>
          </button>
          <button
            type="button"
            className="bag-button"
            aria-label={`Корзина, товаров: ${itemCount}`}
            onClick={() => {
              setCartOpen(true);
              setCheckout(false);
              setOrderSent(false);
            }}
          >
            <Icon name="bag" />
            <span>Корзина</span>
            <b>{itemCount}</b>
          </button>
        </div>
        {searchOpen && (
          <CatalogSearchPanel
            inputRef={searchInputRef}
            searchTerm={searchTerm}
            suggestions={searchSuggestions}
            activeSuggestion={activeSuggestion}
            resultCount={filteredProducts.length}
            onSearchTermChange={(value) => {
              setSearchTerm(value);
              setActiveSuggestion(-1);
              setActiveCategory("Все");
              setFavoritesOnly(false);
            }}
            onKeyDown={handleSearchKeyDown}
            onActiveSuggestionChange={setActiveSuggestion}
            onSelectSuggestion={selectSearchSuggestion}
            onClose={() => {
              setSearchOpen(false);
              setSearchTerm("");
              setActiveSuggestion(-1);
            }}
            onShowAll={showCatalogSearchResults}
          />
        )}
      </header>

      {menuOpen && (
        <div className="mobile-nav-backdrop" onClick={() => setMenuOpen(false)}>
          <nav
            className="mobile-nav"
            aria-label="Мобильная навигация"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mobile-nav__top">
              <FlowerLogo />
              <button
                type="button"
                aria-label="Закрыть меню"
                onClick={() => setMenuOpen(false)}
              >
                <Icon name="close" />
              </button>
            </div>
            <a href="#catalog" onClick={() => setMenuOpen(false)}>
              Букеты <Icon name="arrow" />
            </a>
            <a href="#atelier" onClick={() => setMenuOpen(false)}>
              Наша мастерская <Icon name="arrow" />
            </a>
            <a href="#delivery" onClick={() => setMenuOpen(false)}>
              Доставка <Icon name="arrow" />
            </a>
            <a href="#journal" onClick={() => setMenuOpen(false)}>
              Журнал <Icon name="arrow" />
            </a>
            <p>Цветы — самый нежный способ быть рядом.</p>
          </nav>
        </div>
      )}

      <section className="hero-flower" aria-labelledby="hero-title">
        <div className="hero-flower__copy" data-reveal>
          <div className="eyebrow">
            <span /> Цветочная мастерская · с любовью к деталям
          </div>
          <h1 id="hero-title">
            Цветы, которые
            <br />
            <em>говорят за вас.</em>
          </h1>
          <p>
            Собираем букеты с характером — из сезонных цветов, красивых
            сочетаний и маленьких историй, которые хочется подарить.
          </p>
          <div className="hero-flower__actions">
            <a className="pill-button pill-button--dark" href="#catalog">
              Выбрать букет <Icon name="arrow" size={17} />
            </a>
            <a className="text-button" href="#atelier">
              О нашей мастерской <span>↗</span>
            </a>
          </div>
          <div className="hero-flower__note">
            <span className="hero-flower__note-line" />
            Каждый букет собран вручную
          </div>
        </div>
        <div className="hero-flower__visual" data-parallax="4">
          <div
            className="hero-flower__photo"
            role="img"
            aria-label="Нежный авторский букет из розовых и белых цветов"
          />
          <div className="hero-flower__stamp">
            <span>F</span>
            <small>
              FRESH
              <br />
              FLOWERS
              <br />
              EVERY DAY
            </small>
          </div>
          <div className="hero-flower__editorial">
            <span>THE SEASONAL EDIT · № 01</span>
            <strong>Собрано с чувством.</strong>
            <a href="#catalog">
              Открыть коллекцию <Icon name="arrow" size={14} />
            </a>
          </div>
          <div className="hero-flower__caption">
            <span>01 / FLEURÉ STUDIO</span>
            <span>THE ART OF GIVING</span>
          </div>
        </div>
        <div className="hero-flower__vertical">
          FLEURÉ — FLOWER STUDIO / EST. 2021
        </div>
      </section>

      <section className="benefit-strip" aria-label="Наши преимущества">
        <div>
          <Icon name="flower" />
          <span>Свежие цветы каждый день</span>
        </div>
        <div>
          <Icon name="gift" />
          <span>Авторская упаковка</span>
        </div>
        <div>
          <Icon name="truck" />
          <span>Бережная доставка</span>
        </div>
        <div>
          <Icon name="leaf" />
          <span>Сезонный подход</span>
        </div>
      </section>

      <div className="brand-marquee" aria-hidden="true">
        <div className="brand-marquee__track">
          <span>FLOWERS WITH FEELING</span>
          <i>✳</i>
          <span>THE ART OF GIVING</span>
          <i>✳</i>
          <span>MADE BY HAND</span>
          <i>✳</i>
          <span>FLOWERS WITH FEELING</span>
          <i>✳</i>
          <span>THE ART OF GIVING</span>
          <i>✳</i>
          <span>MADE BY HAND</span>
          <i>✳</i>
        </div>
      </div>

      <section className="catalog-section section-wrap" id="catalog">
        <div className="section-heading" data-reveal>
          <div>
            <div className="eyebrow eyebrow--muted">Коллекция / 2026</div>
            <h2>
              Букеты <em>с душой</em>
            </h2>
          </div>
          <p>
            Выберите настроение — мы подберём цветы,
            <br className="desktop-only" /> которые скажут чуть больше слов.
          </p>
        </div>
        {searchTerm.trim() && (
          <div className="catalog-search-summary" role="status">
            <div>
              <span>РЕЗУЛЬТАТЫ ПО ЗАПРОСУ</span>
              <strong>«{searchTerm.trim()}»</strong>
              <small>{filteredProducts.length} позиций в каталоге</small>
            </div>
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setActiveCategory("Все");
                setFavoritesOnly(false);
              }}
            >
              Сбросить поиск <Icon name="close" size={14} />
            </button>
          </div>
        )}
        <div className="catalog-toolbar">
          <div
            className="category-tabs"
            role="group"
            aria-label="Фильтр по категориям"
          >
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={activeCategory === category ? "is-active" : ""}
                aria-pressed={activeCategory === category}
                onClick={() => {
                  setActiveCategory(category);
                  setFavoritesOnly(false);
                }}
              >
                {category}
              </button>
            ))}
          </div>
          <div className="catalog-toolbar__right">
            {favoritesOnly && (
              <button
                type="button"
                className="favorites-filter"
                onClick={() => setFavoritesOnly(false)}
              >
                Избранное <Icon name="close" size={13} />
              </button>
            )}
            <label className="catalog-sort">
              <span>Сортировка</span>
              <select
                aria-label="Сортировка каталога"
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value as ProductSort)
                }
              >
                <option value="featured">Рекомендуем</option>
                <option value="price-asc">Сначала дешевле</option>
                <option value="price-desc">Сначала дороже</option>
                <option value="name-asc">По названию</option>
              </select>
            </label>
            <span className="catalog-count" aria-live="polite">
              {filteredProducts.length.toString().padStart(2, "0")} БУКЕТОВ
            </span>
          </div>
        </div>
        {filteredProducts.length ? (
          <div className="product-grid">
            {filteredProducts.map((product, index) => (
              <article className="product-card" key={product.id} data-reveal>
                <div className="product-card__visual">
                  <a
                    className="product-card__image-button"
                    href={`/bouquets/${product.id}`}
                    aria-label={`Открыть страницу букета ${product.name}`}
                    style={{ position: "relative" }}
                  >
                    <Image
                      src={product.image}
                      alt={product.note}
                      fill
                      sizes="(max-width: 760px) 50vw, (max-width: 1100px) 33vw, 25vw"
                      loading={index < 4 ? "eager" : "lazy"}
                      style={{
                        objectFit: "cover",
                        objectPosition: product.imagePosition ?? "center",
                      }}
                    />
                  </a>
                  {product.badge && (
                    <span className="product-card__badge">{product.badge}</span>
                  )}
                  <button
                    type="button"
                    className={`favorite-button${favorites.includes(product.id) ? " is-favorite" : ""}`}
                    aria-pressed={favorites.includes(product.id)}
                    onClick={() => toggleFavorite(product.id)}
                    aria-label={
                      favorites.includes(product.id)
                        ? `Убрать ${product.name} из избранного`
                        : `Добавить ${product.name} в избранное`
                    }
                  >
                    <Icon
                      name="heart"
                      size={18}
                      filled={favorites.includes(product.id)}
                    />
                  </button>
                  <button
                    type="button"
                    className="quick-add"
                    onClick={() => addToCart(product)}
                  >
                    В корзину <Icon name="plus" size={16} />
                  </button>
                </div>
                <a
                  className="product-card__info"
                  href={`/bouquets/${product.id}`}
                >
                  <span className="product-card__category">
                    {product.category}
                  </span>
                  <span className="product-card__title-row">
                    <strong>{product.name}</strong>
                    <b>{money(product.price)}</b>
                  </span>
                  <span className="product-card__note">{product.note}</span>
                </a>
                <button
                  type="button"
                  className="product-card__view"
                  onClick={() => setQuickViewProduct(product)}
                >
                  Быстрый просмотр <span aria-hidden="true">↗</span>
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-results">
            <span>Ничего не нашли</span>
            <p>Попробуйте изменить запрос или выбрать другую категорию.</p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setActiveCategory("Все");
                setFavoritesOnly(false);
                setSortBy("featured");
              }}
            >
              Сбросить фильтры
            </button>
          </div>
        )}
        <div className="catalog-bottom">
          <span>FLOWERS ARE ALWAYS A GOOD IDEA</span>
          <a href="#journal">
            Посмотреть наш журнал <Icon name="arrow" size={16} />
          </a>
        </div>
      </section>

      <section className="occasion-section">
        <div className="occasion-intro" data-reveal>
          <div className="eyebrow eyebrow--muted">Для каждого момента</div>
          <h2>
            Повод —<br />
            <em>это вы.</em>
          </h2>
          <p>
            Необязательно ждать особенного дня, чтобы сделать его особенным.
          </p>
        </div>
        <a className="occasion-card occasion-card--birthday" href="#catalog">
          <span className="occasion-card__number">01</span>
          <span className="occasion-card__name">
            Сказать
            <br />
            «люблю»
          </span>
          <span className="occasion-card__link">
            Для двоих <Icon name="arrow" size={16} />
          </span>
        </a>
        <a className="occasion-card occasion-card--thanks" href="#catalog">
          <span className="occasion-card__number">02</span>
          <span className="occasion-card__name">
            Сказать
            <br />
            «спасибо»
          </span>
          <span className="occasion-card__link">
            От сердца <Icon name="arrow" size={16} />
          </span>
        </a>
        <a className="occasion-card occasion-card--justbecause" href="#catalog">
          <span className="occasion-card__number">03</span>
          <span className="occasion-card__name">
            Просто
            <br />
            так
          </span>
          <span className="occasion-card__link">
            Без повода <Icon name="arrow" size={16} />
          </span>
        </a>
      </section>

      <section className="atelier-section section-wrap" id="atelier">
        <div
          className="atelier-photo"
          data-reveal
          style={{ position: "relative" }}
        >
          <Image
            src={image("photo-1494336877155-7fb9c6984f0a", 1300)}
            alt="Флорист бережно собирает авторскую цветочную композицию"
            fill
            sizes="(max-width: 760px) 100vw, 50vw"
            loading="lazy"
          />
          <span className="atelier-photo__label">THE FLEURÉ STUDIO / 2021</span>
        </div>
        <div className="atelier-copy" data-reveal>
          <div className="eyebrow eyebrow--muted">Наша философия</div>
          <h2>
            Красота
            <br />в <em>простых</em>
            <br />
            вещах.
          </h2>
          <p>
            Мы верим, что цветы не должны быть идеальными. Они должны быть
            живыми — с характером, своим ритмом и естественной красотой.
          </p>
          <p>
            Поэтому мы выбираем сезонные сорта, работаем небольшими коллекциями
            и собираем каждый букет вручную. Не по шаблону, а по ощущению.
          </p>
          <a className="underlined-link" href="#journal">
            Больше о мастерской <Icon name="arrow" size={17} />
          </a>
          <div className="atelier-signature">
            С теплом, <span>команда Fleuré</span>
          </div>
        </div>
      </section>

      <section className="delivery-section" id="delivery">
        <div className="delivery-section__inner section-wrap">
          <div className="delivery-section__heading" data-reveal>
            <div className="eyebrow eyebrow--light">От мастерской до двери</div>
            <h2>
              Мы позаботимся
              <br />о <em>каждом лепестке.</em>
            </h2>
            <p>
              Бережно упакуем, сохраним свежесть и привезём букет именно тогда,
              когда нужно.
            </p>
            <a className="pill-button pill-button--light" href="#catalog">
              Выбрать букет <Icon name="arrow" size={17} />
            </a>
          </div>
          <div className="delivery-steps" data-reveal>
            <div>
              <span>01</span>
              <Icon name="flower" />
              <section>
                <h3>Собираем вручную</h3>
                <p>Каждый заказ создаёт флорист в день отправки.</p>
              </section>
            </div>
            <div>
              <span>02</span>
              <Icon name="gift" />
              <section>
                <h3>Упаковываем с заботой</h3>
                <p>Защищаем цветы и добавляем открытку с вашими словами.</p>
              </section>
            </div>
            <div>
              <span>03</span>
              <Icon name="truck" />
              <section>
                <h3>Доставляем бережно</h3>
                <p>По городу — от 2 часов. Точное время согласуем заранее.</p>
              </section>
            </div>
          </div>
        </div>
      </section>

      <section className="journal-section section-wrap" id="journal">
        <div className="section-heading" data-reveal>
          <div>
            <div className="eyebrow eyebrow--muted">Заметки флориста</div>
            <h2>
              Цветочный <em>журнал</em>
            </h2>
          </div>
          <a className="underlined-link" href="#newsletter">
            Больше вдохновения <Icon name="arrow" size={17} />
          </a>
        </div>
        <div className="journal-grid">
          <article className="journal-card journal-card--large" data-reveal>
            <a
              className="journal-card__photo"
              href="#catalog"
              style={{ position: "relative" }}
            >
              <Image
                src={image("photo-1498814117408-e396f5507073", 1200)}
                alt="Нежная цветочная композиция"
                fill
                sizes="(max-width: 760px) 100vw, 40vw"
                loading="lazy"
              />
            </a>
            <div className="journal-card__meta">
              <span>ГИД ПО ЦВЕТАМ</span>
              <span>5 МИН ЧТЕНИЯ</span>
            </div>
            <h3>Как продлить жизнь букету: простые правила</h3>
            <p>
              Несколько маленьких привычек, благодаря которым цветы будут
              радовать вас дольше.
            </p>
          </article>
          <article className="journal-card" data-reveal>
            <a
              className="journal-card__photo"
              href="#catalog"
              style={{ position: "relative" }}
            >
              <Image
                src={image("photo-1707412261764-ea65690b4b11", 900)}
                alt="Розовые тюльпаны в весеннем букете"
                fill
                sizes="(max-width: 760px) 100vw, 30vw"
                loading="lazy"
              />
            </a>
            <div className="journal-card__meta">
              <span>СЕЗОННОСТЬ</span>
              <span>3 МИН ЧТЕНИЯ</span>
            </div>
            <h3>Почему мы так любим сезонные цветы</h3>
            <p>У каждого времени года — своя палитра и свои герои.</p>
          </article>
          <article className="journal-card" data-reveal>
            <a
              className="journal-card__photo"
              href="#catalog"
              style={{ position: "relative" }}
            >
              <Image
                src={image("photo-1623429618173-cf8f64a9ed95", 900)}
                alt="Пышный букет нежных пионов"
                fill
                sizes="(max-width: 760px) 100vw, 30vw"
                loading="lazy"
              />
            </a>
            <div className="journal-card__meta">
              <span>ВДОХНОВЕНИЕ</span>
              <span>4 МИН ЧТЕНИЯ</span>
            </div>
            <h3>Цветы без повода — лучший повод</h3>
            <p>
              О маленьких жестах, которые превращают обычный день в праздник.
            </p>
          </article>
        </div>
      </section>

      <section className="newsletter-section" id="newsletter">
        <div className="newsletter-section__flower">
          <Icon name="flower" size={180} />
        </div>
        <div className="newsletter-section__content" data-reveal>
          <div className="eyebrow eyebrow--muted">Письма с ароматом цветов</div>
          <h2>
            Немного красоты
            <br />в вашей <em>почте.</em>
          </h2>
          <p>
            Новые коллекции, сезонные истории и небольшие приятности. Пишем
            редко — только когда есть что показать.
          </p>
          {newsletterDone ? (
            <div
              className="newsletter-success"
              role="status"
              aria-live="polite"
            >
              <Icon name="check" /> Спасибо! В демо-версии адрес не отправляется
              в сервис рассылки.
            </div>
          ) : (
            <form className="newsletter-form" onSubmit={submitNewsletter}>
              <label className="visually-hidden" htmlFor="newsletter-email">
                Ваш e-mail
              </label>
              <input
                id="newsletter-email"
                type="email"
                placeholder="Ваш e-mail"
                required
              />
              <button type="submit" aria-label="Подписаться">
                <Icon name="arrow" />
              </button>
            </form>
          )}
          <small>
            Нажимая «Подписаться», вы соглашаетесь получать письма от Fleuré.
          </small>
        </div>
        <div className="newsletter-section__side">
          A LITTLE JOY
          <br />
          IN EVERY PETAL
        </div>
      </section>

      <footer className="store-footer">
        <div className="store-footer__main section-wrap">
          <div className="store-footer__brand">
            <FlowerLogo />
            <p>
              Цветы, которые становятся
              <br />
              частью ваших историй.
            </p>
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
            >
              <Icon name="instagram" size={19} />
            </a>
          </div>
          <div className="store-footer__column">
            <b>ПОКУПАТЕЛЯМ</b>
            <a href="#catalog">Каталог букетов</a>
            <a href="#delivery">Доставка и оплата</a>
            <a href="#atelier">О мастерской</a>
          </div>
          <div className="store-footer__column">
            <b>МЫ НА СВЯЗИ</b>
            <span>+33 (0)1 XX XX XX XX</span>
            <a href="mailto:bonjour@fleure.example">bonjour@fleure.example</a>
            <span>Ежедневно · 09:00–20:00</span>
          </div>
          <div className="store-footer__column store-footer__address">
            <b>НАША МАСТЕРСКАЯ</b>
            <span>Ул. Набережная 12а</span>
            <span>Москва · Россия</span>
            <a href="#delivery">Условия доставки ↗</a>
          </div>
        </div>
        <div className="store-footer__bottom section-wrap">
          <span>© 2026 FLEURÉ ATELIER FLORAL</span>
          <span>+7 999 999 11 11</span>
          <a href="#home">НАВЕРХ ↑</a>
        </div>
      </footer>

      {cartOpen && (
        <div
          className="overlay-layer"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setCartOpen(false);
              setCheckout(false);
            }
          }}
        >
          <aside
            ref={cartDialogRef}
            className="cart-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            tabIndex={-1}
          >
            <div className="drawer-heading">
              <div>
                <span className="eyebrow eyebrow--muted">
                  Fleuré · ваш выбор
                </span>
                <h2 id="cart-title">
                  {orderSent ? "Спасибо!" : checkout ? "Оформление" : "Корзина"}{" "}
                  <em>({itemCount})</em>
                </h2>
              </div>
              <button
                type="button"
                className="drawer-close"
                onClick={() => {
                  setCartOpen(false);
                  setCheckout(false);
                }}
                aria-label="Закрыть корзину"
              >
                <Icon name="close" />
              </button>
            </div>
            {orderSent ? (
              <div className="order-success">
                <span className="order-success__icon">
                  <Icon name="check" size={28} />
                </span>
                <h3>Ваш заказ принят</h3>
                <p>
                  Это демонстрационный магазин: заказ никуда не отправлен,
                  оплата не списывается. В реальном проекте здесь будет
                  подтверждение от магазина.
                </p>
                <button
                  type="button"
                  className="pill-button pill-button--dark"
                  onClick={() => {
                    setCartOpen(false);
                    setCheckout(false);
                    setOrderSent(false);
                  }}
                >
                  Продолжить покупки <Icon name="arrow" size={17} />
                </button>
              </div>
            ) : checkout ? (
              <form className="checkout-form" onSubmit={submitOrder}>
                <button
                  type="button"
                  className="back-to-cart"
                  onClick={() => setCheckout(false)}
                >
                  ← Вернуться в корзину
                </button>
                <p className="checkout-hint">
                  Оставьте контакты — мы уточним детали доставки и подтвердим
                  заказ.
                </p>
                <label>
                  Ваше имя
                  <input
                    name="name"
                    autoComplete="name"
                    placeholder="Как к вам обращаться"
                    required
                  />
                </label>
                <label>
                  Телефон
                  <input
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+33 ..."
                    pattern="[+0-9() .-]{7,}"
                    required
                  />
                </label>
                <label>
                  Адрес доставки
                  <input
                    name="address"
                    autoComplete="street-address"
                    placeholder="Улица, дом, квартира"
                    required
                  />
                </label>
                <label>
                  Комментарий
                  <textarea
                    name="comment"
                    rows={3}
                    placeholder="Открытка, пожелания или удобное время"
                  />
                </label>
                <div className="checkout-total">
                  <span>Итого</span>
                  <strong>{money(subtotal)}</strong>
                </div>
                <button
                  className="pill-button pill-button--dark checkout-submit"
                  type="submit"
                >
                  Подтвердить заказ <Icon name="arrow" size={17} />
                </button>
                <small>
                  Демо-оформление без оплаты и отправки данных на сервер.
                </small>
              </form>
            ) : cartItems.length ? (
              <>
                <div className="cart-items">
                  {cartItems.map(
                    ({
                      product,
                      quantity,
                      key,
                      size,
                      wrapping,
                      cardMessage,
                      unitPrice,
                    }) => (
                      <div className="cart-item" key={key}>
                        <Image
                          src={product.image}
                          alt=""
                          width={94}
                          height={118}
                          sizes="94px"
                        />
                        <div className="cart-item__details">
                          <strong>{product.name}</strong>
                          <span>{product.note}</span>
                          <span className="cart-item__variant">
                            Размер {size} ·{" "}
                            {wrapping === "premium"
                              ? "Подарочная упаковка"
                              : wrapping === "natural"
                                ? "Натуральная упаковка"
                                : "Классическая упаковка"}
                          </span>
                          {cardMessage && (
                            <span className="cart-item__message">
                              «{cardMessage}»
                            </span>
                          )}
                          <b>{money(unitPrice)}</b>
                          <div className="quantity-control">
                            <button
                              type="button"
                              aria-label={`Уменьшить количество ${product.name}`}
                              onClick={() => changeQuantity(key, -1)}
                            >
                              <Icon name="minus" size={14} />
                            </button>
                            <span>{quantity}</span>
                            <button
                              type="button"
                              aria-label={`Увеличить количество ${product.name}`}
                              onClick={() => changeQuantity(key, 1)}
                            >
                              <Icon name="plus" size={14} />
                            </button>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="remove-item"
                          aria-label={`Удалить ${product.name}`}
                          onClick={() => removeCartLine(key)}
                        >
                          <Icon name="close" size={16} />
                        </button>
                      </div>
                    ),
                  )}
                </div>
                <div className="cart-summary">
                  <div className="cart-shipping-note">
                    <Icon name="truck" size={18} />
                    <span>
                      {subtotal >= 90
                        ? "Доставка по городу будет бесплатной"
                        : `Добавьте ещё ${money(90 - subtotal)} для бесплатной доставки`}
                    </span>
                  </div>
                  <div className="cart-summary__total">
                    <span>Подытог</span>
                    <strong>{money(subtotal)}</strong>
                  </div>
                  <button
                    type="button"
                    className="pill-button pill-button--dark checkout-submit"
                    onClick={() => setCheckout(true)}
                  >
                    Перейти к оформлению <Icon name="arrow" size={17} />
                  </button>
                  <p>Доставка рассчитывается при подтверждении заказа.</p>
                </div>
              </>
            ) : (
              <div className="cart-empty">
                <span>
                  <Icon name="bag" size={34} />
                </span>
                <h3>Корзина пока пуста</h3>
                <p>Кажется, здесь не хватает цветов.</p>
                <button
                  type="button"
                  className="pill-button pill-button--dark"
                  onClick={() => setCartOpen(false)}
                >
                  Перейти к букетам <Icon name="arrow" size={17} />
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {quickViewProduct && (
        <QuickViewDialog
          product={quickViewProduct}
          onClose={closeQuickView}
          onAdd={(product, selection) => addToCart(product, selection)}
        />
      )}

      {toast && (
        <div className="toast-message" role="status" aria-live="polite">
          <Icon name="check" size={17} />
          {toast}
        </div>
      )}
    </main>
  );
}
