import { readFileSync, writeFileSync } from 'node:fs';
import { stamp } from '@jswork/build-stamp';

// 1. 给每个 html 顶部注入构建戳
const { buildHash } = stamp({ dir: 'doc_build' });

// 2. Service Worker 的缓存版本复用同一个指纹，页面上的戳即浏览器里缓存的版本
const sw = 'doc_build/sw.js';
writeFileSync(sw, readFileSync(sw, 'utf8').replace("'__BUILD_ID__'", JSON.stringify(buildHash)));