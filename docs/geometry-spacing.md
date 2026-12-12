# Geometry and Spacing
Adapted from [GeometryPage.xaml](https://github.com/microsoft/WinUI-Gallery/blob/07ff476140efb9ed8de5e4778160b34d8bbf358f/WinUIGallery/Samples/Geometry/GeometryPage.xaml) and [SpacingPage.xaml](https://github.com/microsoft/WinUI-Gallery/blob/07ff476140efb9ed8de5e4778160b34d8bbf358f/WinUIGallery/Samples/Spacing/SpacingPage.xaml). The row styles come from that revision's Styles/Grid.xaml; the six diagram PNGs are from Assets/Design. Microsoft's license is included alongside the portable patch.

Theme and scrolling mirror ItemPage.xaml(.cs): the outer viewport owns vertical
scrolling. Geometry's theme button targets its ControlExample preview; Spacing
has SampleThemeListener around each illustration, so the article and token
table keep the application theme. A page preview inherits the app theme until
explicitly toggled. Each diagram/table scroller keeps its own horizontal offset.
