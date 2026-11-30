export type Category = 'Все' | 'Авторские букеты' | 'Розы' | 'Пионы' | 'Тюльпаны' | 'Композиции';

export type Product = {
  id: string;
  name: string;
  note: string;
  category: Exclude<Category, 'Все'>;
  price: number;
  image: string;
  imagePosition?: string;
  badge?: string;
  description: string;
  stems: string;
  gallery: string[];
  freshness: string;
  care: string[];
};

export const image = (id: string, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

export const products: Product[] = [
  {
    id: 'mellow-morning',
    name: 'Тихое утро',
    note: 'Пионы · розы · маттиола',
    category: 'Авторские букеты',
    price: 89,
    image: image('photo-1761391111385-e05521d4438f'),
    badge: 'Бестселлер',
    description: 'Воздушный букет в оттенках утреннего румянца. Пышные пионы, садовые розы и ароматная маттиола собраны свободно, будто цветы только что принесли из сада.',
    stems: '19–23 стебля',
    gallery: [
      image('photo-1761391111385-e05521d4438f', 1400),
      image('photo-1494336877155-7fb9c6984f0a', 1000),
      image('photo-1498814117408-e396f5507073', 1000),
    ],
    freshness: 'Собираем в день доставки',
    care: ['Подрежьте стебли на 1–2 см перед тем, как поставить букет в воду.', 'Меняйте воду ежедневно и используйте чистую вазу.', 'Держите цветы вдали от прямого солнца, батарей и фруктов.'],
  },
  {
    id: 'pink-symphony',
    name: 'Розовая симфония',
    note: 'Пионовидные розы · эвкалипт',
    category: 'Розы',
    price: 74,
    image: image('photo-1498814117408-e396f5507073'),
    imagePosition: 'center 44%',
    description: 'Нежные розы с выразительной формой лепестков и лёгкой зеленью. Универсальный комплимент, который не нуждается в особом поводе.',
    stems: '15 роз и эвкалипт',
    gallery: [image('photo-1498814117408-e396f5507073', 1400), image('photo-1681126501693-73c42374ae29', 1000), image('photo-1494336877155-7fb9c6984f0a', 1000)],
    freshness: 'Собираем в день доставки',
    care: ['Удалите листья, которые окажутся ниже уровня воды.', 'Подрезайте стебли под углом каждые два дня.', 'Розам нравится прохладное место без сквозняков.'],
  },
  {
    id: 'spring-notes',
    name: 'Весенние ноты',
    note: 'Пудровые тюльпаны',
    category: 'Тюльпаны',
    price: 48,
    image: image('photo-1740078941060-1d1f601277fb'),
    badge: 'Сезонное',
    description: 'Лаконичный букет из свежих тюльпанов. С каждым днём цветы будут раскрываться по-новому, меняя настроение и форму.',
    stems: '25 тюльпанов',
    gallery: [image('photo-1740078941060-1d1f601277fb', 1400), image('photo-1707412261764-ea65690b4b11', 1000), image('photo-1761391111385-e05521d4438f', 1000)],
    freshness: 'Свежая сезонная поставка',
    care: ['Поставьте тюльпаны в небольшое количество прохладной воды.', 'Подрезайте стебли и обновляйте воду каждый день.', 'Не ставьте рядом с отопительными приборами.'],
  },
  {
    id: 'peony-cloud',
    name: 'Облако пионов',
    note: 'Пионы Sarah Bernhardt',
    category: 'Пионы',
    price: 112,
    image: image('photo-1623429618173-cf8f64a9ed95'),
    imagePosition: 'center 48%',
    badge: 'Для особого дня',
    description: 'Объёмные пионы нежно-розового оттенка с шелковистыми лепестками. Минималистичная упаковка оставляет главным самое красивое — сами цветы.',
    stems: '15 пионов',
    gallery: [image('photo-1623429618173-cf8f64a9ed95', 1400), image('photo-1761391111385-e05521d4438f', 1000), image('photo-1498814117408-e396f5507073', 1000)],
    freshness: 'Сезонные пионы премиального сорта',
    care: ['Пионы любят прохладную воду и просторную вазу.', 'Снимите лишние листья и обновляйте срез каждые два дня.', 'Не ставьте букет под прямые солнечные лучи.'],
  },
  {
    id: 'garden-story',
    name: 'История сада',
    note: 'Ранункулюсы · розы · зелень',
    category: 'Авторские букеты',
    price: 96,
    image: image('photo-1494336877155-7fb9c6984f0a'),
    description: 'Текстурная садовая композиция с разными формами и оттенками. Каждый букет немного отличается — как и настоящий сад.',
    stems: '21–25 стеблей',
    gallery: [image('photo-1494336877155-7fb9c6984f0a', 1400), image('photo-1498814117408-e396f5507073', 1000), image('photo-1681126501693-73c42374ae29', 1000)],
    freshness: 'Каждая композиция собирается индивидуально',
    care: ['Используйте чистую вазу с прохладной водой.', 'Удаляйте увядающие бутоны и листья.', 'Держите композицию в прохладной комнате.'],
  },
  {
    id: 'cotton-flowers',
    name: 'Белый хлопок',
    note: 'Белые розы · сезонные цветы',
    category: 'Композиции',
    price: 68,
    image: image('photo-1782038522695-12ecda5b5e6d'),
    imagePosition: 'center 38%',
    description: 'Сдержанная светлая композиция для тех, кто любит естественную красоту, чистые линии и спокойную палитру.',
    stems: '17–20 стеблей',
    gallery: [image('photo-1782038522695-12ecda5b5e6d', 1400), image('photo-1494336877155-7fb9c6984f0a', 1000), image('photo-1623429618173-cf8f64a9ed95', 1000)],
    freshness: 'Собираем в день доставки',
    care: ['Поставьте композицию в чистую вазу с прохладной водой.', 'Обновляйте срезы и воду каждые два дня.', 'Избегайте соседства с фруктами и прямым солнцем.'],
  },
  {
    id: 'tulip-mood',
    name: 'Настроение',
    note: 'Розовые тюльпаны',
    category: 'Тюльпаны',
    price: 56,
    image: image('photo-1707412261764-ea65690b4b11'),
    imagePosition: 'center 50%',
    description: 'Яркий, но деликатный букет из розовых тюльпанов. Хороший способ добавить цвета обычному дню.',
    stems: '31 тюльпан',
    gallery: [image('photo-1707412261764-ea65690b4b11', 1400), image('photo-1740078941060-1d1f601277fb', 1000), image('photo-1761391111385-e05521d4438f', 1000)],
    freshness: 'Свежая сезонная поставка',
    care: ['Используйте прохладную воду и невысокий уровень вазы.', 'Обновляйте срезы ежедневно.', 'Тюльпаны продолжают расти в вазе — оставьте им немного пространства.'],
  },
  {
    id: 'rose-garden',
    name: 'Розовый сад',
    note: 'Садовые розы · диантусы',
    category: 'Розы',
    price: 82,
    image: image('photo-1681126501693-73c42374ae29'),
    description: 'Романтичная композиция из розовых оттенков с лёгкими акцентами. Для признания, благодарности или просто так.',
    stems: '19 стеблей',
    gallery: [image('photo-1681126501693-73c42374ae29', 1400), image('photo-1498814117408-e396f5507073', 1000), image('photo-1494336877155-7fb9c6984f0a', 1000)],
    freshness: 'Собираем в день доставки',
    care: ['Удаляйте листья ниже уровня воды.', 'Меняйте воду каждый день и подрезайте стебли.', 'Не ставьте цветы рядом с источниками тепла.'],
  },
];

export const categories: Category[] = ['Все', 'Авторские букеты', 'Розы', 'Пионы', 'Тюльпаны', 'Композиции'];

export const bouquetSizes = [
  { id: 'S', label: 'S · Компактный', description: 'Небольшой знак внимания', multiplier: 0.78 },
  { id: 'M', label: 'M · Классический', description: 'Как на фотографии', multiplier: 1 },
  { id: 'L', label: 'L · Впечатляющий', description: 'Больше цветов и объёма', multiplier: 1.36 },
] as const;

export const wrappingOptions = [
  { id: 'classic', label: 'Классическая', description: 'Фирменная бумага и лента', price: 0 },
  { id: 'natural', label: 'Натуральная', description: 'Текстурная бумага, лента из хлопка', price: 4 },
  { id: 'premium', label: 'Подарочная', description: 'Премиальная упаковка и атласная лента', price: 8 },
] as const;

export type BouquetSizeId = (typeof bouquetSizes)[number]['id'];
export type WrappingId = (typeof wrappingOptions)[number]['id'];

export const money = (value: number) => new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
}).format(value);

