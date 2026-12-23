import { defineConfig } from 'vitepress'
// @ts-ignore 本项目未装 @types/node，构建运行时由 VitePress 在 Node 环境执行
import { execFileSync } from 'node:child_process'
import { AUTH_BASE, AUTH_COOKIE, AUTH_TOKEN } from './auth-config'

// 扩展 PageData，让 transformPageData 注入的作者字段有类型
declare module 'vitepress' {
  interface PageData {
    lastUpdatedAuthor?: string
  }
}

// 页脚要在「最后更新于」前显示作者：一次性用 git log 取每个 md 文件最后一次提交的作者
let authorMap: Map<string, string> | null = null
function getAuthorMap(srcDir: string): Map<string, string> {
  if (authorMap) return authorMap
  const map = new Map<string, string>()
  try {
    // 提交按时间倒序输出，每个文件第一次出现即最后一次提交；--relative 让路径相对 docs 目录，与 pageData.filePath 一致
    const out = execFileSync('git', ['log', '--format=@@%an', '--name-only', '--relative', '--', '.'], {
      cwd: srcDir,
      encoding: 'utf8',
    })
    let cur = ''
    for (const raw of out.split(/\r?\n/)) {
      const line = raw.trim()
      if (line.startsWith('@@')) {
        cur = line.slice(2)
      } else if (line && cur && !map.has(line.replace(/\\/g, '/'))) {
        map.set(line.replace(/\\/g, '/'), cur)
      }
    }
  } catch {
    // 非 git 环境（如源码包解压）时没有作者信息，只是不显示
  }
  authorMap = map
  return map
}

