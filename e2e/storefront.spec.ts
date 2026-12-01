import { expect, test } from '@playwright/test';

test.describe('Fleuré storefront', () => {
  test.beforeEach(async ({ page }) => {
    // These are functional E2E tests; keep them independent from Unsplash availability.
    const transparentImage =
      '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1" viewBox="0 0 1 1"><rect width="1" height="1" fill="#eee9df"/></svg>';

    await page.route('**/_next/image**', (route) =>
      route.fulfill({ status: 200, contentType: 'image/svg+xml', body: transparentImage }),
    );
    await page.route('https://images.unsplash.com/**', (route) =>
      route.fulfill({ status: 200, contentType: 'image/svg+xml', body: transparentImage }),
    );
  });

  test('renders the home page and essential SEO metadata', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: /Цветы, которые/ })).toBeVisible();
    await expect(page).toHaveTitle(/Авторские букеты и доставка цветов/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /авторский букет/i);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://fleure.example');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /og-image\.png/);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');

    const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
    expect(jsonLd).toContain('Florist');
    expect(jsonLd).toContain('Fleuré');
  });

  test('publishes canonical metadata and Product schema on bouquet pages', async ({ page }) => {
    await page.goto('/bouquets/mellow-morning');

    await expect(page).toHaveTitle(/Тихое утро/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://fleure.example/bouquets/mellow-morning',
    );

    const structuredData = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(structuredData.some((entry) => entry.includes('"@type":"Product"'))).toBe(true);
    expect(structuredData.some((entry) => entry.includes('"@type":"BreadcrumbList"'))).toBe(true);
    await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute('content', /^https:\/\/images\.unsplash\.com\//);
  });

  test('filters the catalog by flower category', async ({ page }) => {
    await page.goto('/#catalog');

    const filters = page.getByRole('group', { name: 'Фильтр по категориям' });
    await filters.getByRole('button', { name: 'Розы' }).click();

    await expect(page.locator('.catalog-count')).toHaveText('02 БУКЕТОВ');
    const roseCards = page.locator('.product-card');
    await expect(roseCards).toHaveCount(2);
    const roseNames = await roseCards.locator('.product-card__title-row strong').allTextContents();
    expect(roseNames).toEqual(['Розовая симфония', 'Розовый сад']);
    await expect(roseCards.filter({ hasText: 'Облако пионов' })).toHaveCount(0);
  });

  test('searches bouquets by flower name', async ({ page }) => {
    await page.goto('/#catalog');
    await page.getByRole('button', { name: 'Поиск' }).click();
    await page.getByRole('combobox', { name: 'Поиск по каталогу' }).fill('пион');

    const searchResults = page.locator('.product-card');
    await expect(searchResults).toHaveCount(3);
    const resultNames = await searchResults.locator('.product-card__title-row strong').allTextContents();
    expect(resultNames).toContain('Тихое утро');
    expect(resultNames).toContain('Облако пионов');
    await expect(page.locator('.catalog-count')).toHaveText('03 БУКЕТОВ');
  });

  test('configures a bouquet and keeps the selected options in the cart', async ({ page }) => {
    test.setTimeout(45_000);
    await page.goto('/bouquets/mellow-morning');

    await expect(page.getByRole('heading', { name: 'Тихое утро' })).toBeVisible();
    await page.getByText('Больше цветов и объёма').click();
    await page.getByRole('radio', { name: /Подарочная/ }).check();
    await page.getByRole('textbox', { name: /Добавить открытку/ }).fill('С любовью и теплом');
    await page.getByRole('button', { name: 'Увеличить количество' }).click();
    await page.getByRole('button', { name: /Добавить в корзину/ }).click();

    await expect(page.getByRole('status')).toContainText('Букет добавлен в вашу корзину.');
    await page.getByRole('link', { name: /Перейти к оформлению/ }).click();
    let cart = page.getByRole('dialog', { name: /Корзина/ });
    await expect(cart).toBeVisible();
    await expect(cart).toContainText('Тихое утро');
    await expect(cart).toContainText('Размер L');
    await expect(cart).toContainText('Подарочная упаковка');
    await expect(cart).toContainText('С любовью и теплом');
    await expect(cart).toContainText('2');

    await page.reload();
    const cartButton = page.getByRole('button', { name: 'Корзина, товаров: 2' });
    await expect(cartButton).toBeVisible();
    await cartButton.click();
    cart = page.getByRole('dialog', { name: /Корзина/ });
    await expect(cart).toContainText('Размер L');
    await expect(cart).toContainText('Подарочная упаковка');
    await expect(cart).toContainText('С любовью и теплом');
  });

  test('shows a friendly 404 page for an unknown bouquet', async ({ page }) => {
    const response = await page.goto('/bouquets/unknown-bouquet');

    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: /этот цветок потерялся/i })).toBeVisible();
  });
});