export function findProduct(slug: string) {
  return products.find((product) => product.id === slug);
}


export function searchProducts(items: readonly Product[], rawQuery: string): Product[] {
  const query = rawQuery.trim().toLocaleLowerCase('ru');
  if (!query) return [...items];

  const queryTokens = query.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  if (!queryTokens.length) return [...items];

  const scoreField = (field: string, token: string, weight: number) => {
    const words = field.toLocaleLowerCase('ru').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    if (words.some((word) => word === token)) return weight;
    if (words.some((word) => word.startsWith(token) && word.length <= token.length + 2)) return weight * 0.8;
    if (words.some((word) => word.startsWith(token))) return weight * 0.45;
    if (field.toLocaleLowerCase('ru').includes(token)) return weight * 0.25;
    return 0;
  };

  return items
    .map((product, index) => {
      const score = queryTokens.reduce((total, token) => {
        const fieldScores = [
          scoreField(product.name, token, 120),
          scoreField(product.category, token, 100),
          scoreField(product.note, token, 90),
        ];
        return total + Math.max(...fieldScores);
      }, 0);

      return { product, index, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.product);
}

export type ProductSort = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export function sortProducts(items: readonly Product[], sort: ProductSort): Product[] {
  const sorted = [...items];

  switch (sort) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name, 'ru'));
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name, 'ru'));
    case 'name-asc':
      return sorted.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    case 'featured':
    default:
      return sorted;
  }
}
