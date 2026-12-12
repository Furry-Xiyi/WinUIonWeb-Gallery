# WinUI on Web 示例库

简体中文 · [English](README.en.md)

[在线打开示例库](https://furry-xiyi.github.io/WinUIonWeb-Gallery/) · [控件库源码](https://github.com/Furry-Xiyi/WinUIonWeb)

这是用于浏览和测试 WinUI on Web 控件的示例应用。可以查看示例的 XAML、操作控件并切换主题；示例库本身也使用打包后的 `winuionweb`，不直接引用控件库源码。

## 可以体验什么

- 从导航栏浏览控件、设计资源、动画和辅助功能，查看每项示例的源码。
- 切换深浅主题和语言，比较相同控件在不同设置下的表现。
- 在浏览器里运行网页支持的示例。Windows 原生窗口、原生通知和任务栏徽章等功能依赖桌面壳；网页版会标明哪些 API 不可用。

项目以 [Microsoft WinUI Gallery](https://github.com/microsoft/WinUI-Gallery) 为参考，不是微软官方应用，也不要求安装 WinUI 来访问网页版。

## 本地运行

使用 Node.js 24（与 Pages 构建一致）和 npm。在同一个父目录检出两个仓库，保留下面的目录名：

```sh
git clone https://github.com/Furry-Xiyi/WinUIonWeb.git WinUIonWeb
git clone https://github.com/Furry-Xiyi/WinUIonWeb-Gallery.git WinUIonWebGallery
npm --prefix WinUIonWeb ci
npm --prefix WinUIonWebGallery run pack:controls
cd WinUIonWebGallery
npm install "winuionweb@file:../WinUIonWeb/artifacts/winuionweb.tgz" --force
npm run dev
```

打开 Vite 输出的本地地址。修改控件库后，重新执行 `npm run pack:controls` 和上面的安装命令，再重启开发服务器。`npm run build` 生成生产版到 `dist/`，`npm run preview` 可以先在本地检查。

## 发布到 GitHub Pages

示例库通过 [GitHub Actions](.github/workflows/deploy.yml) 部署。工作流从固定提交打包并安装 npm 控件包，再用 GitHub Pages 模式构建；网站使用 `/WinUIonWeb-Gallery/` 基路径，不显示 Windows 标题栏三按钮。桌面壳继续用默认构建。

如果你只是想在自己的应用里使用控件，请看 [WinUI on Web 控件库](https://github.com/Furry-Xiyi/WinUIonWeb) 的接入方式。

## 许可证

示例库项目代码采用 [MIT](LICENSE)。参考示例、图标、声音等第三方资源的来源和许可见 [第三方声明](THIRD_PARTY_NOTICES.md)。
