import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from 'node:fs';
import * as path from 'node:path';

// 给文档站产物打「构建戳」：
//   1. 每个 .html 顶部注入一段注释（name / version / build_time / build_hash / git_commit / git_branch）
//   2. 用同一个 build_hash 去换 sw.js 里的 __BUILD_ID__，SW 版本号和页面上的戳永远一致
// 一次性算好、一次遍历，不发网络请求，也不需要额外依赖。

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'doc_build');

if (!existsSync(OUT)) {
  console.error('[build-stamp] doc_build/ 不存在，先跑 rspress build');
  process.exit(1);
}

const pkg = (() => {
  try {
    return JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  } catch {
    return {};
  }
})();

const git = (() => {
  const env = process.env;
  const fromCi = env.GITHUB_ACTIONS || env.GITLAB_CI;
  if (fromCi) {
    const commit = (env.GITHUB_SHA || env.CI_COMMIT_SHORT_SHA || '').slice(0, 7) || null;
    const branch = env.GITHUB_REF_NAME || env.CI_COMMIT_REF_NAME || null;
    if (commit || branch) return { commit, branch };
  }
  const run = (args) => {
    const res = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8' });
    return res.status === 0 ? res.stdout.trim() || null : null;
  };
  return { commit: run(['rev-parse', '--short=7', 'HEAD']), branch: run(['rev-parse', '--abbrev-ref', 'HEAD']) };
})();

/** 8 位 FNV-1a，和 @jswork/vite-plugin-html-build-stamp 同一套算法，两边戳能对得上 */
const fnv1a8 = (input) => {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
};

const walk = (dir, acc = []) => {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
};

const files = walk(OUT);

// 构建指纹：产物文件名里的 hash 段（rsbuild 给带 hash 的资源都写了 8 位以上十六进制）
const assetHashes = files
  .map((f) => path.basename(f).match(/-([0-9a-f]{8,})\./)?.[1])
  .filter(Boolean);
const buildHash = assetHashes.length ? fnv1a8(assetHashes.sort().join('|')) : fnv1a8(String(files.length));

// sv-SE 是 YYYY-MM-DD HH:mm:ss 的天然顺序格式，避免手动补零
const buildTime = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Shanghai' });

const escapeComment = (value) =>
  String(value)
    .replace(/--+/g, '-')
    .replace(/[<>]/g, '')
    .replace(/[\r\n]+/g, '_');

const fields = [
  ['name', pkg.name],
  ['version', pkg.version],
  ['build_time', buildTime],
  ['build_hash', buildHash],
  ['git_commit', git.commit],
  ['git_branch', git.branch],
].filter(([, value]) => value);

const comment = ['<!--', ...fields.map(([key, value]) => ` * ${key}: ${escapeComment(value)}`), '-->'].join('\n');

let htmlCount = 0;
for (const file of files) {
  if (!file.endsWith('.html')) continue;
  const html = readFileSync(file, 'utf8');
  // 重复执行不叠加：已经有戳就先剥掉旧的那段
  const stripped = html.replace(/^<!--\n(?: \* .*\n)+-->\n/, '');
  writeFileSync(file, `${comment}\n${stripped}`);
  htmlCount += 1;
}

const swPath = path.join(OUT, 'sw.js');
if (existsSync(swPath)) {
  const code = readFileSync(swPath, 'utf8');
  // 兼容两种状态：源文件里的 __BUILD_ID__ 占位符，或上一次已写入的值；重复执行不会失配
  const hasSlot = /'__BUILD_ID__'|const BUILD = "[0-9a-f]{8}"/.test(code);
  if (!hasSlot) {
    console.warn('[build-stamp] sw.js 里没找到 __BUILD_ID__ 或 const BUILD，跳过版本号写入');
  } else {
    const stamped = code
      .replace("'__BUILD_ID__'", JSON.stringify(buildHash))
      .replace(/(const BUILD = )"[0-9a-f]{8}"/, `$1${JSON.stringify(buildHash)}`);
    writeFileSync(swPath, stamped);
  }
}

console.log(`[build-stamp] ${htmlCount} html · ${buildHash} · ${buildTime}`);
console.log(comment);