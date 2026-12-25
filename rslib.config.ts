import { readFileSync } from 'node:fs';
import * as path from 'node:path';
import { pluginReact } from '@rsbuild/plugin-react';
import { defineConfig } from '@rslib/core';

const pkg = JSON.parse(readFileSync(path.join(process.cwd(), 'package.json'), 'utf8'));

// rslib 内置的 lib 级 banner，js/dts 由 Rspack BannerPlugin 注入；
// CSS 是 copy-only 静态产物、不经过 BannerPlugin，头部 banner 由
// scripts/check-dist-css.mjs 在构建后补齐。
const meta = [pkg.name, `v${pkg.version}`, pkg.license, pkg.homepage || pkg.repository?.url]
  .filter(Boolean)
  .join(' | ');
const BANNER = `/*! ${meta} */`;

export default defineConfig({
  // bundle: false 表示只做语法降级与转译，保留模块结构，产物更贴近源码、便于 tree-shaking
  bundle: false,
  dts: true,
  banner: { js: BANNER, dts: BANNER },
  source: {
    // bundleless 默认入口是 `src/**`，会把 src/style.css 也当成 CSS 入口模块，
    // 和下面 output.copy 的静态拷贝同时写同一个 dist/style.css：两路输出竞争/拼接，
    // 尾部规则被重复、还会残留截断片段（v1.0.2/1.0.3 产物里的 malformed tail）。
    // 这里把 CSS 排除出入口，样式只走 copy 这一条路径写入，避免双写。
    entry: {
      index: ['./src/**', '!src/**/*.css'],
    },
  },
  output: {
    target: 'web',
    // JS 不压，保持可读便于排查；CSS 走 Lightning CSS 压缩（单一路径写入，无双写竞争）
    minify: { js: false, css: true },
    // 样式单独产出成 dist/style.css，不通过 JS side-effect import 注入；
    // 使用方自己 `import '<pkg>/style.css'`
    copy: [{ from: 'src/style.css', to: 'style.css' }],
  },
  plugins: [pluginReact()],
});