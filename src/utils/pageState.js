import { computed, onUnmounted, ref, watch } from 'vue';

const FAVORITES_KEY = 'winui-favorites';

const readFavorites = () => {
  try {
    const value = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

const writeFavorites = (favorites) => {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  window.dispatchEvent(new CustomEvent('winui-favorites-changed', { detail: favorites }));
};

export const createPageState = (pageKey, { inheritTheme = false } = {}) => {
  const favorites = ref(readFavorites());
  const isFavoriteState = ref(favorites.value.includes(pageKey));
  const appThemeSetting = localStorage.getItem('winui-theme-setting');
  const resolvedAppTheme = appThemeSetting === 'dark' || appThemeSetting === 'light'
    ? appThemeSetting
    : window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  const pageTheme = ref(inheritTheme ? 'system' : resolvedAppTheme);

  const toggleTheme = () => {
    const html = document.documentElement;
    const actualTheme = pageTheme.value !== 'system' ? pageTheme.value
      : html.dataset.theme === 'dark' || html.classList.contains('theme-dark') ? 'dark'
      : html.dataset.theme === 'light' || html.classList.contains('theme-light') ? 'light'
      : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    pageTheme.value = actualTheme === 'dark' ? 'light' : 'dark';
  };

  const onGalleryThemeToggle = (event) => {
    if (event?.detail === pageKey) toggleTheme();
  };

  const toggleFavorite = () => {
    const current = readFavorites();
    const next = current.includes(pageKey)
      ? current.filter((key) => key !== pageKey)
      : [...current, pageKey];

    favorites.value = next;
    isFavoriteState.value = next.includes(pageKey);
    writeFavorites(next);
  };

  const syncFavorites = () => {
    favorites.value = readFavorites();
    isFavoriteState.value = favorites.value.includes(pageKey);
  };

  window.addEventListener('storage', syncFavorites);
  window.addEventListener('winui-favorites-changed', syncFavorites);
  window.addEventListener('win-gallery-theme-toggle', onGalleryThemeToggle);

  onUnmounted(() => {
    window.removeEventListener('storage', syncFavorites);
    window.removeEventListener('winui-favorites-changed', syncFavorites);
    window.removeEventListener('win-gallery-theme-toggle', onGalleryThemeToggle);
  });

  watch(favorites, () => {
    isFavoriteState.value = favorites.value.includes(pageKey);
  });

  return {
    favorites,
    isFavoriteState,
    pageTheme,
    toggleTheme,
    toggleFavorite
  };
};

export const getStoredFavorites = readFavorites;
export const favoritesStorageKey = FAVORITES_KEY;
export const pruneStoredFavorites = (validIds) => {
  const current = readFavorites();
  const valid = [...new Set(current.filter(id => typeof id === 'string' && validIds.has(id)))];
  if (JSON.stringify(valid) !== JSON.stringify(current)) writeFavorites(valid);
  return valid;
};
