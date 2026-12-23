// 从 ../HQWeb_deving/WebRoot 同步 demo 运行时与组件源码到 docs/public/demo/vendor
// 用法：npm run demo:sync
//
// 为什么是拷贝而不是引用源目录：站点由 GitHub Actions 在 vitePress 仓库独立构建，
// 拿不到同级的 HQWeb_deving；组件改了之后重跑本脚本并提交即可。
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import {
  ROOT, SRC, DEST, MANIFEST,
  JS_FILES, CSS_FILES, DEP_FILES, EXTRA_ASSETS, listComponentFiles, listSchoolIcons,
} from './demo-sync-config.mjs'

// 记录本次同步的源文件/产物 hash，check-demo-sync.mjs 用它判断源码是否有更新
const manifestMap = new Map()

const missing = []
let copied = 0

function sha256(buf) {
  return createHash('sha256').update(buf).digest('hex')
}
function hashFile(file) {
  return sha256(fs.readFileSync(file))
}
function relSrc(abs) {
  return path.relative(SRC, abs).split(path.sep).join('/')
}
function relDest(abs) {
  return path.relative(DEST, abs).split(path.sep).join('/')
}
function record(srcAbs, destAbs, srcHash, destHash) {
  manifestMap.set(relDest(destAbs), { src: relSrc(srcAbs), dest: relDest(destAbs), srcHash, destHash })
}

function copyFile(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  fs.copyFileSync(src, dest)
  copied++
  record(src, dest, hashFile(src), hashFile(dest))
}

function copyFromRoot(rel) {
  const src = path.join(SRC, rel)
  if (!fs.existsSync(src)) {
    missing.push(rel)
    return false
  }
  copyFile(src, path.join(DEST, rel))
  return true
}

// CSS 里的 url("/xxx") 是站点根绝对路径，在 /HQ-comp/ base 下会 404；
// 改写为相对该 CSS 文件的路径，同时把引用到的字体/图片一并拷过来。
function syncCss(rel) {
  const src = path.join(SRC, rel)
  if (!fs.existsSync(src)) {
    missing.push(rel)
    return
  }
  const dest = path.join(DEST, rel)
  fs.mkdirSync(path.dirname(dest), { recursive: true })

  let text
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(src))
  } catch {
    // base.css / flow_form.css 是 GBK，且不含 url()，原样拷贝
    copyFile(src, dest)
    return
  }

  const cssDir = path.posix.dirname(rel)
  const out = text.replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/g, (whole, quote, url) => {
    if (/^(data:|https?:|\/\/)/i.test(url)) return whole
    const pathPart = url.split('?')[0]

    if (pathPart.startsWith('/')) {
      const relFromRoot = pathPart.replace(/^\/+/, '')
      const assetSrc = path.join(SRC, relFromRoot)
      if (fs.existsSync(assetSrc)) {
        copyFile(assetSrc, path.join(DEST, relFromRoot))
      } else {
        missing.push('/' + relFromRoot)
      }
      const relPath = path.posix.relative(cssDir, relFromRoot)
      const fixed = relPath.startsWith('.') ? relPath : './' + relPath
      return `url(${quote}${fixed}${quote})`
    }

    // 相对 CSS 文件自身的路径（如 iconfont.css 的 iconfont.ttf）
    const assetRel = path.posix.join(cssDir, pathPart)
    const assetSrc = path.join(SRC, assetRel)
    if (fs.existsSync(assetSrc)) {
      copyFile(assetSrc, path.join(DEST, assetRel))
    } else {
      missing.push(assetRel)
    }
    return whole
  })

  fs.writeFileSync(dest, out, 'utf8')
  copied++
  record(src, dest, hashFile(src), sha256(Buffer.from(out, 'utf8')))
}

if (!fs.existsSync(SRC)) {
  console.error('找不到源目录:', SRC)
  process.exit(1)
}

fs.rmSync(DEST, { recursive: true, force: true })

JS_FILES.forEach(copyFromRoot)
CSS_FILES.forEach(syncCss)
listComponentFiles().forEach(copyFromRoot)
DEP_FILES.forEach(copyFromRoot)
EXTRA_ASSETS.forEach(copyFromRoot)
listSchoolIcons().forEach(copyFromRoot)

const manifest = {
  version: 1,
  files: [...manifestMap.values()].sort((a, b) => a.dest.localeCompare(b.dest)),
}
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n', 'utf8')

console.log(`demo:sync 完成：拷贝 ${copied} 个文件 -> ${path.relative(ROOT, DEST)}`)
console.log(`同步清单已写入：${path.relative(ROOT, MANIFEST)}（${manifest.files.length} 个文件）`)
if (missing.length) {
  console.warn(`有 ${missing.length} 个引用文件在源目录不存在：`)
  missing.slice(0, 20).forEach((m) => console.warn('  -', m))
}
