import { pluginReact } from '@rsbuild/plugin-react';
import { defineConfig } from '@rslib/core';

export default defineConfig({
  // bundle: false 表示只做语法降级与转译，保留模块结构，产物更贴近源码、便于 tree-shaking
  bundle: false,
  dts: true,
  output: {
    target: 'web',
    // 样式单独产出成 dist/style.css，不通过 JS side-effect import 注入；
    // 使用方自己 `import '<pkg>/style.css'`
    copy: [{ from: 'src/style.css', to: 'style.css' }],
  },
  plugins: [pluginReact()],
});