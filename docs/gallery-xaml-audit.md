# Gallery XAML compatibility checks

Reference baseline: [WinUI Gallery at 07ff476](https://github.com/microsoft/WinUI-Gallery/tree/07ff476140efb9ed8de5e4778160b34d8bbf358f/WinUIGallery/Samples). The web Gallery implements WinUI-shaped syntax with Vue, not with the Windows XAML compiler.

- `pwsh -NoProfile -File scripts/check-gallery-xaml.ps1` verifies the XML structure of all sample XAML documents and fragments. Optional `-ReferenceZip <path>` reports how many sample paths correspond to the pinned reference archive. The XML checker uses harmless stand-ins for `$(...)` source-tab substitution holes; it doesn't certify type names or compile the accompanying C#.
- `node scripts/check-xaml-runtime.mjs` exercises property translation and structural VNodes for the official DatePicker, SplitView, XamlResources, and Binding patterns: escaped literal resources/format strings, named and item bindings, `{x:Null}`, `TargetNullValue` and `FallbackValue`.
- In the live Gallery, verify the formatted DatePicker shows a weekday without braces; SplitView can select a color then return to its theme resource; and the ListView context-menu Source tab has the complete `</ListView>` closing tag.

This pass distinguishes malformed display snippets from runtime behavior and visual fidelity. A matching tag/property name and successful XML check do not prove every platform-only WinUI property, template, or control interaction is implemented.
A dev-mode navigation smoke test visited 92 existing demonstration routes with no page errors. Vue still logs casing diagnostics for some single-word compatibility events (such as Loaded and Checked); their XAML-form listeners are retained.
