import { useI18n } from 'winuionweb/runtime';
import zhCN from '../../Strings/zh-CN/ColorTileResources';

export function useColorPageText() {
  const { locale } = useI18n();
  return (text: string): string => {
    if (locale !== 'zh-CN') return text;
    const trimmed = text.trim();
    if (Object.hasOwn(zhCN, trimmed)) return zhCN[trimmed]!;
    const parts = trimmed.split(' / ');
    if (parts.length > 1 && parts.every(part => Object.hasOwn(zhCN, part))) {
      return parts.map(part => zhCN[part]).join(' / ');
    }
    return text;
  };
}
