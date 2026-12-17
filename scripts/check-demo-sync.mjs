// 检查 demo 运行时/组件源码（../HQWeb_deving/WebRoot）是否有更新尚未同步到文档站
// 用法：npm run demo:check
// 退出码：0 = 一致；1 = 有差异需要 demo:sync；2 = 环境/清单缺失
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import {
  SRC, DEST, MANIFEST,
  JS_FILES, CSS_FILES, DEP_FILES, EXTRA_ASSETS, listComponentFiles,
} from './demo-sync-config.mjs'

function hashFile(file) {
  return createHash('sha256').update(fs.readFileSync(file)).digest('hex')
}

if (!fs.existsSync(SRC)) {
  console.error('找不到源目录:', SRC)
  process.exit(2)
}
if (!fs.existsSync(MANIFEST)) {
  console.error(`未找到同步清单 ${MANIFEST}`)
  console.error('请先运行 npm run demo:sync 生成清单和 vendor 产物。')
  process.exit(2)
}

let manifest
try {
  manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'))
} catch (e) {
  console.error('同步清单解析失败:', e.message)
  process.exit(2)
}
const recorded = new Map((manifest.files || []).map((f) => [f.src, f]))

// 当前应同步的源文件：固定清单 + 自动发现的组件
const expected = new Set()
const missingSrc = []
function expect(rel) {
  if (fs.existsSync(path.join(SRC, rel))) expected.add(rel)
  else missingSrc.push(rel)
}
JS_FILES.forEach(expect)
CSS_FILES.forEach(expect)
DEP_FILES.forEach(expect)
EXTRA_ASSETS.forEach(expect)

let components
try {
  components = listComponentFiles()
} catch (e) {
  console.error('读取组件目录失败:', e.message)
  process.exit(2)
}
components.forEach((rel) => expected.add(rel))

const added = [] // 源文件存在但清单里没有（新增组件 / 新增引用资源）
const changed = [] // 源文件内容与上次同步时不一致
const deleted = [] // 清单里有但源文件已删除
const destMissing = [] // vendor 里产物缺失
const destTampered = [] // vendor 文件与清单记录的输出不一致（被手改或上次同步失败）

// 除固定清单外，manifest 里还有 syncCss 顺带拷贝的字体/图片等依赖资源，一并校验
const all = new Set([...expected, ...recorded.keys()])
for (const rel of [...all].sort()) {
  const rec = recorded.get(rel)
  const srcAbs = path.join(SRC, rel)
  const srcExists = fs.existsSync(srcAbs)

  if (!rec) {
    added.push(rel)
    continue
  }
  if (!srcExists) {
    deleted.push(rel)
    continue
  }
  if (hashFile(srcAbs) !== rec.srcHash) changed.push(rel)

  const destAbs = path.join(DEST, rec.dest)
  if (!fs.existsSync(destAbs)) destMissing.push(rel)
  else if (hashFile(destAbs) !== rec.destHash) destTampered.push(rel)
}

let hasIssue = false
function section(title, list) {
  if (!list.length) return
  hasIssue = true
  console.log(`\n${title}（${list.length}）：`)
  list.forEach((f) => console.log('  - ' + f))
}

section('组件源码已更新（对比上次同步）', changed)
section('新增文件（源码有、vendor 未同步）', added)
section('源文件已删除（清单中仍有记录）', deleted)
section('vendor 产物缺失', destMissing)
section('vendor 文件与同步清单不一致（被手动修改？重跑 sync 会覆盖）', destTampered)
section('同步清单里的固定文件在源目录不存在', missingSrc)

if (hasIssue) {
  console.log('\n发现差异：请运行 npm run demo:sync 重新同步，再 npm run docs:build 验证后提交。')
  console.log('（新增组件还需要补充 docs/public/demo/cases/<组件名>.js 与 docs/comp/block/<组件名>.md）')
  process.exit(1)
}

console.log(`✓ demo 资源与组件源码一致（清单 ${recorded.size} 个文件，组件 ${components.length} 个）`)
