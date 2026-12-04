import { pluginReact } from '@rsbuild/plugin-react';
import { defineConfig } from '@rslib/core';

export default defineConfig({
  // bundle: false 表示只做语法降级与转译，保留模块结构，产物更贴近源码、便于 tree-shaking
  bundle: false,
  dts: true,
  output: {
    target: 'web',
  },
  plugins: [pluginReact()],
});