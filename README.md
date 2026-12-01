# Fleuré — цветочная мастерская

Адаптивный концепт премиального интернет-магазина авторских букетов на Next.js 16, React 19, TypeScript и Tailwind CSS 4. Визуальная система построена вокруг editorial-арт-дирекции, спокойной природной палитры, Cormorant Garamond и DM Sans.

## Требования

- Node.js 22.13+ (ветка 22 LTS), 24+ или 26+. Для локальной разработки проект закреплён на 22.13.0.
- Bun 1.4.4 (рекомендуемый пакетный менеджер).
- Для браузерных тестов — Chromium через Playwright.

## Запуск

```bash
bun install
bun run dev
```

Откройте http://127.0.0.1:3000.

При первой установке Bun создаст `bun.lock`. Добавьте этот файл в Git: CI использует его для воспроизводимой установки зависимостей через `bun install --frozen-lockfile`, когда lockfile уже присутствует.

## Архитектура — Feature-Sliced Design

Исходный код организован по слоям FSD. Next.js App Router остаётся точкой входа для URL, metadata и серверной маршрутизации, а UI и бизнес-логика разделены на независимые слайсы:

```text
src/
├── app/                         # Next.js routes, layout, metadata, sitemap, robots
├── screens/                     # FSD page layer; named screens to avoid Next Pages Router collision
│   ├── home/                    # композиция главной страницы
│   └── bouquet/                 # страница отдельного букета
├── widgets/
│   ├── storefront/              # основная витрина
│   └── scroll-runtime/          # GSAP, ScrollTrigger и Lenis
├── features/
│   ├── catalog-search/          # предиктивный поиск и панель подсказок
│   ├── product-quick-view/      # быстрый просмотр и настройка букета
│   └── seo/                     # JSON-LD и структурированные данные
├── entities/
│   ├── bouquet/                 # каталог, типы и операции с букетами
│   ├── cart/                    # модель корзины и localStorage
│   └── favorite/                # модель избранного и localStorage
└── shared/
    └── config/                  # общая конфигурация сайта и URL
```

Слой `screens` выполняет роль стандартного FSD-слоя `pages`: имя изменено, чтобы Next.js App Router не воспринимал его как каталог Pages Router. Каждый слайс предоставляет публичный API через `index.ts`. Внешние слои используют эти точки входа, а внутренние модули одного слайса могут обращаться друг к другу напрямую. Зависимости направлены сверху вниз: `app → screens → widgets → features → entities → shared`.

### Стилизация

Используется Tailwind CSS 4 с дизайн-токенами `@theme`: цвета и шрифты Fleuré доступны как utility-классы (`bg-paper`, `text-ink`, `font-display`, `bg-sage-deep`). Tailwind применён к панели предиктивного поиска, быстрому просмотру товара, состояниям загрузки и базовой оболочке приложения. Глобальный CSS сохранён для сложных редакционных секций, декоративных эффектов и анимаций, где отдельные семантические правила остаются понятнее длинных наборов utility-классов.

## Возможности магазина

- Адаптивная главная страница с кинематографичным hero-блоком, сезонной коллекцией, преимуществами, каталогом, категориями поводов, историей мастерской, доставкой, журналом и подпиской.
- Каталог из 8 демонстрационных букетов с фильтрацией по категориям, поиском и сортировкой по рекомендованному порядку, цене и названию.
- Отдельные индексируемые страницы букетов: `/bouquets/[slug]`, Open Graph и динамические metadata.
- Галерея фотографий с переключением изображений.
- Выбор размера S / M / L с автоматическим пересчётом цены.
- Выбор упаковки: классическая, натуральная или подарочная.
- Персональная открытка с ограничением в 180 символов.
- Рекомендации похожих букетов и блоки с уходом, составом и доставкой.
- Избранное синхронизируется через React `useSyncExternalStore`, хранится в localStorage и сохраняется между каталогом, страницами букетов и перезагрузками.
- Корзина синхронизируется через React `useSyncExternalStore`, хранится в localStorage и сохраняет размер, упаковку и текст открытки между страницами и перезагрузками.
- Изменение количества и удаление отдельных вариантов букетов из корзины.
- Демонстрационное оформление заказа с проверкой обязательных полей. Данные не отправляются на сервер, оплата не подключена.
- Мобильная навигация и фиксированная мобильная кнопка покупки на странице букета.
- Быстрый просмотр букета прямо из каталога: галерея, выбор размера и упаковки, расчёт цены без перехода на отдельную страницу.
- Предиктивный поиск с подсказками, миниатюрами, навигацией стрелками и выбором результата клавишей Enter.
- Skeleton loading для главной и страницы букета при потоковой навигации App Router.
- Мягкие переходы между страницами с учётом `prefers-reduced-motion`.
- Галерея товара поддерживает стрелки клавиатуры и кнопки перелистывания.
- Корзина как доступный диалог: фокус переводится внутрь, ограничивается диалогом и возвращается на открывший элемент после закрытия.
- Доступные подписи кнопок, видимые focus-состояния и закрытие диалогов клавишей Escape.
- GSAP / ScrollTrigger и Lenis для деликатного появления секций и плавной прокрутки; учитывается `prefers-reduced-motion`.

