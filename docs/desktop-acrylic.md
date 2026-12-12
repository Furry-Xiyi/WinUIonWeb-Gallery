# Acrylic in the desktop host

For window-level Acrylic, the Windows shell requests the system Desktop Acrylic backdrop (DWMSBT_TRANSIENTWINDOW). The Gallery overlays its existing AcrylicBrush with no additional sampling or blur. The overlay subtracts 0.25 from both mix opacities of the selected AcrylicBrush variant, clamped to zero. The noise keeps its original strength.

Element-level Acrylic still uses its independent Windows Composition region and its existing brush profile. Changing the element's material does not change the containing window's backdrop.
