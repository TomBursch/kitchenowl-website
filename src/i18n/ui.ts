import en from './locales/en.json';

export const defaultLang = 'en' as const;

type LocaleSchema = typeof en;

type Join<K, P> = K extends string
  ? P extends string
    ? `${K}.${P}`
    : never
  : never;

type NestedKeys<T> = T extends Record<string, unknown>
  ? {
      [K in keyof T]: T[K] extends Record<string, unknown>
        ? Join<K, NestedKeys<T[K]>>
        : K extends string
          ? K
          : never;
    }[keyof T]
  : never;

export type UiKey = NestedKeys<LocaleSchema>;
export type Lang = string;

const localeModules = import.meta.glob<{ default: Record<string, unknown> }>('./locales/*.json', {
  eager: true,
});

const dictionaries: Record<string, Record<string, unknown>> = {};

for (const [path, mod] of Object.entries(localeModules)) {
  const match = path.match(/\/([^/]+)\.json$/);
  if (match) {
    dictionaries[match[1]] = mod.default;
  }
}

export const locales: string[] = Object.keys(dictionaries).sort((a, b) => {
  if (a === defaultLang) return -1;
  if (b === defaultLang) return 1;
  return a.localeCompare(b);
});

export const nonDefaultLocales: string[] = locales.filter((l) => l !== defaultLang);

