import * as fs from 'node:fs';
import * as path from 'node:path';

// 给 doc_build/sw.js 打上本次构建的版本号。
// SW 脚本内容变了，浏览器才会装新 worker 并停在 waiting；
// 内容不变就永远不会有「新版本」提示——这是整个更新提示链路的前提。
const OUT = path.join(process.cwd(), 'doc_build', 'sw.js');

if (!fs.existsSync(OUT)) {
  console.error(`[stamp-sw] ${OUT} not found — 先跑 rspress build，或确认 __sites__/public/sw.js 存在`);
  process.exit(1);
}

const id = (process.env.GITHUB_SHA || '').slice(0, 7) || Date.now().toString(36);
const code = fs.readFileSync(OUT, 'utf8');
const stamped = code.replace("'__BUILD_ID__'", JSON.stringify(id));

if (stamped === code) {
  console.error('[stamp-sw] __BUILD_ID__ 占位符没找到，sw.js 可能被改坏了');
  process.exit(1);
}

fs.writeFileSync(OUT, stamped);
console.log(`[stamp-sw] doc_build/sw.js -> ${id}`);