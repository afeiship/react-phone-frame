# AGENTS.md

## Commands

- `pnpm run build` — 构建库（rslib：ESM + d.ts + css）
- `pnpm run dev` — 监听模式构建库
- `pnpm run test` — Rstest + Testing Library
- `pnpm run typecheck` — `tsc --noEmit`
- `pnpm run doc` — Rspress 文档站开发服务器
- `pnpm run doc:build` — 构建静态文档站到 `doc_build/`
- `pnpm run release` — release-it 发版（全局安装，配置在 `.release-it.json`）

## 约定

- 单组件库：组件在 `src/PhoneFrame.tsx`，样式在 `src/PhoneFrame.css`，由 `src/index.tsx` 导出。
- props 的 JSDoc 会被 `@rspress/plugin-api-docgen` 抽成 API 表格，必须写中文说明，默认值用 `@default`。
- 文档用 mdx，demo 写在 ```` ```jsx preview ```` 代码块里，`export default` 一个无 props 的组件。
- 类名前缀统一用包名，并同步写到 `data-component` 上。
- 测试放 `__tests__/`，用 `@rstest/core` 的 `expect/test`，不要引 vitest；`__tests__/rstest.setup.ts` 里已显式 `afterEach(cleanup)`，别删。

## Docs

- Rslib: https://rslib.rs/llms.txt
- Rsbuild: https://rsbuild.rs/llms.txt
- Rspress: https://rspress.rs/llms.txt
- Rstest: https://rstest.rs/llms.txt