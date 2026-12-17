# react-phone-frame

Render React content inside an iPhone-style frame for demos.

把 React 内容裹进一台 iPhone 机身，做移动端页面演示时不用截图、不用找样机素材。纯 CSS 绘制，没有位图。

```jsx
import { PhoneFrame } from '@jswork/react-phone-frame';
import '@jswork/react-phone-frame/style.css';

<PhoneFrame width={320}>
  <YourMobilePage />
</PhoneFrame>;
```

样式是独立产物 `dist/style.css`，从 `exports["./style.css"]` 引入，JS 里不带样式副作用。

| prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 屏幕里的内容 |
| `width` | `number` | `320` | 机身宽度，其余尺寸按比例缩放 |
| `height` | `number` | 自动 | 屏幕高度；不传时 phone 按宽高比换算、capsule 由内容撑开 |
| `theme` | `'dark' \| 'light'` | `'dark'` | 机身配色 |
| `statusBar` | `boolean` | `true` | 顶部状态栏 |
| `time` | `string` | `'09:41'` | 状态栏时间（24 小时制） |
| `statusBarColor` | `'dark' \| 'light'` | `'dark'` | 状态栏字色，深色页面内容用 `light` |
| `notch` | `'island' \| 'notch' \| 'none'` | `'island'` | 顶部造型 |
| `variant` | `'phone' \| 'capsule'` | `'phone'` | 外形；`capsule` 与 `phone` 共用机身，仅去掉状态栏与灵动岛 |
| `className` | `string` | — | 附加类名 |

工程侧：**rslib** 打包，**Rspress** 出文档和可交互 demo，**Rstest** 跑测试。文档里的 `` ```jsx preview `` 代码块会被实时编译成组件预览 —— 不需要单独的 example 工程，也不用 iframe 套壳。

## 快速开始

```bash
pnpm install
pnpm dev        # 起文档站（改 src 即时热更新，端口 4321）
pnpm test       # 跑测试
pnpm build      # 构建库到 dist/
```

## 命令

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | Rspress 文档站开发服务器（默认 `http://localhost:4321/`） |
| `pnpm build` | 构建库（ESM + d.ts + css） |
| `pnpm test` / `pnpm test:watch` | Rstest + Testing Library |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm doc` | Rspress 开发服务器 |
| `pnpm docs:build` | 构建静态文档站到 `doc_build/` |
| `pnpm docs:preview` | 本地预览构建产物（默认端口 4321） |
| `pnpm release` | release-it 发版（打 tag + GitHub Release） |

## 目录

```text
├── src/
│   ├── phone-frame.tsx       组件本体 + props 定义
│   ├── style.css             组件样式
│   └── index.tsx                      对外出口
├── __sites__/                         文档站（Rspress root）
│   ├── _meta.json                     侧边栏顺序
│   ├── index.mdx                      首页
│   └── phone-frame.mdx       组件文档
├── docs/                              AI 协作产出的 markdown，不参与构建
├── __tests__/
│   └── phone-frame.test.tsx  用例
├── rslib.config.ts                    库构建
└── rspress.config.ts                  文档站
```

## 约定

- 文档站源码在 `__sites__/`，`docs/` 留给 AI 生成的需求/方案 markdown，两者互不干扰。
- 单组件库：组件占 `src/phone-frame.tsx`，样式固定 `src/style.css`，由 `src/index.tsx` 具名导出。
- props 的 JSDoc（中文说明 + `@default`）会被 `@rspress/plugin-api-docgen` 抽成文档里的 API 表格。
- 类名前缀固定用包名 `react-phone-frame`，同时落到 `data-component` 上，方便测试和外部覆盖样式。

## 文档里的 demo

````mdx
```jsx preview
import { PhoneFrame } from '@jswork/react-phone-frame';

export default () => <PhoneFrame primary label="点击我" />;
```
````

`rspress.config.ts` 里把包名 alias 到了 `src/`，所以 demo 走源码，改组件文档立刻更新。

## 发版

```bash
pnpm release          # 交互式选择版本号
pnpm release -- --ci  # CI / 非交互
```

`.release-it.json` 做的事：交互选版本 → 跑 `t2k` → `pnpm run build` → commit + 打 `v<version>` tag → 建 GitHub Release，release notes 从 `git log` 生成。

两个前提：

- `release-it` 用的是全局安装的版本（模板不把它放进 devDependencies）。
- GitHub Release 需要能认证：本地已登录 `gh` 就行，CI 里给 `GITHUB_TOKEN`。

当前 `package.json` 是 `"private": true`，release-it 会**自动跳过 npm publish**，只做 tag 和 GitHub Release。要真正发包的话，去掉 `private` 并补 `publishConfig`。

## 部署文档站

`pnpm docs:build` 产出的 `doc_build/` 是纯静态站点，丢到任意静态托管即可。

仓库自带 `.github/workflows/docs.yml`，`main` 分支 push 后自动构建并发布到 GitHub Pages（首次需要在仓库 Settings → Pages 里把 Source 选成 GitHub Actions）。

部署到项目页（`https://<user>.github.io/<repo>/`）时，构建环境变量 `DOC_BASE` 要设成 `/<repo>/`，否则静态资源路径会 404 —— workflow 里已经填好 `/react-phone-frame/`。
