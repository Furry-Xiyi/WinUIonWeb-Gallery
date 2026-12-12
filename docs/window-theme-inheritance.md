# Local window themes in the control library

A native or browser sample window publishes its own actual theme as a reactive Vue scope. An inline control can also inherit .theme-light, .theme-dark, or a light/dark data-theme on its DOM ancestors. Popup presenters follow their placement target or owner rather than the body element where Vue teleports the presenter. The same effective theme feeds the CSS resources and AcrylicBrush lookups. An explicitly requested light/dark theme still takes precedence.

scripts/check-popup-window-theme.mjs tests live theme changes with the outer document kept light: ComboBox, AutoSuggestBox, NumberBox, Flyout, MenuFlyout, CommandBar, CommandBarFlyout, DatePicker, TimePicker, CalendarDatePicker, ContentDialog, Popup, TeachingTip, ToolTip, and an inline acrylic Border. Run it against the locally packed and installed winuionweb dependency.
