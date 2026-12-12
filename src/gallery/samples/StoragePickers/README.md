# Storage pickers Gallery reference

These source samples and the original page XAML and code-behind are from
[microsoft/WinUI-Gallery](https://github.com/microsoft/WinUI-Gallery/tree/07ff476140efb9ed8de5e4778160b34d8bbf358f/WinUIGallery/Samples/StoragePickers)
(commit 07ff476140efb9ed8de5e4778160b34d8bbf358f, MIT).

The web examples use the [File System Access picker APIs](https://wicg.github.io/file-system-access/)
where available, then file inputs, directory inputs, or a download fallback.
Commit labels and view modes stay in the official native example and code preview but do not change browser chrome.
The browser exposes file and directory names, not absolute paths. Image thumbnails are generated locally.