## Проверки и тесты

```bash
# ESLint
bun run lint

# TypeScript
bun run typecheck

# Unit + component tests
bun run test

# Watch mode
bun run test:watch

# Unit/component tests with coverage
bun run test:coverage

# End-to-end tests (Playwright сам запустит Next dev server)
bun run test:e2e

# Полный локальный quality-check
bun run check

# Production build
bun run build

# Полный локальный pipeline: lint + typecheck + coverage + build
bun run ci
```

Перед первым запуском Playwright установите Chromium:

```bash
bunx playwright install chromium
```

### Что покрыто тестами

Текущий набор включает 37 unit/component-тестов и 13 Playwright E2E-сценариев.


- Расчёт стоимости букета по размеру и упаковке.
- Создание позиций корзины, ограничение текста открытки и валидация количества.
- Объединение одинаковых позиций и разделение разных вариантов.
- Сохранение, восстановление и очистка повреждённых данных localStorage.
- Проверка товара, сортировки каталога, избранного и Open Graph / JSON-LD структурированных данных.
- Генерация sitemap и robots.txt.
- Компонентные сценарии: переключение фотографий, выбор параметров, быстрый просмотр, Escape-закрытие и добавление настроенного букета.
- Playwright E2E: главная страница и SEO metadata, фильтр и сортировка каталога, предиктивный поиск с клавиатурой, быстрый просмотр и добавление выбранного варианта в корзину, сохранение избранного между страницами, галерея с клавиатуры, настройка товара и корзина, focus trap диалога, мобильная кнопка покупки и страница 404.

## CI/CD — GitHub Actions

Workflow расположен в `.github/workflows/ci.yml` и запускается на `push` и `pull_request` в `main` / `master`.

Последовательность:

1. Установка зависимостей через Bun.
2. ESLint.
3. Проверка TypeScript.
4. Unit- и component-тесты с coverage.
5. Production build Next.js.
6. Установка Chromium и Playwright E2E на production build.
7. Сохранение Playwright-отчёта и coverage как GitHub Actions artifacts.

Если в репозитории есть `bun.lock`, workflow устанавливает зависимости в frozen-режиме. Если lockfile ещё не создан, CI выполнит первоначальную установку; после локального `bun install` закоммитьте `bun.lock` для закрепления версий.

### Необязательный production deploy на Vercel

В конце workflow есть job `deploy-vercel`. По умолчанию он пропускается. Чтобы включить автоматический deploy после успешных тестов и сборки, настройте в GitHub:

**Repository variables**

- `ENABLE_VERCEL_DEPLOY=true`
- `VERCEL_ORG_ID` — ID команды/аккаунта Vercel.
- `VERCEL_PROJECT_ID` — ID проекта Vercel.

**Repository secret**

- `VERCEL_TOKEN` — токен Vercel.

Job запускается только после успешного CI на push в ветку `main`. Для preview deployments можно использовать встроенную интеграцию GitHub ↔ Vercel или добавить отдельный workflow.

## Frontend engineering scope

Проект намеренно остаётся frontend-концептом: checkout показывает пользовательский сценарий, но заказ не отправляется и оплата не проводится. Текущий этап усиливает UX и качество клиентской части:

