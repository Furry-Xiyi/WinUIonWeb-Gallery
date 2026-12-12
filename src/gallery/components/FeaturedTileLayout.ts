import { defineComponent } from 'vue'
import type { LayoutPanelLayout } from 'winuionweb'

// Layout algorithm from WinUI Gallery's FeaturedTileLayout sample: the first
// element spans the width and each subsequent pair shares one row. Grid tracks
// measure children at the actual column width, including wrapped text.
export const FeaturedTileLayout = Object.assign(defineComponent({
  name: 'FeaturedTileLayout',
  setup: () => () => null,
}), {
  LayoutPanelDescriptor(props: Record<string, unknown>): LayoutPanelLayout {
    const input = Number(props.Spacing)
    const spacing = Math.max(0, Number.isFinite(input) ? input : 0)
    return {
      Type: 'FeaturedTileLayout', Spacing: spacing,
      ContainerStyle: () => ({
        display: 'grid',
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        gridAutoRows: 'auto',
        gap: spacing + 'px',
      }),
      ItemStyle: index => index === 0 ? { gridColumn: '1 / -1' } : { minWidth: 0 },
    }
  },
})
