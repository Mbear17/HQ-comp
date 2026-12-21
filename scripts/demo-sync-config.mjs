// demo 同步配置：sync-demo.mjs 与 check-demo-sync.mjs 共用，避免两处清单漂移
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const ROOT = path.resolve(__dirname, '..')
export const SRC = path.resolve(ROOT, '../HQWeb_deving/WebRoot')
export const DEST = path.resolve(ROOT, 'docs/public/demo/vendor')
export const MANIFEST = path.resolve(ROOT, 'docs/public/demo/.sync-manifest.json')

// 与真实页面 refFiles.js 对齐的运行时（略去 swiper 等演示用不到的）
export const JS_FILES = [
  'javascript/vue.min.js',
  'javascript/element-ui.js',
  'javascript/hq_components.js', // AppAreaTitle / Valert / loadSysInfo / Vue.prototype.$bus
]

export const CSS_FILES = [
  'css/theme/tokens.css',
  'css/base.css',
  'css/element/hq_elui_lib.css',
  'css/element/hq_elui_theme.css',
  'css/icon.css',
  'saap/css/hq_elui_mod.css',
  'saap/css/expense_apply.css',
  'saap/css/inv_apply_new.css',
  'saap/css/flow_form.css',
  'css/iconfont/iconfont.css',
]

// 组件源码：自动收集 saap/component 下全部组件
export const COMPONENT_DIR = 'saap/component'
export function listComponentFiles() {
  return fs
    .readdirSync(path.join(SRC, COMPONENT_DIR))
    .filter((f) => f.endsWith('.js'))
    .sort()
    .map((f) => COMPONENT_DIR + '/' + f)
}

// 组件跨文件依赖的公共组件库
export const DEP_FILES = [
  'saap/js/components.js', // numToChinese / toNum 等全局工具函数（1001 detail 合计行用）
  'saap/js/expense_apply_car21.js', // InputMoney / ExpenseApplyTravelStaffNew
  'saap/js/expense_apply_car25.js', // ExpenseApplyTravelStaffOld / ExpenseApplyTravelCar25
]

// 组件模板里写死绝对路径的图片（如 cpt-upload 的 /images1/icon/i_pdf.svg），
// 同步到 vendor 下同名路径，壳里再把 src 改写成相对路径
export const EXTRA_ASSETS = [
  'images1/icon/delete_round_red.svg',
  'images1/icon/i_pdf.svg',
  'images1/icon/i_png.svg',
  'images1/icon/i_jpg.svg',
  'images1/icon/i_doc.svg',
  'images1/icon/i_xls.svg',
  'images1/icon/i_jar.svg',
  'images1/icon/i_zip.svg',
  'images1/icon/i_file.svg',
  // ins-def-1012 的要件类型图标
  'images1/icon/Word.svg',
  'images1/icon/Excel.svg',
  'images1/icon/PPT.svg',
  'images1/icon/Pdf.svg',
  'images1/icon/Txt.svg',
  'images1/icon/unknown.svg',
]
