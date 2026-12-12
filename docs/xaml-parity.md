# WinUI XAML parity

The Gallery ports samples from [Microsoft WinUI Gallery](https://github.com/microsoft/WinUI-Gallery/tree/07ff476140efb9ed8de5e4778160b34d8bbf358f/WinUIGallery/Samples). To check the visible source snippets, download the source ZIP for that commit and run:

```powershell
pwsh -File scripts/check-gallery-xaml.ps1 -ReferenceZip path/to/WinUI-Gallery.zip -CheckParity
```

The test parses each local fragment as XML, compares markup tokens with the matching sample, and fails on unlisted differences. It ignores formatting between XML tokens, not values inside quoted attributes. The exception list in the script explains intentionally retained desktop-host extensions, corrected upstream markup, and supplemental samples. This does not imply that the full WinUI XAML compiler is implemented.

- The live SystemBackdropElement sample uses the documented <SystemBackdropElement.SystemBackdrop> property element with <DesktopAcrylicBackdrop />. The named element exposes SystemBackdrop and CornerRadius for updates from event handlers. Thin is a desktop-host variant set through DesktopAcrylicController.Kind, not a Kind attribute on DesktopAcrylicBackdrop.
- The web implementation accepts inherited DataContext for {Binding} and keeps {x:Bind} in its explicit page or template scope. It supports RelativeSource Self and BindBack with TwoWay for the supported controls. Vue-hosted bindings are still interpreted at runtime; raw .xaml files are not WinUI-compiled, and WinUI compiled-binding lifecycle and template semantics are not guaranteed outside the tested subset.
- Desktop and browser host support determines whether a backdrop actually renders. The element uses the host adapter, not a native XAML widget.

