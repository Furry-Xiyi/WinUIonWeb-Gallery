# WinUI on Web Gallery

这是独立的控件演示项目。Gallery 的页面、模板和演示控件放在此项目中。通用控件只通过 winuionweb npm 包加载。

## 从当前仓库构建

~~~sh
npm --prefix ../WinUIonWeb ci
npm run pack:controls
npm ci
npm run dev
~~~

pack:controls 用 npm pack 生成 ../WinUIonWeb/artifacts/winuionweb.tgz（已忽略，不提交）。npm ci 安装实际的 tarball，不使用源码链接或构建别名。修改控件后需重新打包、安装。

生产构建：npm run build。输出：dist/。本地和桌面默认使用 /WinUIonWeb/；Pages 构建使用 /WinUIonWeb-Gallery/。

更新依赖时，保持 package-lock.json 内 node_modules/winuionweb 的本地 tarball 条目不固定 integrity（每次构建生成不同的 tarball）；其他依赖照常锁定完整性。

## 独立项目与部署

`WinUIonWeb`（控件库）、`WinUIonWebGallery`（本站）、`WinUIonWebDesktop`（Electron）是同级目录。可从 `WinUIonWebGallery.slnx` 启动本站。浏览器版本无 Electron 依赖，桌面原生通知和徽章只在宿主加载时启用。

本地地址为 `http://localhost:63179/WinUIonWeb/`。公开示例库部署在 [GitHub Pages](https://furry-xiyi.github.io/WinUIonWeb-Gallery/)，仅由 Gallery 仓库发布。Pages 的 Source 选择 GitHub Actions；推送 `master` 或手动运行部署工作流即可发布。工作流从固定提交构建控件 npm 包，只校验这份本地 tarball 的新摘要，其他 npm 依赖仍使用锁定版本。如果控件库改为私有仓库，需要在 Gallery 仓库设置只读的 `WINUI_ON_WEB_LIBRARY_TOKEN`。

重新打包控件后，如果开发服务器仍在运行，先停止 Gallery，再重新安装 tarball，并运行 `npm run dev -- --force`。保留版本号重打本地包时，强制启动可清除旧的预打包缓存。
