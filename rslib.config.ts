import { readFileSync } from 'node:fs';
import * as path from 'node:path';
import { pluginReact } from '@rsbuild/plugin-react';
import { defineConfig } from '@rslib/core';

const pkg = JSON.parse(readFileSync(path.join(process.cwd(), 'package.json'), 'utf8'));

// rslib 内置的 lib 级 banner，js/css/dts 三处各注入一次，不需要额外插件。
// css 也会覆盖 output.copy 出来的 style.css——它是在产物层注入的，不走依赖图。
const meta = [pkg.name, `v${pkg.version}`, pkg.license, pkg.homepage || pkg.repository?.url]
  .filter(Boolean)
  .join(' | ');
const BANNER = `/*! ${meta} */`;

export default defineConfig({
  // bundle: false 表示只做语法降级与转译，保留模块结构，产物更贴近源码、便于 tree-shaking
  bundle: false,
  dts: true,
  banner: { js: BANNER, css: BANNER, dts: BANNER },
  output: {
    target: 'web',
    // CSS 必须开压缩：copy 出来的 style.css 是文件级拷贝，只有进了压缩阶段才会被
    // banner 接管、也才有产物层的 CSS 优化；JS 不压，保持可读便于排查
    minify: { js: false, css: true },
    // 样式单独产出成 dist/style.css，不通过 JS side-effect import 注入；
    // 使用方自己 `import '<pkg>/style.css'`
    copy: [{ from: 'src/style.css', to: 'style.css' }],
  },
  plugins: [pluginReact()],
});