- Повторно используемая логика сортировки каталога вынесена в `src/entities/bouquet/model/products.ts`.
- Избранное реализовано отдельным browser store в `src/entities/favorite/model/favorites.ts` с безопасным разбором localStorage и синхронизацией вкладок.
- Страница товара поддерживает клавиатурное управление галереей, сохранение избранного и мобильный sticky purchase action.
- Cart drawer управляет фокусом как модальный диалог и возвращает его после закрытия.
- E2E-тесты изолированы от доступности Unsplash: функциональные проверки используют локальные заглушки изображений.
- App Router показывает skeleton-состояния во время загрузки маршрутов; `template.tsx` добавляет короткое появление страницы и отключает его при системном предпочтении уменьшения анимации.

## SEO

- Глобальные title template, description, keywords, canonical URL, Open Graph и Twitter Card.
- Отдельные Open Graph/Twitter previews с изображениями для главной и каждой страницы букета.
- Изображения Unsplash подключены через `next/image` с разрешённым `remotePatterns` и заданными `sizes` для адаптивной загрузки.
- Индивидуальные metadata и canonical URL для каждой страницы букета.
- JSON-LD Schema.org для `Florist`, `WebSite`, `Product`, `Offer` и `BreadcrumbList`.
- Автоматический `/sitemap.xml` со всеми товарами.
- `/robots.txt` с адресом sitemap и закрытием API-маршрутов от индексации.
- Собственная SVG favicon и OG image.
- Тесты проверяют структуру sitemap, robots и JSON-LD.

### Настройка домена перед публикацией

Скопируйте `.env.example` в `.env.local` и укажите реальный публичный origin без завершающего слеша:

```env
NEXT_PUBLIC_SITE_URL=https://your-real-domain.com
```

Добавьте это же значение в Production Environment Variables на Vercel. Пересоберите приложение после изменения переменной: она используется для canonical, sitemap, robots и JSON-LD. Не публикуйте `https://fleure.example` — это демонстрационный адрес.

После публикации добавьте сайт в Google Search Console и Bing Webmaster Tools, подтвердите домен и отправьте `https://your-real-domain.com/sitemap.xml` на индексацию.

## Перед настоящими продажами

Это демонстрационный storefront, а не подключённый магазин. Перед запуском замените демонстрационные цены, ассортимент, адрес, телефон, e-mail, город доставки и условия обслуживания на реальные. Для настоящей торговли потребуется серверная корзина/заказы, платёжный провайдер и интеграция доставки. Сейчас корзина хранится только в браузере.

Фотографии загружаются с Unsplash, шрифты — с Google Fonts по внешним URL. Для полной визуальной версии требуется интернет-соединение. Проверьте права и условия использования изображений перед коммерческой публикацией.

## Стек

- Next.js 16.4.6 / App Router
- React 19.3.1
- TypeScript 5.9
- Tailwind CSS 4
- GSAP 3.15 + ScrollTrigger
- Lenis 1.3
- Vitest 5 + Testing Library
- Playwright 1.65
- GitHub Actions + optional Vercel CLI deploy

## E2E image isolation

During Playwright runs, `FLEURE_E2E=1` disables Next.js image optimization so requests go directly to Unsplash and can be intercepted by Playwright. This prevents external image optimization timeouts from slowing functional assertions. Production builds omit this flag and retain Next.js image optimization.


## Последние исправления E2E

- Неизвестные slug-адреса букетов возвращают 404 через `dynamicParams = false`.
- Поисковые подсказки ранжируются по релевантности: совпадение в названии выше совпадения в описании.
- E2E использует `FLEURE_E2E=1`, чтобы отключить серверную оптимизацию Unsplash в тестовом окружении и не зависеть от внешнего CDN. Production-конфигурация сохраняет оптимизацию Next Image.


## Hydration и внешние изображения

`ScrollRuntime` монтируется внутри клиентских компонентов страниц (`Storefront` и `ProductDetail`), а не в корневом layout. Это не позволяет GSAP менять inline-стили серверного HTML до гидратации соответствующего client boundary. Для этого поведения добавлен Playwright regression test.

Фотографии Unsplash уже содержат параметры размера и качества в исходных URL, поэтому `next/image` настроен на `unoptimized: true`: браузер загружает подготовленные изображения напрямую, а Next.js server не выполняет повторный fetch через `/_next/image`. Это убирает server-side upstream timeout от image optimizer, но прямые изображения по-прежнему зависят от доступности `images.unsplash.com` в браузере. Для полностью автономного production-портфолио фотографии следует хранить локально в `public/` или подключить отдельный image CDN.
