# WinUI on Web Gallery

[简体中文](README.md) · English

[Open the live Gallery](https://furry-xiyi.github.io/WinUIonWeb-Gallery/) · [Control library source](https://github.com/Furry-Xiyi/WinUIonWeb)

This is the sample app for exploring and testing WinUI on Web controls. You can inspect the sample XAML, interact with controls, and switch themes. The Gallery consumes the packaged `winuionweb` library rather than importing the control library's source directly.

## What to explore

- Browse controls, design resources, animations, and accessibility examples in the navigation pane. Open a sample to see its source.
- Switch between light and dark themes and between Simplified Chinese and English.
- Run the examples the browser supports. Native Windows windows, notifications, and taskbar badges require the desktop host; the web Gallery identifies unsupported APIs.

The [Microsoft WinUI Gallery](https://github.com/microsoft/WinUI-Gallery) is the design reference. This is an independent project, and the web Gallery does not require WinUI to be installed.

## Run locally

Use Node.js 24, as on the Pages build runner, and npm. Check out both repositories under the same parent directory with the names below:

```sh
git clone https://github.com/Furry-Xiyi/WinUIonWeb.git WinUIonWeb
git clone https://github.com/Furry-Xiyi/WinUIonWeb-Gallery.git WinUIonWebGallery
npm --prefix WinUIonWeb ci
npm --prefix WinUIonWebGallery run pack:controls
cd WinUIonWebGallery
npm install "winuionweb@file:../WinUIonWeb/artifacts/winuionweb.tgz" --force
npm run dev
```

Open the local address printed by Vite. After changing the control library, run `npm run pack:controls` and the install command again, then restart the dev server. Use `npm run build` to produce `dist/` and `npm run preview` to check the production build locally.

## Deploy to GitHub Pages

This repository publishes through [GitHub Actions](.github/workflows/deploy.yml). The workflow packs a pinned control library revision and installs the resulting npm archive before building in GitHub Pages mode, without Windows caption buttons. The hosted site uses the base path `/WinUIonWeb-Gallery/`; use the default local build for the desktop host instead of the Pages build.

If you want to use the controls in your own app, start with the [WinUI on Web control library](https://github.com/Furry-Xiyi/WinUIonWeb).

## License

The Gallery project code is licensed under [MIT](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for the sources and licenses of reference samples, icons, sounds, and other bundled assets.
