import { computed, ref, shallowRef, watch } from 'vue';
import source from 'winuionweb/fluent-system-catalog';
import 'winuionweb/fluent-system.css';

const families = Object.freeze({
  regular: 'Fluent System Icons Regular',
  filled: 'Fluent System Icons Filled',
  light: 'Fluent System Icons Light',
  resizable: 'Fluent System Icons Resizable',
});
const stickyFamily = 'WinUIOnWeb Fluent Icons';
const groups = ['regular','filled','light','color','resizable'];
const digits = value => value.toString(16).toUpperCase().padStart(4, '0');
const formGlyph = code => code.length === 4 ? '\\u' + code : '\\U' + code.padStart(8, '0');
const readable = value => value.replace(/[_-]+/g, ' ');
const asEntry = (name, v, legacy) => {
  const [size, glyph, locale, scalableStyle] = v;
  const scalar = typeof glyph === 'number';
  const code = scalar ? digits(glyph) : '';
  const actualStyle = legacy === 'resizable' ? scalableStyle : legacy;
  const asset = 'ic_fluent_' + name + '_' + size + '_' + actualStyle + (locale ? '_' + locale : '');
  return {
    name, key: name, code, style: legacy, size, locale, scalableStyle,
    family: scalar ? families[legacy] : '',
    character: scalar ? String.fromCodePoint(glyph) : '',
    vector: scalar ? '' : glyph,
    svgKey: scalar ? asset : glyph,
    textGlyph: scalar ? '&#x' + code + ';' : '',
    codeGlyph: scalar ? formGlyph(code) : '',
    source: scalar ? asset : glyph.split('@')[0],
  };
};
const chooseDefault = variants => variants.reduce((best, x, i) => {
  const rate = e => groups.indexOf(e.style) * 1000 + Number(Boolean(e.locale)) * 300 + Math.abs(e.size - 24) * 3 + Number(!e.character);
  return rate(x) < rate(variants[best]) ? i : best;
}, 0);
const allNamed = Object.entries(source).map(([name, styles]) => {
  const variants = groups.flatMap(kind => (styles[kind] ?? []).map(v => asEntry(name, v, kind)));
  const initial = chooseDefault(variants);
  return { ...variants[initial], initial, variants, tags: [] };
});
const shards = import.meta.glob('../samples/Iconography/fluent-svg/*.json', { import: 'default' });
const bucket = key => {
  let hash = 2166136261;
  for (const c of key) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619);
  return String((hash >>> 0) % 48).padStart(2, '0');
};
const exportsPending = new Map();
function lookupSvg(key) {
  const part = bucket(key);
  if (!exportsPending.has(part)) {
    const load = shards['../samples/Iconography/fluent-svg/' + part + '.json'];
    exportsPending.set(part, load ? load().catch(() => { exportsPending.delete(part); return {}; }) : Promise.resolve({}));
  }
  return exportsPending.get(part).then(data => data[key] ?? '');
}

export function useFluentIconography(iconsData, coverage, t) {
  const legacy = ref(false);
  const searchText = ref('');
  const status = ref('');
  const legacyIcons = iconsData.map(({ Name: name, Code: code, Tags: tags, IsSegoeFluentOnly: fluentOnly }) => ({
    key: code, name, code, tags: tags ?? [], fluentOnly, source: coverage[code],
    family: stickyFamily, character: coverage[code] ? String.fromCodePoint(parseInt(code, 16)) : '',
    textGlyph: '&#x' + code + ';', codeGlyph: formGlyph(code),
  }));
  const filteredIcons = computed(() => {
    const pool = legacy.value ? legacyIcons : allNamed;
    const parts = searchText.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return pool;
    const query = parts.join('_');
    const modifier = parts[0].endsWith(':') ? parts[0].slice(0, -1) : undefined;
    const style = !legacy.value && groups.includes(modifier) ? modifier : undefined;
    const words = style ? parts.slice(1) : parts;
    const found = pool.filter(icon => {
      const applicable = icon.variants?.filter(v => !style || style === v.style);
      if (style && !applicable?.length) return false;
      return words.every(word => [icon.name, readable(icon.name), icon.code, ...icon.tags].some(v => v?.toLowerCase().includes(word))
        || applicable?.some(v => v.code?.toLowerCase() === word.replace(/^(u\+|0x)/, '')));
    });
    const list = style ? found.map(icon => {
      const candidates = icon.variants.filter(v => v.style === style);
      const initial = chooseDefault(candidates);
      return { ...candidates[initial], variants: candidates, initial, tags: [] };
    }) : found;
    return list.sort((a, b) => Number(b.name.toLowerCase() === query) - Number(a.name.toLowerCase() === query) ||
      Number(b.code?.toLowerCase() === query) - Number(a.code?.toLowerCase() === query));
  });
  const selectedIcon = shallowRef(allNamed[0]);
  const variantIndex = ref(selectedIcon.value.initial ?? 0);
  const activeIcon = computed(() => selectedIcon.value.variants?.[variantIndex.value] ?? selectedIcon.value);
  const variantOptions = computed(() => (selectedIcon.value.variants ?? []).map(option => [
    t('iconography.style.' + option.style), option.size + ' px', option.scalableStyle ? t('iconography.style.' + option.scalableStyle) : '',
    option.locale.toUpperCase()
  ].filter(Boolean).join(' · ')));
  function chooseVariant(_sender, args) {
    const index = variantOptions.value.indexOf(args?.AddedItems?.[0]);
    if (index >= 0 && index !== variantIndex.value) variantIndex.value = index;
  }
  function switchCatalog() {
    searchText.value = '';
    legacy.value = !legacy.value;
  }
  watch(selectedIcon, icon => { variantIndex.value = icon.initial ?? 0; }, {flush: 'sync'});
  watch(filteredIcons, items => {
    if (items.length) selectedIcon.value = items[0];
    status.value = t(items.length === 0 ? 'iconography.empty' : items.length === 1 ? 'iconography.one' : 'iconography.found', { count: items.length });
  }, {flush: 'sync'});

  const vectors = shallowRef(null);
  let importVectors;
  function vectorFor(key) {
    if (!key) return '';
    if (!importVectors) importVectors = import('winuionweb/fluent-system-vectors')
      .then(module => { vectors.value = module.default; })
      .catch(() => { importVectors = undefined; });
    return vectors.value?.[key] ?? '';
  }
  const previewSvg = computed(() => vectorFor(activeIcon.value.vector));
  function imageSource(key) {
    const raw = vectorFor(key);
    return raw ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(raw) : undefined;
  }
  const fontSvg = shallowRef('');
  watch(activeIcon, async (icon, _, onCleanup) => {
    fontSvg.value = '';
    if (!icon.svgKey || icon.vector) return;
    let current = true;
    onCleanup(() => { current = false; });
    const text = await lookupSvg(icon.svgKey);
    if (current) fontSvg.value = text;
  }, {immediate: true});
  const atlasSvg = computed(() => previewSvg.value || fontSvg.value);
  return { legacy, searchText, status, filteredIcons, selectedIcon, activeIcon, switchCatalog, variantOptions,
    variantIndex, chooseVariant, imageSource, previewSvg, atlasSvg,
  };
}
