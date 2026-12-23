// 文档站访问验证（纯前端门槛，非安全认证）
// 只存密码的 SHA-256 哈希与登录 token，不保存明文密码
// 改密码/换 token 时：AUTH_TOKEN 需同步修改 docs/public/demo/shell.html 里内联的同一 token（demo 静态页读不到本文件）
export const AUTH_BASE = '/HQ-comp/'
export const AUTH_COOKIE = 'hq_doc_auth'
export const PASSWORD_HASH = '1b949727397f0119113d2b3cc4affe06eb0ea6c313243e9eefa5dc57256f3f07'
export const AUTH_TOKEN = 'fd32a3cc75751b264bca9755e91552e2521b074ade69d5b06d5eaadaf6959044'
// 登录有效期 3 天（秒），每次通过校验会滑动续期
export const AUTH_MAX_AGE = 3 * 24 * 60 * 60
