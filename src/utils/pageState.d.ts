import type { Ref } from 'vue';

export declare const favoritesStorageKey: string;

export declare const getStoredFavorites: () => string[];
export declare const pruneStoredFavorites: (validIds: ReadonlySet<string>) => string[];

type PageState<Theme extends string> = {
  favorites: Ref<string[]>;
  isFavoriteState: Ref<boolean>;
  pageTheme: Ref<Theme>;
  toggleTheme: () => void;
  toggleFavorite: () => void;
};

export declare function createPageState(pageKey: string, options: { inheritTheme: true }): PageState<'light' | 'dark' | 'system'>;
export declare function createPageState(pageKey: string): PageState<'light' | 'dark'>;
