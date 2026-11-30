// 화면이 부르는 우리 파일(.js · .css)에 내용 해시를 붙인다 — src="x.js?v=1a2b3c4d"
// 파일이 바뀌면 주소가 바뀌어, 브라우저(특히 앱 안 브라우저)가 옛 캐시를 섞어 쓰지 못한다.
//   node tools/stamp.mjs          해시를 새로 적는다 (파일을 바꾼 뒤, 커밋 전에)
//   node tools/stamp.mjs --check  어긋난 곳이 있으면 실패 (CI)
// 바깥 주소 · vendor/ 안 파일 · JS 안의 import 는 건드리지 않는다.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const CHECK = process.argv.includes('--check');
const skipDir = new Set(['.git', 'node_modules', 'vendor']);
const htmls = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!skipDir.has(e.name)) walk(path.join(d, e.name)); }
    else if (e.name.endsWith('.html')) htmls.push(path.join(d, e.name));
  }
})(ROOT);

const hashes = new Map();
const hashOf = f => {
  if (!hashes.has(f)) hashes.set(f, crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 8));
  return hashes.get(f);
};

let changed = 0, stale = [];
for (const h of htmls) {
  const src = fs.readFileSync(h, 'utf8');
  const out = src.replace(/(\s(?:src|href)=")([^"?#]+\.(?:js|css))(\?v=[^"#]*)?(")/g, (all, a, ref, ver, z) => {
    if (/^(https?:)?\/\//.test(ref) || ref.includes('/vendor/')) return all;
    const file = path.resolve(path.dirname(h), ref);
    if (!fs.existsSync(file)) return all;               // 깨진 경로는 check-links 가 잡는다
    const want = '?v=' + hashOf(file);
    if (ver !== want) stale.push(path.relative(ROOT, h) + ' → ' + ref);
    return a + ref + want + z;
  });
  if (out !== src) { changed++; if (!CHECK) fs.writeFileSync(h, out); }
}

if (CHECK) {
  if (stale.length) {
    console.error('버전 꼬리표가 어긋난 곳 ' + stale.length + '개 — node tools/stamp.mjs 를 돌려 주세요:\n  ' + stale.slice(0, 20).join('\n  '));
    process.exit(1);
  }
  console.log('버전 꼬리표 모두 맞아요 (' + htmls.length + '개 화면)');
} else {
  console.log(changed ? changed + '개 화면의 꼬리표를 새로 적었어요' : '바꿀 것이 없어요');
}