// https://vitepress.dev/reference/site-config
export default defineConfig({
  base:'/HQ-comp/',
  title: "慧泉软件组件库",
  description: "记录组件的用法，方便查询开发",
  lang: "zh-CN",
  lastUpdated: true,
  transformPageData(pageData, { siteConfig }) {
    const author = getAuthorMap(siteConfig.srcDir).get(pageData.filePath.replace(/\\/g, '/'))
    if (author) pageData.lastUpdatedAuthor = author
  },
  // 访问验证：每个页面在 <head> 注入内联守卫，未登录立即隐藏并跳转登录页（避免先闪出正文）
  transformHtml(code) {
    const flag = AUTH_COOKIE + '=' + AUTH_TOKEN
    const guard =
      '<script>(function(){var ok=false,parts=document.cookie?document.cookie.split("; "):[];' +
      'for(var i=0;i<parts.length;i++){if(parts[i]==="' + flag + '"){ok=true;break;}}' +
      'if(location.pathname.indexOf("' + AUTH_BASE + 'login.html")===0)return;' +
      'if(!ok){document.documentElement.style.visibility="hidden";' +
      'location.replace("' + AUTH_BASE + 'login.html?redirect="+encodeURIComponent(location.pathname+location.search+location.hash));' +
      '}})();</script>'
    return code.replace('<head>', '<head>' + guard)
  },
  // element-plus 只用到 ElTooltip。默认 SSR 会把它 external 掉，
  // 由 Node 直接 require，遇到包里的 .css 导入就报 ERR_UNKNOWN_FILE_EXTENSION；
  // 让 Vite 打进 bundle，样式才能正常处理。
  vite: {
    ssr: {
      noExternal: ['element-plus'],
    },
  },
  locales: {
    "/": {
      label: "简体中文",
      lang: "zh-CN",
    },
  },
  themeConfig: {
    lastUpdated: {
      text: '最后更新于'
    },
    // https://vitepress.dev/reference/default-theme-config
    editLink: {
      pattern: 'https://github.com/Mbear17/HQ-comp/edit/main/docs/:path',
      text: '在 GitHub 上编辑此页面'
    },
    nav: [
      { text: '首页', link: '/' },
      { text: '指南', link: '/guide/' },
      // { text: '资源',
      //   items: [
      //     { text: '系统主题', link: '/comp/theme' },
      //     { text: '图标集合', link: '/comp/icon' }
      //   ]
      // },
      { text: '组件',
        items: [
          // { text: '按功能查询', link: '/comp/expense_apply_travel' },
          { text: '框架组件', link: '/comp/block/ins-def-1001' },
          { text: '通用组件', link: '/comp/block/cpt-upload' },
        ]
      },
      { text: '重要改动记录', link: '/changes/' }
    ],

    sidebar: {
      '/guide/': [
        {
          text: '指南',
          items: [
            { text: '如何运行项目？', link: '/guide/' },
            { text: '新组件开发规范', link: '/guide/component-conventions' }
          ]
        }
      ],
      '/comp/': [
        {
          text: '资源',
          collapsed: false,
          items: [
            { text: '系统主题', link: '/comp/theme' },
            { text: '图标集合', link: '/comp/icon' }
          ]
        },
        {
          text: '按功能查询',
          collapsed: false,
          items: [
            { text: '智能差旅', link: '/comp/expense_apply_travel' }
          ]
        },
        {
          text: '框架组件',
          collapsed: false,
          items: [
            { text: 'ins-def-1001 票据信息', link: '/comp/block/ins-def-1001' },
            { text: 'ins-def-1012 报销要件', link: '/comp/block/ins-def-1012' },
            { text: 'ins-def-2001 采购结算单', link: '/comp/block/ins-def-2001' },
            { text: 'ins-def-2002 选择资产明细', link: '/comp/block/ins-def-2002' },
            { text: 'ins-def-2101 选择合同', link: '/comp/block/ins-def-2101' },
            { text: 'ins-def-3001 出差人员列表', link: '/comp/block/ins-def-3001' },
            { text: 'ins-def-3002 城市间交通', link: '/comp/block/ins-def-3002' },
            { text: 'ins-def-3003 住宿及补助', link: '/comp/block/ins-def-3003' },
            { text: 'ins-def-3004 其他差旅杂费', link: '/comp/block/ins-def-3004' },
            { text: 'ins-def-3005 选择订单（携程）', link: '/comp/block/ins-def-3005' },
            { text: 'ins-def-3006 选择订单（高德）', link: '/comp/block/ins-def-3006' },
            { text: 'ins-def-3007 国际差旅报销', link: '/comp/block/ins-def-3007' },
            { text: 'ins-def-4001 选择到款信息', link: '/comp/block/ins-def-4001' },
            { text: 'ins-def-4002 合同与待核销发票', link: '/comp/block/ins-def-4002' },
            { text: 'ins-def-4101 选择开票内容', link: '/comp/block/ins-def-4101' },
            { text: 'ins-def-4102 填写开票信息', link: '/comp/block/ins-def-4102' }
          ]
        },
        {
          text: '通用组件',
          collapsed: false,
          items: [
            { text: 'expense-apply-fund 选经费卡', link: '/comp/block/expense-apply-fund' },
            { text: 'cpt-upload 附件上传', link: '/comp/block/cpt-upload' },
            { text: 'datacheck-alert 数据检测提示', link: '/comp/block/datacheck-alert' },
            { text: 'labor-tax-calculator 劳酬税金计算器', link: '/comp/block/labor-tax-calculator' }
          ]
        }
      ],
      '/changes/': [
        {
          text: '重要改动记录',
          link: '/changes/',
          collapsed: false,
          items: [
            { text: '2026-12-09 hqRequest 统一 AJAX 入口', link: '/changes/hqRequest统一AJAX入口' },
            { text: '2026-11-24 全系统四主题颜色重构', link: '/changes/四主题颜色系统重构' },
            { text: '2026-11-06 apply_blocked 接入 pdf.js 全屏预览', link: '/changes/pdfjs改动说明' },
            { text: '2026-06-23 数据检测流程（datacheck v2）', link: '/changes/datacheck数据检测流程' }
          ]
        }
      ]
    },

    // socialLinks: [
    //   { icon: 'github', link: 'https://github.com/vuejs/vitepress' }
    // ],

    //头上角要主题切换的文字 Appearance
    darkModeSwitchLabel: "切换主题",
    // 文章翻页
    docFooter: {
      prev: "上一篇", //Next page
      next: "下一篇", //Previous page
    },
    //当前页面 On this page
    outlineTitle: "页面导航",
    outline: {
      level: [2, 3]
    },

    // 返回顶部 Return to top
    returnToTopLabel: "返回顶部",

    // 菜单  Menu
    sidebarMenuLabel: "菜单",

    search: {
      provider: 'local',
      options: {
        translations: {
          //外面的搜索按钮  Search
          button: { buttonText: "搜索内容" },
          //这里就是点击导航栏上面的搜索弹出来的弹框  可以直接跟着改
          modal: {
            footer: {
              selectText: "选择",
              navigateText: "切换",
              closeText: "关闭",
            },
          },
        },
      },
    },
    //404页面的配置
    notFound: {
      title: "页面未找到",
      quote: "哎呀，您好像迷失在网络的小胡同里啦，别着急，赶紧回头是岸！",
      linkText: "返回首页",
    },
  }
})
