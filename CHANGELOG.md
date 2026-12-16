# Changelog

本文件记录 `dsh-coding-sound` 的公开版本变更，格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/)。

This file records public releases of `dsh-coding-sound`; each version ends with a one-line English summary.

## [0.3.2] - 2026-12-16

### Changed

- **降低宿主版本下限。** `engines.dsh` 从 `>=0.3.0-rc.1` 放宽到 `>=0.2.0-rc.1`（仍不设最高版本）：0.2.0-rc.1 及之后的 DSH 都能安装加载。同步更新 README 中英文兼容性说明与契约测试；版本升到 0.3.2。

**English summary:** Lower the DSH host version floor. `engines.dsh` relaxes from `>=0.3.0-rc.1` to `>=0.2.0-rc.1` while still having no upper bound, so DSH 0.2.0-rc.1 and later can install and load the plugin. README compatibility notes (zh/en) and the manifest test are updated. Version 0.3.2.

## [0.3.1] - 2026-12-15

### Changed

- **放宽宿主版本约束。** `engines.dsh` 从 `^0.3.0-rc.1`（仅 0.3.x）改为 `>=0.3.0-rc.1`，保留 0.2.x 不支持的下界，但不再限制最高版本；后续 DSH 0.4.0 及更高版本也可安装加载。同步更新 README 中英文兼容性说明与契约测试；版本升到 0.3.1。

**English summary:** Relax the DSH host version constraint. `engines.dsh` changes from `^0.3.0-rc.1` (0.3.x only) to `>=0.3.0-rc.1`: the lower bound still excludes 0.2.x, but the upper bound is gone so later DSH releases, including 0.4.0 and beyond, can install and load the plugin. README compatibility notes (zh/en) and the manifest test are updated. Version 0.3.1.

## [0.3.0] - 2026-12-14

### Changed

- **适配 DSH 0.3.0-rc.1（当前版本）。** 会话状态表在 DSH 0.2.2-rc.2 起是独立客户端服务 `uiSession.sessionStatus`：插件的 Cordis `inject` 与 `package.json` 的 `dsh.client.inject` 都补上了 `uiSession.sessionStatus` / `@deepseek-ai/dsh-client-ui-session-status`，否则读取会抛 `cannot get property "uiSession.sessionStatus" without inject`，整个客户端半在初始化时静默失败、设置里不再出现「声音与提醒」。
- **导航图标改用官方的 `settings.section.icon` 插槽。** 以前把扬声器图标塞进 `settings.section` 的 label 里，再用 `button:has(...)` 隐藏宿主默认齿轮；0.3.0 的宿主改为按 section id 查找图标并保留默认回退，插件现在注册同名图标组件、label 只返回纯文本，脆弱的 DOM 选择器与样式一并删除。
- **Host 配置改为 `ctx.get("configForms")` 读取。** 行没有 `Config` 时不再依赖未注入服务而抛错后被吞掉；行为不变（浏览器 `localStorage` 仍是首选来源）。
- **声明 `engines.dsh: ^0.3.0-rc.1`。** 插件不再在 0.2.x 上假装可用；`client.js` 按 React 19 运行时重新构建，运行时依赖仍只有浏览器模块表里的 `react`。
- 版本升到 0.3.0。

**English summary:** Adapt to DSH 0.3.0-rc.1: inject the separate `uiSession.sessionStatus` service (and list `@deepseek-ai/dsh-client-ui-session-status` in `dsh.client.inject`), register the nav glyph through the official `settings.section.icon` slot instead of the label-plus-CSS workaround, read the optional Host config forms with `ctx.get`, declare `engines.dsh: ^0.3.0-rc.1`, and rebuild the prebuilt `client.js` against React 19. Version 0.3.0.

## [0.2.0] - 2026-11-20

### Changed

- **工程结构对齐 DSH bundle 规范（纯重构，运行行为不变）。** 包根现在只放 loaders 需要的入口：`index.js`（Host）与 `client.js`（客户端构建产物）；客户端源码统一到 `src/client/`，构建脚本放到 `scripts/build-client.mjs`，不再把源码散在包根。
- **客户端源码拆成 13 个语义化模块。** `entry.js`、`constants.js`、`styles.js`、`locale.js`、`icons.js`、`presets.js`、`settings.js`、`chimes.js`、`engine.js`、`observer.js`、`sessions.js`、`section.js`、`apply.js`；构建顺序由 `scripts/build-client.mjs` 的 `MODULES` 清单决定，`entry.js` 必须第一、`apply.js` 必须最后，模块之间仍共享同一个 module-loader 闭包，因此不引入打包器、运行时依赖不变。
- **`scripts/build-client.mjs` 统一负责组装。** `npm run build` 重新生成 `client.js`，`npm run dev` 监听源码，`npm run build:check` 校验产物与源码是否一致；构建会拒绝「源码目录里有文件但未列入 `MODULES`」「清单指向不存在的文件」「清单重复项」「首尾顺序错误」以及跨模块重名的顶层函数，生成物带 `//#region src/client/<模块>` 标记。
- **补齐插件详情页。** `locale/en.json` / `locale/zh.json` 增加 `meta.detail`，分别指向 `docs/DETAIL.md` 与 `docs/DETAIL.zh.md`，配一张无文字特性图 `docs/preview.svg`；详情文档与图片随 npm 包发布。
- **npm 包只发布运行时文件。** 发布内容为 `index.js`、`client.js`、`cordis.patch.yml`、`locale/*.json`、`icon.svg`、`README.md`、`LICENSE`、`CHANGELOG.md`、`docs/DETAIL.md`、`docs/DETAIL.zh.md`、`docs/preview.svg`；`src/`、`scripts/` 与 `test.mjs` 只存在于仓库。
- 版本升到 0.2.0。

**English summary:** Structure-only refactor to match the DSH bundle convention: the client sources move to `src/client/` as 13 responsibility-named modules that share one module-loader closure and are ordered by an explicit `MODULES` manifest in `scripts/build-client.mjs` (build / watch / check, with manifest validation), the package root keeps only the `index.js` and `client.js` entries, the plugin detail page ships with localized `meta.detail` documents plus one text-free feature image, and the npm package now publishes runtime files only. Version 0.2.0; runtime behavior is unchanged.

更早的版本（0.1.0–0.1.4）记录在 git tag `v0.1.0`–`v0.1.4`；本文件从 0.2.0 起记录。
