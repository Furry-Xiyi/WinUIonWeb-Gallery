# Gallery sample layout

Reference: [Microsoft WinUI Gallery, pinned revision](https://github.com/microsoft/WinUI-Gallery/tree/07ff476140efb9ed8de5e4778160b34d8bbf358f/WinUIGallery), particularly `Controls/ControlExample.xaml` and each sample's `ControlExample.Options` block. Compare control order, Grid tracks and attached row/column values, alignment, spacing, and margins, not the spelling of equivalent Vue bindings.

- `NumberBox` forwards attached properties to the visual host. In Slider's range sample the four fields remain in rows 0–3, column 1, matching the original XAML. The same fix applies to the ScrollView options.
- The example card uses side-by-side display, output, and options at a wide content width. The options panel moves below at 739 px; below 420 px the output also moves below the sample so it cannot squeeze out its preview. These thresholds use card width because the web Gallery's navigation pane can reduce usable space independently of window width.
- ScrollView keeps the official two-column options, reserves at least 120 px for the inline NumberBox, and wraps long labels. The 320 px side-column cap includes its padding; the animation grid therefore uses 288 px inside it.
- Equivalent data-driven item declarations and existing web-only controls are retained. This is a layout pass, not a port of additional desktop-only sample pages.

## Check in Edge

After `npm run build`, run `node scripts/check-gallery-layout.mjs` from this package. The headless check visits the routed samples and inspects the options' interactive controls at 1536, 700, and 390 px. It reports overlapping or clipped controls and fails if it finds one. Set `LAYOUT_LOCALE=zh-CN` to verify Chinese, `LAYOUT_FILTER` to a route-name regex to restrict the run, or `EDGE_PATH` for an alternate Edge binary.