test('sorts the catalog by price in both directions', async ({ page }) => {
  await page.goto('/#catalog');
  const sort = page.getByRole('combobox', { name: 'Сортировка каталога' });
  const names = page.locator('.product-card__title-row strong');

  await sort.selectOption('price-asc');
  await expect(names.first()).toHaveText('Весенние ноты');
  await expect(names.last()).toHaveText('Облако пионов');

  await sort.selectOption('price-desc');
  await expect(names.first()).toHaveText('Облако пионов');
  await expect(names.last()).toHaveText('Весенние ноты');
});

test('keeps favorites between the catalog, product page and reloads', async ({ page }) => {
  await page.goto('/#catalog');
  await page.getByRole('button', { name: 'Добавить Тихое утро в избранное' }).click();
  await expect(page.getByRole('button', { name: 'Избранное: 1' })).toHaveAttribute('aria-pressed', 'false');

  await page.reload();
  await expect(page.getByRole('button', { name: 'Избранное: 1' })).toBeVisible();
  await page.getByRole('link', { name: 'Открыть страницу букета Тихое утро' }).click();
  await expect(page.getByRole('button', { name: 'Убрать из избранного' })).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('button', { name: 'Убрать из избранного' }).click();
  await expect(page.getByRole('button', { name: 'Добавить в избранное' })).toHaveAttribute('aria-pressed', 'false');
});

test('supports keyboard navigation in the product gallery', async ({ page }) => {
  await page.goto('/bouquets/mellow-morning');
  const gallery = page.getByRole('group', { name: 'Фотографии букета Тихое утро' });

  await gallery.focus();
  await page.keyboard.press('ArrowRight');
  await expect(gallery.getByRole('img')).toHaveAttribute('alt', 'Тихое утро — фотография 2');

  await page.keyboard.press('ArrowLeft');
  await expect(gallery.getByRole('img')).toHaveAttribute('alt', 'Тихое утро — фотография 1');
});

test('traps focus inside the cart dialog and restores it when closed', async ({ page }) => {
  await page.goto('/');
  const cartButton = page.getByRole('button', { name: 'Корзина, товаров: 0' });
  await cartButton.click();

  const dialog = page.getByRole('dialog', { name: /Корзина/ });
  await expect(dialog).toBeVisible();
  const closeButton = dialog.getByRole('button', { name: 'Закрыть корзину' });
  await expect(closeButton).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(cartButton).toBeFocused();
});

test('shows the mobile sticky purchase action on bouquet pages', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/bouquets/mellow-morning');

  const stickyPurchase = page.locator('.product-sticky-buy');
  await expect(stickyPurchase).toBeVisible();
  await stickyPurchase.getByRole('button', { name: /В корзину/ }).click();
  await expect(page.getByRole('status')).toContainText('Букет добавлен');
});


test('shows predictive search suggestions and opens the selected bouquet', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Поиск' }).click();
  const search = page.getByRole('combobox', { name: 'Поиск по каталогу' });
  await search.fill('пион');
  const suggestion = page.getByRole('option', { name: /Облако пионов/ });
  await expect(suggestion).toBeVisible();
  await search.press('ArrowDown');
  await expect(search).toHaveAttribute('aria-activedescendant', 'search-option-peony-cloud');
  await search.press('ArrowDown');
  await expect(search).toHaveAttribute('aria-activedescendant', 'search-option-mellow-morning');
  await search.press('Enter');
  await expect(page).toHaveURL(/\/bouquets\/(mellow-morning|peony-cloud)/);
  await expect(page.getByRole('heading', { name: /Тихое утро|Облако пионов/ })).toBeVisible();
});

test('opens quick view and adds a selected bouquet size to the cart', async ({ page }) => {
  await page.goto('/#catalog');
  await page.getByRole('button', { name: 'Быстрый просмотр' }).first().click();
  const dialog = page.getByRole('dialog', { name: /Тихое утро/ });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: /^L/ }).click();
  await dialog.getByRole('radio', { name: /Подарочная/ }).check({ force: true });
  await dialog.getByRole('button', { name: /Добавить в корзину/ }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('status')).toContainText('Тихое утро добавлен в корзину');
  await expect(page.getByRole('button', { name: 'Корзина, товаров: 1' })).toBeVisible();
});


test('hydrates the storefront and bouquet page without DOM mismatch warnings', async ({ page }) => {
  const hydrationWarnings: string[] = [];
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const text = message.text();
    if (/hydration|hydrated|server rendered HTML|did not match/i.test(text)) hydrationWarnings.push(text);
  });

  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Цветы, которые/i })).toBeVisible();
  await page.goto('/bouquets/mellow-morning');
  await expect(page.getByRole('heading', { name: 'Тихое утро' })).toBeVisible();

  expect(hydrationWarnings).toEqual([]);
});