function lookup(dict: Record<string, unknown> | undefined, key: string): string | undefined {
  if (!dict) return undefined;
  let current: unknown = dict;
  for (const part of key.split('.')) {
    if (current && typeof current === 'object' && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof current === 'string' && current.length > 0 ? current : undefined;
}

export function useTranslations(lang: Lang) {
  const dict = dictionaries[lang];
  const fallback = dictionaries[defaultLang];
  return function t(key: UiKey): string {
    return lookup(dict, key) ?? lookup(fallback, key) ?? key;
  };
}

export function getLangFromUrl(url: URL): Lang {
  const [, firstSegment] = url.pathname.split('/');
  if (firstSegment && firstSegment in dictionaries) {
    return firstSegment;
  }
  return defaultLang;
}

export function stripLangPrefix(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length > 0 && segments[0] !== defaultLang && segments[0] in dictionaries) {
    const rest = segments.slice(1).join('/');
    return rest ? `/${rest}/` : '/';
  }
  return pathname.endsWith('/') ? pathname : `${pathname}/`;
}

export function getLocalizedPath(lang: Lang, path: string): string {
  const withLeading = path.startsWith('/') ? path : `/${path}`;
  const normalized = withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
  if (lang === defaultLang) {
    return normalized;
  }
  return normalized === '/' ? `/${lang}/` : `/${lang}${normalized}`;
}

export interface FeatureSection {
  key: 'apps' | 'shopping-list' | 'recipes' | 'meal-planner' | 'expenses';
  title: string;
  alt?: string;
  right?: boolean;
  items: string[];
}

export function getFeatureSections(lang: Lang): FeatureSection[] {
  const t = useTranslations(lang);
  return [
    {
      key: 'apps',
      title: t('featuresPage.apps.title'),
      items: [
        t('featuresPage.apps.item1'),
        t('featuresPage.apps.item2'),
        t('featuresPage.apps.item3'),
        t('featuresPage.apps.item4'),
        t('featuresPage.apps.item5'),
        t('featuresPage.apps.item6'),
      ],
    },
    {
      key: 'shopping-list',
      title: t('featuresPage.shoppingList.title'),
      alt: t('featuresPage.shoppingList.alt'),
      items: [
        t('featuresPage.shoppingList.item1'),
        t('featuresPage.shoppingList.item2'),
        t('featuresPage.shoppingList.item3'),
        t('featuresPage.shoppingList.item4'),
        t('featuresPage.shoppingList.item5'),
        t('featuresPage.shoppingList.item6'),
        t('featuresPage.shoppingList.item7'),
      ],
    },
    {
      key: 'recipes',
      title: t('featuresPage.recipes.title'),
      alt: t('featuresPage.recipes.alt'),
      right: true,
      items: [
        t('featuresPage.recipes.item1'),
        t('featuresPage.recipes.item2'),
        t('featuresPage.recipes.item3'),
        t('featuresPage.recipes.item4'),
        t('featuresPage.recipes.item5'),
        t('featuresPage.recipes.item6'),
        t('featuresPage.recipes.item7'),
      ],
    },
    {
      key: 'meal-planner',
      title: t('featuresPage.mealPlanner.title'),
      alt: t('featuresPage.mealPlanner.alt'),
      items: [
        t('featuresPage.mealPlanner.item1'),
        t('featuresPage.mealPlanner.item2'),
        t('featuresPage.mealPlanner.item3'),
      ],
    },
    {
      key: 'expenses',
      title: t('featuresPage.expenses.title'),
      alt: t('featuresPage.expenses.alt'),
      right: true,
      items: [
        t('featuresPage.expenses.item1'),
        t('featuresPage.expenses.item2'),
        t('featuresPage.expenses.item3'),
        t('featuresPage.expenses.item4'),
      ],
    },
  ];
}

export interface ShowcaseTab {
  id: 'shopping-list' | 'recipes' | 'meal-planner' | 'expenses';
  label: string;
  headline: string;
  description: string;
  bullets: string[];
  alt: string;
}

export function getShowcaseTabs(lang: Lang): ShowcaseTab[] {
  const t = useTranslations(lang);
  return [
    {
      id: 'shopping-list',
      label: t('showcase.tabs.shoppingList.label'),
      headline: t('showcase.tabs.shoppingList.headline'),
      description: t('showcase.tabs.shoppingList.description'),
      bullets: [
        t('showcase.tabs.shoppingList.bullet1'),
        t('showcase.tabs.shoppingList.bullet2'),
        t('showcase.tabs.shoppingList.bullet3'),
        t('showcase.tabs.shoppingList.bullet4'),
      ],
      alt: t('showcase.tabs.shoppingList.alt'),
    },
    {
      id: 'recipes',
      label: t('showcase.tabs.recipes.label'),
      headline: t('showcase.tabs.recipes.headline'),
      description: t('showcase.tabs.recipes.description'),
      bullets: [
        t('showcase.tabs.recipes.bullet1'),
        t('showcase.tabs.recipes.bullet2'),
        t('showcase.tabs.recipes.bullet3'),
        t('showcase.tabs.recipes.bullet4'),
      ],
      alt: t('showcase.tabs.recipes.alt'),
    },
    {
      id: 'meal-planner',
      label: t('showcase.tabs.mealPlanner.label'),
      headline: t('showcase.tabs.mealPlanner.headline'),
      description: t('showcase.tabs.mealPlanner.description'),
      bullets: [
        t('showcase.tabs.mealPlanner.bullet1'),
        t('showcase.tabs.mealPlanner.bullet2'),
        t('showcase.tabs.mealPlanner.bullet3'),
      ],
      alt: t('showcase.tabs.mealPlanner.alt'),
    },
    {
      id: 'expenses',
      label: t('showcase.tabs.expenses.label'),
      headline: t('showcase.tabs.expenses.headline'),
      description: t('showcase.tabs.expenses.description'),
      bullets: [
        t('showcase.tabs.expenses.bullet1'),
        t('showcase.tabs.expenses.bullet2'),
        t('showcase.tabs.expenses.bullet3'),
      ],
      alt: t('showcase.tabs.expenses.alt'),
    },
  ];
}

export function getHostingBullets(lang: Lang): { cloud: string[]; selfhost: string[] } {
  const t = useTranslations(lang);
  return {
    cloud: [
      t('hosting.cloud.bullet1'),
      t('hosting.cloud.bullet2'),
      t('hosting.cloud.bullet3'),
      t('hosting.cloud.bullet4'),
    ],
    selfhost: [
      t('hosting.selfhost.bullet1'),
      t('hosting.selfhost.bullet2'),
      t('hosting.selfhost.bullet3'),
      t('hosting.selfhost.bullet4'),
    ],
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function getFaqItems(lang: Lang): FaqItem[] {
  const t = useTranslations(lang);
  return [
    { question: t('faq.free.q'), answer: t('faq.free.a') },
    { question: t('faq.selfhost.q'), answer: t('faq.selfhost.a') },
    { question: t('faq.sharing.q'), answer: t('faq.sharing.a') },
    { question: t('faq.offline.q'), answer: t('faq.offline.a') },
    { question: t('faq.import.q'), answer: t('faq.import.a') },
  ];
}

export function getRecipeIngredients(lang: Lang): string[] {
  const t = useTranslations(lang);
  return [
    t('recipeSpotlight.ingredient1'),
    t('recipeSpotlight.ingredient2'),
    t('recipeSpotlight.ingredient3'),
    t('recipeSpotlight.ingredient4'),
    t('recipeSpotlight.ingredient5'),
  ];
}
